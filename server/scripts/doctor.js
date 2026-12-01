// npm run doctor : checks .env and the database connection, and says how to fix what is wrong.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
if(process.argv.includes('--secret')){console.log(crypto.randomBytes(32).toString('hex'));process.exit(0)}
const root=path.join(__dirname,'..'),envFile=path.join(root,'.env'),mark={ok:'[ ok ]',warn:'[warn]',error:'[FAIL]'};
(async()=>{
  const major=+process.versions.node.split('.')[0];
  console.log(major>=18?`[ ok ] Node ${process.versions.node}`:`[FAIL] Node ${process.versions.node}: need 18 or newer (https://nodejs.org, LTS)`);
  if(!fs.existsSync(envFile)){
    console.log('[FAIL] server/.env does not exist.');
    console.log(fs.existsSync(envFile+'.txt')?'       It is named ".env.txt". Rename it:  ren .env.txt .env':'       Create it from the template:\n         Windows:  copy .env.example .env\n         Mac/Linux: cp .env.example .env');
    process.exit(1);
  }
  require('dotenv').config({path:envFile});
  const res=require('./checkEnv').checkEnv(process.env);
  for(const r of res)console.log(`${mark[r.level]} ${r.key}: ${r.msg}`);
  let errors=res.filter(r=>r.level==='error').length+(major>=18?0:1);
  if(!res.some(r=>r.key==='MONGODB_URI'&&r.level==='error')){
    try{
      const m=require('mongoose');await m.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000});await m.disconnect();
      console.log('[ ok ] MongoDB: connected');
    }catch(e){
      errors++;console.log('[FAIL] MongoDB: could not connect ('+e.message.split('\n')[0]+')');
      console.log('       Local: is MongoDB/Docker running?  Atlas: add your IP under Network Access and check the user/password.');
    }
  }
  console.log(errors?`\n${errors} problem(s) to fix, then run this again.`:'\nAll good. Start the server with: npm run dev');
  process.exit(errors?1:0);
})();
