const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    innerHTML: '', textContent: '', classList: {add(){},remove(){},toggle(){return false}},
    setAttribute(){}, addEventListener(){}, close(){}, showModal(){}
  });
  return elements.get(id);
}
const store = new Map();
const context = vm.createContext({
  document: {getElementById: element, addEventListener(){}},
  window: {addEventListener(){}, scrollTo(){}},
  location: {hash: '#home'},
  localStorage: {getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
  URL, setTimeout, clearTimeout
});
for (const file of ['data.js','app.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
assert.match(element('main').innerHTML,/Nadir Ullah/);
assert.match(element('main').innerHTML,/Featured projects/);
for (const route of ['about','skills','projects','journey','education','certifications','achievements','experiments','lab','ai','resume','contact']) {
  context.location.hash='#'+route;
  vm.runInContext('route()',context);
  assert.ok(element('main').innerHTML.length>30,route+' should render');
}
vm.runInContext("profile.name='Test Student'; save()",context);
assert.equal(JSON.parse(store.get('studenthub.profile.v1')).name,'Test Student');
vm.runInContext("location.hash='#projects'; route(); filter='In development'; renderPage()",context);
assert.match(element('main').innerHTML,/SentinelMesh/);
assert.doesNotMatch(element('main').innerHTML,/Smart Route Planner/);
console.log('StudentHub rendering, navigation, filtering and persistence checks passed.');
