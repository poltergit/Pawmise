const router=require('express').Router(),rate=require('express-rate-limit'),jwt=require('jsonwebtoken'),crypto=require('crypto'),{promisify}=require('util');
const{Couple,User,RegistrationCount}=require('./models'),{als,validTz}=require('./logic');
const scrypt=promisify(crypto.scrypt),MAX_TEST_ACCOUNTS=50,COUNTER_ID='test-accounts';
const registerLimit=rate({windowMs:36e5,limit:5}),loginLimit=rate({windowMs:15*6e4,limit:15});
const dummyHash=hashPassword(crypto.randomBytes(32).toString('hex'));

function normalizeLoginId(value){
  const id=typeof value==='string'?value.trim().toLowerCase():'';
  return/^[a-z0-9][a-z0-9._-]{2,23}$/.test(id)?id:null;
}
function normalizeName(value){
  const name=typeof value==='string'?value.trim().replace(/\s+/g,' '):'';
  return name.length>=1&&name.length<=30?name:null;
}
async function hashPassword(password){
  const salt=crypto.randomBytes(16).toString('hex'),hash=await scrypt(password,salt,64);
  return'scrypt$'+salt+'$'+hash.toString('hex');
}
async function verifyPassword(password,encoded){
  const parts=/^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(String(encoded||''));
  if(!parts)return false;
  const expected=Buffer.from(parts[2],'hex'),actual=await scrypt(password,parts[1],64);
  return crypto.timingSafeEqual(actual,expected);
}
const session=u=>jwt.sign({uid:u.id,tv:u.tokenVersion||0},process.env.SESSION_SECRET,{algorithm:'HS256',expiresIn:'30d'});

router.post('/register',registerLimit,async(q,s,n)=>{
  const body=q.body||{},name=normalizeName(body.name),loginId=normalizeLoginId(body.loginId),password=body.password;
  if(!name)return s.status(400).json({error:'Enter a name of 1 to 30 characters.'});
  if(!loginId)return s.status(400).json({error:'ID must be 3 to 24 letters, numbers, dots, underscores or hyphens.'});
  if(typeof password!=='string'||password.length<8||password.length>128)return s.status(400).json({error:'Password must be 8 to 128 characters.'});
  try{
    if(await User.exists({loginId}))return s.status(409).json({error:'That ID is already taken.'});
    const slot=await RegistrationCount.findOneAndUpdate({_id:COUNTER_ID,count:{$lt:MAX_TEST_ACCOUNTS}},{$inc:{count:1}},{new:true});
    if(!slot){
      const initialized=await RegistrationCount.exists({_id:COUNTER_ID});
      return initialized?s.status(403).json({error:'Testing is full: the 50-account limit has been reached.'}):s.status(503).json({error:'Registration is not initialized. Restart the API server.'});
    }
    let c,u;
    try{
      c=await Couple.create({names:[name,'Partner'],tz:validTz(body.tz)?body.tz:undefined});
      u=await User.create({loginId,passwordHash:await hashPassword(password),name,coupleId:c._id,slot:0});
      return s.json({token:session(u)});
    }catch(e){
      if(!u){
        if(c)await Couple.deleteOne({_id:c._id});
        await RegistrationCount.updateOne({_id:COUNTER_ID,count:{$gt:0}},{$inc:{count:-1}});
      }
      if(e.code===11000)return s.status(409).json({error:'That ID is already taken.'});
      return n(e);
    }
  }catch(e){return n(e)}
});

router.post('/login',loginLimit,async(q,s,n)=>{
  const body=q.body||{},loginId=normalizeLoginId(body.loginId),password=body.password;
  if(!loginId||typeof password!=='string'||password.length<1||password.length>128)return s.status(401).json({error:'ID or password is incorrect.'});
  try{
    const u=await User.findOne({loginId}).select('+passwordHash');
    const encoded=u&&u.passwordHash?u.passwordHash:await dummyHash;
    if(!await verifyPassword(password,encoded)||!u)return s.status(401).json({error:'ID or password is incorrect.'});
    return s.json({token:session(u)});
  }catch(e){return n(e)}
});

const guard=async(q,s,n)=>{
  try{
    const m=/^Bearer (.+)$/.exec(q.get('authorization')||'');if(!m)throw new Error('no token');
    const p=jwt.verify(m[1],process.env.SESSION_SECRET,{algorithms:['HS256']}),u=await User.findById(p.uid);
    if(!u||(p.tv||0)!==(u.tokenVersion||0))throw new Error('no user, or signed out everywhere');
    q.user=u;q.cid=u.coupleId;q.slot=u.slot;q.sessionId=crypto.createHash('sha256').update(m[1]).digest('hex');
    const c=await Couple.findById(u.coupleId).select('tz');
    als.run({tz:(c&&c.tz)||undefined},n);
  }catch(e){s.status(401).json({error:'unauthorized'})}
};
module.exports={router,guard,normalizeLoginId,normalizeName,hashPassword,verifyPassword};
