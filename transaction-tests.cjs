const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function harness(initialRaw){
  const elements=new Map(),store=new Map(),notifications=[],downloads=[];
  if(initialRaw!==undefined)store.set('studenthub.profile.v1',initialRaw);
  let failure='';
  function element(id){
    if(!elements.has(id))elements.set(id,{
      id,open:false,hidden:true,values:{},textContent:'',innerHTML:'',
      attributes:{},classList:{add(){},remove(){},toggle(){return false}},
      elements:{name:{focus(){}}},parentElement:{appendChild(){}},
      setAttribute(k,v){this.attributes[k]=v},getAttribute(k){return this.attributes[k]},
      focus(){},scrollIntoView(){},appendChild(){},querySelector(){return element(id+'-child')},
      showModal(){this.open=true},close(){this.open=false}
    });
    return elements.get(id);
  }
  class FormDataMock{
    constructor(form){this.entries=Object.entries(form.values||{})}
    [Symbol.iterator](){return this.entries[Symbol.iterator]()}
  }
  const context=vm.createContext({
    document:{getElementById:element,addEventListener(){},createElement(){return element('created')}},
    window:{addEventListener(){},scrollTo(){},confirm(){return true}},location:{hash:'#home'},
    localStorage:{
      getItem:k=>store.get(k)??null,
      setItem(k,v){
        if(failure==='unavailable')throw Error('Storage unavailable');
        if(failure==='quota'){const e=Error('Quota exceeded');e.name='QuotaExceededError';throw e}
        store.set(k,v);
      }
    },
    FormData:FormDataMock,URL,setTimeout,clearTimeout,notifications,downloads,renders:0
  });
  const run=code=>vm.runInContext(code,context);
  for(const f of ['data.js','profile-data.js','profile-snapshot.js','views.js','app.js'])run(fs.readFileSync(path.join(__dirname,f),'utf8'));
  run('toast=message=>notifications.push(message);renderPage=()=>{renders++};downloadFile=(name,contents,type)=>downloads.push({name,contents,type})');
  if(initialRaw===undefined)run('commitProfile(()=>profile)');
  notifications.length=0;context.renders=0;
  const snapshot=()=>run('JSON.stringify(profile)');
  const persisted=()=>store.get('studenthub.profile.v1');
  const before=()=>({active:snapshot(),stored:persisted(),renders:context.renders});
  function unchanged(old){
    assert.equal(snapshot(),old.active);
    assert.equal(persisted(),old.stored);
    assert.equal(context.renders,old.renders);
    assert.equal(notifications.length,0,'no success notification on failure');
    assert.equal(element('dialog').open,true,'editor remains open');
    assert.equal(element('save-error').hidden,false);
    assert.ok(element('save-error').textContent);
  }
  return {run,element,store,context,notifications,downloads,snapshot,persisted,before,unchanged,setFailure:v=>{failure=v}};
}

