const router=require('express').Router(),rate=require('express-rate-limit');
const{Couple,User,RegistrationCount,Task,Question,Coupon,Redemption,Feedback}=require('./models'),{generateQuestion}=require('./ai'),push=require('./push');
const{parseCapsuleImage,imageDataUrl}=require('./capsule-image');
const{als,curTz,validTz,day,yd,thr,expOf,inviteCode,normCode,COSMETICS,canWear,daysBetween,okDate,weekKey,goalOf,datesOf,GOAL_BONUS,achievementsOf,pickCat,MOODS,moodView,capsulesView,capsuleMutable,eraseOpen,inSeason,eventOf,branchOf,NOTIFY_TYPES,PACKS}=require('./logic');
const aiLimit=rate({windowMs:36e5,limit:10,keyGenerator:q=>String(q.cid)}); // shared by skip + next: caps AI spend per couple
const inviteLimit=rate({windowMs:36e5,limit:5,keyGenerator:q=>String(q.user._id)});
const OFF=(process.env.FLAGS_OFF||'').split(',').map(x=>x.trim()).filter(Boolean); // feature flags: FLAGS_OFF=capsules,mood,bucket
const gate=name=>(q,s,n)=>OFF.includes(name)?s.status(404).json({error:'that feature is switched off'}):n();
const w=f=>(q,s,n)=>f(q,s,n).catch(n);
const DEFAULTS=[['Clean together',20],['Win a duo match',30],['Evening walk',15],['Cook dinner together',25]];
const COUPONS=[['Movie night: your pick',150],['Breakfast in bed',200],['Skip one chore',120],['Mystery stash',300]];
const couple=cid=>Couple.findById(cid);
const gain=async(cid,n)=>{ // fully atomic: two phones at once can't lose EXP; EXP also feeds the spendable wallet
  let c=await Couple.findByIdAndUpdate(cid,{$inc:{'pet.exp':n,wallet:n}},{new:true});
  while(c.pet.exp>=thr(c.pet.level)){
    const l=c.pet.level;
    c=await Couple.findOneAndUpdate({_id:cid,'pet.level':l,'pet.exp':{$gte:thr(l)}},{$inc:{'pet.exp':-thr(l),'pet.level':1}},{new:true})||await couple(cid);
  }
  if(c.pet.level>=6&&!c.branch)await Couple.updateOne({_id:cid,branch:{$exists:false}},{branch:branchOf(c.tally||{})}); // locks in at level 6
};
const recent=async cid=>(await Question.find({cid}).sort({createdAt:-1}).limit(8)).map(x=>x.prompt);
// what this couple liked / disliked, from thumbs on their own past questions (never their answers)
const taste=async cid=>{const l=await Question.find({cid,ratings:{$exists:true}}).sort({createdAt:-1}).limit(30);return{liked:l.filter(x=>x.ratings.some(r=>r>0)&&!x.ratings.some(r=>r<0)).map(x=>x.prompt).slice(0,4),disliked:l.filter(x=>x.ratings.some(r=>r<0)).map(x=>x.prompt).slice(0,4)}};
const gen=async cid=>{const c=await couple(cid),cat=pickCat(c.qmode);return{cat,prompt:await generateQuestion(await recent(cid),cat,await taste(cid))}};
const first=async cid=>{const d=day();return(await Question.findOne({cid,day:d,seq:0}))||gen(cid).then(g=>Question.findOneAndUpdate({cid,day:d,seq:0},{$setOnInsert:g},{upsert:true,new:true})).catch(()=>Question.findOne({cid,day:d,seq:0}))};
const fresh=async cid=>{const d=day();try{const g=await gen(cid);return await Question.create({cid,day:d,seq:await Question.countDocuments({cid,day:d}),...g})}catch(e){return Question.findOne({cid,day:d}).sort({createdAt:-1})}};
const question=async cid=>(await Question.findOne({cid,day:day()}).sort({createdAt:-1}))||first(cid);
const ping=(q,msg,type)=>couple(q.cid).then(c=>push.notify(q.cid,q.slot,c.names[q.slot]+' '+msg,type,c.tz)).catch(()=>{});
// weekly shared goal: every finished task counts; hitting the target pays out once per week (atomic claim)
const bumpGoal=async cid=>{
  const wk=weekKey(day());
  await Couple.updateOne({_id:cid,'goal.week':{$ne:wk}},{$set:{'goal.week':wk,'goal.done':0,'goal.claimed':false}});
  const c=await Couple.findByIdAndUpdate(cid,{$inc:{'goal.done':1,'tally.tasks':1}},{new:true});
  if(c.goal.done>=(c.goal.target||7)&&(await Couple.updateOne({_id:cid,'goal.week':wk,'goal.claimed':{$ne:true}},{$set:{'goal.claimed':true},$inc:{goalsWon:1}})).modifiedCount){await gain(cid,GOAL_BONUS);await Couple.updateOne({_id:cid},{$inc:{sparks:5}});return true}
  return false;
};
const freshCouple=async(u,tz)=>{const c=await Couple.create({names:[u.name,'Partner'],tz});await User.updateOne({_id:u._id},{coupleId:c._id,slot:0});return c};
// wipes everything the two of you made together; accounts and the pairing stay
const eraseCouple=async cid=>{
  await Promise.all([Task,Question,Coupon,Redemption].map(M=>M.deleteMany({cid})));
  await Couple.updateOne({_id:cid},{$set:{'pet.level':1,'pet.exp':0,'pet.name':'Otto','pet.seed':Math.random()*1e9|0,streak:0,wallet:0,seeded:false,bestStreak:0,goalsWon:0,lastActive:'',bonusDay:'',moodBonusDay:'',bucket:[],capsules:[],milestones:[],owned:[],tally:{tasks:0,talks:0,dreams:0}},$unset:{branch:1,together:1,mood:1,worn:1,goal:1,invite:1,nudge:1,erase:1}});
};
const wipe=async cid=>{await Promise.all([Task,Question,Coupon,Redemption,Feedback,push.Sub].map(M=>M.deleteMany({cid})));await Couple.deleteOne({_id:cid})};

