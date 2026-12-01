const{Schema,model}=require('mongoose'),oid=Schema.Types.ObjectId,cid={type:oid,index:true};
// Every couple is its own tenant; every collection below is scoped by cid.
const CS=new Schema({
  pet:{name:{type:String,default:'Otto'},level:{type:Number,default:1},exp:{type:Number,default:0},seed:{type:Number,default:()=>Math.random()*1e9|0}},
  names:{type:[String],default:['You','Partner']},tz:String,bestStreak:{type:Number,default:0},goalsWon:{type:Number,default:0},together:String,packChosen:Boolean,sparks:{type:Number,default:0},trophies:{type:[String],default:[]},storyPins:{type:[String],default:[]},branch:String,tally:{tasks:{type:Number,default:0},talks:{type:Number,default:0},dreams:{type:Number,default:0}},erase:{by:Number,at:Date,leave:Boolean},mood:{day:String,m:[{v:String,note:String,set:Boolean,_id:false}]},moodBonusDay:String,capsules:[{from:Number,text:String,date:String,image:Buffer,imageType:String,hasImage:{type:Boolean,default:false},notified:{type:Boolean,default:false}}],qmode:{type:String,default:'mixed'},bucket:[{label:String,done:{type:Boolean,default:false},by:Number,doneDate:String}],milestones:[{label:String,date:String,yearly:Boolean}],goal:{week:String,done:{type:Number,default:0},target:{type:Number,default:7},claimed:{type:Boolean,default:false}},owned:{type:[String],default:[]},worn:{head:String,face:String,neck:String,back:String},
  streak:{type:Number,default:0},wallet:{type:Number,default:0},seeded:{type:Boolean,default:false},
  lastActive:{type:String,default:''},bonusDay:{type:String,default:''},
  invite:{code:String,exp:Date}, // one-time, 48h
  nudge:{from:Number,at:Date} // last 'thinking of you'
},{timestamps:true});
CS.index({'invite.code':1},{sparse:true});
const Couple=model('Couple',CS);
const User=model('User',new Schema({loginId:{type:String,unique:true,sparse:true},passwordHash:{type:String,select:false},name:String,coupleId:cid,slot:Number,remind:{on:{type:Boolean,default:false},hour:{type:Number,default:20}},lastRemind:String,tokenVersion:{type:Number,default:0},notifyOff:[String],quiet:{on:Boolean,from:Number,to:Number},presence:{type:Boolean,default:false},seenAt:Date},{timestamps:true}));
const RegistrationCount=model('RegistrationCount',new Schema({_id:String,count:{type:Number,min:0,required:true}}),'registration_counts');
const Task=model('Task',new Schema({cid,label:String,exp:{type:Number,default:15},custom:{type:Boolean,default:false},doneDay:{type:String,default:''},doneBy:{type:Number,default:-1}}));
const QS=new Schema({cid,day:String,seq:Number,cat:String,ratings:{type:[Number],default:()=>[0,0]},prompt:String,revealed:{type:Boolean,default:false},
  answers:{type:[{text:String,guess:{type:String,default:''},sealed:Boolean,verdict:{type:Number,default:-1},_id:false}],default:()=>[{text:'',sealed:false},{text:'',sealed:false}]}},{timestamps:true});
// first question of a couple's day is seq 0: the unique index stops two phones creating two
QS.index({cid:1,day:1,seq:1},{unique:true,partialFilterExpression:{seq:{$exists:true}}});
const Question=model('Question',QS);
const Coupon=model('Coupon',new Schema({cid,label:String,cost:Number,from:{type:Number,default:-1},custom:{type:Boolean,default:false},deleteLockUntil:Date,pendingRedemptions:{type:Number,default:0}}));
const Redemption=model('Redemption',new Schema({cid,label:String,cost:Number,couponId:oid,usedAt:{type:Date,default:null}},{timestamps:true}));
const Feedback=model('Feedback',new Schema({uid:oid,cid,text:String},{timestamps:true})); // read it in Atlas > Collections > feedbacks
const Undo=model('Undo',new Schema({tokenHash:{type:String,required:true,unique:true},uid:{type:oid,required:true},cid:{type:oid,required:true},slot:{type:Number,required:true},action:{type:String,required:true},payload:{type:Schema.Types.Mixed,required:true},expiresAt:{type:Date,required:true},claimId:String,claimUntil:Date,consumedAt:Date},{timestamps:true}));
Undo.collection.createIndex({expiresAt:1},{expireAfterSeconds:0});
module.exports={Couple,User,RegistrationCount,Task,Question,Coupon,Redemption,Feedback,Undo};
