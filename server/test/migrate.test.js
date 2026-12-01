const test=require('node:test'),assert=require('node:assert'),{pending,MIGRATIONS}=require('../src/migrate');
test('migrations are numbered 1..n without gaps or repeats',()=>{assert.deepEqual(MIGRATIONS.map(m=>m.v),MIGRATIONS.map((_,i)=>i+1));assert.ok(MIGRATIONS.every(m=>typeof m.up==='function'&&m.name))});
test('only newer migrations are pending, in order',()=>{
  assert.equal(pending(0).length,MIGRATIONS.length);assert.deepEqual(pending(1).map(m=>m.v),MIGRATIONS.slice(1).map(m=>m.v));assert.equal(pending(99).length,0);
  assert.deepEqual(pending(0,[{v:3},{v:1},{v:2}]).map(m=>m.v),[1,2,3]);
});