async function state(q){
  const cid=q.cid,d=day(),c=await Couple.findById(cid).select('-capsules.image'),usr=await User.findById(q.user._id),pu=await User.findOne({coupleId:cid,slot:1-q.slot});
  if(!usr.seenAt||Date.now()-usr.seenAt>6e4)User.updateOne({_id:usr._id},{seenAt:new Date()}).catch(()=>{}); // presence heartbeat, at most once a minute
  if((await Couple.updateOne({_id:cid,seeded:{$ne:true}},{seeded:true})).modifiedCount){
    await Task.insertMany(DEFAULTS.map(([label,exp])=>({cid,label,exp})));
    await Coupon.insertMany(COUPONS.map(([label,cost])=>({cid,label,cost})));
  }
  if(c.streak&&c.lastActive!==d&&c.lastActive!==yd()){c.streak=0;await c.save()}
  const[qq,tasks,coupons,stash,members]=await Promise.all([question(cid),Task.find({cid}).sort({_id:1}),Coupon.find({cid}).sort({cost:1}),Redemption.find({cid}).sort({createdAt:-1}).limit(20),User.countDocuments({coupleId:cid})]),o=c.toObject();
  return{
    me:q.slot,qmode:o.qmode||'mixed',tz:c.tz||process.env.APP_TZ||'Asia/Manila',settings:{remind:{on:!!(usr.remind&&usr.remind.on),hour:usr.remind&&usr.remind.hour!=null?usr.remind.hour:20},notify:{off:usr.notifyOff||[],quiet:usr.quiet&&usr.quiet.from!=null?{on:!!usr.quiet.on,from:usr.quiet.from,to:usr.quiet.to}:{on:false,from:22,to:8},types:NOTIFY_TYPES}},solo:members<2,off:OFF,onboarded:!!o.packChosen,packs:o.packChosen?[]:PACKS.map(p=>({id:p.id,label:p.label,tasks:p.tasks.map(t=>t[0])})),branch:o.branch||null,event:eventOf(d),erase:eraseOpen(o.erase)?{by:o.erase.by,leave:!!o.erase.leave}:null,presence:{on:!!usr.presence,partner:usr.presence&&pu&&pu.presence&&pu.seenAt?pu.seenAt:null},nudge:o.nudge&&o.nudge.from!==q.slot?{from:o.nudge.from,at:o.nudge.at}:null,invite:o.invite&&o.invite.exp>new Date()?{code:o.invite.code,exp:o.invite.exp}:null,
    pet:{...o.pet,next:thr(o.pet.level)},wallet:o.wallet,sparks:o.sparks||0,dates:datesOf(o,d),mood:moodView(o.mood,d),moods:MOODS,capsules:capsulesView(o.capsules,d,q.slot),bucket:(o.bucket||[]).map(b=>({id:String(b._id),label:b.label,done:!!b.done,by:b.by==null?-1:b.by})),goal:goalOf(o,d),today:d,away:c.lastActive?daysBetween(c.lastActive,d):0,cosmetics:COSMETICS.map(x=>({...x,owned:(o.owned||[]).includes(x.id)})).filter(x=>x.owned||inSeason(x.season,d)),worn:o.worn||{},
    coupons:coupons.map(x=>({id:x.id,label:x.label,cost:x.cost,custom:x.custom,from:x.from})),
    stash:stash.map(x=>({id:x.id,label:x.label,used:!!x.usedAt})),
    names:o.names,streak:o.streak,
    tasks:tasks.map(t=>({id:t.id,label:t.label,exp:t.exp,custom:t.custom,done:t.doneDay===d,by:t.doneBy})),
    // answers are only sent once revealed: the blind reveal is enforced server-side
    q:{id:String(qq._id),prompt:qq.prompt,cat:qq.cat||'deep',rate:qq.ratings||[0,0],canSkip:!qq.revealed&&qq.answers.every(a=>!a.sealed),l:qq.answers.map(a=>!!a.sealed),rev:qq.revealed,s:qq.revealed?qq.answers.map(a=>a.text):['',''],
      g:qq.revealed?qq.answers.map(a=>a.guess||''):['',''],v:qq.revealed?qq.answers.map(a=>a.verdict==null?-1:a.verdict):[-1,-1]}
  };
}
const send=async(q,s)=>s.json(await state(q));

