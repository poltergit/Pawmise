process.env.SESSION_SECRET = 'story-undo-test-secret-that-is-long-enough';
process.env.GEMINI_API_KEY = '';
process.env.ALLOWED_ORIGIN = 'http://example.test';

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { Couple, User, Task, Question, Coupon, Redemption, Undo } = require('../src/models');
const app = require('../src/app');

let mongo, server, base;

test.before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { dbName: 'pawmise_story_undo' } });
  await mongoose.connect(mongo.getUri());
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port + '/api/v1';
});

test.after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function account({ couple, slot = 0, name = 'Test User' } = {}) {
  const c = couple || await Couple.create({ names: [name, 'Partner'] });
  const user = await User.create({ loginId: 'user-' + new mongoose.Types.ObjectId(), name, coupleId: c._id, slot });
  const token = jwt.sign({ uid: user.id, tv: 0 }, process.env.SESSION_SECRET, { algorithm: 'HS256' });
  return { couple: c, user, token };
}

async function request(who, path, { method = 'GET', body } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      authorization: 'Bearer ' + who.token,
      ...(body === undefined ? {} : { 'content-type': 'application/json' })
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  const text = await response.text();
  let parsed = null;
  if (text) {
    try { parsed = JSON.parse(text); } catch { parsed = text; }
  }
  return { status: response.status, headers: response.headers, body: parsed };
}

test('story timeline omits sealed and future content, supports pins, search, type and pagination', async () => {
  const who = await account();
  const [revealed, sealed] = await Question.create([
    { cid: who.couple._id, day: '2025-01-02', prompt: 'A visible question', revealed: true, answers: [{ text: 'revealed answer', sealed: true }, { text: 'partner answer' }] },
    { cid: who.couple._id, day: '2025-01-03', prompt: 'SEALED QUESTION CONTENT', revealed: false, answers: [{ text: 'SEALED ANSWER CONTENT', sealed: true }, { text: '' }] }
  ]);
  assert.equal((await Question.findById(revealed._id)).prompt, 'A visible question');
  const couple = await Couple.findById(who.couple._id);
  couple.capsules = [
    { from: 0, text: 'Opened note content', date: '2020-01-01' },
    { from: 0, text: 'UNOPENED CAPSULE CONTENT', date: '2099-01-01' }
  ];
  couple.milestones = [{ label: 'First trip', date: '2024-06-01', yearly: false }];
  couple.bucket = [{ label: 'Finished dream', done: true }, { label: 'Unfinished dream', done: false }];
  await couple.save();

  const result = await request(who, '/story?type=all&limit=2');
  assert.equal(result.status, 200);
  assert.equal(result.body.items.length, 2);
  assert.equal(typeof result.body.nextOffset, 'number');
  const all = [...result.body.items, ...(await request(who, '/story?type=all&offset=2&limit=100')).body.items];
  assert.ok(all.some(item => item.key === 'question:' + revealed.id));
  assert.ok(all.some(item => item.body.includes('revealed answer') && item.body.includes('partner answer')));
  assert.ok(!all.some(item => item.key === 'question:' + sealed.id));
  assert.ok(all.some(item => item.body === 'Opened note content'));
  assert.ok(!JSON.stringify(all).includes('UNOPENED CAPSULE CONTENT'));
  assert.ok(!JSON.stringify(all).includes('SEALED'));
  assert.ok(all.some(item => item.body === 'Finished dream'));
  assert.ok(!all.some(item => item.body === 'Unfinished dream'));

  const key = 'question:' + revealed.id;
  const pin = await request(who, '/story/' + encodeURIComponent(key) + '/pin', { method: 'POST', body: { pinned: true } });
  assert.deepEqual(pin.body, { ok: true });
  const pinned = await request(who, '/story?type=question&pinned=1&q=visible');
  assert.equal(pinned.body.items.length, 1);
  assert.equal(pinned.body.items[0].pinned, true);
  assert.equal((await request(who, '/story?type=question&q=visible')).body.items.length, 1);
  assert.equal((await request(who, '/story?type=question&pinned=0&q=visible')).body.items.length, 0);
  assert.equal((await request(who, '/story?type=capsule')).body.items.length, 1);
});

