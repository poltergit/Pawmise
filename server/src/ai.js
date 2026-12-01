const FALLBACK={
  light:["What made you smile this week?","What small thing do I do that you appreciate?","If we had a free Saturday, what would we do?","What snack or song reminds you of a good time together?","What's something silly we should try together?","What's a small win you had today?"],
  deep:["What did I do this week that helped you feel supported?","Which memory of us makes you smile most?","What's something small you'd like us to do more often?","What would you love for us to experience together this year?","What's the best part of an ordinary day for you?","What's something on your mind you'd like me to understand?"]
};
const TONE={light:'Keep it playful and low-stakes.',deep:'Make it thoughtful and a little vulnerable, never accusatory.'};
// What the AI is allowed to hand to a couple: one clean question, no links, nothing from the off-limits list. Anything else falls back to the built-in set.
const OFF_LIMITS=/\b(sex|sexual|naked|nude|porn|kill|murder|suicid(e|al)|self[- ]?harm|hurt yourself|rape|abuse|violence|drugs?|addiction|affair|divorce|weight|password|ex[- ]?(boyfriend|girlfriend|wife|husband)|cheat(ed|ing)? on)\b/i;
const cleanQuestion=t=>{
  const s=String(t||'').replace(/^["'\u201c\u201d\s]+|["'\u201c\u201d\s]+$/g,'').replace(/\s+/g,' ');
  return s.endsWith('?')&&!s.slice(0,-1).includes('?')&&s.length>=15&&s.length<=200&&!/https?:|www\./i.test(s)&&!OFF_LIMITS.test(s)?s:null;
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
          systemInstruction:{parts:[{text:'Write one warm, specific question two people can answer separately to learn about each other and strengthen their connection. They may be partners, friends, or family; never assume a romantic relationship. Max 20 words. Output only the question. '+(TONE[cat]||TONE.deep)}]},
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