router.get('/state',w(async(q,s)=>send(q,s)));

// ---- pairing: A invites with a one-time code, B creates an account and joins
router.post('/invite',inviteLimit,w(async(q,s)=>{
  if(await User.countDocuments({coupleId:q.cid})>1)return s.status(409).json({error:'already paired'});
  await Couple.updateOne({_id:q.cid},{invite:{code:inviteCode(),exp:new Date(Date.now()+48*36e5)}});send(q,s);
}));
router.post('/join',rate({windowMs:36e5,limit:10,keyGenerator:q=>String(q.user._id)}),w(async(q,s)=>{
  const code=normCode(q.body.code);
  if(code.length!==8)return s.status(400).json({error:'that code looks wrong'});
  if(await User.countDocuments({coupleId:q.cid})>1)return s.status(409).json({error:'you are already paired'});
  // single-use and atomic: the first person to claim it wins
  const c=await Couple.findOneAndUpdate({'invite.code':code,'invite.exp':{$gt:new Date()},_id:{$ne:q.cid}},{$unset:{invite:1}},{new:true});
  if(!c)return s.status(404).json({error:'invalid or expired code'});
  const m=await User.find({coupleId:c._id});
  if(m.length!==1)return s.status(409).json({error:'that couple is full'});
  const slot=m[0].slot===0?1:0,old=q.cid;
  await User.updateOne({_id:q.user._id},{coupleId:c._id,slot});
  await Couple.updateOne({_id:c._id},{$set:{['names.'+slot]:q.user.name}});
  await wipe(old); // their empty solo couple
  q.cid=c._id;q.slot=slot;const st=als.getStore();if(st)st.tz=c.tz;send(q,s);
}));
// leaving: you get a fresh solo couple; your partner keeps the shared pet and history and stops seeing your name
router.post('/unpair',w(async(q,s)=>{
  if(await User.countDocuments({coupleId:q.cid})<2)return s.status(409).json({error:'you are not paired'});
  const old=q.cid,slot=q.slot,c=await Couple.create({names:[q.user.name,'Partner'],tz:curTz()});
  await User.updateOne({_id:q.user._id},{coupleId:c._id,slot:0});
  await Couple.updateOne({_id:old},{$set:{['names.'+slot]:'Partner'},$unset:{invite:1,nudge:1}});
  await push.Sub.deleteMany({cid:old,slot});
  q.cid=c._id;q.slot=0;send(q,s);
}));
router.delete('/account',w(async(q,s)=>{
  const removed=await User.deleteOne({_id:q.user._id});
  if(removed.deletedCount)await RegistrationCount.updateOne({_id:'test-accounts',count:{$gt:0}},{$inc:{count:-1}});
  await push.Sub.deleteMany({cid:q.cid,slot:q.slot});await Feedback.deleteMany({uid:q.user._id});
  if(!await User.countDocuments({coupleId:q.cid}))await wipe(q.cid); // last one out erases the couple's data
  s.json({ok:1});
}));

