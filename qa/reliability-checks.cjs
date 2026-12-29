'use strict';
// Deterministic recovery and service-worker regressions with synthetic state.
// Actual application functions run with disposable storage/DOM doubles.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const sourceRoot=process.env.AUDIT_SOURCE_DIR || path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(sourceRoot,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(sourceRoot,'sw.js'),'utf8');
const results=[];
function section(start,end){const a=html.indexOf(start),b=html.indexOf(end,a);assert(a>=0&&b>a);return html.slice(a,b);}
function check(name,run){return Promise.resolve().then(run).then(detail=>{results.push({name,status:'PASS',detail});console.log('PASS '+name+(detail===undefined?'':' '+JSON.stringify(detail)));}).catch(e=>{results.push({name,status:'FAIL',error:e.stack});console.error('FAIL '+name+' '+e.stack);process.exitCode=1;});}
class MemoryStorage{constructor(){this.m=new Map();}getItem(k){return this.m.has(k)?this.m.get(k):null;}setItem(k,v){this.m.set(k,String(v));}removeItem(k){this.m.delete(k);}}
const cloned=x=>JSON.parse(JSON.stringify(x));
const createPageSource=section('function fmtTime(t){','\n')+'\n'+section('function createPatientPage(){','\nlet initialized = false;');
function app(local,session,clock,installed=true){
 const elements=new Map();
 function element(id=''){
  const listeners=new Map();
  return {id,hidden:false,dataset:{},style:{},open:false,textContent:'',content:{firstElementChild:{cloneNode:()=>element()}},append(){},after(){},replaceChildren(){},querySelectorAll:()=>[],
   addEventListener(type,fn){listeners.set(type,fn);},click(){listeners.get('click')?.();},setAttribute(){},removeAttribute(){},focus(){},scrollIntoView(){},showModal(){this.open=true;},close(){this.open=false;}};
 }
 const doc={querySelector(sel){if(!elements.has(sel))elements.set(sel,element(sel));return elements.get(sel);},createElement:()=>element(),addEventListener(){}};
 const windowEvents=new Map();
 const env={windowEvents,document:doc,navigator:{standalone:installed},window:{localStorage:local,sessionStorage:session,matchMedia:()=>({matches:installed}),addEventListener(type,fn){windowEvents.set(type,fn);},scrollTo(){}},setTimeout:()=>1,clearTimeout(){},console,Date:class extends Date{static now(){return clock.now;}},Math};
 env.mountPatient=(root,seed,page)=>{
   env.page=page;const vals=cloned(seed.vals||{}),layout=cloned(seed.layout||{v:4,sections:[]});
   let office={values:[],writable:true,baseline:[],readFailed:false};
   const p={root,vals,serialize:()=>({vals:cloned(vals),meta:seed.meta||{},preservedAnswers:[]}),getOffice:()=>office,hasPendingOffice:()=>false,hasContent:()=>Object.values(vals).some(Boolean),name:()=>vals.name||'',visitId:()=>seed.meta?.visitId || (seed.meta?.officeId ? 'visit-office-' + seed.meta.officeId : 'visit-form-' + root.id),officeId:()=>seed.meta?.officeId || null,title(){},renderSaveState(){},getLayout:()=>layout,acceptsLayout:value=>!!value&&Array.isArray(value.sections),offerRestore:(d,alternative)=>{env.offered=cloned(d);env.alternative=alternative ? cloned(alternative) : null;},destroy(){},collapse(){},resize(){},focus(){},applyOffice:(values,writable,baseline,readFailed)=>{office={values,writable,baseline,readFailed};},keepPendingOffice(){},renderOffice(){},flushLayout(){},renderCopyButton(){},focusName(){},progress:()=>({messageStatus:'not-copied',pendingCurrentOffice:false}),snapshotMessageStatus:()=>'not-copied',visitSummary:()=>({age:'',positives:[],labs:''}),houseFacts:()=>({name:'',pharmacy:'',polholder:'',positives:[]}),renderHouseOffer(){}};
   p.progress=()=>({dob:vals.dob||'',messageStatus:vals.name||vals.notes?'not-copied':'blank',pendingCurrentOffice:false,officePending:false,officeSaved:false,pendingCopies:[]});
   env.lastPatient=p;return p;
 };
 vm.createContext(env);vm.runInContext(createPageSource+'\ncreatePatientPage();',env);return env;
}
function abxEnv(){
 const env={DEFAULT_BASE:12,PHARMACY_PRESETS:['Madison','Westgate','Maple','Refuah'],norm:s=>String(s??'').trim().toLowerCase(),TABS:['visit','check','office'],console};
 vm.createContext(env);
 const code=section('function defaultLayout(){','\nconst WHEN_TEXT =')+section('function reconcileValues(','\nfunction pruneValues(')+section('function context(','\nfunction officeSteps(')+section('function normalizeLayout(){','\nfunction saveLayout(');
 vm.runInContext('let L; let V={}; let M={}; let preservedAnswers=[];'+section('function chips(str){','\nfunction listItems(')+'\n'+code+"\nfunction secsOf(t,layout=L){return layout.sections.filter(s=>s.tab===t)}; function fieldById(id,layout=L){return layout.sections.flatMap(s=>s.fields).find(f=>f.id===id)}; function validDob(){return true}; function fullYearDob(v){return v}; L=defaultLayout(); normalizeLayout(); globalThis.probe={layout:L,buildOutput,reconcileValues,context,normalizeLayout,migrateRecentAntibioticValues,getPreserved:()=>preservedAnswers};",env);
 return env.probe;
}
function worker(fetchImpl){
 const listeners={},buckets=new Map(),events={};let skipped=false;
 const cacheAPI={async open(name){if(!buckets.has(name))buckets.set(name,new Map());const map=buckets.get(name);return {async put(url,r){map.set(String(url),await r.clone().text());},async match(url){const v=map.get(String(url));return v===undefined?undefined:new Response(v,{headers:{'content-type':'text/html'}});}};},async match(url,opts={}){const names=opts.cacheName?[opts.cacheName]:[...buckets.keys()];for(const n of names){const hit=await (await this.open(n)).match(url);if(hit)return hit;}},async keys(){return [...buckets.keys()];},async delete(n){return buckets.delete(n);}};
 const env={URL,Response,Request,AbortController,console,caches:cacheAPI,fetch:(...args)=>fetchImpl(...args),setTimeout:fn=>{events.abort=fn;return 1;},clearTimeout(){},self:{location:{href:'https://example.test/app/sw.js'},addEventListener:(t,fn)=>listeners[t]=fn,skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{}}}};
 vm.createContext(env);vm.runInContext(sw,env);
 return {listeners,buckets,caches:cacheAPI,events,get skipped(){return skipped;},async install(){let p;listeners.install({waitUntil:x=>p=x});return p;},async navigate(){let p;listeners.fetch({request:{url:'https://example.test/app/',method:'GET',mode:'navigate'},respondWith:x=>p=x});return p;}};
}

