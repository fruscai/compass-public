const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const elements=new Map();function el(s){if(!elements.has(s))elements.set(s,{hidden:false,style:{},value:'',textContent:'',innerHTML:''});return elements.get(s)}
const storage=new Map(),dbStorage=new Map(),intervals=new Map(),dbControls={fail:false,pause:false,pending:[]};
const indexedDB={
 open(){
  const request={};
  queueMicrotask(()=>{
   request.result={
    createObjectStore(){},
    transaction(_name,mode){
     const before=dbStorage.transactionTail||Promise.resolve();
     let release;
     dbStorage.transactionTail=new Promise(resolve=>{release=resolve});
     const store={
      get(k){
       const request={};
       before.then(()=>{
        request.result=dbStorage.get(k);
        request.onsuccess();
        if(mode==='readonly')release();
       });
       return request;
      },
      put(v,k){
       before.then(()=>{
        const finish=fail=>{
         if(fail){tx.error=Error('Synthetic quota failure');tx.onabort()}
         else{dbStorage.set(k,v);tx.oncomplete()}
         release();
        };
        if(dbControls.pause)dbControls.pending.push(finish);else finish(dbControls.fail);
       });
      }
     };
     const tx={objectStore:()=>store,abort(){tx.onabort();release()}};
     return tx;
    }
   };
   request.onupgradeneeded();
   request.onsuccess();
  });
  return request;
 }
};
const ctx={document:{querySelector:el,querySelectorAll:()=>[],getElementById:s=>el('#'+s),createElement:()=>({click(){}})},crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Uint8Array,Date,JSON,Math,String,Object,Array,Promise,btoa,atob,Blob,URL,structuredClone,confirm:()=>true,indexedDB,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{hash:'#today'},addEventListener(){},setInterval:(fn,ms)=>{const id=intervals.size+1;intervals.set(id,{fn,ms});return id},clearInterval:id=>{intervals.delete(id)},setTimeout:()=>0,window:{scrollTo(){}},console};
vm.createContext(ctx);let src=fs.readFileSync('dist/app.js','utf8');src+='\nglobalThis.test={trackerStats,trackerStart,applyProfile,trackerMarkup,render,derive,empty,validate,days,day,esc,save,due,record,periodDates,photoMarkup,entryMarkup,b64,historyView,journalView,journalEntry,journalPagesMarkup,preparePhoto,sobrietySetup,trackerInput,tool,gate,backup,mutate,restore,settings,encryptVault,workshops,habitsView,habitCount,isRestoring:()=>restoring,get:()=>state,set:(s,k,sl)=>{session++;viewVersion++;state=s;key=k;salt=sl}}';vm.runInContext(src,ctx);
(async()=>{await new Promise(r=>setImmediate(r));const t=ctx.test,s=t.empty();assert.equal(t.days('2026-11-03','2026-11-01'),2);assert.equal(t.esc('<script>'),'&lt;script&gt;');const salt=crypto.getRandomValues(new Uint8Array(16));const key=await t.derive('test phrase sufficiently long',salt);t.set(s,key,salt);
const picture='data:image/jpeg;base64,'+'A'.repeat(200000);t.record('morning',{Action:'Call a friend'},picture);await t.save();const vault=dbStorage.get('compass-vault-v1');assert(vault.data.length>200000);assert(!JSON.stringify(vault).includes('Call a friend'));const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(vault.iv),c=>c.charCodeAt(0))},key,Uint8Array.from(atob(vault.data),c=>c.charCodeAt(0)));assert.equal(JSON.parse(new TextDecoder().decode(plain)).entries[0].photo,picture);
const wrong=await t.derive('a different passphrase',salt);await assert.rejects(()=>crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(vault.iv),c=>c.charCodeAt(0))},wrong,Uint8Array.from(atob(vault.data),c=>c.charCodeAt(0))));assert(t.due(s.schedule[0]));s.completed.morning=t.day();assert(!t.due(s.schedule[0]));t.record('morning',{Action:'Updated action'},null);assert.equal(s.entries.length,1);assert.equal(s.entries[0].photo,null);t.record('evening',{Journal:'A moment'},picture);assert.equal(s.entries.length,2);t.validate(s);
assert.equal(t.periodDates('month','2024-02-10').length,29);assert.equal(t.periodDates('month','2026-02-10').length,28);assert.equal(t.periodDates('week','2026-11-01')[0],'2026-10-26');assert.equal(t.periodDates('week','2026-01-01')[6],'2026-01-04');assert.equal(t.photoMarkup('javascript:alert(1)'), '');assert.equal(t.photoMarkup('data:image/svg+xml;base64,AAAA'),'');assert(t.photoMarkup(picture).includes('<img'));assert(t.entryMarkup(s.entries[0]).includes('<img'));
t.historyView((a,b)=>a+b);assert(el('#calendar').innerHTML.includes('data-day'));el('#month-view').onclick();assert(el('#period-title').textContent.includes('2026'));el('#period-prev').onclick();el('#history-today').onclick();t.tool('morning');assert(!el('#app').innerHTML.includes('checkin-photo'));for(const label of ['I will FOCUS on:','I am GRATEFUL for:','I am ANXIOUS about:'])assert(el('#app').innerHTML.includes(label));t.tool('evening');assert(el('#app').innerHTML.includes('checkin-photo'));assert(el('#app').innerHTML.includes('Follow-through'));assert(el('#app').innerHTML.includes('A picture from a good moment'));
const epoch=Date.parse('2026-10-01T10:00:00Z'),stats=t.trackerStats({startTime:'2026-10-01T10:00:00Z',dailySpend:'20'},epoch+(7*86400+2*3600+3*60+4)*1000);assert.equal(stats.days,7);assert.equal(stats.hours,2);assert.equal(stats.minutes,3);assert.equal(stats.seconds,4);assert.equal(stats.next,14);assert(stats.saved>140);assert.equal(t.trackerStats({},epoch),null);assert.equal(t.trackerStats({startTime:'2026-10-02T00:00:00Z'},epoch),null);assert.equal(t.trackerStats({startTime:'nonsense'},epoch),null);assert.equal(t.trackerStats({start:'2026-10-01'},new Date('2026-10-02T00:00:00').getTime()).days,1);assert.equal(t.trackerStats({startTime:'2026-10-01T10:00:00Z'},epoch+86400000).next,3);const entryCount=s.entries.length;t.applyProfile({startTime:'2026-01-01T12:00',dailySpend:'25',currency:'USD'});assert.equal(s.entries.length,entryCount);assert.equal(s.dailySpend,'25');assert.throws(()=>t.applyProfile({startTime:'2099-01-01T12:00',dailySpend:'0'}));assert.throws(()=>t.applyProfile({startTime:'',dailySpend:'-1'}));assert(t.trackerMarkup().includes('milestone-progress'));t.render();assert(el('#app').innerHTML.includes('Sobriety tracker'));
await regressions(t,key,salt);
await journalChecks(t,key,salt);
await sobrietyChecks(t,key,salt);
await practiceChecks(t,key,salt);
for(const f of ['index.html','style.css','app.js','icon.svg','manifest.webmanifest'])assert(fs.existsSync('dist/'+f));console.log('Passed: live sobriety clock, milestone boundaries, savings, legacy dates, profile validation, history preservation; photo-sized encrypted vault and wrong password, daily edit/remove photo, safe image rendering, recurrence, leap years and week boundaries, history controls, daily photo/journal forms.');})().catch(e=>{console.error(e);process.exitCode=1});

