require('dotenv').config();
<<<<<<< HEAD
const mongoose=require('mongoose');
for(const k of['MONGODB_URI','SESSION_SECRET'])if(!process.env[k]){console.error('missing env '+k+'\nDid you create server/.env? (Windows: copy .env.example .env). Run "npm run doctor" for a full check.');process.exit(1)}
if(process.env.SESSION_SECRET.length<32){console.error('SESSION_SECRET must be 32+ chars (npm run secret)');process.exit(1)}
const app=require('./app');
const{User,RegistrationCount}=require('./models');
mongoose.connect(process.env.MONGODB_URI).then(async()=>{
  await require('./migrate').migrate();
  try{await RegistrationCount.updateOne({_id:'test-accounts'},{$setOnInsert:{count:await User.countDocuments()}},{upsert:true})}
  catch(e){if(e.code!==11000)throw e}
  app.listen(process.env.PORT||8787,()=>{console.log('pawmise api up');require('./reminders').start()});
}).catch(e=>{console.error(e.message);process.exit(1)});
=======
const express=require('express'),cors=require('cors'),helmet=require('helmet'),rate=require('express-rate-limit'),crypto=require('crypto'),mongoose=require('mongoose');
const app=express();
const keyA=process.env.PAWMISE_KEY_A||'',keyB=process.env.PAWMISE_KEY_B||'';
if(!process.env.MONGODB_URI){console.error('MONGODB_URI is required');process.exit(1)}
if(keyA.length<16||keyB.length<16){console.error('PAWMISE_KEY_A and PAWMISE_KEY_B must each be at least 16 characters');process.exit(1)}
if(keyA===keyB){console.error('PAWMISE_KEY_A and PAWMISE_KEY_B must be different');process.exit(1)}
app.set('trust proxy',1);
const allowedOrigins=(process.env.ALLOWED_ORIGIN||'').split(',').map(s=>s.trim()).filter(Boolean);
app.use(helmet(),express.json({limit:'10kb'}),cors({
  origin:(origin,done)=>{
    if(!origin||allowedOrigins.includes(origin))return done(null,true);
    done(null,false);
  },
  allowedHeaders:['content-type','x-pawmise-key']
}));
app.get('/health',(_,res)=>res.json({ok:mongoose.connection.readyState===1}));
app.use('/api',rate({windowMs:6e4,limit:60}));
// per-partner passcodes, constant-time compare; the key decides who you are (req.slot). Fails closed if unset.
const same=(x,y)=>{const a=Buffer.from(x),b=Buffer.from(y);return b.length>0&&a.length===b.length&&crypto.timingSafeEqual(a,b)};
app.use('/api',(q,s,n)=>{
  const k=String(q.get('x-pawmise-key')||''),i=[keyA,keyB].findIndex(v=>same(k,v));
  if(i<0)return s.status(401).json({error:'unauthorized'});
  q.slot=i;n();
});
app.use('/api',require('./routes'));
app.use((e,q,s,n)=>{console.error(e.message);s.status(e.name==='CastError'?400:500).json({error:'error'})});
mongoose.connect(process.env.MONGODB_URI).then(()=>app.listen(process.env.PORT||8787,()=>console.log('pawmise api up'))).catch(e=>{
  if(e.code===8000)console.error('MongoDB authentication failed. Check MONGODB_URI username/password and Atlas database user permissions.');
  else if(e.name==='MongoServerSelectionError')console.error('MongoDB is unreachable. Check the cluster status and Atlas Network Access IP allowlist.');
  else console.error('MongoDB connection failed:',e.message);
  process.exit(1);
});
>>>>>>> origin/main
