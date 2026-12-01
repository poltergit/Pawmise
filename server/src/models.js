<<<<<<< HEAD
const{Schema,model}=require('mongoose'),oid=Schema.Types.ObjectId,cid={type:oid,index:true};
// Every couple is its own tenant; every collection below is scoped by cid.
const CS=new Schema({
  pet:{name:{type:String,default:'Otto'},level:{type:Number,default:1},exp:{type:Number,default:0},seed:{type:Number,default:()=>Math.random()*1e9|0}},
  names:{type:[String],default:['You','Partner']},tz:String,bestStreak:{type:Number,default:0},goalsWon:{type:Number,default:0},together:String,packChosen:Boolean,sparks:{type:Number,default:0},trophies:{type:[String],default:[]},branch:String,tally:{tasks:{type:Number,default:0},talks:{type:Number,default:0},dreams:{type:Number,default:0}},erase:{by:Number,at:Date,leave:Boolean},mood:{day:String,m:[{v:String,note:String,set:Boolean,_id:false}]},moodBonusDay:String,capsules:[{from:Number,text:String,date:String,image:Buffer,imageType:String,hasImage:{type:Boolean,default:false},notified:{type:Boolean,default:false}}],qmode:{type:String,default:'mixed'},bucket:[{label:String,done:{type:Boolean,default:false},by:Number}],milestones:[{label:String,date:String,yearly:Boolean}],goal:{week:String,done:{type:Number,default:0},target:{type:Number,default:7},claimed:{type:Boolean,default:false}},owned:{type:[String],default:[]},worn:{head:String,face:String,neck:String,back:String},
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
const Coupon=model('Coupon',new Schema({cid,label:String,cost:Number,from:{type:Number,default:-1},custom:{type:Boolean,default:false}}));
const Redemption=model('Redemption',new Schema({cid,label:String,cost:Number,usedAt:{type:Date,default:null}},{timestamps:true}));
const Feedback=model('Feedback',new Schema({uid:oid,cid,text:String},{timestamps:true})); // read it in Atlas > Collections > feedbacks
module.exports={Couple,User,RegistrationCount,Task,Question,Coupon,Redemption,Feedback};
=======
const{Schema,model}=require('mongoose');
// One document per couple (the app is private to two people): pet, partner names, streak.
const Couple=model('Couple',new Schema({
  key:{type:String,unique:true,default:'main'},
  pet:{name:{type:String,default:'Otto'},level:{type:Number,default:1},exp:{type:Number,default:0},seed:{type:Number,default:7}},
  names:{type:[String],default:['A','B']},
  streak:{type:Number,default:0},wallet:{type:Number,default:0},seeded:{type:Boolean,default:false},lastActive:{type:String,default:''},bonusDay:{type:String,default:''},
  freezeTokens:{type:Number,default:1},freezeUsedWeek:{type:String,default:''},
  happiness:{type:Number,default:70},hunger:{type:Number,default:70},
  anniversary:{type:String,default:''},theme:{type:String,default:'ocean',enum:['ocean','valentine','halloween','winter']},
  accessory:{type:String,default:'none',enum:['none','bow','collar','crown']},
  questionCategory:{type:String,default:'balanced'},notificationPrefs:{type:[Boolean],default:()=>[true,true,true]}
},{timestamps:true}));
// doneDay === today means done; tasks reset daily with no cron.
const Task=model('Task',new Schema({
  label:String,exp:{type:Number,default:15},custom:{type:Boolean,default:false},doneDay:{type:String,default:''},doneBy:{type:Number,default:-1},
  category:{type:String,default:'everyday'},schedule:{type:String,default:'daily',enum:['daily','weekdays','weekends','custom']},
  dueDays:{type:[Number],default:()=>[0,1,2,3,4,5,6]},approval:{type:Boolean,default:false},approvedBy:{type:Number,default:-1}
}));
const QS=new Schema({
  day:String,seq:Number,prompt:String,revealed:{type:Boolean,default:false},
  answers:{type:[{text:String,sealed:Boolean,_id:false}],default:()=>[{text:'',sealed:false},{text:'',sealed:false}]}
},{timestamps:true});
// first question of a day is seq 0: the unique index stops two phones creating two at midnight
QS.index({day:1,seq:1},{unique:true,partialFilterExpression:{seq:{$exists:true}}});
const Question=model('Question',QS);
// Secret Stash: a catalog of coupons, and redemptions (what you bought, and whether it has been used).
const Coupon=model('Coupon',new Schema({label:String,cost:Number,custom:{type:Boolean,default:false}}));
const Redemption=model('Redemption',new Schema({label:String,cost:Number,usedAt:{type:Date,default:null}},{timestamps:true}));
const Completion=model('Completion',new Schema({day:String,task:String,exp:Number,slot:Number},{timestamps:true}));
const Memory=model('Memory',new Schema({day:String,prompt:String,mood:String,photo:String,note:String,slot:Number},{timestamps:true}));
const CardOwnershipSchema=new Schema({
  cardId:{type:String,required:true},
  quantity:{type:Number,default:1},
  obtainedAt:{type:String,default:''},
  source:{type:String,enum:['level','pack','golden','champion','weekly','anniversary'],default:'level'}
},{timestamps:true});
CardOwnershipSchema.index({cardId:1},{unique:true});
const CardOwnership=model('CardOwnership',CardOwnershipSchema);
const CardState=model('CardState',new Schema({
  key:{type:String,unique:true,default:'cards'},pulls:{type:Number,default:0},pity:{type:Number,default:0},
  pawdust:{type:Number,default:0},lastLevelPull:{type:Number,default:0}
},{timestamps:true}));
module.exports={Couple,Task,Question,Coupon,Redemption,Completion,Memory,CardOwnership,CardState};
>>>>>>> origin/main