async function regressions(t,key,salt){
ctx.FormData=class{constructor(target){this.pairs=Object.entries(target.values||{})}get(name){return this.pairs.find(([k])=>k===name)?.[1]??null}[Symbol.iterator](){return this.pairs[Symbol.iterator]()}};
const waitFor=async predicate=>{const deadline=Date.now()+3000;while(!predicate()&&Date.now()<deadline)await new Promise(r=>setTimeout(r,1));assert(predicate())};
const submit=values=>({preventDefault(){},target:{values},submitter:{disabled:false}});
const seed=()=>{const state=t.empty();state.values=['Synthetic private value'];t.set(state,key,salt);ctx.location.hash='#today';return state};
for(const change of [s=>s.completed=null,s=>s.entries=[null],s=>s.schedule[0].every='<img src=x onerror=alert(1)>',s=>s.schedule[0].every=0,s=>s.schedule[0].anchor='2026-02-30',s=>s.schedule[0].time='25:00',s=>s.schedule[0].id='__proto__',s=>s.dailySpend='Infinity']){const bad=t.empty();change(bad);assert.throws(()=>t.validate(bad),/Invalid vault/)}
const malicious=seed();malicious.schedule[2].every='<img src=x onerror=alert(1)>';t.render();assert(!el('#app').innerHTML.includes('<img src=x'));assert(el('#app').innerHTML.includes('&lt;img'));t.settings((a,b)=>a+b);assert(!el('#app').innerHTML.includes('<img src=x'));
let state=seed();dbControls.pause=true;t.tool('morning');let pending=el('#exercise').onsubmit(submit({Journal:'unsaved synthetic reflection'}));await waitFor(()=>dbControls.pending.length===1);vm.runInContext('lastTouch=Date.now()-600001',ctx);[...intervals.values()].find(x=>x.ms===15000).fn();assert.equal(t.get(),null);dbControls.pending.shift()(true);dbControls.pause=false;await pending;assert.equal(t.get(),null);
state=seed();dbControls.pause=true;t.tool('morning');pending=el('#exercise').onsubmit(submit({Journal:'pending synthetic reflection'}));await waitFor(()=>dbControls.pending.length===1);el('#lock').onclick();assert.equal(t.get(),null);dbControls.pending.shift()(false);dbControls.pause=false;await pending;assert.equal(t.get(),null);
state=seed();dbControls.pause=true;t.tool('morning');pending=el('#exercise').onsubmit(submit({Journal:'latest queued reflection'}));await waitFor(()=>dbControls.pending.length===1);t.gate();el('#pass').value='test phrase sufficiently long';const unlocking=el('#unlock').onsubmit(submit({}));dbControls.pending.shift()(false);dbControls.pause=false;await pending;await unlocking;assert.equal(t.get().entries[0].data.Journal,'latest queued reflection');
state=seed();dbControls.pause=true;t.tool('morning');pending=el('#exercise').onsubmit(submit({Journal:'old session'}));await waitFor(()=>dbControls.pending.length===1);t.gate();const newer=seed();newer.reason='new session';dbControls.pending.shift()(true);dbControls.pause=false;await pending;assert.equal(t.get(),newer);assert.equal(t.get().reason,'new session');
state=seed();dbControls.pause=true;t.tool('morning');pending=el('#exercise').onsubmit(submit({Journal:'stay on chosen route'}));await waitFor(()=>dbControls.pending.length===1);ctx.location.hash='#settings';t.render();dbControls.pending.shift()(false);dbControls.pause=false;await pending;assert.equal(ctx.location.hash,'#settings');
state=seed();dbControls.fail=true;await t.mutate(s=>{s.values=['rejected change']});assert.equal(t.get(),state);assert.equal(state.values[0],'Synthetic private value');dbControls.fail=false;assert(await t.mutate(s=>{s.values=['retry accepted']}));assert.equal(state.values[0],'retry accepted');
vm.runInContext('globalThis.preparedPhotos=[];preparePhoto=()=>new Promise((resolve,reject)=>preparedPhotos.push({resolve,reject}));globalThis.downloaded=[];download=(data,name,type)=>downloaded.push({data,name,type})',ctx);
state=seed();t.tool('evening');const oldPreparation=el('#checkin-photo').onchange({target:{files:[{type:'image/jpeg'}]}});t.tool('evening');ctx.preparedPhotos.shift().resolve('data:image/jpeg;base64,AAAA');await oldPreparation;assert(!el('#photo-preview').innerHTML.includes('AAAA'));await el('#exercise').onsubmit(submit({Journal:'evening synthetic reflection'}));assert.equal(state.entries[0].photo,null);
state=seed();t.tool('evening');const first=el('#checkin-photo').onchange({target:{files:[{type:'image/jpeg'}]}}),second=el('#checkin-photo').onchange({target:{files:[{type:'image/jpeg'}]}});ctx.preparedPhotos[1].resolve('data:image/jpeg;base64,BBBB');await second;ctx.preparedPhotos[0].resolve('data:image/jpeg;base64,AAAA');await first;ctx.preparedPhotos.length=0;assert(el('#photo-preview').innerHTML.includes('BBBB'));await el('#exercise').onsubmit(submit({Journal:'newest photo wins'}));assert.equal(state.entries[0].photo,'data:image/jpeg;base64,BBBB');
state=seed();t.tool('evening');const removed=el('#checkin-photo').onchange({target:{files:[{type:'image/jpeg'}]}});el('#remove-photo').onclick();ctx.preparedPhotos.shift().resolve('data:image/jpeg;base64,AAAA');await removed;assert.equal(el('#photo-preview').innerHTML,'');await el('#exercise').onsubmit(submit({Journal:'removed photo stays removed'}));assert.equal(state.entries[0].photo,null);
state=seed();dbControls.fail=true;const beforeDownload=ctx.downloaded.length;await t.backup();assert.equal(ctx.downloaded.length,beforeDownload+1);const backupVault=JSON.parse(ctx.downloaded.at(-1).data),decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(backupVault.iv),c=>c.charCodeAt(0))},key,Uint8Array.from(atob(backupVault.data),c=>c.charCodeAt(0)));assert.equal(JSON.parse(new TextDecoder().decode(decrypted)).values[0],'Synthetic private value');dbControls.fail=false;
ctx.prompt=()=> 'synthetic restore passphrase';const restoreKey=await t.derive(ctx.prompt(),salt),restoreState=t.empty();restoreState.reason='restored synthetic vault';const restoredVault=await t.encryptVault(JSON.stringify(restoreState),restoreKey,salt),event=()=>({target:{value:'synthetic',files:[{size:1000,text:async()=>JSON.stringify(restoredVault)}]}});
state=seed();dbControls.pause=true;pending=t.mutate(s=>{s.reason='pending old save'});await waitFor(()=>dbControls.pending.length===1);const restoring=t.restore(event());await waitFor(()=>t.isRestoring());assert.equal(t.get(),null);assert.equal(await t.mutate(s=>{s.reason='late stale save'}),false);dbControls.pending.shift()(false);await pending;await waitFor(()=>dbControls.pending.length===1);dbControls.pending.shift()(false);dbControls.pause=false;await restoring;assert.equal(t.get(),null);assert.equal(t.isRestoring(),false);assert.equal(dbStorage.get('compass-vault-v1').data,restoredVault.data);
state=seed();const vaultBeforeInvalid=dbStorage.get('compass-vault-v1');const invalidState=t.empty();invalidState.completed=null;const invalidVault=await t.encryptVault(JSON.stringify(invalidState),restoreKey,salt);await t.restore({target:{value:'synthetic',files:[{size:1000,text:async()=>JSON.stringify(invalidVault)}]}});assert.equal(dbStorage.get('compass-vault-v1'),vaultBeforeInvalid);assert.equal(t.get(),state);
console.log('Passed: lock during rejected or pending saves, stale session completion, navigation during save, failed mutation retry, malformed import rejection and HTML escaping, photo navigation/order/removal races, backup under quota failure, serialized restore and rejected backup preservation.');
}

