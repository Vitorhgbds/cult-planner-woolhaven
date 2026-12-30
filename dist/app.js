'use strict';
const $=id=>document.getElementById(id), canvas=$('canvas'), ctx=canvas.getContext('2d'), board=$('board');
function save(){try{localStorage.setItem('cult-planner-v1',JSON.stringify(state))}catch{}}
function checkpoint(){history.push(JSON.stringify(state));if(history.length>50)history.shift()}
function status(t){$('status').textContent=t}
function sync(){save();render();draw();window.dispatchEvent(new Event('cult-layout-changed'))}
function setMode(){drag=null;hover=null;protectMode=false;eraseMode=false;selectedType=null;selectedId=null;detailType=null;status(editLayer==='floors'?"Choose a floor tile or drag an existing one.":"Choose a structure or drag an existing one.");render();draw()}
function setLayer(layer){editLayer=layer;filterGroup='all';$('catalogGroup').value='all';$('search').value='';setMode();status(layer==='floors'?"Floors: paint the allowed tiles, even beneath structures.":"Structures: flooring remains beneath them.")}
function fit(){zoom=1;resizeCanvas();board.scrollLeft=board.scrollTop=0}
function resizeCanvas(){
 let left=-state.rows,right=state.cols,top=0,bottom=state.cols+state.rows;
 if(!state.showOutside&&Object.keys(state.tiles).length){const xy=Object.keys(state.tiles).filter(k=>state.phase===3||state.tiles[k]===0||(state.tiles[k]===4&&!state.fixed[k]?.startsWith("Fixed bridge"))).map(parse);left=Math.min(...xy.map(([x,y])=>x-y))-3;right=Math.max(...xy.map(([x,y])=>x-y))+3;top=Math.min(...xy.map(([x,y])=>x+y))-2;bottom=Math.max(...xy.map(([x,y])=>x+y))+4}
 let bw=Math.max(board.clientWidth,320),bh=Math.max(board.clientHeight,300);
 unit=Math.max(4,Math.min(22,(bw-28)/(right-left),(bh-28)/((bottom-top)*.54)))*zoom;
 let w=Math.max(bw,Math.ceil((right-left)*unit+28)),h=Math.max(bh,Math.ceil((bottom-top)*unit*.54+28));
 originX=(w-(right-left)*unit)/2-left*unit;originY=(h-(bottom-top)*unit*.54)/2-top*unit*.54;
 let dpr=Math.min(2,devicePixelRatio||1,4096/w,4096/h,Math.sqrt(10000000/(w*h)));canvas.style.width=w+'px';canvas.style.height=h+'px';canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()
}
const point=(x,y)=>[originX+(x-y)*unit,originY+(x+y)*unit*.54];
function shape(x,y,w,h,fill,stroke,line=1){let pts=[point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h)];ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function draw(){ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);let preview=drag?.kind==='move'?drag.preview:hover&&selectedType&&placeable(type(selectedType))?{type:selectedType,x:hover.x,y:hover.y,w:type(selectedType).w,h:type(selectedType).h}:null;let sets=coverageSets(preview&&valid(preview,preview.id)?preview:null);for(let y=0;y<state.rows;y++)for(let x=0;x<state.cols;x++){let k=key(x,y),r=state.tiles[k],is=active(x,y);if(r===undefined)continue;if(state.phase===0&&(r===3||state.fixed[k]?.startsWith("Fixed bridge")))continue;shape(x,y,1,1,is?colors[r]+'56':r===4?'#b16f6577':r===5?'#8e999e55':r!==undefined?'#252f2b':'#1b2922',is?'#8ca99a':'#405247',.8);if(r===4||r===5){let [cx,cy]=point(x+.5,y+.5);ctx.fillStyle=r===4?'#e8a79c':'#c5d1d4';ctx.font=Math.max(8,unit*.8)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';if(unit>=8)ctx.fillText(r===4?'×':'?',cx,cy)}if(is&&state.coverage&&editLayer==='structures'){for(let [id,set] of Object.entries(sets)){if(state.effectVisibility?.[id]!==false&&set.has(k)){shape(x,y,1,1,EFFECTS[id].color+'42',null);}}}}
if(state.coverage&&editLayer==='structures')for(let [id,set] of Object.entries(sets)){if(state.effectVisibility?.[id]===false)continue;for(let k of set){let [x,y]=parse(k);let edges=[[x,y,x+1,y,x,y-1],[x+1,y,x+1,y+1,x+1,y],[x+1,y+1,x,y+1,x,y+1],[x,y+1,x,y,x-1,y]];for(let [x1,y1,x2,y2,nx,ny] of edges){if(set.has(key(nx,ny)))continue;let a=point(x1,y1),b=point(x2,y2);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=EFFECTS[id].color;ctx.lineWidth=1.7;ctx.stroke()}}}

for(let o of state.objects.filter(o=>visible(o)&&(editLayer==='structures'||isFloor(o))).sort((a,b)=>Number(isFloor(b))-Number(isFloor(a)))){if(drag?.kind==='move'&&drag.id===o.id)continue;paintObj(o,selectedId===o.id);if(o.protected&&!isFloor(o))paintLock(o)}
if(drag?.kind==='move')paintObj(drag.preview,true,valid(drag.preview,drag.id));
else if(eraseMode&&hover){let o=objAt(hover.x,hover.y);if(o){shape(o.x,o.y,o.w,o.h,'#d2636366','#ff9999',2.6);let [cx,cy]=point(o.x+o.w/2,o.y+o.h/2);ctx.save();ctx.font='bold '+Math.max(14,Math.min(30,unit*1.5))+'px sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('×',cx,cy);ctx.restore()}}
else if(hover&&selectedType){let t=type(selectedType);if(placeable(t)){let o={type:t.id,x:hover.x,y:hover.y,w:t.w,h:t.h};paintObj(o,true,valid(o,isFloor(o)?objAt(o.x,o.y)?.id:null))}}

}
function paintLock(o){shape(o.x,o.y,o.w,o.h,null,'#ffd36f',2.5);let [x,y]=point(o.x+o.w/2,o.y);let r=Math.max(5,Math.min(9,unit*.45));ctx.save();ctx.fillStyle='#352b18';ctx.strokeStyle='#ffd36f';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeRect(x-r*.43,y-r*.02,r*.86,r*.55);ctx.beginPath();ctx.arc(x,y-r*.02,r*.28,Math.PI,0);ctx.stroke();ctx.restore()}
function removeMapItem(o){if(!o||!onLayer(o)||!visible(o))return false;checkpoint();state.objects=state.objects.filter(p=>p.id!==o.id);selectedId=null;detailType=null;sync();status((type(o.type)?.name||'Item')+" removed. "+(eraseMode?"Continue erasing or exit with ×. ":'')+"Use Undo to restore.");return true}
function toggleProtected(o){if(isFloor(o))return;checkpoint();o.protected=!o.protected;status(o.protected?"Structure locked in the simulator.":"Lock removed.");sync()}
function paintObj(o,selected=false,ok=true){let t=type(o.type);if(!t||!placeable(t))return;let c=ok?t.color:'#d26363';shape(o.x,o.y,o.w,o.h,c+'e8',selected?'#fff0b5':'#26362d',selected?2:1.4);let [x,y]=point(o.x+o.w/2,o.y+o.h/2);if(ok&&buildingArt(t).length){ctx.save();ctx.beginPath();[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]].forEach(([a,b],i)=>i?ctx.lineTo(...point(a,b)):ctx.moveTo(...point(a,b)));ctx.closePath();ctx.clip();let shown=paintBuildingArt(ctx,t,x,y,(o.w+o.h)*unit*.86,(o.w+o.h)*unit*.54*.94);ctx.restore();if(shown)return;}let label=t.icon||'◇',font=Math.max(7,Math.min(25,unit*Math.min(o.w,o.h)*.95));ctx.fillStyle='#15251e';ctx.font='bold '+font+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y,Math.max(6,unit*(o.w+o.h)*.82));if(Math.min(o.w,o.h)>1&&unit>17){ctx.font='10px sans-serif';ctx.fillText(t.name.slice(0,16),x,y+font*.75,unit*(o.w+o.h)*.9)}}
function getCell(e){let r=canvas.getBoundingClientRect(),a=(e.clientX-r.left-originX)/unit,b=(e.clientY-r.top-originY)/(unit*.54);let x=Math.floor((a+b)/2),y=Math.floor((b-a)/2);return x>=0&&y>=0&&x<state.cols&&y<state.rows?{x,y}:null}
// A two-touch gesture owns all remaining touches until both fingers lift.
function installMapGestures(surface,{begin,transform,end=()=>{}}){
 const touches=new Map();let navigating=false,last=null,frame=0;
 const position=e=>({x:e.clientX,y:e.clientY}), sample=()=>{let [a,b]=touches.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}};
 const consume=e=>{e.preventDefault();e.stopImmediatePropagation()};
 function update(){frame=0;if(!navigating||touches.size<2)return;let next=sample();if(last)transform(last,next);last=next;}
 function flush(){if(frame)cancelAnimationFrame(frame);update()}
 surface.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;touches.set(e.pointerId,position(e));try{surface.setPointerCapture(e.pointerId)}catch{}
  if(touches.size>=2){consume(e);flush();if(!navigating){navigating=true;begin()}last=sample()}else if(navigating)consume(e);
 },{capture:true,passive:false});
 surface.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;touches.set(e.pointerId,position(e));if(!navigating)return;consume(e);if(touches.size>=2&&!frame)frame=requestAnimationFrame(update);
 },{capture:true,passive:false});
 function release(e){
  if(!touches.has(e.pointerId))return;const wasNavigating=navigating;
  if(wasNavigating){if(e.type==='pointerup')touches.set(e.pointerId,position(e));flush();consume(e)}
  touches.delete(e.pointerId);last=touches.size>=2?sample():null;
  if(!touches.size&&navigating){navigating=false;end()}
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,release,{capture:true,passive:false});
}
// Mouse navigation is independent of the left-button construction tool.
function installMapMouse(surface,{begin=()=>{},pan,zoom:wheelZoom,end=()=>{}}){
 let gesture=null,frame=0;
 const consume=e=>{e.preventDefault();e.stopImmediatePropagation()};
 const pos=e=>({x:e.clientX,y:e.clientY});
 function update(){frame=0;if(!gesture)return;const {last,next}=gesture;if(last.x!==next.x||last.y!==next.y){pan(last,next);gesture.last=next}}
 function flush(){if(frame)cancelAnimationFrame(frame);update()}
 function finish(e){if(!gesture||e.pointerId!==gesture.id)return;consume(e);if(e.type==='pointerup'){gesture.next=pos(e);flush()}else if(frame){cancelAnimationFrame(frame);frame=0}
  const id=gesture.id;gesture=null;surface.classList.remove('map-panning');try{if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)}catch{}end()
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==1||gesture)return;
  consume(e);const p=pos(e);gesture={id:e.pointerId,last:p,next:p};surface.classList.add('map-panning');try{surface.setPointerCapture(e.pointerId)}catch{}begin();
 },{capture:true,passive:false});
 surface.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.id)return;
  consume(e);gesture.next=pos(e);
  if(!(e.buttons&4)){flush();finish(e);return}if(!frame)frame=requestAnimationFrame(update)
 },{capture:true,passive:false});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,finish,{capture:true,passive:false});
 // Suppress the browser's native middle-button autoscroll even where generated.
 for(const event of ['mousedown','auxclick'])surface.addEventListener(event,e=>{if(e.button===1)consume(e)},{capture:true,passive:false});
 surface.addEventListener('wheel',e=>{
  if(!e.deltaY)return;
  consume(e);
  // Use CSS pixels for wheel and trackpad devices, with a bounded step.
  const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(1,surface.clientHeight):1);
  if(gesture)flush();wheelZoom(Math.exp(-Math.max(-300,Math.min(300,pixels))*.002),pos(e))
 },{passive:false});
}
function zoomAt(nextZoom,oldCenter,newCenter=oldCenter){
 const before=canvas.getBoundingClientRect(),worldX=(oldCenter.x-before.left-originX)/unit,worldY=(oldCenter.y-before.top-originY)/(unit*.54);
 nextZoom=Math.max(.5,Math.min(6,nextZoom));
 if(Math.abs(nextZoom-zoom)>1e-4){zoom=nextZoom;resizeCanvas()}
 const after=canvas.getBoundingClientRect();
 board.scrollLeft+=after.left+originX+worldX*unit-newCenter.x;
 board.scrollTop+=after.top+originY+worldY*unit*.54-newCenter.y;
}
function centerZoom(factor){const r=board.getBoundingClientRect();zoomAt(zoom*factor,{x:r.left+r.width/2,y:r.top+r.height/2})}
installMapGestures(canvas,{begin(){drag=null;hover=null;draw()},transform(a,b){zoomAt(zoom*b.d/a.d,a,b)}});
installMapMouse(canvas,{begin(){drag=null;hover=null;draw()},pan(a,b){zoomAt(zoom,a,b)},zoom(factor,p){if(drag)return;hover=null;zoomAt(zoom*factor,p)}});
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;let p=getCell(e);if(!p)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);if(!active(p.x,p.y)){status("Non-buildable area.");return}let o=objAt(p.x,p.y);if(eraseMode){if(o)drag={kind:'erase',id:o.id};else status("No item on the active layer at this tile.");draw();return}if(protectMode){if(o){selectedId=o.id;toggleProtected(o)}return}if(selectedType){let t=type(selectedType);if(!placeable(t))return;drag={kind:'place',start:p,type:t.id}}else if(o){selectedId=o.id;detailType=null;drag={kind:'move',id:o.id,offsetX:p.x-o.x,offsetY:p.y-o.y,preview:{...o}};render()}else{selectedId=null;detailType=null;render()}draw()});
canvas.addEventListener('pointermove',e=>{let p=getCell(e);hover=p;let obj=p&&objAt(p.x,p.y);$('coord').textContent=p?'x '+(p.x+1)+' · y '+(p.y+1)+(obj?' · '+type(obj.type).name:state.fixed?.[key(p.x,p.y)]?' · '+state.fixed[key(p.x,p.y)]:''):'x — · y —';if(p&&drag?.kind==='move'){drag.preview.x=p.x-drag.offsetX;drag.preview.y=p.y-drag.offsetY}draw()});
canvas.addEventListener('pointerleave',()=>{hover=null;draw()});
canvas.addEventListener('pointercancel',()=>{drag=null;draw()});
canvas.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;let p=getCell(e);if(!drag)return;let d=drag;drag=null;
if(d.kind==='erase'){const o=p&&objAt(p.x,p.y);if(o&&o.id===d.id)removeMapItem(o);else draw();return}
if(d.kind==='place'&&p){let t=type(d.type),o={id:crypto.randomUUID(),type:t.id,x:p.x,y:p.y,w:t.w,h:t.h};let prior=isFloor(o)?objAt(p.x,p.y):null;if(valid(o,prior?.id)){checkpoint();if(prior)state.objects=state.objects.filter(item=>item.id!==prior.id);state.objects.push(o);selectedId=null;status(t.name+(isFloor(o)?' aplicado.':' adicionada.')+" Continue stamping or click X to exit.")}else status("Invalid position: outside buildable terrain or overlapping.")}
if(d.kind==='move'){if(p&&valid(d.preview,d.id)){checkpoint();Object.assign(state.objects.find(o=>o.id===d.id),d.preview);status("Structure moved.")}else status("Invalid move: original position retained.")}
sync()});
function closeCatalog(){const d=$('structureCatalog');if(d.open)d.close();$('addStructures').setAttribute('aria-expanded','false')}
function openCatalog(){const d=$('structureCatalog');if(d.open)return;render();d.showModal();$('addStructures').setAttribute('aria-expanded','true')}
function chooseCatalogItem(id){const t=type(id);if(!t)return;closeCatalog();selectType(id);if(!t.fixed&&!placeable(t))openMeasure(t);else if(t.fixed)$('details').scrollIntoView({block:'nearest',behavior:'smooth'})}
function selectType(id){closeCatalog();if(isFloorType(type(id))!==(editLayer==='floors'))setLayer(isFloorType(type(id))?'floors':'structures');drag=null;hover=null;protectMode=false;eraseMode=false;let t=type(id);selectedType=placeable(t)?id:null;selectedId=null;detailType=id;status(t.fixed?"This item is only a reference.":placeable(t)?"Click or tap to place "+t.name+'.':"Dimensions pending: confirm footprint before placing.");render();draw();if(selectedType)document.getElementById('stampBar').scrollIntoView({block:'nearest',behavior:'smooth'})}
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function button(parent,txt,fn,cls=''){let b=el('button',cls,txt);b.onclick=fn;parent.append(b);return b}
function fmtDim(t){return placeable(t)||validDims(t)?t.w+' × '+t.h:"Dimensions pending"}
function norm(v){return String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function structureSummary(objects){
 const counts=new Map();for(const o of objects){let row=counts.get(o.type);if(!row){row={id:o.type,count:0,spaces:0};counts.set(o.type,row)}row.count++;row.spaces+=o.w*o.h}
 return [...counts.values()].sort((a,b)=>{const ta=type(a.id),tb=type(b.id);return (ta?.group||'').localeCompare(tb?.group||'','en-US')||(ta?.name||a.id).localeCompare(tb?.name||b.id,'en-US')});
}
function renderStructureSummary(objects){
 const list=$('structureSummaryList');list.replaceChildren();const totals=structureSummary(objects);
 $('structureSummaryCount').textContent=objects.filter(o=>!isFloor(o)).length+" structures · "+objects.filter(isFloor).length+" floor tiles · "+totals.length+" types";
 if(!totals.length){list.append(el('p','help',"No structures in the visible area."));return}
 let group=null,container=null;
 for(const row of totals){let t=type(row.id);if(t?.group!==group){group=t?.group;container=el('div','summary-group');container.append(el('h4','',group||"Other"));list.append(container)}
 let line=el('div','summary-line'),icon=artThumbnail(t,'summary-icon');line.append(icon,el('span','summary-name',t?.name||row.id),el('strong','summary-qty','×'+row.count));line.title=row.spaces+" occupied tiles";container.append(line)}
}
function render(){
 const stamp=$('stampBar');stamp.hidden=!selectedType&&!eraseMode;stamp.classList.toggle('erase-active',eraseMode);$('stampName').textContent=eraseMode?"Eraser: tap or click "+(editLayer==='floors'?"floor tiles":"items")+" to remove":selectedType?"Stamp: "+(type(selectedType)?.name||''):'';$('eraseMode').classList.toggle('active',eraseMode);$('eraseMode').setAttribute('aria-pressed',String(eraseMode));canvas.classList.toggle('erase-mode',eraseMode);
 const entries=Object.entries(state.tiles),n=entries.filter(([,r])=>r<=state.phase).length,objs=state.objects.filter(visible),occupied=objs.filter(o=>!isFloor(o)).reduce((s,o)=>s+o.w*o.h,0),plots=objs.filter(o=>o.type==='plot'),sets=coverageSets(),farms=coverageCount(sets.farm,plots);
 $('total').textContent=n;$('used').textContent=occupied;$('free').textContent=n-occupied;$('blockedCount').textContent=entries.filter(([k,r])=>r===4&&(state.phase===3||!state.fixed[k]?.startsWith("Fixed bridge"))).length;$('covered').textContent=farms+'/'+plots.length;$('qty').textContent=state.objects.filter(onLayer).length;$('terrainState').textContent="Fixed grid";$('baseCount').textContent=entries.filter(([,r])=>r===0).length;$('woolCount').textContent=entries.filter(([,r])=>r===3).length;
 renderStructureSummary(objs);const floors=editLayer==='floors';$('floorLayer').classList.toggle('active',floors);$('structureLayer').classList.toggle('active',!floors);$('floorLayer').setAttribute('aria-pressed',String(floors));$('structureLayer').setAttribute('aria-pressed',String(!floors));$('protectMode').disabled=floors;$('protectionToolbar').hidden=floors;$('clear').textContent=floors?"Clear floors":"Clear structures";$('catalogHeading').textContent=floors?"Floors":"Structures";$('addStructuresLabel').textContent=floors?"Add flooring":"Add structures";$('addStructures').classList.toggle('active',!!selectedType&&!eraseMode&&!protectMode);$('floorCount').textContent=objs.filter(isFloor).length+(objs.filter(isFloor).length===1?" floor tile":" floor tiles");$('custom').hidden=floors;for(const option of $('catalogGroup').options){const excluded=option.value!=='all'&&(option.value==="Floors")!==floors;option.hidden=excluded;option.disabled=excluded;}$('protectMode').classList.toggle('active',protectMode);$('protectMode').setAttribute('aria-pressed',String(protectMode));$('protectedCount').textContent=objs.filter(o=>o.protected).length+" locked";
 const all=types().filter(t=>isFloorType(t)===(editLayer==='floors')),query=norm($('search').value);let list=all.filter(t=>(filterGroup==='all'||t.group===filterGroup)&&(!knownOnly||placeable(t))&&norm(t.name+' '+t.en+' '+t.group+' '+t.desc).includes(query));
 $('catalogCount').textContent=list.length+" of "+all.length+" items · "+all.filter(placeable).length+" placeable";
 $('catalog').replaceChildren();for(let t of list){let b=button($('catalog'),'',()=>chooseCatalogItem(t.id),'item '+((selectedType||detailType)===t.id?'active':''));let d=el('div'),icon=artThumbnail(t);d.append(el('strong','',t.name),el('small','',fmtDim(t)+' · '+(t.fixed?"Reference":t.measured?"Player measurement":t.floorAssumed?"Floor model":placeable(t)?"Documented":"Pending")));b.append(icon,d)}
 if(!list.length)$('catalog').append(el('p','help',"No items found."));
 $('farmStats').replaceChildren();for(let [id,e] of Object.entries(EFFECTS)){let providers=objs.filter(o=>type(o.type)?.effect===id);if(!providers.length&& !['farm','birds','growth','heat','lightning'].includes(id))continue;let target=e.target==='plots'?plots:e.target==='ranch'?objs.filter(o=>type(o.type)?.group==="Woolhaven · ranch"&&type(o.type)?.effect!==id):objs.filter(o=>type(o.type)?.group!=="Floors"&&type(o.type)?.group!=="Decorations"&&type(o.type)?.effect!==id);let count=coverageCount(sets[id],target),line=el('div','statrow'),dot=el('i');dot.style.background=e.color;line.append(dot,el('span','',e.label),el('strong','',effectSize(id)?count+'/'+target.length:'?'));$('farmStats').append(line)}
 $('effectFilters').replaceChildren();for(let [id,e] of Object.entries(EFFECTS)){let count=objs.filter(o=>type(o.type)?.effect===id).length;if(!count&&!['farm','birds','birdsTrap','growth','devotion','speakers','heat','furnaceThaw','lightning','thaw','wolftrap'].includes(id))continue;let label=el('label','effect-check'),input=el('input');input.type='checkbox';input.checked=state.effectVisibility?.[id]!==false;input.onchange=()=>{state.effectVisibility[id]=input.checked;save();draw()};let dot=el('i');dot.style.background=e.color;label.append(input,dot,el('span','',e.label));$('effectFilters').append(label)}
 let o=state.objects.find(o=>o.id===selectedId),t=type(o?.type||selectedType||detailType);$('details').replaceChildren();
 if(t){const head=el('div','detail-heading'),icon=artThumbnail(t);head.append(icon,el('h3','',t.name));$('details').append(head);if(t.en&&t.en!==t.name)$('details').append(el('small','',t.en));$('details').append(el('p','description',t.desc||"Custom structure."),el('p','tag',fmtDim(o?{...t,w:o.w,h:o.h}:t)+(validDims(t)?' · '+(o?o.w*o.h:t.w*t.h)+((o?o.w*o.h:t.w*t.h)===1?" tile":" tiles"):'')),el('p','confidence',t.fixed?"Non-placeable reference":t.measured?"Player-reported measurement":t.floorAssumed?"One piece per grid tile; individual dimensions unverified":placeable(t)?"Documented dimensions":"Unverified dimensions"));
 if(!t.fixed)$('details').append(el('small','',blocksFollowerMovement(t.id)?"Movement: has a hitbox (blocks followers).":"Movement: followers can pass through."));
 if(buildingArt(t).length){let link=el('a','source-link',userArt[t.id]?"Reference image · player photo":guideArtSource(t)?"Reference image · JustGameGuides":"Reference image · wiki");link.href=userArt[t.id]?.url||(guideArtSource(t)?GUIDE_ART_SOURCE:BUILDING_ART_SOURCE);link.target='_blank';link.rel='noopener noreferrer';$('details').append(link)}else $('details').append(el('small','',"Reference image not found; symbol retained."));
 if(t.note)$('details').append(el('small','',t.note));
 let src=el('a','source-link',t.source||"Player-reported measurement");if(t.url){src.href=t.url;src.target='_blank';src.rel='noopener noreferrer'}$('details').append(src);
 let effect=el('div','effect-card');effect.append(el('strong','',"Area of influence"),el('p','',effectSummary(t)));if(t.effect){let e=EFFECTS[t.effect];effect.style.borderLeftColor=e.color;effect.append(el('small','',e.note));let a=el('a','source-link',"Range source");a.href=e.source;a.target='_blank';a.rel='noopener noreferrer';effect.append(a);if(e.other){let b=el('a','source-link',"Other reference");b.href=e.other;b.target='_blank';b.rel='noopener noreferrer';effect.append(b)}button(effect,"Configure area",()=>openEffect(t.effect),'wide');if(state.effectOverrides[t.effect])effect.append(el('small','',"Player-defined model."))} $('details').append(effect);
 let act=el('div','detailsActions');$('details').append(act);if(o){$('details').append(el('small','',"Position: "+(o.x+1)+', '+(o.y+1)));if(!isFloor(o)){button(act,o.protected?"Unlock in simulator":"Lock in simulator",()=>toggleProtected(o),o.protected?'active wide':'wide');$('details').append(el('small','',o.protected?"Position preserved in locked layout.":"Lock to keep its position in the proposed layout."));}else $('details').append(el('small','',"Independent floor layer, no protection required."));button(act,"Rotate",()=>{let a={...o,w:o.h,h:o.w};if(valid(a,o.id)){checkpoint();Object.assign(o,a);sync()}else status("Not enough space to rotate.")});button(act,"Delete",()=>removeMapItem(o),'danger')}
 else if(!t.fixed&&!placeable(t)){button(act,"Enter dimensions",()=>openMeasure(t),'wide')}
 else if(placeable(t)){button(act,"Place",()=>selectType(t.id),'wide');$('details').append(el('small','',"Click a free tile to place."))}
 }else $('details').append(el('p','help',"Select a structure from the catalogue or map."));
 $('objects').replaceChildren();for(let o of state.objects.filter(onLayer)){let t=type(o.type);if(!t)continue;let b=button($('objects'),'',()=>{setMode();selectedId=o.id;if(!visible(o)){state.phase=3;$('phase').value=3;fit()}sync()},'obj '+(selectedId===o.id?'active':''));b.append(el('span','',(o.protected?'🔒 ':'')+t.icon+' '+t.name),el('small','',o.x+1+', '+(o.y+1)))}$('undo').disabled=!history.length;
}
let measuringId=null,effectId=null;
function openMeasure(t){measuringId=t.id;$('measureBuildingName').textContent=t.name;$('buildingW').value='';$('buildingH').value='';$('buildingMeasure').showModal()}
$('buildingMeasureForm').onsubmit=e=>{e.preventDefault();let m={w:+$('buildingW').value,h:+$('buildingH').value};if(!validDims(m)||!measuringId)return;checkpoint();state.measurements[measuringId]=m;$('buildingMeasure').close();selectType(measuringId);sync()};
function openEffect(id){effectId=id;let e=EFFECTS[id],m=effectSize(id);$('effectName').textContent=e.label;$('effectNote').textContent=e.note;$('effectW').value=m?.w||'';$('effectH').value=m?.h||'';$('effectDialog').showModal()}
$('effectForm').onsubmit=e=>{e.preventDefault();let m={w:+$('effectW').value,h:+$('effectH').value};if(!validDims(m)||!effectId)return;checkpoint();state.effectOverrides[effectId]=m;$('effectDialog').close();sync();status("Coverage model updated. Terrain unchanged.")};
$('effectReset').onclick=()=>{checkpoint();delete state.effectOverrides[effectId];if(effectId==='farm')state.farmrange=6;if(effectId==='birds')state.scareRange=9;$('effectDialog').close();sync()};
function fillInputs(){$('phase').value=state.phase;$('coverage').checked=state.coverage;state.mapArt='images'}
$('addStructures').onclick=openCatalog;
$('catalogClose').onclick=closeCatalog;
$('structureCatalog').addEventListener('close',()=>{$('addStructures').setAttribute('aria-expanded','false')});
$('buildmode').onclick=()=>{closeCatalog();setMode()};
$('search').oninput=render;
for(let name of Object.keys(GROUP_COLORS)){let o=el('option','',name);o.value=name;$('catalogGroup').append(o)}
$('catalogGroup').onchange=e=>{filterGroup=e.target.value;render()};
$('knownOnly').onchange=e=>{knownOnly=e.target.checked;render()};
$('phase').onchange=()=>{state.phase=+$('phase').value;selectedId=null;sync();fit()};
$('coverage').onchange=()=>{state.coverage=$('coverage').checked;save();draw()};
$('plus').onclick=()=>centerZoom(1.25);$('minus').onclick=()=>centerZoom(1/1.25);$('fit').onclick=fit;$('undo').onclick=()=>{if(history.length){if(typeof history.at(-1)==='object'&&history.at(-1)?.backupUndo){restoreBackupUndo();return}state={...JSON.parse(history.pop()),...createFixedTerrain(),phase:state.phase};selectedId=null;detailType=null;drag=null;hover=null;if(selectedType&&!placeable(type(selectedType)))selectedType=null;fillInputs();sync();status("Last change undone.")}};
$('eraseMode').onclick=()=>{if(eraseMode){setMode();return}setMode();eraseMode=true;status("Erase mode: click or tap each item. Other layers remain unchanged.");render();draw()};
$('stampClear').onclick=()=>setMode();document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(selectedType||eraseMode)&&!document.querySelector('dialog[open]'))setMode()});
$('structureLayer').onclick=()=>setLayer('structures');$('floorLayer').onclick=()=>setLayer('floors');
$('protectMode').onclick=()=>{protectMode=!protectMode;eraseMode=false;selectedType=null;drag=null;status(protectMode?"Lock mode: click structures to lock or unlock them.":"Structure editing mode.");render();draw()};
$('clear').onclick=()=>{if(state.objects.some(onLayer)&&confirm(editLayer==='floors'?"Remove all flooring? Structures will remain.":"Remove all structures? Floors and terrain will remain.")){checkpoint();state.objects=state.objects.filter(o=>!onLayer(o));eraseMode=false;selectedId=null;selectedType=null;detailType=null;drag=null;hover=null;sync()}};
$('sources').onclick=()=>$('sourceDialog').showModal();$('custom').onclick=()=>{closeCatalog();$('customDialog').showModal()};$('customForm').onsubmit=e=>{e.preventDefault();let name=$('customName').value.trim(),w=+$('customW').value,h=+$('customH').value;if(!name||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>20||h>20)return;checkpoint();let t={id:'custom-'+crypto.randomUUID(),name,w,h,icon:'◇',group:"Custom",color:'#b598bf',source:"Player-reported measurement",desc:"Custom structure.",measured:true};state.custom.push(t);$('customDialog').close();e.target.reset();selectType(t.id);sync()};
$('legacy').hidden=!legacy;$('legacy').onclick=()=>{let a=document.createElement('a');let url=URL.createObjectURL(new Blob([legacy],{type:'application/json'}));a.href=url;a.download='cult-planner-layout-anterior.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
fillInputs();render();save();new ResizeObserver(resizeCanvas).observe(board);resizeCanvas();
