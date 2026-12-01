const test=require('node:test'),assert=require('node:assert');
delete process.env.GEMINI_API_KEY;
const{thr,expOf,day,yd}=require('../src/logic'),{generateQuestion}=require('../src/ai');
test('level threshold grows 40 per level',()=>{assert.equal(thr(1),120);assert.equal(thr(3),200)});
test('expOf clamps and defaults',()=>{assert.equal(expOf(1),5);assert.equal(expOf(999),100);assert.equal(expOf('x'),15);assert.equal(expOf(30.4),30)});
test('yesterday is the day before',()=>{process.env.APP_TZ='UTC';const t=Date.UTC(2026,0,1,12);assert.equal(day(t),'2026-01-01');assert.equal(yd(t),'2025-12-31')});
test('timezone decides the day boundary',()=>{const t=Date.UTC(2026,0,1,17);process.env.APP_TZ='Asia/Manila';assert.equal(day(t),'2026-01-02');process.env.APP_TZ='UTC';assert.equal(day(t),'2026-01-01')});
test('fallback question never repeats the last one',async()=>{const q=await generateQuestion([]);assert.ok(q.length>10);for(let i=0;i<20;i++)assert.notEqual(await generateQuestion([q]),q)});

test('invite codes are 8 unambiguous characters',()=>{
  const{inviteCode}=require('../src/logic'),seen=new Set();
  for(let i=0;i<300;i++){const c=inviteCode();assert.match(c,/^[A-HJ-KM-NP-Z2-9]{8}$/);seen.add(c)}
  assert.ok(seen.size>290);
});
test('typed codes are normalised',()=>{const{normCode}=require('../src/logic');assert.equal(normCode(' ab-cd 12jk '),'ABCD12JK');assert.equal(normCode(null),'')});

