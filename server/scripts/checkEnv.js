// Pure checks so the same rules power `npm run doctor` and the tests. Returns [{level:'ok'|'warn'|'error',key,msg}].
function checkEnv(env){
  const out=[],add=(level,key,msg)=>out.push({level,key,msg});
  const v=k=>String(env[k]||'').trim();
  // MongoDB
  if(!v('MONGODB_URI'))add('error','MONGODB_URI','not set. Local MongoDB: mongodb://127.0.0.1:27017/pawmise');
  else if(!/^mongodb(\+srv)?:\/\//.test(v('MONGODB_URI')))add('error','MONGODB_URI','must start with mongodb:// or mongodb+srv://');
  else if(/USER:PASS|<password>|<db_password>/i.test(v('MONGODB_URI')))add('error','MONGODB_URI','still has the placeholder password: paste your real connection string');
  else add('ok','MONGODB_URI','set');
  // session secret
  if(!v('SESSION_SECRET'))add('error','SESSION_SECRET','not set. Run: npm run secret');
  else if(v('SESSION_SECRET').length<32)add('error','SESSION_SECRET','too short (need 32+ characters). Run: npm run secret');
  else add('ok','SESSION_SECRET','set');
  // CORS origin
  const origins=v('ALLOWED_ORIGIN').split(',').map(s=>s.trim()).filter(Boolean);
  if(!origins.length)add('error','ALLOWED_ORIGIN','not set. Locally use http://localhost:3000 (the browser will be blocked otherwise)');
  else if(origins.some(o=>!/^https?:\/\//.test(o)||o.endsWith('/')))add('error','ALLOWED_ORIGIN','each origin must start with http(s):// and have no trailing slash');
  else if(origins.some(o=>/your-site\.netlify\.app/.test(o)))add('warn','ALLOWED_ORIGIN','still lists the placeholder netlify URL (fine for local testing)');
  else add('ok','ALLOWED_ORIGIN',origins.join(', '));
  // optional
  v('GEMINI_API_KEY')?add('ok','GEMINI_API_KEY','set: questions will be AI-written'):add('warn','GEMINI_API_KEY','not set (optional): questions use the built-in set');
  const pub=v('VAPID_PUBLIC'),pri=v('VAPID_PRIVATE');
  if(pub&&pri)add('ok','VAPID','set: push enabled');
  else if(pub||pri)add('error','VAPID','set both VAPID_PUBLIC and VAPID_PRIVATE, or neither');
  else add('warn','VAPID','not set (optional): push notifications are off');
  return out;
}
module.exports={checkEnv};
