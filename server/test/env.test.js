const test=require('node:test'),assert=require('node:assert'),{checkEnv}=require('../scripts/checkEnv');
const good={MONGODB_URI:'mongodb://127.0.0.1:27017/pawmise',SESSION_SECRET:'a'.repeat(40),ALLOWED_ORIGIN:'http://localhost:3000'};
const errs=e=>checkEnv(e).filter(r=>r.level==='error').map(r=>r.key);
test('a correct local setup has no errors',()=>{
  assert.deepEqual(errs(good),[]);
});
test('each common mistake is caught with its own message',()=>{
  assert.ok(errs({...good,MONGODB_URI:''}).includes('MONGODB_URI'));
  assert.ok(errs({...good,MONGODB_URI:'mongodb+srv://USER:PASS@x.mongodb.net/db'}).includes('MONGODB_URI'));
  assert.ok(errs({...good,SESSION_SECRET:'short'}).includes('SESSION_SECRET'));
  assert.ok(errs({...good,ALLOWED_ORIGIN:'http://localhost:3000/'}).includes('ALLOWED_ORIGIN'));
  assert.ok(errs({...good,ALLOWED_ORIGIN:''}).includes('ALLOWED_ORIGIN'));
  assert.ok(errs({...good,VAPID_PUBLIC:'x'}).includes('VAPID'));
});
test('optional things only warn',()=>{
  const r=checkEnv(good);assert.ok(r.some(x=>x.key==='GEMINI_API_KEY'&&x.level==='warn'));assert.ok(r.some(x=>x.key==='VAPID'&&x.level==='warn'));
});
