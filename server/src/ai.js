<<<<<<< HEAD
const FALLBACK={
  light:["What made you smile this week?","What tiny thing do I do that you secretly love?","If we had a free Saturday, what would you pick?","What snack or song reminds you of me?","What's something silly we should do together?","What's a small win you had today?"],
  deep:["What did I do this week that made you feel most loved?","Which memory of us do you replay the most?","What's something small you wish we did more often?","Where should we be, together, a year from now?","What's the best part of an ordinary day with me?","What's a worry you'd like me to know about?"]
};
const TONE={light:'Keep it playful and low-stakes.',deep:'Make it thoughtful and a little vulnerable, never accusatory.'};
// What the AI is allowed to hand to a couple: one clean question, no links, nothing from the off-limits list. Anything else falls back to the built-in set.
const OFF_LIMITS=/\b(sex|sexual|naked|nude|porn|kill|suicide|abuse|drugs?|affair|divorce|weight|password|ex[- ]?(boyfriend|girlfriend|wife|husband)|cheat(ed|ing)? on)\b/i;
const cleanQuestion=t=>{
  const s=String(t||'').replace(/^["'\u201c\u201d\s]+|["'\u201c\u201d\s]+$/g,'').replace(/\s+/g,' ');
  return s.endsWith('?')&&s.length>=15&&s.length<=200&&!/https?:|www\./i.test(s)&&!OFF_LIMITS.test(s)?s:null;
};
// The Gemini key only ever exists here, server-side. taste = this couple's own thumbed-up/down past QUESTIONS (never their answers).
async function generateQuestion(avoid=[],cat='deep',taste={}){
  const key=process.env.GEMINI_API_KEY;
  if(key){
    try{
      const liked=(taste.liked||[]).join(' | '),dis=(taste.disliked||[]).join(' | ');
      const model=process.env.GEMINI_MODEL||'gemini-3.8-flash';
      const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal:AbortSignal.timeout(10000),
        headers:{'content-type':'application/json','x-goog-api-key':key},
        body:JSON.stringify({
          systemInstruction:{parts:[{text:'Write one warm, specific question a couple answers separately to get to know each other better. Max 20 words. Output only the question. '+(TONE[cat]||TONE.deep)}]},
          contents:[{parts:[{text:'Avoid repeating: '+(avoid.join(' | ')||'none')+(liked?'\nThey liked questions like: '+liked:'')+(dis?'\nThey disliked questions like: '+dis:'')}]}],
          generationConfig:{maxOutputTokens:100}
        })});
      if(!r.ok)throw new Error('gemini '+r.status);
      const t=(await r.json()).candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();
      const ok=cleanQuestion(t);if(ok)return ok;console.error('ai fallback: output failed the checks');
    }catch(e){console.error('ai fallback:',e.message)}
  }
  const pool=FALLBACK[cat]||FALLBACK.deep,left=pool.filter(f=>!avoid.includes(f));
  return (left.length?left:pool)[Math.random()*(left.length||pool.length)|0];
}
module.exports={generateQuestion,FALLBACK,cleanQuestion};
=======
const FALLBACK=["What did I do this week that made you feel most loved?","Which memory of us do you replay the most?","What's something small you wish we did more often?","Where should we be, together, a year from now?","What's the best part of an ordinary day with me?","What's something new we should try together?"];
// The Anthropic key only ever exists here, server-side.
async function generateQuestion(avoid=[],category='balanced'){
  const key=process.env.ANTHROPIC_API_KEY;
  if(key){
    try{
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(10000),
        headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},
        body:JSON.stringify({model:process.env.ANTHROPIC_MODEL||'claude-haiku-4-5',max_tokens:100,
          system:`Write one warm, specific ${category==='balanced'?'':category+' '}question a couple answers separately to get to know each other better. Max 20 words. Output only the question.`,
          messages:[{role:'user',content:'Avoid repeating: '+(avoid.join(' | ')||'none')}]})});
      if(!r.ok)throw new Error('anthropic '+r.status);
      const t=(await r.json()).content?.find(b=>b.type==='text')?.text?.trim();
      if(t)return t.slice(0,200);
    }catch(e){console.error('ai fallback:',e.message)}
  }
  const left=FALLBACK.filter(f=>!avoid.includes(f));
  return (left.length?left:FALLBACK)[Math.random()*(left.length||FALLBACK.length)|0];
}
module.exports={generateQuestion};
>>>>>>> origin/main
