require('dotenv').config();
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
