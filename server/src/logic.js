<<<<<<< HEAD
const crypto=require('crypto'),{AsyncLocalStorage}=require('async_hooks'),als=new AsyncLocalStorage();
const DEF=()=>process.env.APP_TZ||'Asia/Manila';
// each request runs inside als with its couple's timezone, so day()/yd() are per-couple without threading a parameter everywhere
const curTz=()=>(als.getStore()||{}).tz;
const dayIn=(z,now=Date.now())=>new Date(now).toLocaleDateString('en-CA',{timeZone:z||DEF()});
const hourIn=(z,now=Date.now())=>+new Intl.DateTimeFormat('en-GB',{timeZone:z||DEF(),hour:'2-digit',hourCycle:'h23'}).format(now);
const fmt=t=>dayIn(curTz(),t);
const day=(now=Date.now())=>fmt(now),yd=(now=Date.now())=>fmt(now-864e5);
const validTz=z=>{if(typeof z!=='string'||z.length>60)return false;try{new Intl.DateTimeFormat('en',{timeZone:z});return true}catch(e){return false}};
const thr=l=>80+l*40,expOf=v=>Math.min(100,Math.max(5,Math.round(+v)||15));
const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
const inviteCode=(rb=crypto.randomBytes)=>[...rb(8)].map(b=>ALPHA[b%ALPHA.length]).join('');
const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
// streak-at-risk: live streak (last active yesterday), nobody has done a task today, it's the person's chosen hour, not already sent today
const dueReminder=(c,u,now=Date.now())=>{const z=c.tz;return!!(u.remind&&u.remind.on&&hourIn(z,now)===u.remind.hour&&u.lastRemind!==dayIn(z,now)&&c.streak>0&&c.lastActive===dayIn(z,now-864e5))};
module.exports={als,curTz,fmt,day,yd,dayIn,hourIn,validTz,thr,expOf,inviteCode,normCode,dueReminder};

// wardrobe: one item per slot; shared wallet pays; the 3D pet wears it
const SLOTS=['head','face','neck','back'];
const COSMETICS=[
  {id:'bow',label:'Little bow',slot:'head',cost:120},{id:'crown',label:'Tiny crown',slot:'head',cost:250},{id:'flower',label:'Flower',slot:'head',cost:100},{id:'tophat',label:'Top hat',slot:'head',cost:220},
  {id:'glasses',label:'Round glasses',slot:'face',cost:150},{id:'shades',label:'Shades',slot:'face',cost:170},
  {id:'scarf',label:'Cozy scarf',slot:'neck',cost:180},{id:'bowtie',label:'Bow tie',slot:'neck',cost:130},
  {id:'santa',label:'Santa hat',slot:'head',cost:150,season:['12-01','01-06']},{id:'sparkle',label:'Sparkle glasses',slot:'face',cost:140,season:['02-01','02-14']},{id:'pumpkin',label:'Pumpkin',slot:'head',cost:150,season:['10-15','11-02']},
  {id:'wings',label:'Tiny wings',slot:'back',cost:60,cur:'sparks'},{id:'aura',label:'Soft aura',slot:'back',cost:90,cur:'sparks'} // sparks: earned, never bought
];
const slotOf=id=>(COSMETICS.find(c=>c.id===id)||{}).slot;
const canWear=(owned,slot,id)=>SLOTS.includes(slot)&&(id===null||(owned.includes(id)&&slotOf(id)===slot));
// days since the couple last did anything (gentle mood: the pet gets wistful, never punished)
const daysBetween=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
Object.assign(module.exports,{SLOTS,COSMETICS,canWear,daysBetween});