function submit(h,id,values){
  const form=h.element(id);form.values=values;
  form.onsubmit({preventDefault(){},target:form});
}
function test(name,fn){
  return Promise.resolve().then(fn).then(()=>console.log('PASS '+name));
}
async function main(){
  await test('successful profile save matches stored snapshot',()=>{
    const h=harness();h.run('editProfile()');
    submit(h,'profile-form',{name:'Updated Student',interests:'Python, AI'});
    assert.equal(JSON.parse(h.snapshot()).name,'Updated Student');
    assert.equal(h.snapshot(),h.persisted());
    assert.equal(h.element('dialog').open,false);
    assert.match(h.notifications.at(-1),/saved/);
  });
  for(const failure of ['unavailable','quota']){
    await test('profile save preserves draft on '+failure,()=>{
      const h=harness();h.run('editProfile()');const old=h.before();h.setFailure(failure);
      submit(h,'profile-form',{name:'Unsaved Student',interests:'Python'});
      h.unchanged(old);assert.equal(h.element('profile-form').values.name,'Unsaved Student');
    });
    await test('record edit preserves draft on '+failure,()=>{
      const h=harness();h.run("quickRecordEditor('skills',0)");const old=h.before();h.setFailure(failure);
      submit(h,'quick-record-form',{name:'Changed skill',category:'Languages',level:'Learning'});
      h.unchanged(old);assert.equal(h.element('quick-record-form').values.name,'Changed skill');
    });
    await test('record deletion preserves committed data on '+failure,()=>{
      const h=harness();h.run("quickRecordEditor('skills',0)");const old=h.before();h.setFailure(failure);
      h.element('confirm-remove').onclick();h.unchanged(old);
    });
    await test('bulk edit preserves draft on '+failure,()=>{
      const h=harness();h.run("recordEditor('skills')");const old=h.before();h.setFailure(failure);
      h.element('record-form').values={name:'Bulk draft',category:'Languages',level:'Learning'};
      h.element('save-records').onclick();h.unchanged(old);
      assert.equal(h.run('draftRecords.skills[0].name'),'Bulk draft');
    });
    await test('import preserves committed data on '+failure,()=>{
      const h=harness();h.run("confirmImport({...profile,name:'Imported Student'})");
      const old=h.before();h.setFailure(failure);
      h.element('confirm-import').onclick();h.unchanged(old);
    });
  }
  await test('invalid nested profile is rejected',()=>{
    const h=harness();h.run('editProfile()');const old=h.before();
    h.run("commitProfile(d=>{d.skills=[{name:42}]})");
    h.unchanged(old);assert.match(h.element('save-error').textContent,/name/);
  });
  await test('serialization failure leaves committed state intact',()=>{
    const h=harness();h.run('editProfile()');const old=h.before();
    h.run("JSON.stringify=(original=>function(value,...args){if(value && value.name==='Serialization fixture')throw Error('Serialization failed');return original(value,...args)})(JSON.stringify);commitProfile(d=>{d.name='Serialization fixture'})");
    h.unchanged(old);assert.match(h.element('save-error').textContent,/prepared/);
  });
  await test('malformed import leaves existing profile intact',async()=>{
    const h=harness();h.run('editProfile()');const old=h.before();
    await h.element('import-data').onchange({target:{files:[{
      name:'backup.json',size:40,text:async()=>JSON.stringify({name:'Bad',skills:[{name:7}],projects:[]})
    }],value:'backup.json'}});
    h.unchanged(old);assert.match(h.element('save-error').textContent,/skills/);
  });
  await test('malformed JSON leaves existing profile intact',async()=>{
    const h=harness();h.run('editProfile()');const old=h.before();
    await h.element('import-data').onchange({target:{files:[{name:'bad.json',size:2,text:async()=>'{'}],value:'bad.json'}});
    h.unchanged(old);assert.match(h.element('save-error').textContent,/JSON/);
  });
  await test('valid exported backup imports and persists',async()=>{
    const h=harness();h.run('editProfile()');
    const before=h.before();
    h.element('export-data').onclick();
    assert.equal(h.snapshot(),before.active);assert.equal(h.persisted(),before.stored);
    assert.equal(h.downloads[0].name,'studenthub-profile.json');
    const backup=h.downloads[0].contents;
    h.run("commitProfile(d=>{d.name='Different Student'})");
    await h.element('import-data').onchange({target:{files:[{name:'backup.json',size:backup.length,text:async()=>backup}],value:'backup.json'}});
    assert.equal(JSON.parse(h.snapshot()).name,'Different Student','preview does not commit');
    h.element('confirm-import').onclick();
    assert.equal(JSON.parse(h.snapshot()).name,'Nadir Ullah');
    assert.equal(h.snapshot(),h.persisted());
    assert.match(h.notifications.at(-1),/imported/);
  });
  await test('successful record mutation has no shared references',()=>{
    const h=harness();
    h.run("let retained;commitProfile(d=>{retained=d;d.skills[0].name='Saved skill'});retained.skills[0].name='Later change'");
    assert.equal(JSON.parse(h.snapshot()).skills[0].name,'Saved skill');
    assert.equal(h.snapshot(),h.persisted());
  });
  await test('successful deletion updates active and stored data',()=>{
    const h=harness();h.run("quickRecordEditor('skills',0)");
    h.element('confirm-remove').onclick();
    assert.equal(JSON.parse(h.snapshot()).skills.length,8);
    assert.equal(h.snapshot(),h.persisted());
  });
  await test('successful individual edits and additions persist the same snapshot',()=>{
    for(const type of ['skills','projects','certifications','achievements','experiments','links']){
      const h=harness();h.run("quickRecordEditor('"+type+"',0,true)");
      submit(h,'quick-record-form',{name:'New record',...(type==='links'?{url:'https://example.com'}:{})});
      assert.equal(JSON.parse(h.snapshot())[type].at(-1).name,'New record');
      assert.equal(h.snapshot(),h.persisted());
      h.run("quickRecordEditor('"+type+"',0)");
      submit(h,'quick-record-form',{name:'Edited record',...(type==='links'?{url:'https://example.com'}:{})});
      assert.equal(JSON.parse(h.snapshot())[type][0].name,'Edited record');
      assert.equal(h.snapshot(),h.persisted());
    }
  });
  await test('unreadable stored data is preserved until replacement is acknowledged',()=>{
    const h=harness('{broken');
    assert.equal(h.element('recovery-notice').hidden,false);
    h.run('editProfile()');const old=h.before();
    submit(h,'profile-form',{name:'New Student',interests:''});
    h.unchanged(old);
    h.element('download-recovery').onclick();
    assert.equal(h.downloads.at(-1).contents,'{broken');
    h.element('allow-replacement').onclick();
    submit(h,'profile-form',{name:'New Student',interests:''});
    assert.equal(JSON.parse(h.persisted()).name,'New Student');
    assert.equal(h.element('recovery-notice').hidden,true);
  });
  await test('external updates reject stale writes and preserve a downloadable draft',()=>{
    const h=harness();h.run('editProfile()');const active=h.snapshot();
    const remote=JSON.parse(h.persisted());remote.name='Other tab';
    const raw=JSON.stringify(remote);h.store.set('studenthub.profile.v1',raw);
    h.context.remoteRaw=raw;
    h.run("handleStorageChange({key:storageKey,newValue:remoteRaw})");
    assert.equal(h.element('conflict-notice').hidden,false);
    submit(h,'profile-form',{name:'My draft',interests:''});
    assert.equal(h.snapshot(),active);assert.equal(h.persisted(),raw);
    assert.equal(h.element('dialog').open,true);
    assert.equal(h.run('conflictDraft.name'),'My draft');
    h.run('downloadConflictDraft()');
    assert.equal(JSON.parse(h.downloads.at(-1).contents).profile.name,'My draft');
    h.run('loadLatest()');
    assert.equal(JSON.parse(h.snapshot()).name,'Other tab');
    assert.equal(h.run('conflictDraft.name'),'My draft');
    h.run("commitProfile(d=>{d.name='After reload'})");
    assert.equal(JSON.parse(h.persisted()).name,'After reload');
  });
  await test('loading latest captures an open valid draft',()=>{
    const h=harness();h.run('editProfile()');
    h.element('profile-form').values={name:'Unsubmitted draft',interests:''};
    const remote=JSON.parse(h.persisted());remote.name='Other tab';
    h.store.set('studenthub.profile.v1',JSON.stringify(remote));
    h.run('loadLatest()');
    assert.equal(h.run('conflictDraft.name'),'Unsubmitted draft');
    assert.equal(JSON.parse(h.snapshot()).name,'Other tab');
  });
  await test('stale writes are rejected without a storage event',()=>{
    const h=harness();const raw=h.persisted()+' ';
    h.store.set('studenthub.profile.v1',raw);
    assert.equal(h.run("commitProfile(d=>{d.name='Stale'})"),false);
    assert.equal(h.persisted(),raw);
  });
  await test('invalid latest data leaves the open workspace unchanged',()=>{
    const h=harness();h.run('editProfile()');const active=h.snapshot();
    h.store.set('studenthub.profile.v1','{broken');
    h.run('loadLatest()');
    assert.equal(h.snapshot(),active);assert.equal(h.persisted(),'{broken');
    assert.equal(h.element('dialog').open,true);
  });
  for(const [name,file,error] of [
    ['unsupported version',{name:'backup.json',text:async()=>JSON.stringify({format:'studenthub-profile',version:9,exportedAt:'2025-01-01',profile:{}})},/version/],
    ['oversized file',{name:'backup.json',size:2000001,text:async()=>''},/2 MB/],
    ['wrong file type',{name:'backup.txt',text:async()=>''},/json/],
    ['invalid profile',{name:'backup.json',text:async()=>JSON.stringify({name:'Bad',skills:[],projects:[null]})},/projects/]
  ]){
    await test(name+' is rejected before replacement',async()=>{
      const h=harness();h.run('editProfile()');const old=h.before();
      await h.element('import-data').onchange({target:{files:[file],value:file.name}});
      h.unchanged(old);assert.match(h.element('save-error').textContent,error);
    });
  }
  await test('legacy backup imports through confirmation',async()=>{
    const h=harness();h.run('editProfile()');
    const legacy=JSON.parse(h.snapshot());legacy.name='Legacy student';
    const contents=JSON.stringify(legacy);
    await h.element('import-data').onchange({target:{files:[{name:'legacy.json',size:contents.length,text:async()=>contents}],value:'legacy.json'}});
    assert.notEqual(JSON.parse(h.snapshot()).name,'Legacy student');
    h.element('confirm-import').onclick();
    assert.equal(JSON.parse(h.persisted()).name,'Legacy student');
  });
  await test('relational draft snapshot imports only after confirmation',async()=>{
    const h=harness();h.run('editProfile()');
    const snapshots=require('./profile-snapshot.js');
    const profile=JSON.parse(h.snapshot());profile.name='Snapshot student';
    const snapshot=snapshots.toSnapshot(profile,p=>p,{idFactory:require('node:crypto').randomUUID});
    const contents=JSON.stringify(snapshot);
    await h.element('import-data').onchange({target:{files:[{name:'draft.json',size:contents.length,text:async()=>contents}],value:'draft.json'}});
    assert.notEqual(JSON.parse(h.snapshot()).name,'Snapshot student');
    h.element('confirm-import').onclick();
    assert.equal(JSON.parse(h.persisted()).name,'Snapshot student');
  });
  await test('invalid relational snapshot leaves committed data unchanged',async()=>{
    const h=harness();h.run('editProfile()');const old=h.before();
    const snapshots=require('./profile-snapshot.js');
    const snapshot=snapshots.toSnapshot(JSON.parse(h.snapshot()),p=>p,{idFactory:require('node:crypto').randomUUID});
    snapshot.tables.skills[0].version_id='another version';
    const contents=JSON.stringify(snapshot);
    await h.element('import-data').onchange({target:{files:[{name:'draft.json',size:contents.length,text:async()=>contents}],value:'draft.json'}});
    h.unchanged(old);assert.match(h.element('save-error').textContent,/different version/);
  });
}
main().catch(error=>{console.error(error);process.exitCode=1});

