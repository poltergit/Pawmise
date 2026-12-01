process.env.SESSION_SECRET = 'integration-test-secret-that-is-long-enough';
process.env.GEMINI_API_KEY = '';
process.env.ALLOWED_ORIGIN = '';

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let server;
let base;
let Couple;
let User;
let Task;
let Coupon;
let Redemption;

test.before(async () => {
  const dbName = 'pawmise_integration_' + new mongoose.Types.ObjectId().toString();
  mongo = await MongoMemoryServer.create({ instance: { dbName } });
  await mongoose.connect(mongo.getUri());
  ({ Couple, User, Task, Coupon, Redemption } = require('../src/models'));
  const app = require('../src/app');
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

test.after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function newAccount({ coupleId, slot = 0, name = 'Test User' } = {}) {
  const couple = coupleId
    ? await Couple.findById(coupleId)
    : await Couple.create({ names: [name, 'Partner'], wallet: 0 });
  const user = await User.create({
    loginId: 'test-' + new mongoose.Types.ObjectId().toString(),
    name,
    coupleId: couple._id,
    slot
  });
  return {
    user,
    couple,
    token: jwt.sign({ uid: user.id, tv: 0 }, process.env.SESSION_SECRET, { algorithm: 'HS256' })
  };
}

async function request(account, path, body) {
  const response = await fetch(base + '/api/v1' + path, {
    method: 'POST',
    headers: {
      authorization: 'Bearer ' + account.token,
      'content-type': 'application/json'
    },
    body: JSON.stringify(body || {})
  });
  return { status: response.status, body: await response.json() };
}

test('spending rejects insufficient balance and concurrent redemptions cannot double-spend', async () => {
  const spender = await newAccount({ name: 'Spender' });
  const partner = await newAccount({ coupleId: spender.couple._id, slot: 1, name: 'Partner' });
  const [unaffordable, first, second] = await Coupon.create([
    { cid: spender.couple._id, label: 'Too costly', cost: 60, from: 1 },
    { cid: spender.couple._id, label: 'First treat', cost: 80, from: 1 },
    { cid: spender.couple._id, label: 'Second treat', cost: 80, from: 1 }
  ]);
  await Couple.updateOne({ _id: spender.couple._id }, { $set: { wallet: 50 } });

  const insufficient = await request(spender, `/coupons/${unaffordable.id}/redeem`);
  assert.equal(insufficient.status, 402);
  assert.equal((await Couple.findById(spender.couple._id)).wallet, 50);
  assert.equal(await Redemption.countDocuments({ cid: spender.couple._id }), 0);

  await Couple.updateOne({ _id: spender.couple._id }, { $set: { wallet: 100 } });
  const results = await Promise.all([
    request(spender, `/coupons/${first.id}/redeem`),
    request(spender, `/coupons/${second.id}/redeem`)
  ]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 402]);
  assert.equal((await Couple.findById(spender.couple._id)).wallet, 20);
  assert.equal(await Redemption.countDocuments({ cid: spender.couple._id }), 1);
  assert.ok(partner.user);
});

test('shared erase requires the other partner consent and clears shared records after agreement', async () => {
  const requester = await newAccount({ name: 'Requester' });
  const partner = await newAccount({ coupleId: requester.couple._id, slot: 1, name: 'Partner' });
  const coupon = await Coupon.create({
    cid: requester.couple._id,
    label: 'Shared promise',
    cost: 25,
    from: 1,
    custom: true
  });
  await Task.create({ cid: requester.couple._id, label: 'Shared task', custom: true });
  await Redemption.create({
    cid: requester.couple._id,
    label: coupon.label,
    cost: coupon.cost,
    couponId: coupon._id
  });
  await Couple.updateOne({ _id: requester.couple._id }, { $set: { wallet: 75, 'pet.exp': 30, seeded: true } });

  const requestResult = await request(requester, '/erase/request');
  assert.equal(requestResult.status, 200);
  assert.equal(requestResult.body.erase.by, 0);
  assert.equal((await Couple.findById(requester.couple._id)).wallet, 75);
  assert.equal(await Task.countDocuments({ cid: requester.couple._id }), 1);

  const selfApproval = await request(requester, '/erase/agree');
  assert.equal(selfApproval.status, 409);
  assert.equal(await Redemption.countDocuments({ cid: requester.couple._id }), 1);

  const approval = await request(partner, '/erase/agree');
  assert.equal(approval.status, 200);
  const erased = await Couple.findById(requester.couple._id);
  assert.equal(erased.wallet, 0);
  assert.equal(erased.pet.exp, 0);
  assert.equal(erased.erase.at, undefined);
  assert.equal(await Task.countDocuments({ cid: requester.couple._id, label: 'Shared task' }), 0);
  assert.equal(await Task.countDocuments({ cid: requester.couple._id }), 4);
  assert.equal(await Coupon.countDocuments({ cid: requester.couple._id, custom: true }), 0);
  assert.equal(await Coupon.countDocuments({ cid: requester.couple._id }), 4);
  assert.equal(await Redemption.countDocuments({ cid: requester.couple._id }), 0);
  assert.equal(await User.countDocuments({ coupleId: requester.couple._id }), 2);
});

test('a solo account erases immediately without consent', async () => {
  const solo = await newAccount({ name: 'Solo' });
  const coupon = await Coupon.create({
    cid: solo.couple._id,
    label: 'Private promise',
    cost: 20,
    custom: true,
    from: 0
  });
  await Task.create({ cid: solo.couple._id, label: 'Private task', custom: true });
  await Redemption.create({ cid: solo.couple._id, label: coupon.label, cost: coupon.cost, couponId: coupon._id });
  await Couple.updateOne({ _id: solo.couple._id }, { $set: { wallet: 90, 'pet.exp': 15, seeded: true } });

  const result = await request(solo, '/erase/request');
  assert.equal(result.status, 200);
  const erased = await Couple.findById(solo.couple._id);
  assert.equal(erased.wallet, 0);
  assert.equal(erased.pet.exp, 0);
  assert.equal(erased.erase.at, undefined);
  assert.equal(await Task.countDocuments({ cid: solo.couple._id, label: 'Private task' }), 0);
  assert.equal(await Coupon.countDocuments({ cid: solo.couple._id, custom: true }), 0);
  assert.equal(await Redemption.countDocuments({ cid: solo.couple._id }), 0);
});

test('invite codes are atomically single-use under concurrent joins', async () => {
  const inviter = await newAccount({ name: 'Inviter' });
  const firstInvitee = await newAccount({ name: 'First' });
  const secondInvitee = await newAccount({ name: 'Second' });
  const invitation = await request(inviter, '/invite');
  assert.equal(invitation.status, 200);
  const code = invitation.body.invite.code;

  const joins = await Promise.all([
    request(firstInvitee, '/join', { code }),
    request(secondInvitee, '/join', { code })
  ]);
  assert.deepEqual(joins.map(result => result.status).sort(), [200, 404]);

  const owner = await User.findById(inviter.user._id);
  const members = await User.find({ coupleId: owner.coupleId });
  assert.equal(members.length, 2);
  assert.equal((await Couple.findById(owner.coupleId)).invite.code, undefined);

  const loser = joins[0].status === 404 ? firstInvitee : secondInvitee;
  const replay = await request(loser, '/join', { code });
  assert.equal(replay.status, 404);
});
