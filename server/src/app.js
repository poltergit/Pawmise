const express=require('express'),cors=require('cors'),helmet=require('helmet'),rate=require('express-rate-limit'),mongoose=require('mongoose');
const{router:auth,guard}=require('./auth'),app=express(),API=['/api/v1','/api']; // /api stays as an alias so phones holding an older cached app keep working
const{hub}=require('./events');
app.set('trust proxy',1);
const smallJson=express.json({limit:'10kb'}),capsuleJson=express.json({limit:'400kb'});
app.use(helmet(),(q,s,n)=>(((q.method==='POST'&&/^\/api\/(?:v1\/)?capsules\/?$/.test(q.path))||(q.method==='PATCH'&&/^\/api\/(?:v1\/)?capsules\/[^/]+\/?$/.test(q.path)))?capsuleJson:smallJson)(q,s,n),cors({origin:(process.env.ALLOWED_ORIGIN||'').split(',').map(s=>s.trim()),allowedHeaders:['content-type','authorization']}));
app.get(['/health','/api/v1/health'],(q,s)=>s.json({ok:true,db:mongoose.connection.readyState===1})); // for uptime pings; no login, no data
app.use(API,rate({windowMs:6e4,limit:60}));
app.use(API.map(p=>p+'/auth'),auth);
app.use(API,guard,(q,s,n)=>{
  if(!['GET','HEAD','OPTIONS'].includes(q.method)){
    const originalCouple=String(q.cid);
    s.once('finish',()=>{
      if(s.statusCode<200||s.statusCode>=300)return;
      hub.publish(originalCouple,q.sessionId);
      const currentCouple=String(q.cid);
      if(currentCouple!==originalCouple)hub.publish(currentCouple,q.sessionId);
    });
  }
  n();
},require('./routes'));
app.use((e,q,s,n)=>{console.error(e.message);const status=e.status===413?413:e.name==='CastError'?400:500;s.status(status).json({error:status===413?'photo is too large; please choose a smaller image':'error'})});
module.exports=app;
