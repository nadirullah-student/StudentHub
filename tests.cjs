const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const elements = new Map();
const events = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    innerHTML: '', textContent: '', classList: {add(){},remove(){},toggle(){return false}},
    attributes:{}, setAttribute(k,v){this.attributes[k]=v}, getAttribute(k){return this.attributes[k]},
    focus(){this.focused=true}, scrollIntoView(){}, addEventListener(){}, close(){}, showModal(){}
  });
  return elements.get(id);
}
const store = new Map();
const context = vm.createContext({
  document: {getElementById: element, addEventListener(type,fn){if(!events.has(type))events.set(type,[]);events.get(type).push(fn)}},
  window: {addEventListener(){}, scrollTo(){}},
  location: {hash: '#home'},
  localStorage: {getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
  URL, setTimeout, clearTimeout
});
for (const file of ['data.js','views.js','app.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
assert.match(element('main').innerHTML,/Nadir Ullah/);
assert.match(element('main').innerHTML,/Featured projects/);
for (const route of ['about','skills','projects','journey','education','certifications','achievements','experiments','lab','ai','resume','contact']) {
  context.location.hash='#'+route;
  vm.runInContext('route()',context);
  assert.ok(element('main').innerHTML.length>30,route+' should render');
}
vm.runInContext("commitProfile(draft=>{draft.name='Test Student'})",context);
assert.equal(JSON.parse(store.get('studenthub.profile.v1')).name,'Test Student');
vm.runInContext("location.hash='#projects'; route(); filter='In development'; renderPage()",context);
assert.match(element('main').innerHTML,/SentinelMesh/);
assert.doesNotMatch(element('main').innerHTML,/Smart Route Planner/);
console.log('StudentHub rendering, navigation, filtering and persistence checks passed.');
// Optional record metadata and resume sections use explicitly fictional test fixtures.
const resume = vm.runInContext("resumeContent({...profile, certifications:[{name:'Sample credential',issuer:'Sample issuer',date:'2025'}],achievements:[{name:'Sample award',date:'2024'}],links:[{name:'Portfolio',url:'https://example.com'}],projects:[{name:'Sample project',technologies:'Python'}]})",context);
for (const value of ['Sample credential','Sample issuer','2025','Sample award','2024','https://example.com','Python']) {
  assert.ok(resume.includes(value),value+' should appear in the resume');
}
const emptyResume=vm.runInContext("resumeContent({...profile,certifications:[],achievements:[],links:[],projects:[],skills:[]})",context);
assert.doesNotMatch(emptyResume,/<h2>Certifications|<h2>Achievements|<h2>Projects|<h2>Skills/);
const metadata=vm.runInContext("recordCollection([{name:'Sample credential',issuer:'Sample issuer',date:'2025'}],[['Issuer','issuer'],['Completed','date']])",context);
assert.match(metadata,/Sample issuer/);
assert.match(metadata,/2025/);
const normalized=vm.runInContext("normalizeProfileFields({name:'  Student  ',interests:' Python, , AI '})",context);
assert.equal(normalized.name,'Student');
assert.equal(JSON.stringify(normalized.interests),'["Python","AI"]');
const backup=vm.runInContext('JSON.stringify(profile)',context);
const restored=JSON.parse(backup);
assert.equal(restored.name,'Test Student');
assert.equal(restored.projects.length,6);
assert.equal(restored.skills.length,9);
console.log('Resume, record metadata and profile form checks passed.');
element('menu-toggle').setAttribute('aria-expanded','true');
for(const handler of events.get('keydown'))handler({key:'Escape'});
assert.equal(element('menu-toggle').getAttribute('aria-expanded'),'false');
assert.equal(element('menu-toggle').focused,true);
vm.runInContext("confirmImport({...profile,name:'Imported Student'})",context);
assert.equal(vm.runInContext('profile.name',context),'Test Student');
element('confirm-import').onclick();
assert.equal(vm.runInContext('profile.name',context),'Imported Student');
assert.equal(JSON.parse(store.get('studenthub.profile.v1')).name,'Imported Student');
console.log('Import confirmation and keyboard navigation checks passed.');
vm.runInContext("page='skills';renderPage()",context);
assert.match(element('main').innerHTML,/Add skill/);
assert.match(element('main').innerHTML,/Manage skills/);
assert.match(element('main').innerHTML,/data-edit-type="skills" data-edit-index="0"/);
for(const [route,label] of [['projects','project'],['certifications','certification'],['achievements','achievement'],['experiments','experiment'],['contact','link']]){
  vm.runInContext("page='"+route+"';renderPage()",context);
  assert.ok(element('main').innerHTML.includes('Add '+label),route+' needs an add action');
}
console.log('Section editing controls render on their respective views.');