// ---- milestones (anniversary + custom dates) and the weekly shared goal
const GOAL_BONUS=60;
const iso=(y,m,d)=>new Date(Date.UTC(y,m,d)).toISOString().slice(0,10);
const okDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&s>='1900-01-01'&&s<='2100-12-31';
const nextOccurrence=(date,today,yearly)=>{
  if(!okDate(date))return null;
  const[y,m,d]=date.split('-').map(Number);
  if(!yearly){const n=daysBetween(today,date);return n<0?null:{days:n,years:0}}
  let yr=+today.slice(0,4),t=iso(yr,m-1,d);
  if(t<today)t=iso(++yr,m-1,d); // ISO date strings sort chronologically
  return{days:daysBetween(today,t),years:yr-y};
};
const datesOf=(o,today)=>[...(o.together?[{id:'t',kind:'together',label:'Our anniversary',date:o.together,yearly:true}]:[]),...(o.milestones||[]).map(x=>({id:String(x._id),kind:'custom',label:x.label,date:x.date,yearly:!!x.yearly}))]
  .map(i=>({...i,...nextOccurrence(i.date,today,i.yearly)})).filter(i=>i.days!=null).sort((a,b)=>a.days-b.days);
const weekKey=today=>{const t=new Date(today+'T00:00:00Z');t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);return t.toISOString().slice(0,10)}; // Monday
const goalOf=(o,today)=>{const g=o.goal||{},wk=weekKey(today);return{week:wk,target:g.target||7,done:g.week===wk?g.done||0:0,claimed:g.week===wk&&!!g.claimed,bonus:GOAL_BONUS}};
Object.assign(module.exports,{GOAL_BONUS,okDate,nextOccurrence,datesOf,weekKey,goalOf});

// ---- trophies: derived from existing data, nothing extra to store (except bestStreak/goalsWon counters)
const ACHIEVEMENTS=[
  ['seal','First seal broken','Reveal a question together',s=>s.revealed>=1],
  ['ten','Ten questions deep','Reveal 10 questions',s=>s.revealed>=10],
  ['mind','Mind readers','Nail 3 guesses',s=>s.nailed>=3],
  ['lv5','Growing up','Reach level 5',s=>s.level>=5],
  ['lv10','Halo time','Reach level 10',s=>s.level>=10],
  ['streak7','A whole week','Reach a 7-day streak',s=>s.bestStreak>=7],
  ['streak30','Thirty','Reach a 30-day streak',s=>s.bestStreak>=30],
  ['goal','Team week','Hit the weekly goal',s=>s.goalsWon>=1],
  ['wardrobe','Dressed up','Own 3 wardrobe items',s=>s.owned>=3],
  ['promise','A promise kept','Cash in a coupon',s=>s.redeemed>=1],
  ['dates','Looking forward','Add your anniversary and 2 dates',s=>s.dates>=3]
];
const achievementsOf=s=>ACHIEVEMENTS.map(([id,label,hint,f])=>({id,label,hint,done:!!f(s)}));
Object.assign(module.exports,{achievementsOf});

// question category: light / deep / mixed (mixed leans light so it isn't heavy every day)
const pickCat=(mode,r=Math.random())=>mode==='light'?'light':mode==='deep'?'deep':(r<.6?'light':'deep');
Object.assign(module.exports,{pickCat});

// ---- daily mood check-in (sealed until both have checked in) and time-capsule notes (sealed until their date)
const MOODS=['calm','happy','tired','stressed','low'];
const moodView=(mo,d)=>{const m=mo&&mo.day===d?mo.m||[]:[],set=[0,1].map(i=>!!(m[i]&&m[i].set)),rev=set[0]&&set[1];return{set,rev,m:rev?m.map(x=>({v:x.v,note:x.note||''})):[]}};
// locked text is only ever sent to the person who wrote it
const capsulesView=(list,d,me)=>(list||[]).map(x=>{const open=x.date<=d,visible=open||x.from===me;return{id:String(x._id),from:x.from,date:x.date,open,days:open?0:daysBetween(d,x.date),text:visible?x.text:null,image:visible&&!!(x.hasImage||x.image)}}).sort((a,b)=>a.open-b.open||a.days-b.days);
Object.assign(module.exports,{MOODS,moodView,capsulesView});

