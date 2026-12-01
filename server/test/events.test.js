process.env.SESSION_SECRET='a'.repeat(40);
process.env.ALLOWED_ORIGIN='http://localhost:3000';
const test=require('node:test'),assert=require('node:assert'),{createHub}=require('../src/events'),app=require('../src/app');
let server,base;
test.before(()=>new Promise(resolve=>{
  server=app.listen(0,()=>{base='http://127.0.0.1:'+server.address().port;resolve()});
}));
test.after(()=>new Promise(resolve=>server.close(resolve)));

test('events requires the Bearer guard and ignores URL tokens',async()=>{
  for(const path of['/api/v1/events','/api/v1/events?token=not-a-bearer']){
    const response=await fetch(base+path);
    assert.equal(response.status,401);
  }
});

test('signals only other sessions in the same couple',()=>{
  const hub=createHub(),receivedA=[],receivedB=[],receivedOther=[];
  hub.subscribe('couple-a','session-a',value=>receivedA.push(value));
  hub.subscribe('couple-a','session-b',value=>receivedB.push(value));
  hub.subscribe('couple-b','session-c',value=>receivedOther.push(value));

  hub.publish('couple-a','session-a');

  assert.deepEqual(receivedA,[]);
  assert.deepEqual(receivedB,['event: changed\ndata: {}\n\n']);
  assert.deepEqual(receivedOther,[]);
});

test('unsubscribe removes listeners and publishing tolerates stale writers',()=>{
  const hub=createHub(),received=[],afterUnsubscribe=[];
  let attempts=0;
  const unsubscribe=hub.subscribe('couple-a','session-a',()=>{attempts++;throw new Error('closed')});
  hub.subscribe('couple-a','session-b',value=>received.push(value));
  const unsubscribeClean=hub.subscribe('couple-a','session-c',value=>afterUnsubscribe.push(value));

  hub.publish('couple-a','session-b');
  unsubscribe();
  unsubscribeClean();
  hub.publish('couple-a','session-b');

  assert.equal(attempts,1);
  assert.deepEqual(received,[]);
  assert.deepEqual(afterUnsubscribe,['event: changed\ndata: {}\n\n']);
});

test('a late disconnect cannot remove a replacement listener set',()=>{
  const hub=createHub(),received=[];
  const unsubscribeOld=hub.subscribe('couple-a','old',()=>{throw new Error('closed')});
  hub.publish('couple-a','other');
  hub.subscribe('couple-a','new',value=>received.push(value));

  unsubscribeOld();
  hub.publish('couple-a','other');

  assert.deepEqual(received,['event: changed\ndata: {}\n\n']);
});