test("timezone validation rejects junk",()=>{const{validTz}=require("../src/logic");assert.ok(validTz("Asia/Manila"));assert.ok(!validTz("Mars/Olympus"));assert.ok(!validTz(null))});
test("only the author can change a capsule before it opens",()=>{const{capsuleMutable}=require("../src/logic"),cap={from:0,date:"2026-01-02"};assert.ok(capsuleMutable(cap,0,"2026-01-01"));assert.ok(!capsuleMutable(cap,1,"2026-01-01"));assert.ok(!capsuleMutable(cap,0,"2026-01-02"));assert.ok(!capsuleMutable(cap,0,"2026-01-03"))});
test("a couple's timezone decides its day inside a request",()=>{
  const{als,day}=require("../src/logic"),t=Date.UTC(2026,0,1,17);process.env.APP_TZ="UTC";
  assert.equal(als.run({tz:"Asia/Manila"},()=>day(t)),"2026-01-02");
  assert.equal(als.run({tz:"America/Los_Angeles"},()=>day(t)),"2026-01-01");
});
test("reminder: live streak, nobody done today, chosen hour, once a day",()=>{
  const{dueReminder,dayIn}=require("../src/logic"),z="Asia/Manila",now=Date.UTC(2026,0,1,12,30); // 20:30 in Manila
  const c={tz:z,streak:3,lastActive:dayIn(z,now-864e5)},u={remind:{on:true,hour:20}};
  assert.ok(dueReminder(c,u,now));
  assert.ok(!dueReminder({...c,lastActive:dayIn(z,now)},u,now),"done today");
  assert.ok(!dueReminder({...c,streak:0},u,now),"no streak");
  assert.ok(!dueReminder(c,{remind:{on:true,hour:19}},now),"wrong hour");
  assert.ok(!dueReminder(c,{...u,lastRemind:dayIn(z,now)},now),"already sent");
  assert.ok(!dueReminder(c,{remind:{on:false,hour:20}},now),"off");
});
test("wardrobe rules",()=>{
  const{COSMETICS,canWear}=require("../src/logic");
  assert.equal(new Set(COSMETICS.map(c=>c.id)).size,COSMETICS.length);
  assert.ok(canWear(["bow"],"head","bow"));assert.ok(canWear([],"head",null),"take off");
  assert.ok(!canWear([],"head","bow"),"not owned");assert.ok(!canWear(["bow"],"face","bow"),"wrong slot");assert.ok(!canWear(["bow"],"hands","bow"));
});
test("days away",()=>{const{daysBetween}=require("../src/logic");assert.equal(daysBetween("2026-01-01","2026-01-04"),3);assert.equal(daysBetween("2026-01-04","2026-01-04"),0)});
test("next occurrence of a date",()=>{
  const{nextOccurrence:n}=require("../src/logic");
  assert.deepEqual(n("2024-02-14","2026-02-14",true),{days:0,years:2});
  assert.deepEqual(n("2024-02-14","2026-02-15",true),{days:364,years:3});
  assert.deepEqual(n("2026-12-25","2026-11-23",false),{days:32,years:0});
  assert.equal(n("2020-01-01","2026-11-23",false),null,"past one-off is dropped");
  assert.deepEqual(n("2024-02-29","2026-02-28",true),{days:1,years:2},"leap day rolls to Mar 1");
  assert.equal(n("nope","2026-01-01",true),null);
});
test("week starts on Monday",()=>{
  const{weekKey}=require("../src/logic");
  assert.equal(weekKey("2026-11-23"),"2026-11-23");assert.equal(weekKey("2026-11-29"),"2026-11-23");assert.equal(weekKey("2026-11-22"),"2026-11-16");
});
test("weekly goal resets by itself in a new week",()=>{
  const{goalOf}=require("../src/logic"),o={goal:{week:"2026-11-16",done:5,target:5,claimed:true}};
  assert.deepEqual(goalOf(o,"2026-11-23"),{week:"2026-11-23",target:5,done:0,claimed:false,bonus:60});
  assert.equal(goalOf(o,"2026-11-20").done,5);assert.equal(goalOf({},"2026-11-20").target,7);
});
test("dates list: anniversary first when it is today, sorted by days",()=>{
  const{datesOf}=require("../src/logic"),l=datesOf({together:"2024-11-23",milestones:[{_id:"a",label:"Trip",date:"2026-12-01",yearly:false}]},"2026-11-23");
  assert.equal(l[0].kind,"together");assert.equal(l[0].days,0);assert.equal(l[0].years,2);assert.equal(l[1].label,"Trip");assert.equal(l[1].days,8);
});
test("past one-off milestones stay available to edit or delete",()=>{
  const{datesOf}=require("../src/logic"),l=datesOf({milestones:[{_id:"old",label:"Old trip",date:"2026-11-20",yearly:false},{_id:"next",label:"Next trip",date:"2026-12-01",yearly:false}]},"2026-11-23");
  assert.equal(l[0].id,"next");assert.equal(l[1].id,"old");assert.equal(l[1].passed,true);
});
test("achievements derive from stats",()=>{
  const{achievementsOf}=require("../src/logic"),z={level:1,bestStreak:0,revealed:0,nailed:0,goalsWon:0,owned:0,redeemed:0,dates:0};
  assert.ok(achievementsOf(z).every(a=>!a.done));
  const d=id=>achievementsOf({...z,level:10,bestStreak:7,revealed:10,nailed:3,goalsWon:1,owned:3,redeemed:1,dates:3}).find(a=>a.id===id).done;
  for(const id of ["seal","ten","mind","lv5","lv10","streak7","goal","wardrobe","promise","dates"])assert.ok(d(id),id);
  assert.ok(!d("streak30"));
});
test("categories pick the right fallback pool",async()=>{
  const{generateQuestion:g,FALLBACK:F}=require("../src/ai"),{pickCat}=require("../src/logic");
  for(let i=0;i<20;i++){assert.ok(F.light.includes(await g([],"light")));assert.ok(F.deep.includes(await g([],"deep")))}
  assert.equal(pickCat("light"),"light");assert.equal(pickCat("deep"),"deep");assert.equal(pickCat("mixed",.1),"light");assert.equal(pickCat("mixed",.9),"deep");assert.equal(pickCat("junk",.9),"deep");
});
test("locked capsule text and photos are hidden from the recipient only",()=>{
  const{capsulesView:v}=require("../src/logic"),l=[{_id:"a",from:0,text:"hi",image:Buffer.from([1]),date:"2026-12-25"},{_id:"b",from:1,text:"old",image:Buffer.from([2]),date:"2026-01-01"}];
  const rec=v(l,"2026-11-23",1),snd=v(l,"2026-11-23",0);
  assert.equal(rec.find(x=>x.id==="a").text,null);assert.equal(snd.find(x=>x.id==="a").text,"hi");
  assert.equal(rec.find(x=>x.id==="a").image,false);assert.equal(snd.find(x=>x.id==="a").image,true);
  assert.equal(rec.find(x=>x.id==="b").text,"old");assert.equal(rec.find(x=>x.id==="a").days,32);assert.equal(rec[0].id,"a","locked first");
});
test("mood stays sealed until both have checked in, and resets daily",()=>{
  const{moodView:m}=require("../src/logic"),mo={day:"d1",m:[{v:"calm",note:"n",set:true},{set:false}]};
  assert.deepEqual(m(mo,"d1",0),{set:[true,false],rev:false,m:[],mine:{v:"calm",note:"n"},canEdit:true});
  assert.deepEqual(m(mo,"d1",1),{set:[true,false],rev:false,m:[],mine:null,canEdit:false});
  assert.deepEqual(m(mo,"d2",0),{set:[false,false],rev:false,m:[],mine:null,canEdit:false});
  mo.m[1]={v:"low",note:"",set:true};
  assert.deepEqual(m(mo,"d1",0).m,[{v:"calm",note:"n"},{v:"low",note:""}]);
  assert.equal(m(mo,"d1",0).canEdit,false);assert.equal(m(undefined,"d1",0).rev,false);
});
test("an erase request is open for 7 days only",()=>{
  const{eraseOpen:o}=require("../src/logic"),now=Date.UTC(2026,5,10);
  assert.ok(o({by:0,at:new Date(now-6*864e5)},now));assert.ok(!o({by:0,at:new Date(now-8*864e5)},now));
  assert.ok(!o(null,now));assert.ok(!o({by:null,at:new Date(now)},now));assert.ok(!o({},now));
});
test("seasons wrap the year end and gate seasonal items",()=>{
  const{inSeason:s,eventOf:e,COSMETICS:C}=require("../src/logic");
  assert.ok(s(["12-01","01-06"],"2026-12-25"));assert.ok(s(["12-01","01-06"],"2027-01-03"));assert.ok(!s(["12-01","01-06"],"2026-06-01"));assert.ok(s(undefined,"2026-06-01"));
  assert.equal(e("2026-12-10").id,"xmas");assert.equal(e("2026-06-10"),null);
  assert.ok(C.filter(x=>x.season).length>=3&&C.length>=11&&new Set(C.map(x=>x.id)).size===C.length);
});
test("branch follows what a couple does most, ties go to doer",()=>{
  const{branchOf:b}=require("../src/logic");
  assert.equal(b({tasks:5,talks:9,dreams:2}),"talker");assert.equal(b({dreams:3}),"dreamer");assert.equal(b({}),"doer");assert.equal(b({tasks:2,talks:2}),"doer");
});
test("sparks items are a separate, rarer shelf",()=>{
  const{COSMETICS:C,canWear}=require("../src/logic"),r=C.filter(x=>x.cur==="sparks");
  assert.deepEqual(r.map(x=>x.id).sort(),["aura","wings"]);assert.ok(r.every(x=>x.slot==="back"&&!x.season));
  assert.ok(canWear(["wings"],"back","wings"));assert.ok(!canWear(["wings"],"head","wings"));
});
test("notification preferences and quiet hours",()=>{
  const{allowPush:a}=require("../src/logic"),tz="Asia/Manila",at=h=>Date.UTC(2026,0,1,h-8,30); // h:30 Manila time
  assert.ok(a({},"task",at(12),tz),"default is on");
  assert.ok(!a({notifyOff:["boop"]},"boop",at(12),tz));assert.ok(a({notifyOff:["boop"]},"task",at(12),tz));
  const night={quiet:{on:true,from:22,to:8}};
  assert.ok(!a(night,"task",at(23),tz));assert.ok(!a(night,"task",at(3),tz));assert.ok(a(night,"task",at(12),tz));assert.ok(a({quiet:{on:false,from:22,to:8}},"task",at(23),tz));
  assert.ok(!a({quiet:{on:true,from:13,to:15}},"mood",at(14),tz));assert.ok(a({quiet:{on:true,from:13,to:15}},"mood",at(15),tz));
  assert.ok(a({notifyOff:["task"],quiet:{on:true,from:0,to:23}},"erase",at(3),tz),"safety messages always arrive");
});
test("task packs are valid",()=>{
  const{PACKS:K,expOf}=require("../src/logic");
  assert.equal(new Set(K.map(p=>p.id)).size,K.length);assert.ok(K.some(p=>p.id==="classic"));
  for(const p of K){assert.ok(p.tasks.length>=3&&p.tasks.length<=6,p.id);for(const[l,e]of p.tasks){assert.ok(l.length>0&&l.length<=32,l);assert.equal(expOf(e),e,l)}}
});
