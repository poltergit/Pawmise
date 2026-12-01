const{User,Couple}=require('./models'),push=require('./push'),{dayIn,dueReminder}=require('./logic');
// runs on the always-on API process. On a host that sleeps when idle, reminders only fire while it is awake.
async function tick(now=Date.now()){
  for(const u of await User.find({'remind.on':true})){
    const c=await Couple.findById(u.coupleId);
    if(!c||!dueReminder(c,u,now))continue;
    const today=dayIn(c.tz,now);
    // atomic: only one tick (or instance) gets to send per person per day
    if((await User.updateOne({_id:u._id,lastRemind:{$ne:today}},{lastRemind:today})).modifiedCount)
      await push.notifyUser(u.coupleId,u.slot,'Your streak ('+c.streak+') is at risk. One small task keeps it going.');
  }
}
// a capsule that unlocks today pings its recipient once (atomic flag)
async function capsules(now=Date.now()){
  for(const c of await Couple.find({capsules:{$elemMatch:{notified:{$ne:true}}}})){
    const today=dayIn(c.tz,now);
    for(const cap of c.capsules.filter(x=>!x.notified&&x.date<=today)){
      if((await Couple.updateOne({_id:c._id,capsules:{$elemMatch:{_id:cap._id,notified:{$ne:true}}}},{$set:{'capsules.$.notified':true}})).modifiedCount)
        await push.notifyUser(c._id,1-cap.from,'A note from '+(c.names[cap.from]||'your person')+' just unlocked ♥');
    }
  }
}
module.exports={tick,capsules,start:()=>setInterval(()=>Promise.all([tick(),capsules()]).catch(e=>console.error('reminders:',e.message)),10*6e4)};