const release=html.match(/<meta name="note-builder-version" content="([^"]+)">/)[1];
const cacheKey='hvnb-shell-/app/-'+release;
const shell=version=>'<meta name="note-builder-app" content="shell"><meta name="note-builder-version" content="'+version+'">';
(async()=>{
 await check('Page address check is silent at home and in tests, and sends only a plain address elsewhere',()=>{
  const code=section('// Page address check.','</script>');
  const sent=(href,referrer='')=>{
   const calls=[];
   vm.runInNewContext(code,{location:new URL(href),document:{referrer},Image:class{set src(value){calls.push(value);}}});
   return calls;
  };
  for(const href of ['https://hgeberg.github.io/home-visit-ma-note-builder/','https://hgeberg.github.io/home-visit-ma-note-builder/index.html?x=1','http://127.0.0.1:8080/','http://localhost:3000/']) assert.deepEqual(sent(href),[]);
  for(const [href,plain] of [['https://copy.example/notes/?name=SYNTHETIC#dob','https://copy.example/notes/'],['https://hgeberg.github.io.copy.example/','https://hgeberg.github.io.copy.example/'],['file:///C:/Saved/index.html','file:///C:/Saved/index.html']]){
   const calls=sent(href,'https://from.example/page?name=SYNTHETIC');
   assert.equal(calls.length,1);
   const url=new URL(calls[0]);
   assert.equal(url.hostname,'canarytokens.com');
   assert.equal(url.searchParams.get('l'),plain);
   assert.equal(url.searchParams.get('r'),'https://from.example/page');
   assert(!calls[0].includes('SYNTHETIC'));
  }
 });
 await check('Analytics report the real page address and nothing from the query string except a link label',()=>{
  const code=section('window.dataLayer = window.dataLayer || [];','</script>');
  const reported=href=>{
   const env={location:new URL(href),Date};env.window=env;
   vm.runInNewContext(code,env);
   const config=env.dataLayer.map(entry=>Array.from(entry)).find(entry=>entry[0]==='config');
   assert.equal(config[2].page_referrer,'');
   return config[2].page_location;
  };
  const live='https://hgeberg.github.io/home-visit-ma-note-builder/';
  assert.equal(reported(live),live);
  assert.equal(reported(live+'index.html#top'),live);
  assert.equal(reported(live+'?utm_source=company'),live+'?utm_source=company');
  assert.equal(reported(live+'?name=SYNTHETIC&utm_source=company&dob=1'),live+'?utm_source=company');
  assert.equal(reported(live+'?name=SYNTHETIC&utm_source=SYN%20THETIC'),live);
  assert.equal(reported('https://copy.example/notes/?name=SYNTHETIC'),'https://copy.example/notes/');
 });
 await check('Running rapid tests copy without positive prompts and survive saved-visit reconciliation',()=>{
  const p=abxEnv(),tests={};
  for(const id of ['strep','flu','covid']) tests[id]={on:true,r:'running',s:'B'};
  const values=p.reconcileValues({tests},p.layout);
  for(const id of Object.keys(tests)) assert.deepEqual(cloned(values.tests[id]),{on:true,r:'running'});
  const result=p.buildOutput(values);
  for(const label of ['Rapid strep','Rapid flu','Rapid COVID']){
   assert(result.text.includes(label+': running'));
   assert(!result.issues.some(issue=>issue.startsWith(label+':')));
  }
  assert.equal(result.ctx.anyPositive,false);
  assert(!result.issues.some(issue=>/aware|type|A or B/i.test(issue)));
 });
 await check('Only an active positive rapid flu waives the missing COVID lab warning',()=>{
  const p=abxEnv();
  const tests={flu:{on:true,r:'Positive',s:'B'},covid:{on:true,r:'Negative'},strep:{on:true,r:'Negative'}};
  const review=()=>p.buildOutput({tests});
  assert.deepEqual(Object.keys(review().ctx.rapidLabWarnings),['tests:strep']);
  assert(!review().issues.some(issue=>issue.startsWith('Rapid COVID: no matching lab')));
  tests.covid.r='';
  assert(review().issues.includes('Rapid COVID: result not marked'));
  assert(!review().ctx.rapidLabWarnings['tests:covid']);
  tests.covid.r='Negative';
  for(const flu of [{on:false,r:'Positive'},{on:true,r:'running'},{on:true,r:'Negative'},{on:true}]){
   tests.flu=flu;
   assert(review().ctx.rapidLabWarnings['tests:covid']);
  }
  tests.covid.r='Positive';
  tests.flu={on:true,r:'Negative'};
  assert(review().ctx.rapidLabWarnings['tests:flu']);
 });
 await check('Each rapid result offers a neutral running button that clears flu type and toggles off',()=>{
  const p=abxEnv(),layout=p.layout;
  const h=(tag,attrs,...children)=>({tag,...attrs,children,append(...items){this.children.push(...items);},addEventListener(){}});
  const env={h,V:{tests:{flu:{on:true,r:'Positive',s:'B'}}},refresh(){}};
  vm.createContext(env);vm.runInContext(section('function rapidLabGroup(item){','\nfunction labRequestScope(')+section('function testsField(f){','\n/* ---------- refresh:')+'\nglobalThis.render=testsField;',env);
  const f=layout.sections.flatMap(sec=>sec.fields).find(f=>f.id==='tests');
  const rows=env.render(f)[1].children;
  for(const row of rows){
   assert.equal(row.children.some(child=>child.class==='positive-flu-preference'),row.data.item==='flu');
   const res=row.children.find(child=>child.class==='chips res');
   if(['strep','flu','covid'].includes(row.data.item)){
    const button=res.children.find(child=>child.text==='running');
    assert(button);assert.equal(button.class,'chip');assert.equal(button.role,'radio');
    button.onclick();const start=env.V.tests[row.data.item].startedAt;assert(Number.isFinite(start));assert.deepEqual(cloned(env.V.tests[row.data.item]),{on:true,r:'running',startedAt:start});
    button.onclick();assert.deepEqual(cloned(env.V.tests[row.data.item]),{on:true});
    res.children.find(child=>child.text==='Negative').onclick();
    assert.equal(env.V.tests[row.data.item].r,'Negative');
   }else assert.equal(res,undefined);
  }
 });
 await check('Positive flu reuses the exact preference controls and returns them to Pharmacy when the result changes',()=>{
  function node(name){
   const n={name,children:[],parentNode:null,hidden:false,append(...items){for(const item of items){detach(item);item.parentNode=this;this.children.push(item);}},before(item){const parent=this.parentNode;detach(item);item.parentNode=parent;parent.children.splice(parent.children.indexOf(this),0,item);},replaceWith(item){const parent=this.parentNode;detach(item);const index=parent.children.indexOf(this);parent.children.splice(index,1,item);this.parentNode=null;item.parentNode=parent;}};return n;
  }
  function detach(item){if(item.parentNode){const siblings=item.parentNode.children;siblings.splice(siblings.indexOf(item),1);item.parentNode=null;}}
  const pharmacy=node('pharmacy'), first=node('pharmacy name'), pref=node('flu_pref'), form=node('tamiflu_form'), last=node('next field');
  pharmacy.append(first,pref,form,last);
  const area=node('positive flu'), row={dataset:{fid:'tests',item:'flu'}};
  area.closest=()=>row;
  const env={V:{tests:{flu:{on:true,r:'running'}},flu_pref:'Tamiflu',tamiflu_form:'Liquid'},$:(sel)=>sel.includes('flu_pref')?pref:form,$$:()=>[area],document:{createComment:()=>node('anchor')}};
  vm.createContext(env);
  vm.runInContext('const fluPreferenceHomes=new WeakMap();'+section('function positionFluPreferences(){','\n/* ---------- refresh:')+'\nglobalThis.place=positionFluPreferences;',env);
  env.place();assert.equal(area.hidden,true);assert.deepEqual(pharmacy.children,[first,pref,form,last]);
  env.V.tests.flu.r='Positive';env.place();assert.equal(area.hidden,false);assert.deepEqual(area.children,[pref,form]);
  env.place();assert.deepEqual(area.children,[pref,form]);
  env.V.tests.flu.r='Negative';env.place();assert.equal(area.hidden,true);assert.deepEqual(pharmacy.children,[first,pref,form,last]);assert.equal(area.children.length,0);
  env.V.tests.flu.r='Positive';env.place();delete env.V.tests.flu;env.place();assert.deepEqual(pharmacy.children,[first,pref,form,last]);assert.equal(env.V.flu_pref,'Tamiflu');assert.equal(env.V.tamiflu_form,'Liquid');
 });
 await check('Undoing a copied-patient edit preserves all answers from immediately before that edit',()=>{
  const copied={name:'SYNTHETIC ORIGINAL',inspic:true,tests:{flu:{on:true,r:'Positive',s:'B'}}};
  const before={...cloned(copied),k_confirm:true,k_pa:true,k_label:true,hidden_answer:'RETAINED'};
  const env={V:{...cloned(before),name:'SYNTHETIC NEXT'},M:{sentAt:1000,sentVals:copied},clone:cloned,fmtTime:()=>'',root:{},renderAll(){},saveDraft(){},page:{addPatient(){env.added=true;}},sheet:opts=>{env.guard=opts;}};
  vm.createContext(env);vm.runInContext(section('function sentGuard(','\n/* ---------- restore + layout updates ---------- */')+'\nsentGuard('+JSON.stringify(before)+');',env);
  env.guard.buttons[1].on();assert.deepEqual(JSON.parse(JSON.stringify(env.V)),before);assert.equal(env.added,true);assert.equal(env.M.sentVals.k_pa,undefined);
 });
 await check('A failed first session read preserves the original draft until Retry and Restore',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:2000};
  const original=JSON.stringify({version:4,t:1000,patients:[{vals:{name:'SYNTHETIC UNREAD DRAFT',notes:'KEEP THIS'}}]});session.setItem('hvnb_current_draft',original);
  const read=session.getItem.bind(session);let failed=false;session.getItem=k=>{if(k==='hvnb_current_draft'&&!failed){failed=true;throw Error('Synthetic first read');}return read(k);};
  const a=app(local,session,clock,false);assert.equal(read('hvnb_current_draft'),original);assert.equal(a.offered,undefined);assert.equal(a.document.querySelector('#draftReadWarning').hidden,false);
  a.windowEvents.get('pagehide')();assert.equal(read('hvnb_current_draft'),original);
  a.document.querySelector('#retryDraftRead').click();assert.equal(a.offered.patients[0].vals.notes,'KEEP THIS');assert.equal(read('hvnb_current_draft'),original);
  a.page.restore(a.offered);assert.equal(a.lastPatient.vals.notes,'KEEP THIS');a.lastPatient.vals.notes='RECOVERED AND SAVED';a.page.saveDraft();assert.equal(JSON.parse(read('hvnb_current_draft')).patients[0].vals.notes,'RECOVERED AND SAVED');
 });
 await check('Repeated draft-read failures block saving and shift events until the storage read succeeds',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:2000};
  const original=JSON.stringify({version:4,t:1000,patients:[{vals:{name:'SYNTHETIC PROTECTED'}}]});session.setItem('hvnb_current_draft',original);
  const read=session.getItem.bind(session);let fail=true;session.getItem=k=>{if(k==='hvnb_current_draft'&&fail)throw Error('Synthetic persistent read');return read(k);};
  const a=app(local,session,clock,false);a.document.querySelector('#retryDraftRead').click();a.windowEvents.get('pagehide')();a.windowEvents.get('focus')();
  assert.equal(read('hvnb_current_draft'),original);assert.equal(a.lastPatient,undefined);assert.equal(a.document.querySelector('#draftReadWarning').hidden,false);
  fail=false;a.document.querySelector('#retryDraftRead').click();assert.equal(a.offered.patients[0].vals.name,'SYNTHETIC PROTECTED');assert.equal(a.document.querySelector('#draftReadWarning').hidden,true);
 });
 for(const failedKind of ['session','device'])await check('An installed-app '+failedKind+' read failure preserves both recovery copies',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:3000};
  const state=notes=>JSON.stringify({version:4,t:notes==='DEVICE'?1000:2000,patients:[{vals:{name:'SYNTHETIC',notes}}]});
  const device=state('DEVICE'),windowDraft=state('WINDOW');local.setItem('hvnb_current_app_draft',device);session.setItem('hvnb_current_draft',windowDraft);
  const storage=failedKind==='session'?session:local,key=failedKind==='session'?'hvnb_current_draft':'hvnb_current_app_draft',read=storage.getItem.bind(storage);let fail=true;
  storage.getItem=k=>{if(k===key&&fail)throw Error('Synthetic unread recovery copy');return read(k);};
  const a=app(local,session,clock);assert.equal(a.lastPatient,undefined);a.windowEvents.get('pagehide')();fail=false;
  assert.equal(local.getItem('hvnb_current_app_draft'),device);assert.equal(session.getItem('hvnb_current_draft'),windowDraft);
  a.document.querySelector('#retryDraftRead').click();assert.equal(a.offered.patients[0].vals.notes,'WINDOW');assert.equal(a.alternative.patients[0].vals.notes,'DEVICE');
  a.page.restore(a.alternative);assert.equal(a.lastPatient.vals.notes,'DEVICE');
 });
 await check('Retry after a failed read with no saved draft opens a usable blank form',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:2000};const read=session.getItem.bind(session);let once=true;
  session.getItem=k=>{if(k==='hvnb_current_draft'&&once){once=false;throw Error('Synthetic first read');}return read(k);};
  const a=app(local,session,clock,false);assert.equal(a.lastPatient,undefined);a.document.querySelector('#retryDraftRead').click();assert.equal(a.offered,undefined);a.lastPatient.vals.name='NEW PATIENT';a.page.saveDraft();assert.equal(JSON.parse(session.getItem('hvnb_current_draft')).patients[0].vals.name,'NEW PATIENT');
 });
 await check('A stale installed window stays blocked after reload and retains both recovery choices',()=>{
  const local=new MemoryStorage(),sa=new MemoryStorage(),sb=new MemoryStorage(),clock={now:1000};
  let a=app(local,sa,clock);a.lastPatient.vals.name='SYNTHETIC';a.lastPatient.vals.notes='Original';a.page.saveDraft();
  clock.now=2000;const b=app(local,sb,clock);b.page.restore(b.offered);b.lastPatient.vals.notes='NEWER WORK FROM B';b.page.saveDraft();
  clock.now=3000;a.page.saveDraft();assert.equal(a.document.querySelector('#draftWarning').hidden,false);
  clock.now=4000;a=app(local,sa,clock);assert.equal(a.offered.patients[0].vals.notes,'Original');assert.equal(a.alternative.patients[0].vals.notes,'NEWER WORK FROM B');a.page.restore(a.offered);
  assert.equal(a.lastPatient.vals.notes,'Original');assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.notes,'NEWER WORK FROM B');assert.equal(a.document.querySelector('#draftWarning').hidden,false);
  clock.now=5000;a=app(local,sa,clock);a.page.restore(a.offered);assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.notes,'NEWER WORK FROM B');
  a.page.restore(a.alternative);assert.equal(a.lastPatient.vals.notes,'NEWER WORK FROM B');assert.equal(a.document.querySelector('#draftWarning').hidden,true);
 });
 await check('A transient durable failure can still recover newer session work and retry saving',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:1000};let a=app(local,session,clock);a.lastPatient.vals.name='SYNTHETIC';a.page.saveDraft();
  const write=local.setItem.bind(local);local.setItem=(k,v)=>{if(k==='hvnb_current_app_draft')throw Error('Synthetic quota');write(k,v);};
  clock.now=2000;a.lastPatient.vals.notes='UNSAVED NEWER SESSION';a.page.saveDraft();assert.equal(a.document.querySelector('#draftWarning').hidden,false);local.setItem=write;
  clock.now=3000;a=app(local,session,clock);assert.equal(a.alternative,null);a.page.restore(a.offered);assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.notes,'UNSAVED NEWER SESSION');assert.equal(a.document.querySelector('#draftWarning').hidden,true);
 });
 await check('Legacy divergent session drafts cannot replace an existing device recovery copy',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:3000};
  const state=notes=>({version:3,t:notes==='DEVICE'?1000:2000,layout:{v:4,sections:[]},patients:[{vals:{name:'SYNTHETIC',notes}}]});
  local.setItem('hvnb_current_app_draft',JSON.stringify(state('DEVICE')));session.setItem('hvnb_current_draft',JSON.stringify(state('WINDOW')));
  const a=app(local,session,clock);assert(a.alternative);a.page.restore(a.offered);assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.notes,'DEVICE');
 });
 await check('Renamed affirmative choices keep antibiotic detail visibility, output and warnings',()=>{
  const p=abxEnv(),f=p.layout.sections.flatMap(s=>s.fields).find(f=>f.id==='abx');f.opts=['No','Taken'];f.yesValue='Taken';
  const v=p.reconcileValues({name:'SYNTHETIC',dob:'01/01/2000',abx:'Yes',abx_name:'SYNTHETIC HISTORY',abx_when:'Last week'},p.layout,{choices:[{id:'abx',from:'Yes',to:'Taken'}]});
  assert.equal(p.context(v).recentAntibiotics,true);assert(p.buildOutput(v).text.includes('SYNTHETIC HISTORY, Last week'));
  assert.equal(p.buildOutput({...v,abx_name:'',abx_when:''}).issues.filter(issue=>/^(Recent antibiotic|When taken):/.test(issue)).length,2);
  assert(!p.buildOutput({...v,abx:'No'}).text.includes('SYNTHETIC HISTORY'));
 });
 await check('Old binary antibiotic imports gain a semantic affirmative value',()=>{
  const p=abxEnv(),f=p.layout.sections.flatMap(s=>s.fields).find(f=>f.id==='abx');f.opts=['No','Taken'];delete f.yesValue;p.normalizeLayout();assert.equal(f.yesValue,'Taken');assert.equal(p.context({abx:'Taken'}).recentAntibiotics,true);
 });
 await check('Legacy antibiotic free text remains preserved without inferring an affirmative answer',()=>{
  const p=abxEnv(),v={abx:'Amoxicillin last week'};p.migrateRecentAntibioticValues(v,true);assert.equal(v.abx_name,'Amoxicillin last week');assert(!v.abx);assert.equal(p.getPreserved().length,1);
 });
 await check('An older HTML release cannot install into the new worker cache',async()=>{
  const w=worker(async url=>new Response(String(url).endsWith('index.html')?shell('v8.24'):'asset',{headers:{'content-type':'text/html'}}));
  await assert.rejects(w.install());assert.equal(w.skipped,false);assert.equal(w.buckets.size,0);
 });
 await check('Matching release installs and activation removes only older app caches',async()=>{
  const w=worker(async url=>new Response(String(url).endsWith('index.html')?shell(release):'asset',{headers:{'content-type':'text/html'}}));
  await w.caches.open('hvnb-shell-/app/-v8.24');await w.caches.open('unrelated-cache');await w.install();assert(w.skipped);assert.equal(w.buckets.get(cacheKey).size,5);
  let pending;w.listeners.activate({waitUntil:p=>pending=p});await pending;assert(!w.buckets.has('hvnb-shell-/app/-v8.24'));assert(w.buckets.has('unrelated-cache'));
 });
 await check('A newer online release remains readable without contaminating the older release cache',async()=>{
  const w=worker(async()=>new Response(shell('v9.1'),{headers:{'content-type':'text/html'}}));
  await(await w.caches.open(cacheKey)).put('https://example.test/app/index.html',new Response(shell(release)));
  assert.equal(await(await w.navigate()).text(),shell('v9.1'));assert.equal(w.buckets.get(cacheKey).get('https://example.test/app/index.html'),shell(release));
 });
 await check('A timeout after HTML headers falls back to the saved app body',async()=>{
  const w=worker(async(request,options)=>new Response(new ReadableStream({start(controller){options.signal.addEventListener('abort',()=>controller.error(new DOMException('Synthetic timeout','AbortError')));}}),{headers:{'content-type':'text/html'}}));
  await(await w.caches.open(cacheKey)).put('https://example.test/app/index.html',new Response(shell(release)));
  const pending=w.navigate();await Promise.resolve();w.events.abort();assert.equal(await(await pending).text(),shell(release));
 });
 await check('Cache-write quota failures still return a readable online app',async()=>{
  const w=worker(async()=>new Response(shell(release),{headers:{'content-type':'text/html'}}));w.caches.open=async()=>({put:async()=>{throw Error('Synthetic quota');}});assert.equal(await(await w.navigate()).text(),shell(release));
 });
 await check('Durable failures stay visible even when session saving succeeds',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:1000};const a=app(local,session,clock);const write=local.setItem.bind(local);local.setItem=(k,v)=>{if(k==='hvnb_current_app_draft')throw Error('Synthetic quota');write(k,v);};a.lastPatient.vals.name='SYNTHETIC';a.page.saveDraft();assert(session.getItem('hvnb_current_draft'));assert.equal(a.document.querySelector('#draftWarning').hidden,false);
 });
 for(const installed of [false,true])await check((installed?'Installed app':'Ordinary browser')+' restores complete copied visits after three days and a new session',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:1000};
  const meta={sentAt:900,sentText:'Patient: SYNTHETIC\nNotes: COMPLETE SAVED VISIT',sentVals:{name:'SYNTHETIC',notes:'COMPLETE SAVED VISIT'},officeId:'synthetic-office'};
  session.setItem('hvnb_current_draft',JSON.stringify({version:4,t:900,patients:[{vals:{name:'SYNTHETIC',notes:'COMPLETE SAVED VISIT',k_pa:true},meta}]}));
  let a=app(local,session,clock,installed);a.page.restore(a.offered);a.page.saveDraft();
  assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.notes,'COMPLETE SAVED VISIT');
  clock.now+=3*24*60*60*1000;a=app(local,new MemoryStorage(),clock,installed);
  assert.equal(a.offered.patients[0].vals.name,'SYNTHETIC');assert.equal(a.offered.patients[0].vals.k_pa,true);
  assert.deepEqual(a.offered.patients[0].meta,{...meta,seenAt:900});a.page.restore(a.offered);assert.equal(a.lastPatient.vals.notes,'COMPLETE SAVED VISIT');
 });
 await check('Clear shift removes both recovery copies and unblocks the next shift',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:1000};const device='01234567-89ab-4cde-8fab-0123456789ab';local.setItem('hvnb_current_printing_device_v1',device);const a=app(local,session,clock);a.lastPatient.vals.name='SYNTHETIC';a.page.saveDraft();a.page.clearShift();assert.equal(local.getItem('hvnb_current_app_draft'),null);assert.equal(session.getItem('hvnb_current_draft'),null);assert.equal(local.getItem('hvnb_current_printing_device_v1'),device,'Clear shift preserves printing browser identity');a.lastPatient.vals.name='NEXT SHIFT';a.page.saveDraft();assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).patients[0].vals.name,'NEXT SHIFT');
 });
 await check('Height joins the vitals output, including zero feet and fractional inches, without extra lines',()=>{
  const p=abxEnv();
  for(const [feet,inches] of [['5','10'],['6','0'],['0','8.5']]){
   const result=p.buildOutput({name:'SYNTHETIC',temp:'98.6',height_ft:feet,height_in:inches,weight:'120'});
   assert(result.text.includes('Height: '+feet+' ft '+inches+' in'));
   assert(!result.text.includes('Height feet:'));assert(!result.text.includes('Height inches:'));
   assert(!result.issues.some(issue=>issue.startsWith('Height:')));
  }
  for(const [total,expected] of [['70','5 ft 10 in'],['70.1','5 ft 10.1 in'],['72','6 ft 0 in'],['8.5','0 ft 8.5 in'],['119.5','9 ft 11.5 in']]){
   const result=p.buildOutput({name:'SYNTHETIC',height_in:total});
   assert(result.text.includes('Height: '+expected));assert.equal(result.ctx.hasHeight,true);assert.equal(result.ctx.missingHeight,false);
   assert(!result.issues.some(issue=>issue.startsWith('Height:')));
  }
  for(const values of [{},{height_in:'0'},{height_ft:'0',height_in:'0.0'},{height_ft:'5'},{height_in:'bad'},{height_in:'120'},{height_ft:'5',height_in:'12'},{height_ft:'5',height_in:'-1'}]){
   const result=p.buildOutput({name:'SYNTHETIC',...values});
   assert(!result.text.includes('Height:'));
   assert(result.issues.some(issue=>issue.startsWith('Height:')), 'Missing and incomplete heights prompt before copying');
  }
 });
 await check('Older saved vital layouts gain height once without replacing entered values or custom fields',()=>{
  const p=abxEnv(),vitals=p.layout.sections.find(s=>s.id==='s_vitals');
  delete p.layout.heightFieldsVersion;vitals.fields=vitals.fields.filter(f=>!f.id.startsWith('height_'));
  vitals.fields.push({id:'synthetic_vital',type:'text',label:'Synthetic vital'});
  p.normalizeLayout();p.normalizeLayout();
  for(const id of ['height_ft','height_in','synthetic_vital'])assert.equal(vitals.fields.filter(f=>f.id===id).length,1);
  const values=p.reconcileValues({temp:'98.6',weight:'120',synthetic_vital:'KEEP',height_ft:'5',height_in:'4'},p.layout);
  assert.equal(values.synthetic_vital,'KEEP');assert.equal(values.temp,'98.6');assert.equal(values.height_in,'4');
 });
 await check('A no-test visit archive survives blank forms, closing every tab, Restore, and Start fresh',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:2000};let a=app(local,session,clock,false);
  const visit={meta:{visitId:'visit-synthetic-no-tests',seenAt:1000},vals:{name:'SYNTHETIC NO TESTS',notes:'KEEP ALL ANSWERS',height_ft:'5',height_in:'10',k_confirm:true},layout:a.lastPatient.getLayout(),houseId:'house-previous'};
  a.page.archiveVisit(visit);a.page.saveDraft();
  assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).seenVisits[0].vals.notes,'KEEP ALL ANSWERS');
  assert.equal(local.getItem('hvnb_current_office'),null);
  clock.now=3000;a=app(local,new MemoryStorage(),clock,false);assert.equal(a.offered,undefined);
  assert.equal(a.page.seenVisits()[0].visit.vals.height_in,'10');assert.equal(a.page.seenVisits()[0].visit.vals.k_confirm,true);
  clock.now=4000;a=app(local,new MemoryStorage(),clock,false);a.page.startFresh();
  assert.equal(a.page.seenVisits().length,1);assert.equal(a.page.seenVisits()[0].visit.vals.notes,'KEEP ALL ANSWERS');
 });
 await check('Visit identities keep identical names separate and update the same archived visit without duplicates',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),a=app(local,session,{now:2000});
  const visit=id=>({meta:{visitId:id},vals:{name:'SYNTHETIC SAME NAME',dob:'01/01/2000'},layout:a.lastPatient.getLayout()});
  a.page.archiveVisit(visit('visit-first'));a.page.archiveVisit(visit('visit-second'));
  a.page.archiveVisit({...visit('visit-first'),vals:{name:'SYNTHETIC CORRECTED NAME',height_ft:'6',height_in:'0'}});
  assert.equal(a.page.seenVisits().length,2);a.page.saveDraft();
  const history=JSON.parse(local.getItem('hvnb_current_app_draft')).seenVisits;
  assert.equal(history.length,2);assert.equal(history.find(v=>v.meta.visitId==='visit-first').vals.height_ft,'6');
 });
 await check('Archived visits inherit durable failure warnings and stale-window protection',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),clock={now:1000},a=app(local,session,clock);
  const visit=name=>({meta:{visitId:'visit-'+name.toLowerCase()},vals:{name},layout:a.lastPatient.getLayout()});
  a.page.archiveVisit(visit('FIRST'));a.page.saveDraft();clock.now=2000;
  const b=app(local,new MemoryStorage(),clock);b.page.restore(b.offered);b.page.archiveVisit(visit('NEWER'));b.page.saveDraft();
  clock.now=3000;a.page.saveDraft();assert.equal(a.document.querySelector('#draftWarning').hidden,false);
  assert.equal(JSON.parse(local.getItem('hvnb_current_app_draft')).seenVisits.length,2);
  const write=local.setItem.bind(local);local.setItem=(k,v)=>{if(k==='hvnb_current_app_draft')throw Error('Synthetic quota');write(k,v);};
  b.page.archiveVisit(visit('QUOTA'));b.page.saveDraft();assert.equal(b.document.querySelector('#draftWarning').hidden,false);
 });
 await check('Clear shift deletes Patients Seen history together with both recovery copies',()=>{
  const local=new MemoryStorage(),session=new MemoryStorage(),a=app(local,session,{now:2000});
  a.page.archiveVisit({meta:{visitId:'visit-synthetic-cleared'},vals:{name:'SYNTHETIC HISTORY'},layout:a.lastPatient.getLayout()});a.page.saveDraft();
  assert.equal(a.page.seenVisits().length,1);a.page.clearShift();
  assert.equal(a.page.seenVisits().length,0);assert.equal(local.getItem('hvnb_current_app_draft'),null);assert.equal(session.getItem('hvnb_current_draft'),null);
 });
 await check('Inline scripts, service worker and regression scripts parse',()=>{
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/.test(m[1]));scripts.forEach((m,i)=>new vm.Script(m[2],{filename:'index-inline-'+i}));new vm.Script(sw,{filename:'sw.js'});
 });
 console.log(results.filter(r=>r.status==='PASS').length+'/'+results.length+' reliability checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});

