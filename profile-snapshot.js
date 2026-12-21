// A portable, single-draft representation of the relational data model.
// IDs in a snapshot are local references. Import never writes to a database.
const StudentHubSnapshot=(()=>{
  const format='studenthub-draft-snapshot';
  const tables={
    skills:['name','category','level'],
    projects:['name','category','status','description','problem','objectives','technologies','functionality','repository','lessons','featured'],
    certifications:['name','description','issuer','date','url'],
    achievements:['name','description','date'],
    experiments:['name','description','status'],
    professional_links:['name','url']
  };
  const common=['id','created_at','updated_at'];
  const versionFields=['profile_id','revision','name','headline','location','bio','interests'];
  const educationFields=['version_id','institution','department','degree','start_year','end_year'];
  const tableNames=['profiles','profile_versions','education',...Object.keys(tables),'publications'];
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  class SnapshotError extends Error {}
  function fail(message){throw new SnapshotError('Snapshot: '+message)}
  function exact(value,keys,path){
    if(!value || typeof value!=='object' || Array.isArray(value))fail(path+' must be an object.');
    for(const key of Object.keys(value))if(!keys.includes(key))fail(path+' has unsupported field '+key+'.');
    for(const key of keys)if(!Object.hasOwn(value,key))fail(path+' is missing '+key+'.');
  }
  function timestamp(value,path){
    if(typeof value!=='string' || !Number.isFinite(Date.parse(value)))fail(path+' must be a timestamp.');
  }
  function rowMeta(row,path){
    if(!uuid.test(row.id))fail(path+'.id must be a UUID.');
    timestamp(row.created_at,path+'.created_at');timestamp(row.updated_at,path+'.updated_at');
  }
  function toSnapshot(profile,validate,{idFactory=()=>globalThis.crypto.randomUUID(),now=new Date()}={}){
    const p=validate(profile), time=now.toISOString();
    const meta=()=>({id:idFactory(),created_at:time,updated_at:time});
    const profileRow=meta(), version={...meta(),profile_id:profileRow.id,revision:1,
      name:p.name,headline:p.headline,location:p.location,bio:p.bio,interests:p.interests.slice()};
    const education={...meta(),version_id:version.id,institution:p.institution,department:p.department,
      degree:p.degree,start_year:p.start?Number(p.start):null,end_year:p.end?Number(p.end):null};
    const rows={profiles:[profileRow],profile_versions:[version],education:[education],publications:[]};
    for(const [table,fields] of Object.entries(tables)){
      const collection=table==='professional_links'?'links':table;
      rows[table]=p[collection].map((record,position)=>{
        const row={...meta(),version_id:version.id,position};
        for(const key of fields)row[key]=record[key];
        return row;
      });
    }
    return {format,version:1,exportedAt:time,tables:rows};
  }
  function fromSnapshot(snapshot,validate){
    exact(snapshot,['format','version','exportedAt','tables'],'root');
    if(snapshot.format!==format || snapshot.version!==1)fail('unsupported format or version.');
    timestamp(snapshot.exportedAt,'exportedAt');
    exact(snapshot.tables,tableNames,'tables');
    const t=snapshot.tables;
    for(const key of tableNames)if(!Array.isArray(t[key]))fail(key+' must be a list.');
    if(t.profiles.length!==1 || t.profile_versions.length!==1 || t.education.length!==1)
      fail('import requires one profile, one version and one education row.');
    if(t.publications.length)fail('published snapshots cannot be imported as drafts.');
    const p=t.profiles[0], v=t.profile_versions[0], e=t.education[0];
    exact(p,common,'profiles');rowMeta(p,'profiles');
    exact(v,[...common,...versionFields],'profile_versions');rowMeta(v,'profile_versions');
    exact(e,[...common,...educationFields],'education');rowMeta(e,'education');
    if(v.profile_id!==p.id || e.version_id!==v.id)fail('profile or education references do not match.');
    if(!Number.isSafeInteger(v.revision) || v.revision<1)fail('revision must be a positive integer.');
    function year(value,path){
      if(value===null)return '';
      if(!Number.isInteger(value) || value<1900 || value>2199)fail(path+' must be a year or null.');
      return String(value);
    }
    const profile={name:v.name,headline:v.headline,location:v.location,bio:v.bio,interests:v.interests,
      institution:e.institution,department:e.department,degree:e.degree,
      start:year(e.start_year,'start_year'),end:year(e.end_year,'end_year')};
    for(const [table,fields] of Object.entries(tables)){
      if(t[table].length>200)fail(table+' exceeds 200 records.');
      const positions=new Set(), ids=new Set();
      const ordered=t[table].map((row,i)=>{
        const path=table+'['+i+']';
        exact(row,[...common,'version_id','position',...fields],path);rowMeta(row,path);
        if(row.version_id!==v.id)fail(path+' references a different version.');
        if(!Number.isSafeInteger(row.position) || row.position<0 || positions.has(row.position))fail(path+' has an invalid or duplicate position.');
        if(ids.has(row.id))fail(path+' has a duplicate id.');
        positions.add(row.position);ids.add(row.id);
        return row;
      }).sort((a,b)=>a.position-b.position);
      profile[table==='professional_links'?'links':table]=ordered.map(row=>
        Object.fromEntries(fields.map(key=>[key,row[key]])));
    }
    return validate(profile);
  }
  function isSnapshot(value){return !!value && value.format===format}
  return {toSnapshot,fromSnapshot,isSnapshot,SnapshotError};
})();
if(typeof module!=='undefined' && module.exports)module.exports=StudentHubSnapshot;
