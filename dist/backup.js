'use strict';
// Portable, versioned backup. All imported data is validated before either state changes.
const BACKUP_FORMAT='cult-planner-backup', BACKUP_VERSION=1, MAX_BACKUP_BYTES=8*1024*1024;
const backupObject=v=>v&&typeof v==='object'&&!Array.isArray(v);
function validateBackupLayout(v){
 if(!backupObject(v)||v.mapVersion!==FIXED_TERRAIN.mapVersion)throw Error('This file uses a different terrain version.');
 if(v.cols!==FIXED_TERRAIN.cols||v.rows!==FIXED_TERRAIN.rows||!backupObject(v.tiles)||!Array.isArray(v.objects)||!Array.isArray(v.custom)||v.objects.length>4000||v.custom.length>2000)throw Error('Invalid layout data.');
 if(![0,3].includes(v.phase)||!Number.isInteger(v.farmrange)||v.farmrange<2||v.farmrange>30||v.farmrange%2||!Number.isInteger(v.scareRange)||v.scareRange<1||v.scareRange>29||v.scareRange%2!==1)throw Error('Invalid terrain or coverage settings.');
 const allowed=new Map(baseCatalog.map(t=>[t.id,t]));
 const custom=v.custom.map(t=>{
  if(!backupObject(t)||typeof t.name!=='string'||!t.name.trim()||t.name.length>500||typeof t.id!=='string'||!/^custom-[\w-]+$/.test(t.id)||allowed.has(t.id)||!validDims(t)||t.w>20||t.h>20)throw Error('Invalid custom structure.');
  const clean={id:t.id,name:t.name,w:t.w,h:t.h,icon:'◇',group:'Custom',color:'#b598bf',source:'Player-reported measurement',desc:'Custom structure.',measured:true};allowed.set(clean.id,clean);return clean;
 });
 const measurements=cleanMeasurements(v.measurements),effectOverrides=cleanEffects(v.effectOverrides);
 const effectVisibility=Object.fromEntries(Object.entries(v.effectVisibility||{}).filter(([id,val])=>Object.hasOwn(EFFECTS,id)&&typeof val==='boolean'));
 const used=new Set(),ids=new Set(),unique=new Set();
 const objects=v.objects.map(raw=>{
  if(!backupObject(raw))throw Error('Invalid structure record.');
  const o=migrateUnavailable(raw),base=allowed.get(o.type),t=base&&measurements[o.type]?{...base,...measurements[o.type]}:base;
  if(!placeable(t)||typeof o.id!=='string'||!o.id||ids.has(o.id)||!Number.isInteger(o.x)||!Number.isInteger(o.y)||!validDims(o)||!((o.w===t.w&&o.h===t.h)||(o.w===t.h&&o.h===t.w)))throw Error('Unknown or invalid structure: '+String(o.type).slice(0,80)+'.');
  const u=uniqueGroup(o.type);if(u&&unique.has(u))throw Error('Duplicate unique structure.');if(u)unique.add(u);ids.add(o.id);
  const floor=isFloorType(t);
  for(const [x,y] of footprint(o)){const k=key(x,y),lk=(floor?'floor:':'structure:')+k;if(!Object.hasOwn(FIXED_TERRAIN.tiles,k)||FIXED_TERRAIN.tiles[k]>3||used.has(lk))throw Error('A structure overlaps or lies outside buildable terrain.');used.add(lk)}
  return {id:o.id,type:o.type,x:o.x,y:o.y,w:o.w,h:o.h,protected:!floor&&o.protected===true};
 });
 return {...blank(),...createFixedTerrain(),phase:v.phase,objects,custom,measurements,effectOverrides,effectVisibility,farmrange:v.farmrange,scareRange:v.scareRange,coverage:v.coverage!==false,showOutside:v.showOutside===true,mapArt:'images'};
}
function parsePlannerBackup(raw){
 if(typeof raw!=='string'||raw.length>MAX_BACKUP_BYTES)throw Error('Backup is too large.');
 let v;try{v=JSON.parse(raw)}catch{throw Error('This is not a valid JSON backup.')}
 if(!backupObject(v))throw Error('Invalid backup.');
 if(v.format===BACKUP_FORMAT){
  if(v.version!==BACKUP_VERSION)throw Error('This backup version is not supported.');
  const layout=validateBackupLayout(v.layout);
  return {layout,simulator:window.cultPlannerBackup.validate(v.simulator,layout),full:true};
 }
 return {layout:validateBackupLayout(v),simulator:null,full:false};
}
function makePlannerBackup(){
 if(window.cultPlannerBackup.busy())throw Error('Finish the simulation or save advanced settings first.');
 return JSON.stringify({format:BACKUP_FORMAT,version:BACKUP_VERSION,createdAt:new Date().toISOString(),layout:state,simulator:window.cultPlannerBackup.snapshot()},null,2);
}
function backupNotice(msg,ok=true){const e=$('backupFeedback');e.textContent=msg;e.className='backup-feedback '+(ok?'sim-good':'sim-bad');status(msg)}
function commitPlannerBackup(next,undo=false){
 if(window.cultPlannerBackup.busy())throw Error('Finish the simulation or close advanced settings before restoring.');
 const oldLayout=structuredClone(state),oldCfg=window.cultPlannerBackup.snapshot(),newCfg=next.simulator??oldCfg;
 const keys=['cult-planner-v1','cult-simulator-v1'],before=keys.map(k=>localStorage.getItem(k));
 try{
  localStorage.setItem(keys[0],JSON.stringify(next.layout));
  localStorage.setItem(keys[1],JSON.stringify(newCfg));
 }catch{
  for(let i=0;i<keys.length;i++){try{if(before[i]===null)localStorage.removeItem(keys[i]);else localStorage.setItem(keys[i],before[i])}catch{}}
  throw Error('Could not save the backup to this browser. Your current layout and settings were not changed.');
 }
 if(!undo){history.push({backupUndo:true,layout:oldLayout,simulator:oldCfg});if(history.length>50)history.shift()}else history.pop();
 state=structuredClone(next.layout);window.cultPlannerBackup.setConfig(newCfg);
 fillInputs();setMode();sync();fit();
}
function restoreBackupUndo(){const prev=history.at(-1);try{commitPlannerBackup(prev,true);backupNotice('Backup restoration undone. Previous layout and settings restored.')}catch(e){backupNotice(e.message,false)}}
function backupDownload(raw){
 const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');
 a.href=url;a.download='cult-planner-backup.json';document.body.append(a);a.click();a.remove();
 // Mobile WebViews may delay handing the Blob to the OS download manager.
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
let exportRaw='',pendingBackup=null;
const backupDialog=$('backupDialog'),backupText=$('backupText'),backupMessage=$('backupMessage');
function backupDialogMessage(msg,ok=true){backupMessage.textContent=msg;backupMessage.className=ok?'sim-good':'sim-bad'}
function showBackup(mode){
 pendingBackup=null;exportRaw='';backupText.value='';$('backupRestore').disabled=true;backupDialogMessage('');
 $('backupTitle').textContent=mode==='export'?'Export backup':'Import backup';
 $('backupExportPanel').hidden=mode!=='export';$('backupImportPanel').hidden=mode!=='import';
 $('backupRestore').hidden=mode==='export';$('backupCheckText').hidden=mode==='export';$('backupText').readOnly=mode==='export';$('backupTextLabel').textContent=mode==='export'?'Backup JSON (copy if downloads are unavailable)':'Paste backup JSON';
 $('backupTextDetails').open=false;
 if(mode==='export'){
  try{exportRaw=makePlannerBackup();backupText.value=exportRaw;$('backupShare').hidden=true;try{if(navigator.share&&navigator.canShare&&typeof File==='function')$('backupShare').hidden=!navigator.canShare({files:[new File([exportRaw],'cult-planner-backup.json',{type:'application/json'})]})}catch{}}
  catch(e){backupNotice(e.message,false);return}
 }
 backupDialog.showModal();
}
function previewBackup(raw){
 pendingBackup=null;$('backupRestore').disabled=true;
 try{pendingBackup=parsePlannerBackup(raw);const p=pendingBackup;backupDialogMessage(p.full?'Valid backup: '+p.layout.objects.length+' map items, '+p.simulator.followers+' initial followers, '+p.simulator.days+' days. Restoring replaces the layout and all simulator settings.':'Valid legacy layout: '+p.layout.objects.length+' map items. Simulator settings will remain unchanged.');$('backupRestore').disabled=false}
 catch(e){backupDialogMessage(e.message+' No changes made.',false)}
}
$('export').onclick=()=>showBackup('export');$('import').onclick=()=>showBackup('import');
$('backupClose').onclick=()=>backupDialog.close();
$('backupDownload').onclick=()=>{try{backupDownload(exportRaw);backupDialogMessage('Download requested. Check your downloads, or use Share / Copy JSON if needed.')}catch(e){backupDialogMessage('Download unavailable. Use Copy JSON instead.',false)}};
$('backupShare').onclick=async()=>{try{await navigator.share({files:[new File([exportRaw],'cult-planner-backup.json',{type:'application/json'})],title:'Cult Planner backup'});backupDialogMessage('Backup shared.')}catch(e){if(e.name!=='AbortError')backupDialogMessage('Sharing unavailable. Use Download or Copy JSON.',false)}};
$('backupCopy').onclick=async()=>{try{await navigator.clipboard.writeText(exportRaw);backupDialogMessage('Backup JSON copied.')}catch{$('backupTextDetails').open=true;backupText.focus();backupText.select();backupDialogMessage('Select and copy the JSON using your device’s copy menu.')}};
$('backupPick').onclick=()=>$('file').click();
$('file').addEventListener('change',async()=>{const file=$('file').files?.[0];if(!file)return;try{if(file.size>MAX_BACKUP_BYTES)throw Error('Backup is too large.');previewBackup(typeof file.text==='function'?await file.text():await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsText(file)}))}catch(e){pendingBackup=null;$('backupRestore').disabled=true;backupDialogMessage(e.message||'Could not read the file.',false)}finally{$('file').value=''}});
$('backupCheckText').onclick=()=>previewBackup(backupText.value);
backupText.addEventListener('input',()=>{if(!backupText.readOnly){pendingBackup=null;$('backupRestore').disabled=true;backupDialogMessage('Check pasted JSON before restoring.')}});
$('backupRestore').onclick=()=>{if(!pendingBackup)return;try{const full=pendingBackup.full;commitPlannerBackup(pendingBackup);backupDialog.close();backupNotice(full?'Backup restored: layout and all simulator settings.':'Layout restored. Simulator settings unchanged.')}catch(e){backupDialogMessage(e.message,false)}};
