const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const snapshots=require('./profile-snapshot.js');
const context=vm.createContext({URL});
for(const file of ['data.js','profile-data.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context);
const validate=vm.runInContext('validateProfile',context);
const original=JSON.parse(vm.runInContext('JSON.stringify(INITIAL_PROFILE)',context));
const copy=value=>JSON.parse(JSON.stringify(value));
function fixture(){
  return {...copy(original),certifications:[{name:'Machine Learning',issuer:'Example Academy',date:'2026-09-09',url:'https://example.com/credential'}],
    achievements:[{name:'Award',date:'2025'}],experiments:[{name:'Prototype',status:'Learning',description:'Notes'}],
    links:[{name:'Portfolio',url:'https://example.com'}]};
}
function exportDraft(profile=fixture()){
  return snapshots.toSnapshot(profile,validate,{idFactory:randomUUID,now:new Date('2026-10-01T12:00:00Z')});
}
test('all supported fields round trip through relational rows',()=>{
  const profile=fixture(), snapshot=exportDraft(profile);
  assert.equal(snapshot.tables.publications.length,0);
  assert.equal(snapshot.tables.profile_versions[0].profile_id,snapshot.tables.profiles[0].id);
  assert.equal(snapshot.tables.education[0].start_year,2024);
  assert.deepEqual(copy(snapshots.fromSnapshot(snapshot,validate)),copy(validate(profile)));
  assert.equal(profile.certifications[0].date,'2026-09-09');
});
test('row ordering follows position rather than file order',()=>{
  const snapshot=exportDraft();snapshot.tables.skills.reverse();
  assert.deepEqual(copy(snapshots.fromSnapshot(snapshot,validate)).skills.map(x=>x.name),fixture().skills.map(x=>x.name));
});
test('optional years and partial dates survive',()=>{
  const profile=fixture();profile.start='';profile.end='';profile.certifications[0].date='2026-09';
  const snapshot=exportDraft(profile);
  assert.equal(snapshot.tables.education[0].start_year,null);
  const restored=copy(snapshots.fromSnapshot(snapshot,validate));
  assert.equal(restored.start,'');assert.equal(restored.certifications[0].date,'2026-09');
});
for(const [label,change] of [
  ['foreign version',s=>{s.tables.skills[0].version_id=randomUUID()}],
  ['foreign profile',s=>{s.tables.profile_versions[0].profile_id=randomUUID()}],
  ['duplicate position',s=>{s.tables.skills[1].position=0}],
  ['duplicate id',s=>{s.tables.skills[1].id=s.tables.skills[0].id}],
  ['unexpected field',s=>{s.tables.projects[0].extra='data'}],
  ['published version',s=>{s.tables.publications.push({})}],
  ['invalid year',s=>{s.tables.education[0].start_year='2024'}],
  ['unsupported version',s=>{s.version=2}],
  ['invalid record',s=>{s.tables.skills[0].name=42}]
]){
  test(label+' is rejected without changing the source',()=>{
    const snapshot=exportDraft();change(snapshot);const before=copy(snapshot);
    assert.throws(()=>snapshots.fromSnapshot(snapshot,validate));
    assert.deepEqual(snapshot,before);
  });
}
test('legacy and versioned JSON backups remain readable',()=>{
  const parse=vm.runInContext('parseBackup',context);
  assert.equal(parse(fixture()).name,original.name);
  const backup=vm.runInContext('createBackup',context)(fixture());
  assert.equal(parse(backup).certifications[0].date,'2026-09-09');
});