test('undo tokens restore unfinished tasks once and failed deletes issue no token', async () => {
  const who = await account();
  const question = await Question.create({ cid: who.couple._id, day: '2025-01-02', prompt: 'A question', revealed: true });
  const task = await Task.create({ cid: who.couple._id, label: 'Undo this task', doneDay: '' });
  const deleted = await request(who, '/tasks/' + task.id, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  const token = deleted.headers.get('x-undo-token');
  assert.ok(token);
  assert.equal(deleted.headers.get('access-control-expose-headers'), 'X-Undo-Token');
  assert.equal(await Task.exists({ _id: task._id }), null);

  const [first, second] = await Promise.all([
    request(who, '/undo', { method: 'POST', body: { token } }),
    request(who, '/undo', { method: 'POST', body: { token } })
  ]);
  assert.equal([first.status, second.status].filter(status => status === 200).length, 1);
  assert.ok([404, 409].includes([first.status, second.status].find(status => status !== 200)));
  const restored = await Task.findById(task._id);
  assert.equal(restored.label, 'Undo this task');
  assert.equal((await request(who, '/undo', { method: 'POST', body: { token } })).status, 404);
  assert.ok(question);

  const finished = await Task.create({ cid: who.couple._id, label: 'Locked task', doneDay: require('../src/logic').day() });
  const rejected = await request(who, '/tasks/' + finished.id, { method: 'DELETE' });
  assert.equal(rejected.status, 409);
  assert.equal(rejected.headers.get('x-undo-token'), null);
});

test('transient restore failures leave tokens retryable and retries do not duplicate restored records', async () => {
  const who = await account();
  await Question.create({ cid: who.couple._id, day: require('../src/logic').day(), prompt: 'A question', revealed: true });
  const originalCreate = Task.create;
  try {
    const beforeFailureTask = await Task.create({ cid: who.couple._id, label: 'Retry before insert' });
    const firstDeletion = await request(who, '/tasks/' + beforeFailureTask.id, { method: 'DELETE' });
    const firstToken = firstDeletion.headers.get('x-undo-token');
    let failBeforeInsert = true;
    Task.create = function (...args) {
      if (failBeforeInsert) {
        failBeforeInsert = false;
        return Promise.reject(new Error('simulated transient insert failure'));
      }
      return originalCreate.apply(this, args);
    };
    const failed = await request(who, '/undo', { method: 'POST', body: { token: firstToken } });
    assert.equal(failed.status, 500);
    assert.equal((await Undo.findOne({ tokenHash: require('crypto').createHash('sha256').update(firstToken).digest('hex') })).consumedAt, undefined);
    Task.create = originalCreate;
    const retried = await request(who, '/undo', { method: 'POST', body: { token: firstToken } });
    assert.equal(retried.status, 200);
    assert.ok(await Task.exists({ _id: beforeFailureTask._id, cid: who.couple._id }));

    const afterWriteTask = await Task.create({ cid: who.couple._id, label: 'Retry after insert' });
    const secondDeletion = await request(who, '/tasks/' + afterWriteTask.id, { method: 'DELETE' });
    const secondToken = secondDeletion.headers.get('x-undo-token');
    let failAfterInsert = true;
    Task.create = async function (...args) {
      const created = await originalCreate.apply(this, args);
      if (failAfterInsert) {
        failAfterInsert = false;
        throw new Error('simulated lost insert acknowledgement');
      }
      return created;
    };
    const uncertain = await request(who, '/undo', { method: 'POST', body: { token: secondToken } });
    assert.equal(uncertain.status, 500);
    assert.equal(await Task.countDocuments({ _id: afterWriteTask._id, cid: who.couple._id }), 1);
    Task.create = originalCreate;
    const retryAfterWrite = await request(who, '/undo', { method: 'POST', body: { token: secondToken } });
    assert.equal(retryAfterWrite.status, 200);
    assert.equal(await Task.countDocuments({ _id: afterWriteTask._id, cid: who.couple._id }), 1);
    assert.equal((await request(who, '/undo', { method: 'POST', body: { token: secondToken } })).status, 404);
  } finally {
    Task.create = originalCreate;
  }
});

test('undo preserves capsule image bytes and is bound to the deleting user and couple', async () => {
  const who = await account();
  await Question.create({ cid: who.couple._id, day: '2025-01-02', prompt: 'A question', revealed: true });
  const image = Buffer.from([0xff, 0xd8, 0xff, 0x11]);
  const couple = await Couple.findById(who.couple._id);
  couple.capsules.push({ from: 0, text: 'Still sealed', date: '2099-01-01', image, imageType: 'image/jpeg', hasImage: true });
  await couple.save();
  const capsule = (await Couple.findById(who.couple._id)).capsules[0];
  const deleted = await request(who, '/capsules/' + capsule.id, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  const token = deleted.headers.get('x-undo-token');

  const other = await account({ couple: who.couple, slot: 1, name: 'Partner' });
  assert.equal((await request(other, '/undo', { method: 'POST', body: { token } })).status, 404);
  const undone = await request(who, '/undo', { method: 'POST', body: { token } });
  assert.equal(undone.status, 200);
  const restored = (await Couple.findById(who.couple._id)).capsules.id(capsule.id);
  assert.equal(restored.imageType, 'image/jpeg');
  assert.deepEqual(Buffer.from(restored.image), image);
});

test('undo restores coupons, bucket items, milestones, mood clears and anniversary clears', async () => {
  const who = await account();
  await Question.create({ cid: who.couple._id, day: require('../src/logic').day(), prompt: 'A question', revealed: true });

  const coupon = await Coupon.create({ cid: who.couple._id, label: 'Undo coupon', cost: 40, custom: true, from: 0 });
  let result = await request(who, '/coupons/' + coupon.id, { method: 'DELETE' });
  assert.equal(result.status, 200);
  result = await request(who, '/undo', { method: 'POST', body: { token: result.headers.get('x-undo-token') } });
  assert.equal(result.status, 200);
  assert.equal((await Coupon.findById(coupon._id)).label, 'Undo coupon');

  const couple = await Couple.findById(who.couple._id);
  couple.bucket = [{ label: 'Undo dream', done: false }];
  couple.milestones = [{ label: 'Undo date', date: '2024-01-01', yearly: false }];
  couple.mood = { day: require('../src/logic').day(), m: [{ v: 'happy', note: 'note', set: true }, { set: false }] };
  couple.together = '2020-01-01';
  await couple.save();
  const bucketId = (await Couple.findById(who.couple._id)).bucket[0].id;
  const milestoneId = (await Couple.findById(who.couple._id)).milestones[0].id;

  for (const [path, method, body, expectedAction] of [
    ['/bucket/' + bucketId, 'DELETE', undefined, async () => Couple.exists({ _id: who.couple._id, bucket: { $elemMatch: { _id: bucketId, label: 'Undo dream' } } })],
    ['/milestones/' + milestoneId, 'DELETE', undefined, async () => Couple.exists({ _id: who.couple._id, milestones: { $elemMatch: { _id: milestoneId, label: 'Undo date' } } })],
    ['/mood', 'DELETE', undefined, async () => Couple.exists({ _id: who.couple._id, 'mood.m.0.v': 'happy', 'mood.m.0.set': true })],
    ['/together', 'POST', { date: null }, async () => Couple.exists({ _id: who.couple._id, together: '2020-01-01' })]
  ]) {
    const deleted = await request(who, path, { method, body });
    assert.equal(deleted.status, 200);
    const token = deleted.headers.get('x-undo-token');
    assert.ok(token);
    const undone = await request(who, '/undo', { method: 'POST', body: { token } });
    assert.equal(undone.status, 200);
    assert.ok(await expectedAction());
  }
});

test('admin metrics are allowlisted aggregate counts and state reveals only an admin boolean', async () => {
  const admin = await account({ name: 'Admin Private Name' });
  const partner = await account({ couple: admin.couple, slot: 1, name: 'Partner Private Name' });
  const stranger = await account({ name: 'Not An Admin' });
  process.env.ADMIN_USER_IDS = admin.user.id;
  await Task.create({ cid: admin.couple._id, label: 'Private task' });
  await Coupon.create({ cid: admin.couple._id, label: 'Private coupon', cost: 50, custom: true, from: 0 });
  await Redemption.create({ cid: admin.couple._id, label: 'Private redeemed coupon', cost: 5 });

  const metrics = await request(admin, '/admin/metrics');
  assert.deepEqual(Object.keys(metrics.body).sort(), ['metrics']);
  assert.deepEqual(Object.keys(metrics.body.metrics).sort(), ['capsules', 'feedback', 'pairs', 'tasks', 'users']);
  for (const value of Object.values(metrics.body.metrics)) assert.equal(typeof value, 'number');
  assert.equal(metrics.body.metrics.pairs, 2);
  assert.equal(JSON.stringify(metrics.body).includes('Private'), false);
  assert.equal((await request(stranger, '/admin/metrics')).status, 404);
  assert.equal((await request(admin, '/state')).body.admin, true);
  assert.equal((await request(partner, '/state')).body.admin, false);
  delete process.env.ADMIN_USER_IDS;
});

test('a concurrent coupon delete and redemption cannot both succeed', async () => {
  const owner = await account();
  const partner = await account({ couple: owner.couple, slot: 1, name: 'Partner' });
  const coupon = await Coupon.create({ cid: owner.couple._id, label: 'One promise', cost: 40, custom: true, from: 0 });
  await Couple.updateOne({ _id: owner.couple._id }, { $set: { wallet: 100 } });

  const [deleted, redeemed] = await Promise.all([
    request(owner, '/coupons/' + coupon.id, { method: 'DELETE' }),
    request(partner, '/coupons/' + coupon.id + '/redeem', { method: 'POST' })
  ]);
  assert.ok(
    (deleted.status === 200 && redeemed.status === 404) ||
    (deleted.status === 409 && redeemed.status === 200),
    `unexpected delete/redeem statuses: ${deleted.status}/${redeemed.status}`
  );
  const liveCoupon = await Coupon.findById(coupon._id);
  if (liveCoupon) assert.equal(liveCoupon.pendingRedemptions, 0);
  if (deleted.status !== 200) assert.equal(deleted.headers.get('x-undo-token'), null);
});
