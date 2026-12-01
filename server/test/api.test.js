process.env.SESSION_SECRET='a'.repeat(40);process.env.ALLOWED_ORIGIN='http://localhost:3000,https://pawmise-client.vercel.app';
const test=require('node:test'),assert=require('node:assert'),jwt=require('jsonwebtoken'),app=require('../src/app');
let srv,base;
test.before(()=>new Promise(r=>{srv=app.listen(0,()=>{base='http://127.0.0.1:'+srv.address().port;r()})}));
test.after(()=>srv.close());
test('health answers without login, on both paths',async()=>{
  const a=await fetch(base+'/health');assert.equal(a.status,200);assert.equal((await a.json()).ok,true);
  assert.equal((await fetch(base+'/api/v1/health')).status,200);
});
test('registration validates input before creating accounts',async()=>{
  const r=await fetch(base+'/api/v1/auth/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'',loginId:'?',password:'short'})});
  assert.equal(r.status,400);assert.equal((await r.json()).error,'Enter a name of 1 to 30 characters.');
});
test('login never accepts missing credentials',async()=>{
  const r=await fetch(base+'/api/v1/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
  assert.equal(r.status,401);
});
test('the API refuses callers without a valid token, on v1 and on the legacy alias',async()=>{
  for(const p of['/api/v1/state','/api/state','/api/v1/tasks','/api/v1/export'])assert.equal((await fetch(base+p)).status,401,p);
  const forged=jwt.sign({uid:'x'},'wrong-secret-wrong-secret-wrong-secret-xx');
  assert.equal((await fetch(base+'/api/v1/state',{headers:{authorization:'Bearer '+forged}})).status,401);
  assert.equal((await fetch(base+'/api/v1/state',{headers:{authorization:'Bearer nonsense'}})).status,401);
});
test('CORS only allows the configured origin',async()=>{
  const ok=await fetch(base+'/health',{headers:{origin:'http://localhost:3000'}});assert.equal(ok.headers.get('access-control-allow-origin'),'http://localhost:3000');
  const preflight=await fetch(base+'/api/v1/auth/login',{method:'OPTIONS',headers:{origin:'https://pawmise-client.vercel.app','access-control-request-method':'POST','access-control-request-headers':'content-type'}});
  assert.equal(preflight.status,204);
  assert.equal(preflight.headers.get('access-control-allow-origin'),'https://pawmise-client.vercel.app');
  assert.match(preflight.headers.get('access-control-allow-headers'),/content-type/i);
  const no=await fetch(base+'/health',{headers:{origin:'http://evil.example'}});assert.equal(no.headers.get('access-control-allow-origin'),null);
});
test('only capsule image writes accept the larger JSON body',async()=>{
  const body=JSON.stringify({image:'x'.repeat(16000)}),headers={'content-type':'application/json'};
  const capsule=await fetch(base+'/api/v1/capsules',{method:'POST',headers,body});
  const capsuleEdit=await fetch(base+'/api/v1/capsules/abc',{method:'PATCH',headers,body});
  const task=await fetch(base+'/api/v1/tasks',{method:'POST',headers,body});
  assert.equal(capsule.status,401);assert.equal(capsuleEdit.status,401);assert.equal(task.status,413);
});