// ---- tasks
router.post('/tasks',w(async(q,s)=>{
  const label=String(q.body.label||'').trim().slice(0,32);
  if(!label)return s.status(400).json({error:'label'});
  await Task.create({cid:q.cid,label,exp:expOf(q.body.exp),custom:true});send(q,s);
}));
router.patch('/tasks/:id',w(async(q,s)=>{
  const u={},label=String(q.body.label||'').trim().slice(0,32);
  if(label)u.label=label;if(q.body.exp!=null)u.exp=expOf(q.body.exp);
  await Task.updateOne({_id:q.params.id,cid:q.cid,doneDay:{$ne:day()}},u);send(q,s); // finished tasks are locked
}));
router.delete('/tasks/:id',w(async(q,s)=>{await Task.deleteOne({_id:q.params.id,cid:q.cid});send(q,s)}));
router.post('/tasks/:id/complete',w(async(q,s)=>{
  const d=day(),t=await Task.findOneAndUpdate({_id:q.params.id,cid:q.cid,doneDay:{$ne:d}},{doneDay:d,doneBy:q.slot}); // atomic: no double EXP
  if(t){
    await Couple.updateOne({_id:q.cid,lastActive:{$ne:d}},[{$set:{streak:{$cond:[{$eq:['$lastActive',yd()]},{$add:['$streak',1]},1]},lastActive:d}},{$set:{bestStreak:{$max:[{$ifNull:['$bestStreak',0]},'$streak']}}}]);
    await gain(q.cid,t.exp);ping(q,'finished "'+t.label+'"','task');
    if(await bumpGoal(q.cid))ping(q,"completed this week's goal",'goal');
  }
  send(q,s);
}));

// ---- questions
router.post('/question/answer',w(async(q,s)=>{
  const text=String(q.body.text||'').trim().slice(0,280),guess=String(q.body.guess||'').trim().slice(0,280);
  if(!text)return s.status(400).json({error:'bad'});
  const qq=await question(q.cid);
  await Question.updateOne({_id:qq._id,revealed:false,['answers.'+q.slot+'.sealed']:{$ne:true}},{$set:{['answers.'+q.slot]:{text,guess,sealed:true,verdict:-1}}}); // a guess stays hidden until the reveal, like the answer
  ping(q,'sealed an answer','seal');send(q,s);
}));
router.post('/question/reveal',w(async(q,s)=>{
  const qq=await question(q.cid);
  if(!qq.revealed&&qq.answers.every(a=>a.sealed)){
    qq.revealed=true;await qq.save();await Couple.updateOne({_id:q.cid},{$inc:{'tally.talks':1}});
    if((await Couple.updateOne({_id:q.cid,bonusDay:{$ne:day()}},{bonusDay:day()})).modifiedCount)await gain(q.cid,25);
    ping(q,'broke the seals, go read','seal');
  }
  send(q,s);
}));
// AI call: capped at 10/hour per couple so one account can't run up the bill
router.post('/question/next',aiLimit,w(async(q,s)=>{if((await question(q.cid)).revealed)await fresh(q.cid);send(q,s)}));