async function journalChecks(t,key,salt){
const event=()=>({preventDefault(){},target:{},submitter:{disabled:false}});
const waitFor=async predicate=>{const deadline=Date.now()+3000;while(!predicate()&&Date.now()<deadline)await new Promise(r=>setTimeout(r,1));assert(predicate())};
const state=t.empty();t.set(state,key,salt);ctx.location.hash='#journal';t.render();assert(el('#nav').innerHTML.includes('#journal'));assert(el('#app').innerHTML.includes('New journal entry'));
let removeButtons=[];ctx.document.querySelectorAll=selector=>selector==='[data-remove-page]'?(removeButtons=[...el('#journal-page-previews').innerHTML.matchAll(/data-remove-page="(\d+)"/g)].map(match=>({dataset:{removePage:match[1]}}))):[];
vm.runInContext('globalThis.preparedPhotos=[];preparePhoto=(file,options)=>new Promise((resolve,reject)=>preparedPhotos.push({file,options,resolve,reject}))',ctx);
t.journalEntry();el('#journal-title').value='Synthetic pages';el('#journal-note').value='';await el('#journal-form').onsubmit(event());assert.equal(state.entries.length,0);
const choosing=el('#journal-pages').onchange({target:{value:'synthetic',files:[{type:'image/jpeg'},{type:'image/jpeg'}]}});assert(el('#journal-save').disabled);assert.equal(ctx.preparedPhotos[0].options.dimension,2048);ctx.preparedPhotos[0].resolve('data:image/jpeg;base64,AAAA');await waitFor(()=>ctx.preparedPhotos.length===2);ctx.preparedPhotos[1].resolve('data:image/jpeg;base64,BBBB');await choosing;assert(!el('#journal-save').disabled);assert.equal(removeButtons.length,2);await el('#journal-form').onsubmit(event());assert.equal(state.entries.length,1);const id=state.entries[0].id;assert.equal(state.entries[0].type,'journal');assert.equal(state.entries[0].pages.length,2);t.validate(state);assert(t.entryMarkup(state.entries[0]).includes('Journal page 2'));
t.journalEntry();el('#journal-title').value='';el('#journal-note').value='Synthetic separate journal note';await el('#journal-form').onsubmit(event());assert.equal(state.entries.length,2);assert.equal(state.entries[0].pages.length,0);
t.journalEntry(id);removeButtons[0].onclick();dbControls.fail=true;await el('#journal-form').onsubmit(event());assert.equal(state.entries.find(entry=>entry.id===id).pages.length,2);dbControls.fail=false;await el('#journal-form').onsubmit(event());assert.equal(state.entries.length,2);assert.equal(state.entries.find(entry=>entry.id===id).pages.length,1);assert.equal(state.entries.find(entry=>entry.id===id).pages[0],'data:image/jpeg;base64,BBBB');
ctx.location.hash='#history';t.render();assert(!el('#entries').innerHTML.includes('Synthetic separate journal note'));ctx.location.hash='#journal';t.render();assert(el('#app').innerHTML.includes('Synthetic separate journal note'));
await t.save();const vault=dbStorage.get('compass-vault-v1'),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(vault.iv),c=>c.charCodeAt(0))},key,Uint8Array.from(atob(vault.data),c=>c.charCodeAt(0))),reloaded=JSON.parse(new TextDecoder().decode(plain));t.validate(reloaded);assert.equal(reloaded.entries.find(entry=>entry.id===id).pages[0],'data:image/jpeg;base64,BBBB');
for(const pages of [['data:image/svg+xml;base64,AAAA'],Array(11).fill('data:image/jpeg;base64,AAAA'),['data:image/jpeg;base64,'+'A'.repeat(1600000)],'not an array']){const bad=structuredClone(reloaded);bad.entries[0].pages=pages;assert.throws(()=>t.validate(bad),/Invalid vault/)}
t.journalEntry();el('#journal-note').value='';el('#journal-title').value='';await el('#journal-pages').onchange({target:{value:'synthetic',files:Array(11).fill({type:'image/jpeg'})}});assert(el('#journal-status').textContent.includes('up to 10'));
ctx.preparedPhotos.length=0;const late=el('#journal-pages').onchange({target:{value:'synthetic',files:[{type:'image/jpeg'}]}});t.gate();ctx.preparedPhotos[0].resolve('data:image/jpeg;base64,AAAA');await late;assert.equal(t.get(),null);
const legacy=t.empty();t.set(legacy,key,salt);t.record('morning',{Journal:'Preserved older morning note',Action:'Older action'},'data:image/jpeg;base64,AAAA');t.tool('morning');assert(!el('#app').innerHTML.includes('checkin-photo'));await el('#exercise').onsubmit({preventDefault(){},target:{values:{Focus:'Read a book',Gratitude:'Family',Anxiety:'Work'}},submitter:{disabled:false}});assert.equal(legacy.entries[0].photo,'data:image/jpeg;base64,AAAA');assert.equal(legacy.entries[0].data.Journal,'Preserved older morning note');assert.equal(legacy.entries[0].data.Focus,'Read a book');t.validate(legacy);
console.log('Passed: morning prompts, evening-only attachment, separate journal navigation/history, photo-only and text-only entries, ordered page uploads, failed-edit retry and page removal, encrypted page preservation, invalid-page rejection, page limits, lock during preparation and legacy morning preservation.');
}

