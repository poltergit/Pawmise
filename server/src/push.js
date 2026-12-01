<<<<<<< HEAD
const webpush=require('web-push'),mongoose=require('mongoose'),{User}=require('./models'),{allowPush}=require('./logic');
const Sub=mongoose.model('Sub',new mongoose.Schema({cid:{type:mongoose.Schema.Types.ObjectId,index:true},endpoint:{type:String,unique:true},keys:{p256dh:String,auth:String},slot:Number}));
const on=!!(process.env.VAPID_PUBLIC&&process.env.VAPID_PRIVATE);
if(on)webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:admin@example.com',process.env.VAPID_PUBLIC,process.env.VAPID_PRIVATE);
// tells the OTHER partner in the same couple; never throws, prunes dead subscriptions
async function to(cid,slot,body){
  if(!on)return;
  for(const s of await Sub.find({cid,slot})){
=======
const webpush=require('web-push'),mongoose=require('mongoose');
const Sub=mongoose.model('Sub',new mongoose.Schema({endpoint:{type:String,unique:true},keys:{p256dh:String,auth:String},slot:Number}));
const on=!!(process.env.VAPID_PUBLIC&&process.env.VAPID_PRIVATE);
if(on)webpush.setVapidDetails(process.env.VAPID_SUBJECT||'mailto:admin@example.com',process.env.VAPID_PUBLIC,process.env.VAPID_PRIVATE);
// tells the OTHER partner; never throws, prunes dead subscriptions
async function notify(fromSlot,body){
  if(!on)return;
  for(const s of await Sub.find({slot:1-fromSlot})){
>>>>>>> origin/main
    try{await webpush.sendNotification({endpoint:s.endpoint,keys:s.keys},JSON.stringify({title:'Pawmise',body}))}
    catch(e){if([404,410].includes(e.statusCode))await Sub.deleteOne({_id:s._id})}
  }
}
<<<<<<< HEAD
const save=(cid,slot,sub)=>Sub.updateOne({endpoint:sub.endpoint},{cid,endpoint:sub.endpoint,keys:sub.keys,slot},{upsert:true});
// tells the OTHER partner, unless they switched that kind of ping off or it is their quiet hours
const notify=async(cid,from,body,type,tz)=>{
  const u=await User.findOne({coupleId:cid,slot:1-from});
  if(u&&!allowPush(u,type,Date.now(),tz))return;
  return to(cid,1-from,body);
};
module.exports={notify,notifyUser:to,save,Sub,publicKey:process.env.VAPID_PUBLIC||''};
=======
const save=(slot,sub)=>Sub.updateOne({endpoint:sub.endpoint},{endpoint:sub.endpoint,keys:sub.keys,slot},{upsert:true});
module.exports={notify,save,publicKey:process.env.VAPID_PUBLIC||''};
>>>>>>> origin/main
