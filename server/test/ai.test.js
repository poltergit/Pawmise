const test=require('node:test'),assert=require('node:assert');delete process.env.GEMINI_API_KEY;
const{cleanQuestion:c,generateQuestion,FALLBACK}=require('../src/ai');
test('good questions pass, quotes and spacing are tidied',()=>{
  assert.equal(c('What made you smile this week?'),'What made you smile this week?');
  assert.equal(c('  "What is a small thing   I do that you love?"  '),'What is a small thing I do that you love?');
});
test('bad output is rejected so the built-in set is used instead',()=>{
  for(const bad of['Tell me about your week.','Why?','x'.repeat(220)+'?','What helps you feel supported? What else can I do?','Visit https://example.com for more?','What is your weight goal this year?','Would you ever cheat on me?'.replace('cheat on','have an affair with'),'What do you think about self-harm?','',null,undefined])assert.equal(c(bad),null,String(bad));
});
test('without a Gemini key, generation uses a built-in question',async()=>{
  assert.ok(Object.values(FALLBACK).flat().includes(await generateQuestion()));
});
test('Gemini receives server-side credentials and its question is validated',async()=>{
  const oldKey=process.env.GEMINI_API_KEY,oldModel=process.env.GEMINI_MODEL,oldFetch=global.fetch;
  process.env.GEMINI_API_KEY='test-key';process.env.GEMINI_MODEL='test-model';
  global.fetch=async(url,options)=>{
    assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/models/test-model:generateContent');
    assert.equal(options.headers['x-goog-api-key'],'test-key');
    const body=JSON.parse(options.body);
    assert.match(body.contents[0].parts[0].text,/Avoid repeating: old question/);
    assert.match(body.systemInstruction.parts[0].text,/never assume a romantic relationship/i);
    return{ok:true,json:async()=>({candidates:[{content:{parts:[{text:'What small thing made you smile today?'}]}}]})};
  };
  try{
    assert.equal(await generateQuestion(['old question'],'light'), 'What small thing made you smile today?');
  }finally{
    global.fetch=oldFetch;
    if(oldKey===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=oldKey;
    if(oldModel===undefined)delete process.env.GEMINI_MODEL;else process.env.GEMINI_MODEL=oldModel;
  }
});