async function sobrietyChecks(t,key,salt){
const state=t.empty();t.set(state,key,salt);t.record('journal',{Journal:'Keep this journal entry'},null,['data:image/jpeg;base64,AAAA']);const entries=JSON.stringify(state.entries);
t.applyProfile({startTime:'2026-10-01T10:00',dailySpend:'15',currency:'USD',reason:'Synthetic reason'});assert.equal(state.startHistory.length,0);const first=state.startTime;
t.applyProfile({startTime:'2026-10-01T10:00',dailySpend:'16',currency:'USD',reason:'Updated reason'});assert.equal(state.startHistory.length,0);
t.applyProfile({startTime:'2026-10-02T10:00',dailySpend:'16',currency:'USD'});assert.equal(state.startHistory.length,1);assert.equal(state.startHistory[0].startTime,first);assert.equal(JSON.stringify(state.entries),entries);const second=state.startTime;
ctx.confirm=()=>false;assert.equal(t.applyProfile({startTime:'2026-10-03T10:00',dailySpend:'16',currency:'USD'}),false);assert.equal(state.startTime,second);assert.equal(state.startHistory.length,1);ctx.confirm=()=>true;
dbControls.fail=true;assert.equal(await t.mutate(()=>t.applyProfile({startTime:'2026-10-03T10:00',dailySpend:'16',currency:'USD'})),false);assert.equal(state.startTime,second);assert.equal(state.startHistory.length,1);dbControls.fail=false;
state.startTime='2026-01-01T12:00:31.500Z';state.start=t.day(new Date(state.startTime));const precise=state.startTime,count=state.startHistory.length;t.applyProfile({startTime:t.trackerInput(),dailySpend:'16',currency:'USD'});assert.equal(state.startTime,precise);assert.equal(state.startHistory.length,count);
assert.throws(()=>t.applyProfile({startTime:'2099-01-01T10:00',dailySpend:'16',currency:'USD'}));assert.equal(state.startTime,precise);
ctx.location.hash='#sobriety';t.render();assert(el('#app').innerHTML.includes('Started from'));assert(el('#app').innerHTML.includes('Previous start dates'));await el('#sobriety-setup').onsubmit({preventDefault(){},target:{values:{date:'2026-10-01',time:'10:00',dailySpend:'20',currency:'USD',reason:'Synthetic setup reason'}},submitter:{disabled:false}});assert.equal(state.reason,'Synthetic setup reason');assert.equal(state.dailySpend,'20');assert.equal(JSON.stringify(state.entries),entries);assert.equal(ctx.location.hash,'#today');assert(t.trackerMarkup().includes('Started from'));
t.validate(state);await t.save();const vault=dbStorage.get('compass-vault-v1'),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(vault.iv),c=>c.charCodeAt(0))},key,Uint8Array.from(atob(vault.data),c=>c.charCodeAt(0))),restored=JSON.parse(new TextDecoder().decode(plain));assert.equal(restored.startHistory.length,state.startHistory.length);assert.equal(JSON.stringify(restored.entries),entries);t.validate(restored);
for(const history of [null,{},['2026-01-01'],[{startTime:'not a date',changedAt:new Date().toISOString()}]]){const bad=structuredClone(restored);bad.startHistory=history;assert.throws(()=>t.validate(bad),/Invalid vault/)}
console.log('Passed: started-from setup, previous start dates, cancelled changes, rejected-save rollback, exact timestamp preservation, future-date rejection, journal preservation and encrypted history roundtrip.');
}

