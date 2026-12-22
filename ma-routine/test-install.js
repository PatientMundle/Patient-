// node ma-routine/test-install.js : tests sans navigateur, événements simulés.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
new vm.Script(script);
const part=script.slice(script.indexOf('let dp=null,'),script.indexOf('function plh'));
function env({ua='Android',standalone=false}={}){
  const handlers={}, elements={'#install':{hidden:false,disabled:false},'#install-help':{hidden:true}};
  const scope={window:{matchMedia:()=>({matches:standalone,addEventListener(){}})},navigator:{userAgent:ua},$:s=>elements[s],addEventListener:(s,h)=>handlers[s]=h};
  vm.runInNewContext(part,scope);
  return {button:elements['#install'],help:elements['#install-help'],handlers};
}
(async()=>{
  let e=env();assert.equal(e.button.hidden,false);
  await e.button.onclick();assert.match(e.help.textContent,/Android.*Chrome/);
  let prompted=0; e.handlers.beforeinstallprompt({preventDefault(){},prompt:async()=>{prompted++},userChoice:Promise.resolve({outcome:'dismissed'})});
  await e.button.onclick();assert.equal(prompted,1);assert.equal(e.button.hidden,false);assert.match(e.help.textContent,/annulée/);
  await e.button.onclick();assert.match(e.help.textContent,/Chrome/);
  e.handlers.beforeinstallprompt({preventDefault(){},prompt:async()=>{prompted++},userChoice:Promise.resolve({outcome:'accepted'})});
  await e.button.onclick();assert.equal(prompted,2);assert.match(e.help.textContent,/demandée/);
  e.handlers.appinstalled();assert.equal(e.button.hidden,true);
  e=env({ua:'iPhone'});await e.button.onclick();assert.match(e.help.textContent,/Safari.*Partager/);
  assert.equal(env({standalone:true}).button.hidden,true);
  const m=JSON.parse(fs.readFileSync(path.join(__dirname,'manifest.webmanifest')));
  assert.equal(m.scope,'./');assert.equal(m.start_url,'./');
  for(const icon of m.icons){const b=fs.readFileSync(path.join(__dirname,icon.src));const n=Number(icon.sizes.split('x')[0]);assert.equal(b.readUInt32BE(16),n);assert.equal(b.readUInt32BE(20),n)}
  console.log('OK : affichage, instructions Android/iOS, invites simulées, annulation, acceptation, mode installé, 3 icônes.');
})().catch(e=>{console.error(e);process.exitCode=1});
