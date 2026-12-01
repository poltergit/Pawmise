const test=require('node:test'),assert=require('node:assert'),{normalizeLoginId,normalizeName,hashPassword,verifyPassword}=require('../src/auth');

test('login IDs are case-insensitive and restricted to a safe format',()=>{
  assert.equal(normalizeLoginId(' Mika_01 '),'mika_01');
  for(const id of['ab','starts with space','has@symbol','x'.repeat(25),''])assert.equal(normalizeLoginId(id),null);
});
test('names are trimmed and bounded',()=>{
  assert.equal(normalizeName('  Mika   C.  '),'Mika C.');
  assert.equal(normalizeName(''),null);
  assert.equal(normalizeName('x'.repeat(31)),null);
});
test('passwords are stored as salted scrypt hashes',async()=>{
  const hash=await hashPassword('a strong test password');
  assert.match(hash,/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  assert.notEqual(hash,'a strong test password');
  assert.equal(await verifyPassword('a strong test password',hash),true);
  assert.equal(await verifyPassword('wrong password',hash),false);
  assert.equal(await verifyPassword('anything','invalid'),false);
});
