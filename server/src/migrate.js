const{Schema,model}=require('mongoose'),{Question,Couple,User}=require('./models');
const Meta=model('Meta',new Schema({_id:String,version:{type:Number,default:0}}),'meta');
// Schema changes that touch EXISTING data go here. Rules: each one must be safe to run twice; add new ones at the end with the next number; never edit an old one.
const MIGRATIONS=[
  {v:1,name:'old answers get guess/verdict defaults',up:()=>Question.collection.updateMany({answers:{$elemMatch:{verdict:{$exists:false}}}},[{$set:{answers:{$map:{input:'$answers',as:'a',in:{$mergeObjects:[{guess:'',verdict:-1},'$$a']}}}}}])},
  {v:2,name:'old questions get ratings',up:()=>Question.collection.updateMany({ratings:{$exists:false}},{$set:{ratings:[0,0]}})},
  {v:3,name:'couples that already had tasks skip onboarding',up:()=>Couple.collection.updateMany({seeded:true,packChosen:{$exists:false}},{$set:{packChosen:true}})},
  {v:4,name:'replace Google account index and revoke old sessions',up:async()=>{
    let indexes=[];
    try{indexes=await User.collection.indexes()}catch(e){if(e.code!==26)throw e}
    if(indexes.some(i=>i.name==='googleId_1'))await User.collection.dropIndex('googleId_1');
    await User.collection.createIndex({loginId:1},{unique:true,sparse:true,name:'loginId_1'});
    await User.updateMany({},{$inc:{tokenVersion:1}});
  }}
];
const pending=(version,list=MIGRATIONS)=>list.filter(m=>m.v>version).sort((a,b)=>a.v-b.v);
async function migrate(){
  await Meta.updateOne({_id:'schema'},{$setOnInsert:{version:0}},{upsert:true});
  const{version}=await Meta.findById('schema');
  for(const m of pending(version)){await m.up();await Meta.updateOne({_id:'schema',version:{$lt:m.v}},{version:m.v});console.log('migrated to v'+m.v+': '+m.name)}
}
module.exports={migrate,pending,MIGRATIONS};