async function practiceChecks(t,key,salt){
const originalQueries=ctx.document.querySelectorAll;
let controls=[],sections=[];
ctx.document.querySelectorAll=selector=>selector==='[data-workshop-step]'?sections:selector==='[data-habit]'?controls:[];
const event=()=>({preventDefault(){},target:{}});
for(const type of Object.keys(t.workshops)){
const state=t.empty();state.values=['Health','Connection'];t.set(state,key,salt);ctx.location.hash='#tools';sections=t.workshops[type].steps.map((_,i)=>({dataset:{workshopStep:String(i)}}));
t.tool(type);el('#workshop-form').values={};assert.equal(el('#workshop-position').textContent,'Step 1 of '+(sections.length+1));
for(let i=0;i<sections.length;i++)el('#workshop-next').onclick();
await el('#workshop-form').onsubmit(event());assert.equal(state.entries.length,0);assert(el('#workshop-error').textContent.includes('few words'));
const data=Object.fromEntries(t.workshops[type].steps.flatMap(step=>step.fields).map(([name,,kind])=>[name,kind==='range'?'5':kind==='select'?'Not rated':'Synthetic <script> & '+name]));el('#workshop-form').values=data;
el('#workshop-previous').onclick();el('#workshop-next').onclick();assert(!el('#workshop-answers').innerHTML.includes('<script>'));assert(el('#workshop-answers').innerHTML.includes('&lt;script&gt;'));
dbControls.fail=true;await el('#workshop-form').onsubmit(event());assert.equal(state.entries.length,0);assert(!el('#workshop-save').disabled);dbControls.fail=false;
await el('#workshop-form').onsubmit(event());assert.equal(state.entries.length,1);assert.equal(state.entries[0].type,type);assert.equal(state.entries[0].data[Object.keys(data)[0]],Object.values(data)[0]);t.validate(state);
const stale=el('#workshop-form').onsubmit;t.gate();await stale(event());assert.equal(t.get(),null)
}
const state=t.empty();delete state.habits;t.validate(state);t.set(state,key,salt);ctx.location.hash='#habits';t.render();
el('#habit-name').value='Synthetic walking';el('#habit-target').value='3';dbControls.fail=true;await el('#habit-form').onsubmit(event());assert.equal(state.habits,undefined);dbControls.fail=false;await el('#habit-form').onsubmit(event());assert.equal(state.habits.length,1);const habit=state.habits[0];assert.equal(habit.target,3);assert.equal(habit.created,t.periodDates('week',t.day())[0]);
controls=[{dataset:{habit:habit.id,date:t.day()},checked:true}];t.habitsView((a,b)=>a+b);await controls[0].onchange();assert.equal(habit.dates.length,1);assert.equal(t.habitCount(habit,t.periodDates('week',t.day())),1);
controls[0].checked=false;dbControls.fail=true;await controls[0].onchange();assert.equal(state.habits[0].dates.length,1);dbControls.fail=false;await controls[0].onchange();assert.equal(state.habits[0].dates.length,0);
state.habits[0].dates=[t.day()];t.validate(state);await t.save();const vault=dbStorage.get('compass-vault-v1');assert(!JSON.stringify(vault).includes('Synthetic walking'));const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Uint8Array.from(atob(vault.iv),c=>c.charCodeAt(0))},key,Uint8Array.from(atob(vault.data),c=>c.charCodeAt(0))),reloaded=JSON.parse(new TextDecoder().decode(plain));t.validate(reloaded);assert.equal(reloaded.habits[0].dates[0],t.day());
for(const change of [h=>h.target=8,h=>h.target=1.5,h=>h.dates.push(t.day()),h=>h.dates=['2000-01-01'],h=>h.dates=['2026-02-30'],h=>h.name='',h=>h.paused='true']){const bad=structuredClone(reloaded);change(bad.habits[0]);assert.throws(()=>t.validate(bad),/Invalid vault/)}
const duplicate=structuredClone(reloaded);duplicate.habits.push(duplicate.habits[0]);assert.throws(()=>t.validate(duplicate),/Invalid vault/);
ctx.location.hash='#tools';state.values=[];t.render();assert(el('#app').innerHTML.includes('Fill in my HOV'));ctx.location.hash='#values';t.render();for(let i=0;i<5;i++)el('#v'+i).value='Priority '+(i+1);await el('#valuesForm').onsubmit(event());assert.equal(state.values.length,5);assert.equal(ctx.location.hash,'#today');t.validate(state);
ctx.document.querySelectorAll=originalQueries;
console.log('Passed: seven guided exercises, review escaping, empty-answer rejection, failed-save retry, stale workshop submission, legacy vault habits, weekly count and toggle rollback, encrypted habit roundtrip, malformed habit rejection and five-item HOV setup.');
}