// guess-my-answer: after the reveal, the answerer judges their partner's guess. Once each, +10 EXP for a bullseye.
router.post('/question/judge',w(async(q,s)=>{
  const v=+q.body.v;if(![0,1,2].includes(v))return s.status(400).json({error:'bad'});
  const qq=await question(q.cid),other=1-q.slot;
  const r=await Question.updateOne({_id:qq._id,revealed:true,['answers.'+q.slot+'.verdict']:-1,['answers.'+other+'.guess']:{$exists:true,$ne:''}},{$set:{['answers.'+q.slot+'.verdict']:v}});
  if(r.modifiedCount&&v===2)await gain(q.cid,10);
  send(q,s);
}));
// thinking-of-you boop: shows on their pet and pings their phone
router.post('/nudge',rate({windowMs:36e5,limit:20,keyGenerator:q=>String(q.user._id)}),w(async(q,s)=>{
  if(await User.countDocuments({coupleId:q.cid})<2)return s.status(409).json({error:'invite your person first'});
  await Couple.updateOne({_id:q.cid},{nudge:{from:q.slot,at:new Date()}});ping(q,'is thinking of you','boop');send(q,s);
}));
// day boundary (per couple) and your own evening streak reminder
router.post('/settings',w(async(q,s)=>{
  const b=q.body;
  if(['light','mixed','deep'].includes(b.qmode))await Couple.updateOne({_id:q.cid},{qmode:b.qmode});
  if(typeof b.presence==='boolean')await User.updateOne({_id:q.user._id},{presence:b.presence});
  if(b.notify){
    const set={notifyOff:(b.notify.off||[]).filter(t=>NOTIFY_TYPES.includes(t))},qt=b.notify.quiet;
    if(qt){const f=Math.round(+qt.from),t2=Math.round(+qt.to);if(f>=0&&f<=23&&t2>=0&&t2<=23)set.quiet={on:!!qt.on,from:f,to:t2}}
    await User.updateOne({_id:q.user._id},set);
  }
  if(validTz(b.tz)){await Couple.updateOne({_id:q.cid},{tz:b.tz});const st=als.getStore();if(st)st.tz=b.tz}
  if(b.remind){const hour=Math.round(+b.remind.hour);if(hour>=0&&hour<=23)await User.updateOne({_id:q.user._id},{remind:{on:!!b.remind.on,hour}})}
  send(q,s);
}));
// ---- wardrobe
router.post('/cosmetics/:id/buy',w(async(q,s)=>{
  const it=COSMETICS.find(c=>c.id===q.params.id);
  if(!it)return s.status(404).json({error:'no such item'});
  if(!inSeason(it.season,day()))return s.status(409).json({error:'that one is out of season'});
  // atomic: must afford it and not already own it; wears it straight away
  const f=it.cur==='sparks'?'sparks':'wallet',c=await Couple.findOneAndUpdate({_id:q.cid,[f]:{$gte:it.cost},owned:{$ne:it.id}},{$inc:{[f]:-it.cost},$push:{owned:it.id},$set:{['worn.'+it.slot]:it.id}});
  if(!c){const own=((await couple(q.cid)).owned||[]).includes(it.id);return s.status(own?409:402).json({error:own?'you already own that':'not enough '+(f==='sparks'?'sparks':'exp')})}
  ping(q,'bought "'+it.label+'" for the pet','shop');send(q,s);
}));
router.post('/cosmetics/wear',w(async(q,s)=>{
  const slot=q.body.slot,id=q.body.id==null?null:String(q.body.id),c=await couple(q.cid);
  if(!canWear(c.owned||[],slot,id))return s.status(400).json({error:'cannot wear that'});
  await Couple.updateOne({_id:q.cid},{$set:{['worn.'+slot]:id}});send(q,s);
}));
// ---- question settings: skip (only while nothing is sealed), thumbs
router.post('/question/skip',aiLimit,w(async(q,s)=>{
  const qq=await question(q.cid);
  if(!qq.revealed&&qq.answers.every(a=>!a.sealed))await fresh(q.cid); // nothing sealed yet, so nothing is thrown away
  send(q,s);
}));
router.post('/question/rate',w(async(q,s)=>{
  const v=+q.body.v;if(![-1,0,1].includes(v))return s.status(400).json({error:'bad'});
  await Question.updateOne({_id:(await question(q.cid))._id},{$set:{['ratings.'+q.slot]:v}});send(q,s);
}));
// ---- bucket list: ticking one off is permanent and pays +20 EXP once, so it can't be farmed
router.post('/bucket',gate('bucket'),w(async(q,s)=>{
  const label=String(q.body.label||'').trim().slice(0,40);
  if(!label)return s.status(400).json({error:'name it first'});
  if(((await couple(q.cid)).bucket||[]).length>=30)return s.status(409).json({error:'30 dreams is plenty'});
  await Couple.updateOne({_id:q.cid},{$push:{bucket:{label}}});send(q,s);
}));
router.post('/bucket/:id/done',gate('bucket'),w(async(q,s)=>{
  const r=await Couple.updateOne({_id:q.cid,bucket:{$elemMatch:{_id:q.params.id,done:{$ne:true}}}},{$set:{'bucket.$.done':true,'bucket.$.by':q.slot}});
  if(r.modifiedCount){await Couple.updateOne({_id:q.cid},{$inc:{'tally.dreams':1}});await gain(q.cid,20);ping(q,'ticked something off the bucket list','bucket')}
  send(q,s);
}));
router.delete('/bucket/:id',w(async(q,s)=>{await Couple.updateOne({_id:q.cid},{$pull:{bucket:{_id:q.params.id,done:{$ne:true}}}});send(q,s)}));
// ---- mood check-in: one per person per day, hidden until both are in; +10 EXP once a day when both have
router.post('/mood',gate('mood'),w(async(q,s)=>{
  const v=String(q.body.v||''),note=String(q.body.note||'').trim().slice(0,60),d=day();
  if(!MOODS.includes(v))return s.status(400).json({error:'pick a mood'});
  await Couple.updateOne({_id:q.cid,'mood.day':{$ne:d}},{$set:{'mood.day':d,'mood.m':[{set:false},{set:false}]}});
  const r=await Couple.updateOne({_id:q.cid,'mood.day':d,['mood.m.'+q.slot+'.set']:{$ne:true}},{$set:{['mood.m.'+q.slot]:{v,note,set:true}}});
  if(r.modifiedCount){
    ping(q,'checked in','mood');
    if((await Couple.updateOne({_id:q.cid,'mood.day':d,'mood.m.0.set':true,'mood.m.1.set':true,moodBonusDay:{$ne:d}},{moodBonusDay:d})).modifiedCount)await gain(q.cid,10);
  }
  send(q,s);
}));
// ---- time capsules: sealed note to your future selves; text stays server-side until the date
router.post('/capsules',gate('capsules'),w(async(q,s)=>{
  const text=String(q.body.text||'').trim().slice(0,500),date=q.body.date,t=day();
  const photo=parseCapsuleImage(q.body.image);
  if(q.body.image!=null&&photo===false)return s.status(400).json({error:'photo must be a JPEG, PNG or WebP under 250 KB'});
  if((!text&&!photo)||!okDate(date)||date<=t||+date.slice(0,4)-+t.slice(0,4)>5)return s.status(400).json({error:'write a note or attach a photo, and pick a future date (within 5 years)'});
  const capsule={from:q.slot,text,date};
  if(photo){capsule.image=photo.buffer;capsule.imageType=photo.mime;capsule.hasImage=true}
  const saved=await Couple.updateOne({_id:q.cid,'capsules.19':{$exists:false}},{$push:{capsules:capsule},$inc:{'tally.dreams':1}});
  if(!saved.modifiedCount)return s.status(409).json({error:'20 notes is plenty'});
  send(q,s);
}));
router.patch('/capsules/:id',gate('capsules'),w(async(q,s)=>{
  const text=String(q.body.text||'').trim().slice(0,500),date=q.body.date,t=day(),hasImage=Object.prototype.hasOwnProperty.call(q.body,'image');
  const photo=q.body.image==null?null:parseCapsuleImage(q.body.image);
  if(hasImage&&q.body.image!==null&&photo===false)return s.status(400).json({error:'photo must be a JPEG, PNG or WebP under 250 KB'});
  if(!okDate(date)||date<=t||+date.slice(0,4)-+t.slice(0,4)>5)return s.status(400).json({error:'pick a future date within 5 years'});
  const coupleDoc=await Couple.findOne({_id:q.cid,capsules:{$elemMatch:{_id:q.params.id,from:q.slot,date:{$gt:t}}}}).select('capsules');
  const capsule=coupleDoc&&coupleDoc.capsules.find(x=>String(x._id)===q.params.id);
  if(!capsuleMutable(capsule,q.slot,t))return s.status(409).json({error:'only your unopened capsules can be edited'});
  const retainsImage=!hasImage&&(capsule.hasImage||!!capsule.image),nextHasImage=hasImage?!!photo:!!retainsImage;
  if(!text&&!nextHasImage)return s.status(400).json({error:'write a note or keep a photo'});
  const update={'capsules.$.text':text,'capsules.$.date':date};
  if(hasImage){
    update['capsules.$.image']=photo?photo.buffer:null;
    update['capsules.$.imageType']=photo?photo.mime:null;
    update['capsules.$.hasImage']=!!photo;
  }
  const saved=await Couple.updateOne({_id:q.cid,capsules:{$elemMatch:{_id:q.params.id,from:q.slot,date:{$gt:t}}}},{$set:update});
  if(!saved.matchedCount)return s.status(409).json({error:'only your unopened capsules can be edited'});
  send(q,s);
}));
router.get('/capsules/:id/image',w(async(q,s)=>{
  const c=await Couple.findById(q.cid).select('capsules'),cap=(c&&c.capsules||[]).find(x=>String(x._id)===q.params.id);
  if(!cap||!cap.image||!(cap.date<=day()||cap.from===q.slot))return s.sendStatus(404);
  s.set('Cache-Control','private, no-store').set('X-Content-Type-Options','nosniff').type(cap.imageType||'image/jpeg').send(cap.image);
}));
router.delete('/capsules/:id',gate('capsules'),w(async(q,s)=>{
  const t=day(),deleted=await Couple.updateOne({_id:q.cid},{$pull:{capsules:{_id:q.params.id,from:q.slot,date:{$gt:t}}}});
  if(!deleted.modifiedCount)return s.status(409).json({error:'only your unopened capsules can be deleted'});
  send(q,s);
}));
// ---- erase with consent: either partner asks, the other agrees; alone, you can erase right away
router.post('/erase/request',w(async(q,s)=>{
  if(await User.countDocuments({coupleId:q.cid})<2){await eraseCouple(q.cid);return send(q,s)} // nobody else to consent
  await Couple.updateOne({_id:q.cid},{erase:{by:q.slot,at:new Date(),leave:!!q.body.leave}});
  ping(q,'asked to erase your shared history','erase');send(q,s);
}));
router.post('/erase/agree',w(async(q,s)=>{
  // atomic claim: only the OTHER partner can agree, only while the request is open
  const old=await Couple.findOneAndUpdate({_id:q.cid,'erase.by':1-q.slot,'erase.at':{$gt:new Date(Date.now()-7*864e5)}},{$unset:{erase:1}});
  if(!old)return s.status(409).json({error:'there is no open request'});
  await eraseCouple(q.cid);
  if(old.erase.leave){const u=await User.findOne({coupleId:q.cid,slot:old.erase.by});if(u){await freshCouple(u,curTz());await push.Sub.deleteMany({cid:q.cid,slot:old.erase.by})}}
  send(q,s);
}));
router.post('/erase/cancel',w(async(q,s)=>{await Couple.updateOne({_id:q.cid},{$unset:{erase:1}});send(q,s)})); // withdraw or decline
// ---- client error reports land in the server log (no third party)
router.post('/log',rate({windowMs:36e5,limit:20,keyGenerator:q=>String(q.user._id)}),(q,s)=>{
  console.error('client-error',String(q.user._id),String(q.body.msg||'').slice(0,300),String(q.body.where||'').slice(0,200));s.json({ok:1});
});
// invalidates every session token this person has (a lost phone, a shared computer)
router.post('/logout-all',w(async(q,s)=>{await User.updateOne({_id:q.user._id},{$inc:{tokenVersion:1}});s.json({ok:1})}));
// ---- first run: name the pet and pick a task pack (claimed atomically, so it only ever applies once)
router.post('/pack',w(async(q,s)=>{
  const pack=PACKS.find(p=>p.id===q.body.id),name=String(q.body.petName||'').trim().slice(0,14);
  if(!pack)return s.status(400).json({error:'pick a pack'});
  const c=await Couple.findOneAndUpdate({_id:q.cid,packChosen:{$ne:true}},{$set:{packChosen:true,...(name?{'pet.name':name}:{})}});
  if(c){await Task.deleteMany({cid:q.cid,custom:false});await Task.insertMany(pack.tasks.map(([label,exp])=>({cid:q.cid,label,exp})))}
  send(q,s);
}));
// ---- "report a problem": stored for you to read in the database, 5 per hour per person
router.post('/feedback',rate({windowMs:36e5,limit:5,keyGenerator:q=>String(q.user._id)}),w(async(q,s)=>{
  const text=String(q.body.text||'').trim().slice(0,500);
  if(text.length<5)return s.status(400).json({error:'tell us a bit more'});
  await Feedback.create({uid:q.user._id,cid:q.cid,text});s.json({ok:1});
}));
// ---- our week + trophies (computed on demand, kept out of /state so the 15s sync stays light)
router.get('/recap',w(async(q,s)=>{
  const cid=q.cid,d=day(),wk=weekKey(d);
  const[c,qs,redeemed]=await Promise.all([couple(cid),Question.find({cid,revealed:true},{day:1,answers:1}),Redemption.countDocuments({cid})]);
  const nailed=l=>l.reduce((n,x)=>n+x.answers.filter(a=>a.verdict===2).length,0),weekQs=qs.filter(x=>x.day>=wk),o=c.toObject(),best=Math.max(o.bestStreak||0,o.streak||0);
  const out={
    week:{tasks:goalOf(o,d).done,questions:weekQs.length,nailed:nailed(weekQs),streak:o.streak||0,best},
    achievements:achievementsOf({level:o.pet.level,bestStreak:best,revealed:qs.length,nailed:nailed(qs),goalsWon:o.goalsWon||0,owned:(o.owned||[]).length,redeemed,dates:(o.milestones||[]).length+(o.together?1:0)})
  };
  let gained=0; // a trophy pays 25 sparks the first time it shows up, claimed atomically per trophy
  for(const a of out.achievements.filter(x=>x.done))if((await Couple.updateOne({_id:cid,trophies:{$ne:a.id}},{$push:{trophies:a.id},$inc:{sparks:25}})).modifiedCount)gained+=25;
  out.sparksGained=gained;s.json(out);
}));
// ---- our dates and the weekly goal target
router.post('/together',w(async(q,s)=>{
  const date=q.body.date;
  if(date===null)await Couple.updateOne({_id:q.cid},{$unset:{together:1}});
  else{if(!okDate(date)||date>day())return s.status(400).json({error:'pick a date in the past'});await Couple.updateOne({_id:q.cid},{together:date})}
  send(q,s);
}));
router.post('/milestones',w(async(q,s)=>{
  const label=String(q.body.label||'').trim().slice(0,30);
  if(!label||!okDate(q.body.date))return s.status(400).json({error:'name and date please'});
  if(((await couple(q.cid)).milestones||[]).length>=10)return s.status(409).json({error:'10 dates is plenty'});
  await Couple.updateOne({_id:q.cid},{$push:{milestones:{label,date:q.body.date,yearly:!!q.body.yearly}}});send(q,s);
}));
router.delete('/milestones/:id',w(async(q,s)=>{await Couple.updateOne({_id:q.cid},{$pull:{milestones:{_id:q.params.id}}});send(q,s)}));
router.post('/goal',w(async(q,s)=>{const t=Math.round(+q.body.target);if(t>=3&&t<=21)await Couple.updateOne({_id:q.cid},{'goal.target':t});send(q,s)}));
// ---- profile, coupons, stash
router.post('/profile',w(async(q,s)=>{
  const c=await couple(q.cid),b=q.body;
  if(b.petName)c.pet.name=String(b.petName).slice(0,14);
  if(b.reroll)c.pet.seed=Math.random()*1e9|0;
  if(b.name)c.names.set(q.slot,String(b.name).slice(0,14));
  await c.save();send(q,s);
}));
router.post('/coupons',w(async(q,s)=>{
  const label=String(q.body.label||'').trim().slice(0,40),cost=Math.round(+q.body.cost);
  if(!label||!(cost>=10&&cost<=1000))return s.status(400).json({error:'bad'});
  await Coupon.create({cid:q.cid,label,cost,custom:true,from:q.slot});send(q,s);
}));
router.delete('/coupons/:id',w(async(q,s)=>{await Coupon.deleteOne({_id:q.params.id,cid:q.cid,custom:true,from:q.slot});send(q,s)}));
router.post('/coupons/:id/redeem',w(async(q,s)=>{
  const cp=await Coupon.findOne({_id:q.params.id,cid:q.cid});
  if(!cp)return s.status(404).json({error:'gone'});
  if(cp.from===q.slot)return s.status(403).json({error:'yours to give'}); // a coupon is a promise to your partner
  const c=await Couple.findOneAndUpdate({_id:q.cid,wallet:{$gte:cp.cost}},{$inc:{wallet:-cp.cost}}); // atomic spend
  if(!c)return s.status(402).json({error:'not enough exp'});
  await Redemption.create({cid:q.cid,label:cp.label,cost:cp.cost});ping(q,'cashed in "'+cp.label+'"','coupon');send(q,s);
}));
router.post('/stash/:id/use',w(async(q,s)=>{await Redemption.updateOne({_id:q.params.id,cid:q.cid,usedAt:null},{usedAt:new Date()});send(q,s)}));