// consent-based erase: an open request is valid for 7 days
const eraseOpen=(e,now=Date.now())=>!!(e&&e.by!=null&&e.at&&now-new Date(e.at)<7*864e5);
Object.assign(module.exports,{eraseOpen});

// ---- seasons, events, evolution branch
const inSeason=(s,today)=>{if(!s)return true;const md=today.slice(5);return s[0]<=s[1]?md>=s[0]&&md<=s[1]:md>=s[0]||md<=s[1]}; // windows may wrap the new year
const EVENTS=[
  {id:'xmas',label:'Holiday season',season:['12-01','01-06'],line:'it is the holiday season. festive things are in the wardrobe.'},
  {id:'love',label:'Valentine week',season:['02-01','02-14'],line:'love is in the air. check the wardrobe.'},
  {id:'spooky',label:'Spooky season',season:['10-15','11-02'],line:'spooky season! i found a pumpkin.'}
];
const eventOf=today=>EVENTS.find(e=>inSeason(e.season,today))||null;
// the branch locks in at level 6 from what a couple does most: tasks (doer), revealed questions (talker), bucket list + capsules (dreamer)
const branchOf=t=>{const a=[['doer',t.tasks||0],['talker',t.talks||0],['dreamer',t.dreams||0]].sort((x,y)=>y[1]-x[1]);return a[0][1]===0?'doer':a[0][0]};
Object.assign(module.exports,{inSeason,EVENTS,eventOf,branchOf});

// ---- notification preferences: which pings a person wants, and quiet hours in the couple's timezone
const NOTIFY_TYPES=['task','seal','boop','mood','goal','coupon','bucket','shop'];
// 'erase' and anything unlisted always goes through: safety messages are not switchable
const allowPush=(u,type,now=Date.now(),tz)=>{
  if(!NOTIFY_TYPES.includes(type))return true;
  if((u.notifyOff||[]).includes(type))return false;
  const q=u.quiet;
  if(q&&q.on){const h=hourIn(tz,now),a=q.from,b=q.to;if(a<=b?(h>=a&&h<b):(h>=a||h<b))return false}
  return true;
};
Object.assign(module.exports,{NOTIFY_TYPES,allowPush});

// ---- first-run task packs
const PACKS=[
  {id:'classic',label:'A bit of everything',tasks:[['Clean together',20],['Win a duo match',30],['Evening walk',15],['Cook dinner together',25]]},
  {id:'home',label:'Living together',tasks:[['Clean together',20],['Cook dinner together',25],['Evening walk',15],['Plan the week',15]]},
  {id:'distance',label:'Long distance',tasks:[['Call or video chat',25],['Send a photo of your day',15],['Watch something together online',25],['Say one thing you appreciate',15]]},
  {id:'gamers',label:'Gamers',tasks:[['Win a duo match',30],['Try a new game together',25],['Plan the next session',15],['Stretch break together',15]]}
];
Object.assign(module.exports,{PACKS});
=======
const TZ=()=>process.env.APP_TZ||'Asia/Manila';
const fmt=t=>{
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:TZ(),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(t));
  const value=Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
  return `${value.year}-${value.month}-${value.day}`;
};
const day=(now=Date.now())=>fmt(now),yd=(now=Date.now())=>fmt(now-864e5);
const thr=l=>80+l*40,expOf=v=>Math.min(100,Math.max(5,Math.round(+v)||15));
const week=(now=Date.now())=>{
  const d=new Date(now);d.setHours(12,0,0,0);d.setDate(d.getDate()-d.getDay()+1);
  return fmt(d);
};
const weekday=(now=Date.now())=>{
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:TZ(),weekday:'short'}).formatToParts(new Date(now));
  const value=parts.find(p=>p.type==='weekday')?.value;
  return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(value);
};
module.exports={fmt,day,yd,thr,expOf,week,weekday};
>>>>>>> origin/main
