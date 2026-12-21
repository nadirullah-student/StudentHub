const icons = {
  home:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  skills:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3Z"/>',
  journey:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h7a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5"/>',
  education:'<path d="m2 9 10-5 10 5-10 5-10-5Zm4 3v5c4 3 8 3 12 0v-5m4-3v7"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  lab:'<path d="M9 3h6m-5 0v7L4 20h16l-6-10V3M7 15h10"/>',
  spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
  file:'<path d="M5 2h9l5 5v15H5Zm9 0v6h5M8 13h8m-8 4h8"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.file)+'</svg>'}
const groups = [
  ['Workspace',[['home','Overview','home'],['about','About','user'],['skills','Skills','skills'],['projects','Projects','folder'],['journey','Journey','journey']]],
  ['Academic record',[['education','Education','education'],['certifications','Certifications','award'],['achievements','Achievements','award']]],
  ['Exploration',[['experiments','Experiments','lab'],['lab','Engineering Lab','lab'],['ai','AI Interests','spark']]],
  ['Professional',[['resume','Resume','file'],['contact','Contact','mail']]]
];
const allPages=groups.flatMap(g=>g[1]);
const storageKey='studenthub.profile.v1';
const clone=x=>JSON.parse(JSON.stringify(x));
let loadIssue='',recoveryBackup=null,storedRaw=null,recoveryAcknowledged=false;
let baseRaw=null,externalChange=false,conflictDraft=null,captureOpenDraft=null;
let profile=clone(INITIAL_PROFILE);
try {
  storedRaw=localStorage.getItem(storageKey);
  baseRaw=storedRaw;
  if(storedRaw!==null)profile=validateProfile(JSON.parse(storedRaw));
} catch(e){
  recoveryBackup=storedRaw;
  loadIssue='The saved workspace could not be loaded. The default profile is shown. Check your browser storage or restore a backup.';
}
let page='home', filter='All';
const $=id=>document.getElementById(id);
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function reportSaveError(message){
  const inline=$('save-error');
  if($('dialog').open && inline){inline.textContent=message;inline.hidden=false;inline.tabIndex=-1;inline.focus()}
  else toast(message);
}
// The active profile is assigned only after the exact serialized snapshot is stored.
function commitProfile(change){
  if(recoveryBackup!==null && !recoveryAcknowledged){
    reportSaveError('Close this dialog and review the original saved data notice before replacing it.');
    return false;
  }
  let snapshot,serialized;
  try{
    const draft=clone(profile);
    const candidate=change(draft)??draft;
    const validated=validateProfile(candidate);
    serialized=JSON.stringify(validated);
    snapshot=JSON.parse(serialized);
  }catch(error){
    reportSaveError(error instanceof ProfileValidationError?error.message:'The profile could not be prepared for saving. Your changes are still in the editor.');
    return false;
  }
  try{
    const latest=localStorage.getItem(storageKey);
    if(latest!==baseRaw){
      externalChange=true;conflictDraft=snapshot;
      syncConflictNotice();
      reportSaveError('Another tab changed this workspace. Your draft is available to download. Load the latest workspace before saving again.');
      return false;
    }
    localStorage.setItem(storageKey,serialized);
  }
  catch(error){
    reportSaveError('The browser could not save your changes. Check available browser storage and try again. Your draft is still open.');
    return false;
  }
  baseRaw=serialized;externalChange=false;
  profile=snapshot;
  syncConflictNotice();
  if(recoveryBackup!==null){recoveryBackup=null;$('recovery-notice').hidden=true}
  return true;
}
function syncConflictNotice(){
  const visible=externalChange || conflictDraft!==null;
  $('conflict-notice').hidden=!visible;
  $('conflict-message').textContent=externalChange
    ? 'Another tab changed this workspace. Save to capture your draft, or load the latest workspace.'
    : 'A previous draft is available to download.';
  $('download-conflict').hidden=conflictDraft===null;
  $('load-latest').hidden=!externalChange;
  $('discard-conflict').hidden=conflictDraft===null;
  const actions=$('conflict-actions');
  if(actions && $('dialog').open){
    actions.hidden=!visible;
    $('dialog-download-draft').hidden=conflictDraft===null;
    $('dialog-load-latest').hidden=!externalChange;
    $('dialog-download-draft').onclick=downloadConflictDraft;
    $('dialog-load-latest').onclick=loadLatest;
  }
}
function handleStorageChange(event){
  if(event.key!==storageKey && event.key!==null)return;
  externalChange=event.newValue!==baseRaw;
  syncConflictNotice();
}
function downloadConflictDraft(){
  if(!conflictDraft)return;
  try{downloadFile('studenthub-draft.json',JSON.stringify(createBackup(conflictDraft),null,2),'application/json')}
  catch(error){reportSaveError('The draft could not be downloaded. It remains available in this tab.')}
}
function loadLatest(){
  if(!window.confirm('Load the latest saved workspace? Unsaved editor changes will be lost. Download your draft first if needed.'))return;
  try{
    const raw=localStorage.getItem(storageKey);
    const latest=raw===null?clone(INITIAL_PROFILE):validateProfile(JSON.parse(raw));
    if($('dialog').open && captureOpenDraft){
      const draft=validateProfile(captureOpenDraft());
      if(JSON.stringify(draft)!==JSON.stringify(validateProfile(profile)))conflictDraft=draft;
    }
    profile=latest;baseRaw=raw;externalChange=false;
    recoveryBackup=null;recoveryAcknowledged=false;$('recovery-notice').hidden=true;
    if($('dialog').open)$('dialog').close();
    renderPage();syncConflictNotice();toast('Latest workspace loaded.');
  }catch(error){reportSaveError(error instanceof ProfileValidationError
    ? 'Your draft could not be captured. '+error.message+' Correct it or cancel the editor before loading the latest workspace.'
    : 'The latest saved workspace could not be loaded. Your current workspace is unchanged.')}
}
function discardConflictDraft(){
  if(!window.confirm('Discard the recovered draft?'))return;
  conflictDraft=null;syncConflictNotice();
}
let toastTimer;
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function initials(){return profile.name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()}
function safeUrl(s){try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch(e){return ''}}
function contactUrl(s){
  if(typeof s==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && !/[\r\n]/.test(s))return 'mailto:'+encodeURIComponent(s).replace('%40','@');
  return safeUrl(s);
}
function navigation(){
  $('navigation').innerHTML=groups.map(g=>'<div class="nav-label">'+g[0]+'</div>'+g[1].map(([id,label,ic])=>'<a class="nav-link '+(id===page?'active':'')+'" '+(id===page?'aria-current="page"':'')+' href="#'+id+'">'+icon(ic)+label+'</a>').join('')).join('');
  $('mini-name').textContent=profile.name;$('mini-avatar').textContent=initials();
}
function heroArt(){
  let grid='',rings='',dots='';
  for(let x=0;x<440;x+=22)grid+='<path d="M'+x+' 0v340"/>';
  for(let y=0;y<340;y+=22)grid+='<path d="M0 '+y+'h440"/>';
  for(let i=0;i<8;i++)rings+='<ellipse cx="245" cy="169" rx="'+(46+i*17)+'" ry="'+(28+i*10)+'" transform="rotate(-25 245 169)"/>';
  [[140,116],[332,105],[316,230],[174,248],[245,59]].forEach(([x,y])=>dots+='<circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#5eead4"/>');
  return '<svg viewBox="0 0 440 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fade"><stop stop-color="#0b1119"/><stop offset=".4" stop-color="#0b1119" stop-opacity=".1"/></linearGradient></defs><g stroke="#263847" stroke-width=".7" opacity=".65">'+grid+'</g><g fill="none" stroke="#355b65" stroke-width="1.1">'+rings+'</g><path d="M83 233 140 116 245 59 332 105 316 230 174 248 83 233M140 116 316 230M174 248 332 105" fill="none" stroke="#527a85" stroke-dasharray="3 5"/>'+dots+'<g transform="translate(245 169)"><path d="M0-44 42-21 42 21 0 44-42 21-42-21Z" fill="#102b2b" stroke="#5eead4" stroke-width="1.4"/><path d="M-23-9 0-23 23-9 0 5Z M-23 0 0 14 23 0 M-23 10 0 24 23 10" fill="none" stroke="#5eead4" stroke-width="2.3" stroke-linejoin="round"/></g><g fill="#88a7b5" font-family="monospace" font-size="9"><text x="300" y="307">IDENTITY / 01</text><text x="28" y="30">SH — SYSTEM</text></g><rect width="440" height="340" fill="url(#fade)"/></svg>';
}
function projectArt(i){
  const colors=[['#5eead4','#1c393c'],['#818cf8','#292e4e'],['#7dd3fc','#1c3548']];
  let [c,b]=colors[i%3], lines='';
  for(let x=0;x<400;x+=22)lines+='<path d="M'+x+' 0v110"/>';
  for(let y=0;y<110;y+=22)lines+='<path d="M0 '+y+'h400"/>';
  const shapes=[
    '<path d="m200 15 48 26v38l-48 25-48-25V41Z M152 41l48 26 48-26 M200 67v37 M176 28l48 26v38 M224 28l-48 26v38"/>',
    '<rect x="163" y="23" width="74" height="63" rx="8"/><rect x="180" y="38" width="40" height="33" rx="3"/><path d="M153 35h10m-10 16h10m-10 17h10m74-33h10m-10 16h10m-10 17h10m-70-55v10m16-10v10m16-10v10m-32 63v10m16-10v10m16-10v10"/>',
    '<path d="m145 72 42-43 51 32 28-36m-121 47 63 12 30-23m-51-32 21 55"/><circle cx="145" cy="72" r="5"/><circle cx="187" cy="29" r="5"/><circle cx="238" cy="61" r="5"/><circle cx="266" cy="25" r="5"/><circle cx="208" cy="84" r="5"/>'
  ];
  return '<svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="110" fill="'+b+'"/><g stroke="'+c+'" stroke-width=".6" opacity=".13">'+lines+'</g><g stroke="'+c+'" stroke-width="1.7" fill="none" stroke-linejoin="round">'+shapes[i%3]+'</g><text x="13" y="98" fill="'+c+'" opacity=".75" font-size="9" font-family="monospace">PRJ / '+String(i+1).padStart(2,'0')+'</text></svg>';
}
function card(p,i){return '<article class="project-card"><div class="project-visual">'+projectArt(i)+'</div><div class="project-body"><div class="card-meta"><span class="badge">'+esc(p.status)+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><button class="text-button" data-project="'+i+'">View project '+icon('arrow')+'</button><button class="outline-button compact-action" data-edit-type="projects" data-edit-index="'+i+'">Edit project</button></div></article>'}
function intro(label,title,desc){return '<div class="page-intro"><div class="eyebrow">'+label+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>'}
function home(){
  let featured=profile.projects.map((p,i)=>({p,i})).filter(x=>x.p.featured).slice(0,3);
  return '<section class="hero"><div class="hero-copy"><div class="eyebrow">Student professional identity</div><h1>'+esc(profile.name)+'</h1><div class="hero-role">'+esc(profile.headline)+'</div><p class="hero-description">'+esc(profile.bio)+'</p><div class="hero-actions"><a class="primary-button" href="#projects">Explore projects '+icon('arrow')+'</a><a class="outline-button" href="#about">View profile</a></div></div><div class="hero-art">'+heroArt()+'</div></section>'+
  '<div class="section-head"><div><div class="eyebrow">Selected work</div><h2>Featured projects</h2></div><a class="text-button" href="#projects">All projects '+icon('arrow')+'</a></div><div class="project-grid">'+featured.map(x=>card(x.p,x.i)).join('')+'</div>'+
  '<div class="section-head"><div><div class="eyebrow">Profile snapshot</div><h2>Academic & technical focus</h2></div></div><div class="lower-grid"><article class="panel"><div class="education-line"><span class="square-icon">'+icon('education')+'</span><div><h3>'+esc(profile.degree)+'</h3><p>'+esc(profile.department)+'</p><p class="small">'+esc(profile.institution)+'</p><p class="small">'+esc(profile.start)+' – '+esc(profile.end)+' (expected)</p></div></div></article><article class="panel"><h3>Technical toolkit</h3><div class="skill-chips">'+profile.skills.slice(0,8).map(s=>'<span class="chip">'+esc(s.name)+'</span>').join('')+'</div><p class="small" style="margin-top:12px"><a class="text-button" href="#skills">Explore skill levels '+icon('arrow')+'</a></p></article></div>';
}
function panel(title,body){return '<article class="panel"><h3>'+title+'</h3>'+body+'</article>'}
function empty(title,desc){return '<div class="panel empty"><h3>'+title+'</h3><p>'+desc+'</p></div>'}
const recordLabels={projects:['project','projects'],skills:['skill','skills'],certifications:['certification','certifications'],achievements:['achievement','achievements'],experiments:['experiment','experiments'],links:['link','links']};
function sectionActions(type){
  const [single,plural]=recordLabels[type];
  return '<div class="section-actions"><button class="primary-button" data-add-type="'+type+'">+ Add '+single+'</button>'+
    '<button class="outline-button" data-manage-type="'+type+'">Manage '+plural+'</button>'+
    '<span class="muted small">Changes are saved in this browser.</span></div>';
}
function profileAction(label){
  return '<div class="section-actions"><button class="outline-button" data-edit-profile>'+label+'</button>'+
    '<span class="muted small">Changes are saved in this browser.</span></div>';
}
function renderPage(){
  const label=allPages.find(x=>x[0]===page)?.[1]||'Overview';$('breadcrumb').textContent=label;
  navigation();let html='';
  switch(page){
    case 'home':html=home();break;
    case 'about':html=intro('Identity','About '+esc(profile.name),'Professional and academic introduction.')+profileAction('Edit introduction & interests')+ '<div class="list-grid">'+panel('Introduction','<p>'+esc(profile.bio)+'</p>')+panel('Interests','<div class="skill-chips">'+profile.interests.map(s=>'<span class="chip">'+esc(s)+'</span>').join('')+'</div>')+'</div>';break;
    case 'projects':
      html=intro('Capability','Projects','Explore academic work and projects in development.')+sectionActions('projects')+'<div class="filter-bar">'+['All',...new Set(profile.projects.map(p=>p.status))].map(s=>'<button class="filter '+(s===filter?'active':'')+'" data-filter="'+esc(s)+'">'+esc(s)+'</button>').join('')+'</div><div class="project-grid">'+profile.projects.map((p,i)=>filter==='All'||p.status===filter?card(p,i):'').join('')+'</div>';break;
    case 'skills':{
      let categories=[...new Set(profile.skills.map(s=>s.category))];
      html=intro('Capability','Skills','Learning stages reflect current self-described experience.')+sectionActions('skills')+'<div class="list-grid">'+categories.map(c=>panel(esc(c),'<div class="detail-list">'+profile.skills.map((s,i)=>({s,i})).filter(x=>x.s.category===c).map(({s,i})=>'<div class="row"><span>'+esc(s.name)+'</span><span class="record-row-actions"><span class="badge">'+esc(s.level)+'</span><button class="outline-button compact-action" data-edit-type="skills" data-edit-index="'+i+'" aria-label="Edit '+esc(s.name)+'">Edit</button></span></div>').join('')+'</div>')).join('')+'</div>';break;}
    case 'education':html=intro('Academic record','Education','Academic background and expected timeline.')+profileAction('Edit education')+panel(esc(profile.degree),'<p>'+esc(profile.department)+'</p><p>'+esc(profile.institution)+'</p><p>'+esc(profile.start)+' – '+esc(profile.end)+' (expected)</p>');break;
    case 'journey':html=intro('Development','Journey','A timeline of the milestones currently recorded.')+profileAction('Edit academic timeline')+'<div class="panel"><div class="timeline"><div class="timeline-item"><h3>'+esc(profile.start)+' · Degree started</h3><p class="muted">'+esc(profile.department)+'</p></div><div class="timeline-item"><h3>'+esc(profile.end)+' · Expected graduation</h3><p class="muted">'+esc(profile.institution)+'</p></div></div></div>';break;
    case 'certifications':case 'achievements':case 'experiments':{
      let descriptions={certifications:'Credentials and their issuing organizations.',achievements:'Academic accomplishments, awards and recognition.',experiments:'Prototypes and practical learning activities.'};
      const fields={certifications:[['Issuer','issuer'],['Completed','date'],['Credential URL','url']],achievements:[['Date','date']],experiments:[['Status','status']]};
      html=intro('Student record',label,descriptions[page])+sectionActions(page)+(profile[page].length?recordCollection(profile[page],fields[page]):empty('No entries recorded','Use the Add button to create your first record.'));break;}
    case 'lab':html=intro('Exploration','Engineering Lab','A space for practical engineering investigations.')+panel('Lab notebook','<p>Record prototypes and practical work in Experiments.</p><p style="margin-top:12px"><a class="text-button" href="#experiments">Open experiments '+icon('arrow')+'</a></p>');break;
    case 'ai':html=intro('Exploration','AI Interests','Learning interests and future directions in artificial intelligence.')+profileAction('Edit interests')+panel('Areas of interest','<div class="skill-chips">'+profile.interests.filter(s=>/AI|artificial|machine learning/i.test(s)).map(s=>'<span class="chip">'+esc(s)+'</span>').join('')+'</div><p style="margin-top:12px">AI-assisted recommendations and matching are planned capabilities.</p>');break;
    case 'resume':html=intro('Professional','Resume','A printable summary of the current profile.')+'<div class="resume-toolbar"><button class="primary-button" id="print-resume">Print / save PDF</button></div>'+resumeContent(profile);break;
    case 'contact':html=intro('Professional','Contact','Professional links supplied by the profile owner.')+sectionActions('links')+(profile.links.length?panel('Links','<div class="link-list">'+profile.links.map(l=>contactUrl(l.url)?'<a href="'+esc(contactUrl(l.url))+'" target="_blank" rel="noopener noreferrer">'+esc(l.name)+'</a>':'').join('')+'</div>'):empty('No contact links added','Use Add link to enter a professional link.'));break;
  }
  $('main').innerHTML=html;
  if($('print-resume'))$('print-resume').onclick=()=>window.print();
}
function route(){let next=location.hash.slice(1);page=allPages.some(p=>p[0]===next)?next:'home';filter='All';$('sidebar').classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false');renderPage();window.scrollTo(0,0)}
function showDialog(content){
  captureOpenDraft=null;
  $('dialog-content').innerHTML=content;
  if(!$('dialog').open)$('dialog').showModal();
  syncConflictNotice();
}
function dialogHead(title){return '<div class="dialog-head"><h2>'+title+'</h2><button class="icon-button" data-close aria-label="Close">✕</button></div><p id="save-error" class="form-error" role="alert" hidden></p><div class="form-actions" id="conflict-actions" hidden><button type="button" class="outline-button" id="dialog-download-draft">Download draft</button><button type="button" class="outline-button" id="dialog-load-latest">Load latest</button></div>'}
function field(label,key,value,full=false){
  const limit=textLimits[key]||500;
  const multiline=['description','problem','objectives','technologies','functionality','lessons'].includes(key);
  const control=multiline
    ? '<textarea name="'+key+'" maxlength="'+limit+'">'+esc(value)+'</textarea>'
    : '<input name="'+key+'" value="'+esc(value)+'" maxlength="'+limit+'">';
  return '<label class="field '+(full?'full':'')+'">'+label+control+'</label>';
}
function normalizeProfileFields(fields){
  const result={...fields};
  result.name=String(result.name||'').trim();
  result.interests=String(result.interests||'').split(',').map(s=>s.trim()).filter(Boolean);
  return result;
}
function editProfile(){
  showDialog(dialogHead('Edit profile')+'<form id="profile-form"><div class="form-grid">'+field('Name','name',profile.name,true)+field('Headline','headline',profile.headline,true)+field('Institution','institution',profile.institution,true)+field('Department','department',profile.department)+field('Degree','degree',profile.degree)+field('Start year','start',profile.start)+field('Expected graduation','end',profile.end)+field('Location','location',profile.location,true)+'<label class="field full">Introduction<textarea name="bio" maxlength="4000">'+esc(profile.bio)+'</textarea></label>'+field('Interests (comma separated)','interests',profile.interests.join(', '),true)+'</div><div class="form-actions"><button type="button" class="outline-button" data-close>Cancel</button><button class="primary-button">Save profile</button></div></form><div class="sidebar-rule" style="margin-top:20px"></div><h3>Workspace data</h3><p class="muted small">Changes stay in this browser. Export a backup to move your workspace.</p><div class="form-actions"><button class="outline-button" id="export-data">Export JSON</button><label class="outline-button" style="cursor:pointer">Import JSON<input id="import-data" type="file" accept=".json,application/json" hidden></label></div><div class="form-actions"><button class="outline-button" id="edit-records">Edit records</button></div>');
  captureOpenDraft=()=>Object.assign(clone(profile),normalizeProfileFields(Object.fromEntries(new FormData($('profile-form')))));
  $('profile-form').onsubmit=e=>{
    e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
    if(!commitProfile(draft=>{Object.assign(draft,normalizeProfileFields(f))}))return;
    $('dialog').close();renderPage();toast('Profile saved in this browser.');
  };
  $('export-data').onclick=()=>{
    try{downloadFile('studenthub-profile.json',JSON.stringify(createBackup(profile),null,2),'application/json')}
    catch(error){reportSaveError('The backup could not be downloaded. Your saved profile is unchanged.')}
  };
  $('import-data').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      checkBackupFile(f);
      const data=JSON.parse(await f.text());
      const incoming=StudentHubSnapshot.isSnapshot(data)
        ? StudentHubSnapshot.fromSnapshot(data,validateProfile) : parseBackup(data);
      confirmImport(incoming);
    }
    catch(error){reportSaveError(error instanceof ProfileValidationError || error instanceof StudentHubSnapshot.SnapshotError?error.message:'This file could not be read as a StudentHub JSON backup. Choose another file.')}
    finally{e.target.value=''}
  };
  $('edit-records').onclick=()=>recordEditor();
  const publish=document.createElement('button');
  publish.className='outline-button';publish.textContent='Export published data.js';
  $('export-data').parentElement.appendChild(publish);
  publish.onclick=()=>downloadFile('data.js','const INITIAL_PROFILE = '+JSON.stringify(profile,null,2)+';\n','text/javascript');
  const snapshotButton=document.createElement('button');
  snapshotButton.className='outline-button';snapshotButton.textContent='Export draft snapshot';
  $('export-data').parentElement.appendChild(snapshotButton);
  snapshotButton.onclick=()=>{
    try{
      const contents=JSON.stringify(StudentHubSnapshot.toSnapshot(profile,validateProfile),null,2);
      if(utf8Size(contents)>maxBackupBytes){reportSaveError('The draft snapshot exceeds 2 MB. Use Export JSON instead.');return}
      downloadFile('studenthub-draft-snapshot.json',contents,'application/json');
    }catch(error){reportSaveError('The draft snapshot could not be exported. Your profile is unchanged.')}
  };
  if(recoveryBackup!==null){
    const recover=document.createElement('button');recover.className='outline-button';recover.textContent='Download previous saved data';
    publish.parentElement.appendChild(recover);
    recover.onclick=()=>downloadFile('studenthub-recovery.json',recoveryBackup,'application/json');
  }
}
function confirmImport(incoming){
  showDialog(dialogHead('Import profile backup')+
    '<p class="muted">This replaces the current browser workspace. Export your current profile first if you want to keep it.</p>'+
    '<div class="panel" style="margin-top:14px"><h3>'+esc(incoming.name)+'</h3><p>'+
    incoming.projects.length+' projects · '+incoming.skills.length+' skills</p></div>'+
    '<div class="form-actions"><button class="outline-button" id="cancel-import">Cancel</button>'+
    '<button class="primary-button" id="confirm-import">Replace workspace</button></div>');
  captureOpenDraft=()=>clone(incoming);
  $('cancel-import').onclick=editProfile;
  $('confirm-import').onclick=()=>{
    if(!commitProfile(()=>incoming))return;
    $('dialog').close();renderPage();toast('Workspace imported.');
  };
  $('cancel-import').focus();
}
function downloadFile(name,contents,type){
  const url=URL.createObjectURL(new Blob([contents],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
let draftRecords,recordType,recordIndex;
function quickRecordEditor(type,index=0,adding=false){
  if(!Object.hasOwn(recordFields,type))return;
  const [single]=recordLabels[type];
  const current=adding?{}:profile[type][index];
  if(!current)return;
  const fields=recordFields[type].map(k=>{
    if(type==='skills' && k==='level'){
      const levels=[...new Set(['Exploring','Learning','Practicing','Developing','Strong Foundation',current.level].filter(Boolean))];
      return '<label class="field full">Level<select name="level">'+levels.map(level=>
        '<option '+(level===(current.level||'Learning')?'selected':'')+'>'+esc(level)+'</option>').join('')+'</select></label>';
    }
    return field(k[0].toUpperCase()+k.slice(1),k,current[k]||'',true);
  }).join('');
  showDialog(dialogHead((adding?'Add ':'Edit ')+single)+
    '<p class="muted small">Changes are saved in this browser.</p>'+
    '<form id="quick-record-form"><div class="form-grid" style="margin-top:12px">'+fields+
    (type==='projects'?'<label class="field full"><span><input type="checkbox" name="featured" style="width:auto" '+(current.featured?'checked':'')+'> Feature on overview</span></label>':'')+
    '</div><div class="form-actions"><button class="outline-button" type="button" data-close>Cancel</button>'+(adding?'':'<button class="outline-button" type="button" id="quick-remove">Remove '+single+'</button>')+
    '<button class="primary-button" type="submit">Save '+single+'</button></div></form>'+
    '<div id="remove-confirmation" hidden class="panel" style="margin-top:14px"><p>Remove this '+single+' from the workspace?</p>'+
    '<div class="form-actions"><button class="outline-button" id="keep-record">Keep record</button><button class="outline-button" id="confirm-remove">Confirm removal</button></div></div>');
  const form=$('quick-record-form');
  captureOpenDraft=()=>{
    const draft=clone(profile),values=Object.fromEntries(new FormData(form));
    if(type==='projects')values.featured=!!values.featured;
    if(adding)draft[type].push(values);
    else draft[type][index]={...draft[type][index],...values};
    return draft;
  };
  form.onsubmit=e=>{
    e.preventDefault();const values=Object.fromEntries(new FormData(form));
    if(!String(values.name||'').trim()){toast('Enter a name first.');form.elements.name.focus();return}
    values.name=values.name.trim();
    if(type==='projects')values.featured=!!values.featured;
    if(!commitProfile(draft=>{
      if(adding)draft[type].push(values);
      else draft[type][index]={...draft[type][index],...values};
    }))return;
    $('dialog').close();renderPage();toast(single[0].toUpperCase()+single.slice(1)+' saved in this browser.');
  };
  if(!adding){
    $('quick-remove').onclick=()=>{$('remove-confirmation').hidden=false;$('keep-record').focus()};
    $('keep-record').onclick=()=>{$('remove-confirmation').hidden=true;$('quick-remove').focus()};
    $('confirm-remove').onclick=()=>{
      if(!commitProfile(draft=>{draft[type].splice(index,1)}))return;
      $('dialog').close();renderPage();toast('Record removed.');
    };
  }
  form.elements.name.focus();
}
function recordEditor(type='projects',index=0,adding=false){
  draftRecords=clone(profile);
  const form=$('profile-form');
  if($('dialog').open && form){
    const f=Object.fromEntries(new FormData(form));
    if(!String(f.name||'').trim()){toast('Enter a name before editing records.');return}
    Object.assign(draftRecords,normalizeProfileFields(f));
  }
  recordType=Object.hasOwn(recordFields,type)?type:'projects';
  recordIndex=Math.max(0,Math.min(index,draftRecords[recordType].length-1));
  if(adding){draftRecords[recordType].push({name:''});recordIndex=draftRecords[recordType].length-1}
  renderRecordEditor();
}
function renderRecordEditor(){
  const records=draftRecords[recordType], current=records[recordIndex]||{};
  let fields=recordFields[recordType].map(k=>field(k[0].toUpperCase()+k.slice(1),k,current[k]||'',true)).join('');
  showDialog(dialogHead('Edit '+esc(recordType[0].toUpperCase()+recordType.slice(1)))+'<p class="muted small">Save all records to keep this draft and any profile edits. Cancel discards the draft.</p><label class="field">Record category<select id="record-type">'+Object.keys(recordFields).map(k=>'<option '+(k===recordType?'selected':'')+' value="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</option>').join('')+'</select></label><div class="form-actions"><select id="record-select" aria-label="Select record" style="width:auto;max-width:65%">'+records.map((r,i)=>'<option value="'+i+'" '+(i===recordIndex?'selected':'')+'>'+esc(r.name||'Untitled')+'</option>').join('')+'</select><button class="outline-button" id="add-record">Add record</button></div><form id="record-form"><div class="form-grid" style="margin-top:14px">'+fields+(recordType==='projects'?'<label class="field full"><span><input type="checkbox" name="featured" style="width:auto" '+(current.featured?'checked':'')+'> Feature on overview</span></label>':'')+'</div><div class="form-actions"><button type="button" class="outline-button" id="delete-record">Remove record</button><button class="outline-button" type="submit">Apply record</button></div></form><div class="sidebar-rule" style="margin-top:18px"></div><div class="form-actions"><button class="outline-button" data-close>Cancel</button><button class="primary-button" id="save-records">Save all records</button></div>');
  const apply=()=>{
    let f=Object.fromEntries(new FormData($('record-form')));
    if(!String(f.name||'').trim())return records.length===0;
    if(recordType==='projects')f.featured=!!f.featured;
    records[recordIndex]={...records[recordIndex],...f};return true;
  };
  captureOpenDraft=()=>{
    if(!apply())throw new ProfileValidationError('Enter a record name first.');
    return clone(draftRecords);
  };
  $('record-type').onchange=e=>{if(!apply()){e.target.value=recordType;toast('Enter a record name first.');return}recordType=e.target.value;recordIndex=0;renderRecordEditor()};
  $('record-select').onchange=e=>{if(!apply()){e.target.value=recordIndex;return}recordIndex=Number(e.target.value);renderRecordEditor()};
  $('add-record').onclick=()=>{if(!apply())return;records.push({name:'New record'});recordIndex=records.length-1;renderRecordEditor()};
  $('delete-record').onclick=()=>{if(records.length){records.splice(recordIndex,1);recordIndex=Math.max(0,recordIndex-1);renderRecordEditor()}};
  $('record-form').onsubmit=e=>{e.preventDefault();if(apply()){renderRecordEditor();toast('Record applied to draft.')}else toast('Enter a record name first.')};
  $('save-records').onclick=()=>{
    if(!apply()){reportSaveError('Enter a record name first.');return}
    if(!commitProfile(()=>draftRecords))return;
    $('dialog').close();renderPage();toast('Records saved in this browser.');
  };
}
function projectDetail(i){
  const p=profile.projects[i];if(!p)return;
  const details=[['Category',p.category],['Status',p.status],['Problem statement',p.problem],['Objectives',p.objectives],['Technologies',p.technologies],['Key functionality',p.functionality],['Lessons learned',p.lessons]].filter(x=>x[1]);
  showDialog(dialogHead(esc(p.name))+'<p class="muted">'+esc(p.description)+'</p><dl class="detail-list">'+details.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+(safeUrl(p.repository)?'<a class="primary-button" href="'+esc(safeUrl(p.repository))+'" target="_blank" rel="noopener noreferrer">Open repository '+icon('arrow')+'</a>':''));
}
document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add-type]');
  if(add){quickRecordEditor(add.dataset.addType,0,true);return}
  const manage=e.target.closest('[data-manage-type]');
  if(manage){recordEditor(manage.dataset.manageType);return}
  const edit=e.target.closest('[data-edit-type]');
  if(edit){quickRecordEditor(edit.dataset.editType,Number(edit.dataset.editIndex));return}
  const profileEdit=e.target.closest('[data-edit-profile]');
  if(profileEdit){editProfile();return}
  const close=e.target.closest('[data-close]');if(close){$('dialog').close();return}
  const project=e.target.closest('[data-project]');if(project){projectDetail(Number(project.dataset.project));return}
  const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;renderPage()}
});
$('edit-profile').onclick=editProfile;
$('menu-toggle').innerHTML=icon('menu');
$('menu-toggle').onclick=()=>{const open=$('sidebar').classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open))};
function closeNavigation(){
  $('sidebar').classList.remove('open');
  $('menu-toggle').setAttribute('aria-expanded','false');
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('menu-toggle').getAttribute('aria-expanded')==='true'){
    closeNavigation();$('menu-toggle').focus();
  }
});
document.addEventListener('click',e=>{
  if($('menu-toggle').getAttribute('aria-expanded')==='true' &&
     !e.target.closest('#sidebar') && !e.target.closest('#menu-toggle')) closeNavigation();
});
window.addEventListener('storage',handleStorageChange);
$('download-conflict').onclick=downloadConflictDraft;
$('load-latest').onclick=loadLatest;
$('discard-conflict').onclick=discardConflictDraft;
syncConflictNotice();
window.addEventListener('resize',()=>{if(window.innerWidth>800)closeNavigation()});
$('skip-link').onclick=e=>{e.preventDefault();$('main').focus();$('main').scrollIntoView()};
window.addEventListener('hashchange',()=>{route();$('main').focus({preventScroll:true})});
route();
if(loadIssue)toast(loadIssue);
if(recoveryBackup!==null){
  $('recovery-notice').hidden=false;
  $('download-recovery').onclick=()=>downloadFile('studenthub-recovery.json',recoveryBackup,'application/json');
  $('allow-replacement').onclick=()=>{
    recoveryAcknowledged=true;
    $('recovery-notice').querySelector('p').textContent='Replacement is allowed on the next successful save. You can still download the original data.';
    $('allow-replacement').hidden=true;
  };
}