// ---- push, export, memory book
router.get('/push/key',(_,s)=>s.json({key:push.publicKey}));
router.post('/push/subscribe',w(async(q,s)=>{const b=q.body.sub;if(!b||!b.endpoint||!b.keys)return s.status(400).json({error:'bad'});await push.save(q.cid,q.slot,b);s.json({ok:1})}));
router.get('/export',w(async(q,s)=>{ // unrevealed answers stay sealed even here
  const cid=q.cid,[c,tasks,coupons,redemptions,questions]=await Promise.all([couple(cid),Task.find({cid}),Coupon.find({cid}),Redemption.find({cid}),Question.find({cid,revealed:true})]);
  const cc=c.toObject();delete cc.mood;cc.capsules=capsulesView(cc.capsules,day(),q.slot).filter(x=>x.text!=null).map(x=>{const cap=cc.capsules.find(y=>String(y._id)===x.id);return{...x,image:cap&&cap.image?imageDataUrl(cap.image,cap.imageType):null}}); // nothing sealed leaks into a backup
  s.json({exportedAt:new Date(),couple:cc,tasks,coupons,redemptions,questions});
}));
router.get('/history',w(async(q,s)=>s.json((await Question.find({cid:q.cid,revealed:true}).sort({createdAt:-1}).limit(30)).map(x=>({day:x.day,prompt:x.prompt,a:x.answers.map(a=>a.text),g:x.answers.map(a=>a.guess||''),v:x.answers.map(a=>a.verdict)})))));
module.exports=router;
