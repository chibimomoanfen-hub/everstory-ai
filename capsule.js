// Real 3D memory chest: lit solid geometry, hinged lid and rising photo.
// Shared between the interactive homepage and the actual first film scene.
const LIB='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let modulePromise;
export async function getThree(){
 if(!modulePromise)modulePromise=import(LIB).catch(e=>{modulePromise=null;throw e});
 let timer;try{return await Promise.race([modulePromise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('3D載入逾時')),8000)})])}finally{clearTimeout(timer)}
}
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function capsulePose(progress,still=false){const p=still?.9:clamp(progress);return {lid:-1.28*ease((p-.08)/.44),rise:ease((p-.4)/.48),turn:-.14+.22*ease(p),camera:8.4-.65*ease(p)}}
export function createCapsule(T,{width=768,height=432,photo=null,theme={},still=false}={}){
 const disposables=[];let renderer,dead=false;const keep=o=>(disposables.push(o),o);
 const dispose=()=>{if(dead)return;dead=true;for(const item of disposables.reverse()){try{item.dispose()}catch{}}try{renderer?.dispose();renderer?.forceContextLoss()}catch{}};
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene();scene.background=new T.Color(theme.bg??0x19332f);
  const camera=new T.PerspectiveCamera(37,width/height,.1,50);
  scene.add(new T.HemisphereLight(0xfff1d8,0x324d4b,2.15));
  const key=new T.DirectionalLight(0xffe2a9,3.1);key.position.set(-3,6,4);scene.add(key);
  const rim=new T.DirectionalLight(0x9be1d8,1.5);rim.position.set(4,3,-4);scene.add(rim);
  const group=new T.Group();scene.add(group);
  const wood=keep(new T.MeshStandardMaterial({color:0x365c4c,roughness:.38,metalness:.17}));
  const inner=keep(new T.MeshStandardMaterial({color:0x172c28,roughness:.85}));
  const gold=keep(new T.MeshStandardMaterial({color:theme.gold??0xcda66c,roughness:.29,metalness:.72}));
  const cream=keep(new T.MeshStandardMaterial({color:0xe8dbc0,roughness:.8}));
  function box(parent,w,h,d,x,y,z,material){const mesh=new T.Mesh(keep(new T.BoxGeometry(w,h,d)),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh}
  box(group,3.4,.18,2.1,0,-.58,0,gold);box(group,3.24,.22,1.96,0,-.42,0,wood);
  box(group,3.24,.76,.16,0,0,.92,wood);box(group,3.24,.76,.16,0,0,-.92,wood);
  box(group,.16,.76,1.84,-1.54,0,0,wood);box(group,.16,.76,1.84,1.54,0,0,wood);
  box(group,2.94,.06,1.67,0,-.28,0,inner);
  for(const x of [-1.33,1.33]){box(group,.13,.76,.045,x,0,1.015,gold);box(group,.12,.76,.045,x,0,-1.015,gold)}
  box(group,.37,.31,.11,0,.04,1.06,gold);box(group,.09,.12,.025,0,.03,1.13,inner);
  const lid=new T.Group();lid.position.set(0,.42,-1.02);group.add(lid);
  box(lid,3.38,.22,2.04,0,.09,1.02,wood);box(lid,3.43,.055,2.09,0,.22,1.02,gold);
  box(lid,3.05,.06,1.74,0,.27,1.02,wood);box(lid,.5,.12,.12,0,.08,2.09,gold);
  const card=new T.Group();group.add(card);box(card,2.55,1.7,.07,0,0,0,cream);
  const cardCanvas=document.createElement('canvas');cardCanvas.width=768;cardCanvas.height=512;const cx=cardCanvas.getContext('2d');
  cx.fillStyle='#eee2c9';cx.fillRect(0,0,768,512);cx.fillStyle='#213c35';cx.fillRect(18,18,732,420);
  if(photo?.naturalWidth&&photo?.naturalHeight){const s=Math.min(732/photo.naturalWidth,420/photo.naturalHeight),w=photo.naturalWidth*s,h=photo.naturalHeight*s;cx.drawImage(photo,18+(732-w)/2,18+(420-h)/2,w,h)}
  else{cx.fillStyle='#ddbe83';cx.beginPath();cx.arc(546,128,57,0,Math.PI*2);cx.fill();cx.strokeStyle='#b5c0a7';cx.lineWidth=3;for(let i=0;i<5;i++){cx.beginPath();cx.moveTo(18,305+i*24);cx.quadraticCurveTo(275,190+i*24,750,335+i*15);cx.stroke()}cx.font='42px Georgia,serif';cx.fillStyle='#fff0cf';cx.textAlign='center';cx.fillText('EVERSTORY',384,239)}
  cx.fillStyle='#304b3e';cx.font='24px Georgia,serif';cx.textAlign='center';cx.fillText('A MOMENT TO REMEMBER',384,482);
  const texture=keep(new T.CanvasTexture(cardCanvas));texture.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(keep(new T.PlaneGeometry(2.5,1.665)),keep(new T.MeshBasicMaterial({map:texture})));face.position.z=.041;card.add(face);
  const pedestal=new T.Mesh(keep(new T.CylinderGeometry(2.35,2.55,.14,64)),inner);pedestal.position.y=-.76;group.add(pedestal);
  const ring=new T.Mesh(keep(new T.TorusGeometry(2.12,.018,8,80)),gold);ring.rotation.x=Math.PI/2;ring.position.y=-.67;group.add(ring);
  function render(p,extraTurn=0){if(dead||renderer.getContext().isContextLost())throw Error('3D圖形資源已失效');const pose=capsulePose(p,still);lid.rotation.x=pose.lid;card.visible=pose.rise>.06;card.position.set(0,-.18+1.95*pose.rise,.1+.54*pose.rise);card.rotation.x=-.05;card.rotation.y=-.06;group.rotation.y=pose.turn+extraTurn;camera.position.set(0,2.55,pose.camera);camera.lookAt(0,.46,0);renderer.render(scene,camera);return renderer.domElement}
  render(still?1:0);return {render,dispose,canvas:renderer.domElement};
 }catch(e){dispose();throw e}
}
export async function makeFilmCapsule(options){
 if(!globalThis.WebGL2RenderingContext)return null;
 try{const T=await getThree();return createCapsule(T,options)}catch(e){return null}
}
export function attachHomeCapsule(){
 const home=document.getElementById('welcome'),host=document.getElementById('hero3d'),photo=document.getElementById('heroOriginal'),button=document.getElementById('capsuleToggle'),note=document.getElementById('capsuleStatus');if(!home||!host||!photo||!button||!note)return;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 let active=null,loading=false,generation=0,raf=0,opened=false,progress=0,turn=0,drag=null,failed=false;
 function release(){generation++;loading=false;cancelAnimationFrame(raf);active?.dispose();active=null;host.replaceChildren();host.hidden=true;button.disabled=false;button.textContent='開啟時光寶盒';opened=false;progress=0;note.textContent='珍藏每一個值得記住的時刻'}
 function draw(){if(active)active.render(progress,turn)}
 function toggle(){if(!active){if(!failed)start();else note.textContent='此裝置無法使用3D；仍可直接開始創作。';return}opened=!opened;button.textContent=opened?'闔上時光寶盒':'開啟時光寶盒';button.setAttribute('aria-expanded',String(opened));cancelAnimationFrame(raf);const from=progress,to=opened?1:0,start=performance.now();if(reduced){progress=to;draw();return}function tick(now){if(!active||home.hidden||document.hidden)return;const t=clamp((now-start)/1400);progress=from+(to-from)*ease(t);try{draw()}catch{failed=true;release();note.textContent='已切換靜態封面';return}if(t<1)raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)}
 async function start(){if(active||loading||failed||home.hidden||document.hidden)return;if(!window.WebGL2RenderingContext){failed=true;button.hidden=true;return}loading=true;const ticket=++generation;try{const T=await getThree();if(ticket!==generation||home.hidden||document.hidden)return;if(!photo.complete)await Promise.race([new Promise(r=>photo.addEventListener('load',r,{once:true})),new Promise(r=>setTimeout(r,1200))]);if(ticket!==generation||home.hidden||document.hidden)return;const next=createCapsule(T,{photo,width:840,height:560});if(ticket!==generation){next.dispose();return}active=next;host.replaceChildren(next.canvas);host.hidden=false;next.canvas.setAttribute('aria-hidden','true');next.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;release();button.hidden=true;note.textContent='已切換靜態封面'});note.textContent='可開啟寶盒，拖曳旋轉欣賞';if(!reduced)toggle()}catch(e){failed=true;release();button.hidden=true;note.textContent='靜態封面 · 可直接開始創作'}finally{if(ticket===generation)loading=false}}
 button.onclick=toggle;
 host.addEventListener('pointerdown',e=>{if(!active)return;drag=e.clientX;host.setPointerCapture?.(e.pointerId)});
 host.addEventListener('pointermove',e=>{if(drag===null||!active)return;turn=Math.max(-.85,Math.min(.85,turn+(e.clientX-drag)*.008));drag=e.clientX;try{draw()}catch{failed=true;release()}});
 for(const event of ['pointerup','pointercancel'])host.addEventListener(event,()=>drag=null);
 function sync(){if(home.hidden||document.hidden){if(active||loading)release()}else start()}
 const obs=new MutationObserver(sync);obs.observe(home,{attributes:true,attributeFilter:['hidden']});document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{obs.disconnect();release()},{once:true});sync()
}
