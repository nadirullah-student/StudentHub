// Shared profile and backup contract. Loaded before app.js.
const profileFields=['name','headline','institution','department','degree','start','end','location','bio'];
const recordFields={
  projects:['name','category','status','description','problem','objectives','technologies','functionality','repository','lessons'],
  skills:['name','category','level'],
  certifications:['name','description','issuer','date','url'],
  achievements:['name','description','date'],
  experiments:['name','description','status'],
  links:['name','url']
};
class ProfileValidationError extends Error {}
const textLimits={
  name:160,headline:200,institution:200,department:160,degree:160,location:200,bio:4000,
  category:120,status:120,level:80,issuer:200,description:4000,problem:4000,
  objectives:4000,technologies:1000,functionality:4000,lessons:4000,
  repository:2048,url:2048,start:4,end:4,date:40
};
function validationError(message){throw new ProfileValidationError(message)}
function requireObject(value,path){
  if(!value || typeof value!=='object' || Array.isArray(value))validationError(path+' must be an object.');
}
function checkKeys(value,allowed,path){
  for(const key of Object.keys(value))if(!allowed.includes(key))validationError(path+' contains an unsupported field: '+key+'.');
}
function checkText(value,key,path,required=false){
  if(value===undefined){if(required)validationError(path+' is required.');return ''}
  if(typeof value!=='string')validationError(path+' must be text.');
  if(required && !value.trim())validationError(path+' is required.');
  if(value.length>(textLimits[key]||4000))validationError(path+' must be at most '+(textLimits[key]||4000)+' characters.');
  return value;
}
function checkYear(value,path){
  if(value && (!/^\d{4}$/.test(value) || Number(value)<1900 || Number(value)>2199))
    validationError(path+' must be a four-digit year from 1900 to 2199.');
}
function normalizeDate(value,path){
  if(!value)return '';
  const monthNames=['january','february','march','april','may','june','july','august','september','october','november','december'];
  const named=/^([a-z]+)\s+(\d{4})$/i.exec(value.trim());
  if(named){
    const month=monthNames.findIndex(m=>m===named[1].toLowerCase() || m.slice(0,3)===named[1].toLowerCase());
    if(month>=0)value=named[2]+'-'+String(month+1).padStart(2,'0');
  }
  if(/^\d{4}$/.test(value)){checkYear(value,path);return value}
  const month=/^(\d{4})-(\d{2})$/.exec(value);
  if(month){
    checkYear(month[1],path);
    if(+month[2]<1 || +month[2]>12)validationError(path+' must contain a valid month.');
    return value;
  }
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if(!match)validationError(path+' must be YYYY, YYYY-MM or YYYY-MM-DD.');
  checkYear(match[1],path);
  const [,y,m,d]=match, date=new Date(Date.UTC(+y,+m-1,+d));
  if(date.getUTCFullYear()!==+y || date.getUTCMonth()!==+m-1 || date.getUTCDate()!==+d)
    validationError(path+' must be a real calendar date.');
  return value;
}
function checkUrl(value,path,allowEmail=false){
  if(!value)return;
  if(allowEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))return;
  try{
    const url=new URL(value);
    if((url.protocol==='https:' || url.protocol==='http:') && url.hostname)return;
  }catch(error){}
  validationError(path+' must be a full HTTP(S) URL'+(allowEmail?' or email address':'')+'.');
}
function utf8Size(value){
  let size=0;
  for(const char of value){
    const n=char.codePointAt(0);
    size+=n<=0x7f?1:n<=0x7ff?2:n<=0xffff?3:4;
  }
  return size;
}
function validateProfile(p){
  requireObject(p,'Profile');
  checkKeys(p,[...profileFields,'interests',...Object.keys(recordFields)],'Profile');
  if(!Array.isArray(p.skills) || !Array.isArray(p.projects))validationError('Profile must contain skills and projects lists.');
  const result={};
  for(const key of profileFields)result[key]=checkText(p[key],key,'Profile.'+key,key==='name');
  checkYear(result.start,'Profile.start');checkYear(result.end,'Profile.end');
  if(result.start && result.end && Number(result.end)<Number(result.start))
    validationError('Expected graduation must be in or after the start year.');
  const interests=p.interests===undefined?[]:p.interests;
  if(!Array.isArray(interests) || interests.length>50)validationError('Interests must be a list of up to 50 entries.');
  result.interests=interests.map((value,i)=>{
    if(typeof value!=='string' || !value.trim() || value.length>120)validationError('Interests['+i+'] must be text of 1–120 characters.');
    return value;
  });
  for(const [type,fields] of Object.entries(recordFields)){
    const records=p[type]===undefined?[]:p[type];
    if(!Array.isArray(records) || records.length>200)validationError(type+' must be a list of up to 200 records.');
    result[type]=records.map((record,i)=>{
      const path=type+'['+i+']';
      requireObject(record,path);
      checkKeys(record,type==='projects'?[...fields,'featured']:fields,path);
      const item={};
      for(const key of fields)item[key]=checkText(record[key],key,path+'.'+key,key==='name');
      if(type==='projects'){
        if(record.featured!==undefined && typeof record.featured!=='boolean')validationError(path+'.featured must be true or false.');
        item.featured=record.featured??false;
        checkUrl(item.repository,path+'.repository');
      }
      if(type==='links' && !item.url.trim())validationError(path+'.url is required.');
      if(type==='certifications' || type==='links')checkUrl(item.url,path+'.url',type==='links');
      if(type==='certifications' || type==='achievements')item.date=normalizeDate(item.date,path+'.date');
      return item;
    });
  }
  const exportShape={format:'studenthub-profile',version:1,exportedAt:'2000-01-01T00:00:00.000Z',profile:result};
  if(utf8Size(JSON.stringify(exportShape,null,2))>maxBackupBytes)
    validationError('The complete profile exceeds the 2 MB backup limit. Shorten descriptions or remove unused records.');
  return result;
}
const backupFormat='studenthub-profile';
const backupVersion=1;
const maxBackupBytes=2000000;
function createBackup(profile,now=new Date()){
  return {format:backupFormat,version:backupVersion,exportedAt:now.toISOString(),profile:validateProfile(profile)};
}
function parseBackup(value){
  requireObject(value,'Backup');
  if('format' in value || 'version' in value || 'profile' in value){
    checkKeys(value,['format','version','exportedAt','profile'],'Backup');
    if(value.format!==backupFormat)validationError('This is not a StudentHub backup.');
    if(value.version!==backupVersion)validationError('Unsupported backup version. This app supports version 1.');
    if(typeof value.exportedAt!=='string' || !Number.isFinite(Date.parse(value.exportedAt)))
      validationError('Backup.exportedAt must be a valid timestamp.');
    return validateProfile(value.profile);
  }
  // Legacy exports were the profile object itself.
  return validateProfile(value);
}
function checkBackupFile(file){
  if(!file || typeof file.name!=='string' || !/\.json$/i.test(file.name))
    validationError('Choose a StudentHub .json backup file.');
  if(file.size>maxBackupBytes)validationError('The backup exceeds the 2 MB limit.');
  if(file.type && !['application/json','text/json','text/plain'].includes(file.type.toLowerCase()))
    validationError('The selected file must contain JSON.');
}
