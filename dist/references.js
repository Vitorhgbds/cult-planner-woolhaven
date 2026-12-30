'use strict';
(()=>{
const $=id=>document.getElementById(id), dialog=$('referencesDialog'), photo=$('refPhoto'), overlay=$('photoOverlay'), ctx=overlay.getContext('2d');
const photos=[
[6609,"Base · north entrance","Entrance stairs, central path and structures on either side. The path is partially obscured."],
[6606,"Base · northwest corner","Rounded upper-left boundary and grass with visible tiles. The tree is removable, not a permanent boundary."],
[6608,"Base · west side","Left side and start of the farm plots. Colored lines are structure ranges, not terrain boundaries."],
[6607,"Base · southwest corner","Farm plots and lower-left boundary; foreground vegetation hides some of the last tiles."],
[6610,"Base · central plaza","Devotion shrine in the center, building station on the left, recruitment portal on the right. Dirt floor with no buildable grid."],
[6614,"Base · northeast corner","Upper-right edge; recruitment portal visible at the bottom left of the photo."],
[6613,"Base · east side","Shelters and right-side corridor; overlaps the northeast area."],
[6612,"Base · southeast corner","Right and lower boundary, with drum circle and shelters as landmarks."],
[6611,"Base · south end","Bridge entrance between the plots on the left and structures on the right."],
[6615,"Bridge · connection","Fixed non-buildable corridor; red diamonds do not mean structures can be placed there."],
[6616,"Woolhaven · north center","Bridge at the top, ranches on the left and production structures on the right. Grass with diamonds shows the buildable grid."],
[6617,"Woolhaven · northwest","Upper-left boundary, service structures and ranch fences."],
[6618,"Woolhaven · southwest","Left boundary and lower portion, partially obscured by the wall and trees."],
[6619,"Woolhaven · south center","Open central area with a tree and visible grid. Lower boundary is partially obscured."],
[6620,"Woolhaven · southeast","Right edge and rounded lower corner, with production structures to the north."],
[6621,"Woolhaven · northeast","Upper-right edge, Rotburn mines and refineries. Overlaps the southeast photo."],
[6628,"Floor plan · base cult","Complete outline and red non-buildable central plaza."],
[6629,"Floor plan · Woolhaven","Complete outline of the lower terrain, including the bridge opening."]
];
let current=16,points=[],measuring=false,measurements={};try{measurements=JSON.parse(localStorage.getItem('cult-photo-points-v1'))||{}}catch{}
const photoCredit=document.createElement('p');photoCredit.className='help';photoCredit.id='photoCredit';photoCredit.hidden=true;$('photoStage').insertAdjacentElement('afterend',photoCredit);
const floorPlanAuthors={6628:'hellokitty_marsh',6629:'thebabybees'};
function showPhotoCredit(n){const author=floorPlanAuthors[n];photoCredit.replaceChildren();photoCredit.hidden=!author;if(!author)return;const link=document.createElement('a');link.href='https://www.reddit.com/user/'+author+'/';link.target='_blank';link.rel='noopener noreferrer';link.textContent='u/'+author;photoCredit.append('Original floor plan by ',link,' · Found on r/CultOfTheLamb.');}
// Use the published reference collection on GitHub Pages; support local copies elsewhere.
const hostedReferenceRoot='https://woolhaven-cult-planner.zippyboard16.chatgpt.site/refs/';
const referenceFile=n=>'100044'+n+'.webp';
const referenceSource=n=>location.hostname==='vitorhgbds.github.io'?hostedReferenceRoot+referenceFile(n):'refs/'+referenceFile(n);
function tryRemote(img,n){const remote=hostedReferenceRoot+referenceFile(n);if(img.src===remote)return false;img.src=remote;return true;}
function load(i){current=(i+photos.length)%photos.length;let [n,title,notes]=photos[current];showPhotoCredit(n);$('photoTitle').textContent=title;$('photoNotes').textContent=notes;photo.style.visibility='visible';overlay.style.visibility='hidden';photo.alt=title+(floorPlanAuthors[n]?" — community floor plan":" — player-provided photo");photo.src=referenceSource(n);points=measurements[n]?.points||(n===6615?[[714/1536,349/865],[765/1536,385/865],[707/1536,422/865],[657/1536,385/865]]:[]);measuring=false;$('measureX').value=measurements[n]?.nx||1;$('measureY').value=measurements[n]?.ny||1;document.querySelectorAll('.ref-entry').forEach((b,j)=>b.classList.toggle('active',j===current));$('measureStatus').textContent=points.length===4?"Four diamond centers of a local region. Does not represent the total width.":"Select four centers to test the local grid.";render();}
function solve(A,b){let n=b.length;let m=A.map((a,i)=>[...a,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(m[r][c])>Math.abs(m[p][c]))p=r;[m[p],m[c]]=[m[c],m[p]];let d=m[c][c];if(Math.abs(d)<1e-9)return null;for(let j=c;j<=n;j++)m[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){let f=m[r][c];for(let j=c;j<=n;j++)m[r][j]-=f*m[c][j]}}return m.map(row=>row[n])}
function H(pts,nx,ny){let a=[],b=[];for(let [i,[u,v]] of [[0,0],[nx,0],[nx,ny],[0,ny]].entries()){let [x,y]=pts[i];a.push([u,v,1,0,0,0,-x*u,-x*v],[0,0,0,u,v,1,-y*u,-y*v]);b.push(x,y)}return solve(a,b)}
function render(){if(!dialog.open||!photo.clientWidth)return;let w=photo.clientWidth,h=photo.clientHeight,dpr=Math.min(2,devicePixelRatio||1);overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);let nx=+$('measureX').value,ny=+$('measureY').value;if(points.length===4&&nx>=1&&ny>=1&&nx<=30&&ny<=30){let q=H(points,nx,ny);if(q){let P=(u,v)=>{let z=q[6]*u+q[7]*v+1;return [(q[0]*u+q[1]*v+q[2])/z*w,(q[3]*u+q[4]*v+q[5])/z*h]},line=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()};ctx.strokeStyle='#ffe6a3';ctx.lineWidth=1.5;for(let i=0;i<=nx;i++)line(P(i,0),P(i,ny));for(let j=0;j<=ny;j++)line(P(0,j),P(nx,j));ctx.fillStyle='#fff';for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){let [x,y]=P(i,j);ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fill()}}}points.forEach(([x,y],i)=>{ctx.beginPath();ctx.fillStyle='#ffd17c';ctx.arc(x*w,y*h,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#171b18';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,x*w,y*h)})}
function persist(){measurements[photos[current][0]]={points, nx:+$('measureX').value,ny:+$('measureY').value};try{localStorage.setItem('cult-photo-points-v1',JSON.stringify(measurements))}catch{}}
function open(){dialog.showModal();load(current)}
$('referenceOpen').onclick=open;$('referenceOpenSide').onclick=open;$('refClose').onclick=()=>dialog.close();$('prevPhoto').onclick=()=>load(current-1);$('nextPhoto').onclick=()=>load(current+1);
document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{dialog.showModal();load(+b.dataset.ref)});
const list=$('photoList');photos.forEach(([n,title],i)=>{if(i===0||i===9||i===10||i===16){let group=document.createElement('div');group.className='ref-group';group.textContent=i===0?"Original cult · 9 photos":i===9?"Bridge · 1 photo":i===10?"Woolhaven · 6 photos":"Community floor plans · 2 images";list.append(group)}let b=document.createElement('button');b.className='ref-entry';let im=document.createElement('img');im.alt='';im.loading='lazy';im.onerror=()=>{if(!tryRemote(im,n))im.style.display='none'};im.src=referenceSource(n);let sp=document.createElement('span');sp.textContent=title;b.append(im,sp);b.onclick=()=>load(i);list.append(b)});
$('measureStart').onclick=()=>{if(!photo.complete||!photo.naturalWidth){$('measureStatus').textContent='Image unavailable.';return}points=[];measuring=true;$('measureStatus').textContent="1/4 — click the center of the top diamond.";render()};
$('measureClear').onclick=()=>{points=[];measuring=false;persist();render();$('measureStatus').textContent="Markers cleared."};
overlay.onclick=e=>{if(!measuring)return;let r=overlay.getBoundingClientRect();points.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);if(points.length===4){measuring=false;persist();$('measureStatus').textContent="Four centers marked. Check whether the lines align with the grid; adjust the intervals if necessary. Count verified tiles only."}else $('measureStatus').textContent=(points.length+1)+"/4 — click the center of the diamond "+['superior',"on the right",'inferior',"on the left"][points.length]+'.';render()};
$('measureX').onchange=$('measureY').onchange=()=>{persist();render()};photo.onload=()=>{photo.style.visibility='visible';overlay.style.visibility='visible';render()};photo.onerror=()=>{if(tryRemote(photo,photos[current][0]))return;photo.style.visibility='hidden';overlay.style.visibility='hidden';measuring=false;$('photoNotes').textContent=photos[current][2]+' Reference image could not be loaded. Please reopen it to retry.';$('measureStatus').textContent='Image unavailable.'};new ResizeObserver(render).observe(photo);
})();
