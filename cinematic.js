// Optional, isolated visual layer. Never required for story creation or video export.
const LIB='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
const presets={
 '旅行':{name:'旅途印記',bg:0x142d33,matte:'#e8d8b8',gold:0xd9b477,pace:.65},
 '親友聚會':{name:'浮光拾憶',bg:0x313c35,matte:'#f2dfc3',gold:0xe1bb86,pace:.75},
 '婚禮':{name:'浪漫序曲',bg:0x49383d,matte:'#f5e7dc',gold:0xe6c9a1,pace:.45},
 '生日':{name:'今天的祝福',bg:0x513c2c,matte:'#ffead1',gold:0xf4c278,pace:.8},
 '家庭紀錄':{name:'家的溫度',bg:0x344437,matte:'#f0e5d1',gold:0xcab17b,pace:.45},
 '退休紀念':{name:'時光長廊',bg:0x233c35,matte:'#e8ddc7',gold:0xd4b16d,pace:.4},
 '生命追思':{name:'永恆思念',bg:0x263334,matte:'#e5e1d7',gold:0xd0c5ac,pace:0},
 '其他':{name:'我的故事',bg:0x293a3a,matte:'#f0e5d0',gold:0xc9ad7b,pace:.4}
};
export function cinematicPreset(occasion){return presets[occasion]||presets['其他']}
export function galleryLayout(index,selected,count){
 const d=index-selected;
 return {x:Math.max(-2,Math.min(2,d))*2.3,z:-Math.min(3,Math.abs(d))*1.05,y:Math.abs(d)===0?.05:-.1,ry:-Math.sign(d)*Math.min(.52,Math.abs(d)*.28),scale:d===0?1.12:.87,visible:Math.abs(d)<=2&&index<count};
}
let library;
function loadLibrary(){
 if(!library){library=import(LIB).catch(e=>{library=null;throw e})}
 let timer;return Promise.race([library,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('3D圖形庫載入逾時')),10000)})]).finally(()=>clearTimeout(timer))
}
function localCardCanvas(item,theme){
 const c=document.createElement('canvas');c.width=768;c.height=512;const g=c.getContext('2d');if(!g)throw Error('無法建立照片畫布');
 g.fillStyle=theme.matte;g.fillRect(0,0,768,512);g.fillStyle='#172e2a';g.fillRect(16,16,736,444);
 if(item.image&&item.image.naturalWidth&&item.image.naturalHeight){const s=Math.min(736/item.image.naturalWidth,444/item.image.naturalHeight),w=item.image.naturalWidth*s,h=item.image.naturalHeight*s;g.drawImage(item.image,16+(736-w)/2,16+(444-h)/2,w,h)}
 else{const grad=g.createLinearGradient(0,0,736,444);grad.addColorStop(0,'#243f37');grad.addColorStop(1,'#627468');g.fillStyle=grad;g.fillRect(16,16,736,444);g.fillStyle='#ddc59b';g.beginPath();g.arc(540,143,66,0,Math.PI*2);g.fill();g.strokeStyle='#e9d9ba';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(16,300+i*30);g.quadraticCurveTo(260,230+i*20,752,350+i*15);g.stroke()}g.fillStyle='#fff3d9';g.textAlign='center';g.font='42px "Microsoft JhengHei",sans-serif';g.fillText(item.title||'珍藏的回憶',384,246,640)}
 g.fillStyle='#344238';g.font='22px Georgia,"Microsoft JhengHei",sans-serif';g.textAlign='center';g.fillText((item.title||'珍藏的回憶').slice(0,32),384,493,710);
 return c
}
function createScene(T,host,items,theme,{motion=true,onLost=()=>{}}={}){
 let renderer,observer,raf=0,disposed=false,last=0,selected=Math.floor(items.length/2),start=0,animUntil=0;const resources=[],cards=[];
 const track=o=>{resources.push(o);return o};
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const cleanup=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);if(renderer){renderer.domElement.removeEventListener('webglcontextlost',lost);for(const r of resources.reverse()){try{r.dispose()}catch{}}try{renderer.dispose();renderer.forceContextLoss()}catch{}renderer.domElement.remove()}};
 const lost=e=>{e.preventDefault();cleanup();onLost()};
 let scene,camera,group;
 function resize(){if(disposed||!renderer)return;const w=Math.max(1,Math.floor(host.clientWidth)),h=Math.max(1,Math.floor(host.clientHeight));renderer.setSize(Math.min(1000,w),Math.round(Math.min(1000,w)*h/w),false);camera.aspect=w/h;camera.updateProjectionMatrix();draw(performance.now())}
 function draw(now){if(disposed)return;const t=reduce||!motion?0:Math.min(1,Math.max(0,(now-start)/1600));group.rotation.y=theme.pace*Math.sin(t*Math.PI)*.065;camera.position.x=theme.pace*Math.sin(t*Math.PI)*.25;camera.lookAt(0,0,0);renderer.render(scene,camera)}
 function tick(now){if(disposed||document.hidden)return;if(now-last>=48){last=now;draw(now)}if(now<animUntil)raf=requestAnimationFrame(tick);else draw(now)}
 function animate(){cancelAnimationFrame(raf);start=performance.now();animUntil=start+1600;if(reduce||!motion||theme.pace===0||document.hidden){draw(start);return}raf=requestAnimationFrame(tick)}
 function visibility(){if(document.hidden)cancelAnimationFrame(raf);else if(!disposed)draw(performance.now())}
 function place(){cards.forEach((card,i)=>{const p=galleryLayout(i,selected,items.length);card.position.set(p.x,p.y,p.z);card.rotation.y=p.ry;card.scale.setScalar(p.scale);card.visible=p.visible});animate()}
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(1);renderer.setClearColor(theme.bg,1);renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.addEventListener('webglcontextlost',lost);host.appendChild(renderer.domElement);
  scene=new T.Scene();scene.background=new T.Color(theme.bg);camera=new T.PerspectiveCamera(39,1,.1,60);camera.position.set(0,.3,9.2);group=new T.Group();scene.add(group);
  const geometry=track(new T.PlaneGeometry(3.15,2.1));
  for(const item of items){const texture=track(new T.CanvasTexture(localCardCanvas(item,theme)));texture.colorSpace=T.SRGBColorSpace;const material=track(new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));const card=new T.Mesh(geometry,material);group.add(card);cards.push(card)}
  // Sparse gold dust; fixed positions, no physics or expensive postprocessing.
  const points=[];for(let i=0;i<64;i++){points.push(Math.sin(i*12.37)*5.5,Math.cos(i*7.71)*2.8,-1.5-(i%7)*.45)}
  const pg=track(new T.BufferGeometry());pg.setAttribute('position',new T.Float32BufferAttribute(points,3));const pm=track(new T.PointsMaterial({color:theme.gold,size:.035,transparent:true,opacity:.65}));scene.add(new T.Points(pg,pm));
  resize();place();if(window.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(host)}else window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);
  return {select(n){selected=Math.max(0,Math.min(items.length-1,n));place()},dispose:cleanup}
 }catch(e){cleanup();throw e}
}
function waitImage(im){if(!im)return Promise.resolve();if(im.complete)return Promise.resolve();return new Promise(resolve=>{let done=false;const end=()=>{if(done)return;done=true;clearTimeout(t);im.removeEventListener('load',end);im.removeEventListener('error',end);resolve()};const t=setTimeout(end,2500);im.addEventListener('load',end,{once:true});im.addEventListener('error',end,{once:true})})}
export function attachCinematic(){
 const home=document.getElementById('welcome'),heroHost=document.getElementById('hero3d'),heroImage=document.getElementById('heroOriginal'),details=document.getElementById('memoryGallery'),host=document.getElementById('gallery3d'),fallback=document.getElementById('galleryFallback'),label=document.getElementById('galleryState'),prev=document.getElementById('galleryPrev'),next=document.getElementById('galleryNext');
 if(!home||!heroHost||!heroImage||!details||!host||!fallback||!label||!prev||!next)return;
 let active=null,kind=null,pending=null,epoch=0,items=[],selected=0;
 const prefersReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const busy=()=>['generate','analyze','exportFilm','generateNarration','toPreview'].some(id=>document.getElementById(id)?.disabled&&id!=='generateNarration')||document.getElementById('cancelNarration')?.disabled===false;
 const theme=()=>cinematicPreset(document.getElementById('occasion')?.value);
 function release(){epoch++;pending=null;active?.dispose();active=null;kind=null;heroHost.hidden=true;host.hidden=true;fallback.hidden=false}
 function showFallback(){fallback.replaceChildren();if(!items.length){const p=document.createElement('p');p.textContent='請先加入照片，再欣賞回憶長廊。';fallback.append(p);return}const item=items[selected];if(item.image){const im=document.createElement('img');im.src=item.image.src;im.alt='目前選取的回憶照片';fallback.append(im)}const p=document.createElement('p');p.textContent=item.title;fallback.append(p)}
 function updateNav(){prev.disabled=selected<=0;next.disabled=selected>=items.length-1;label.textContent=items.length?theme().name+' · '+(selected+1)+'／'+items.length+' 張'+(kind==='gallery'?' · 3D':' · 2D'):'尚無照片';showFallback()}
 function galleryItems(){return Array.from(document.querySelectorAll('#assets .card img')).slice(0,12).map((image,i)=>({image,title:'回憶 '+String(i+1).padStart(2,'0')}))}
 async function start(which){
  if(kind===which||pending===which)return;release();pending=which;const ticket=epoch;
  const list=which==='hero'?[{title:'每一段相伴'},{image:heroImage,title:'值得珍藏的故事'},{title:'每一個珍貴瞬間'}]:galleryItems();
  if(which==='gallery'){items=list;selected=0;updateNav();if(!items.length){pending=null;return}}
  if(prefersReduced||!window.WebGL2RenderingContext){pending=null;return}
  try{await Promise.all(list.map(x=>waitImage(x.image)));const T=await loadLibrary();if(epoch!==ticket)return;if(document.hidden||busy()||(which==='hero'?home.hidden:!details.open||document.getElementById('story').hidden)){pending=null;return}
   const target=which==='hero'?heroHost:host;target.hidden=false;active=createScene(T,target,list,which==='hero'?cinematicPreset('旅行'):theme(),{motion:true,onLost:()=>{release();if(which==='gallery'){label.textContent='3D 暫不可用，已切換照片瀏覽。';updateNav()}}});kind=which;pending=null;
   if(which==='gallery'){active.select(selected);fallback.hidden=true;updateNav()}
  }catch(e){if(epoch!==ticket)return;release();if(which==='gallery'){label.textContent=theme().name+' · 已使用2D照片瀏覽（3D不支援或載入失敗）';showFallback()}}
 }
 function sync(){if(document.hidden||busy()){if(kind||pending)release();return}if(!home.hidden){if(!kind&&!pending&&!prefersReduced)start('hero');return}if(!document.getElementById('story').hidden&&details.open){if(kind!=='gallery'&&pending!=='gallery')start('gallery');return}if(kind||pending)release()}
 details.addEventListener('toggle',()=>{if(details.open){start('gallery')}else{release();sync()}});
 prev.onclick=()=>{if(selected>0){selected--;active?.select(selected);updateNav()}};
 next.onclick=()=>{if(selected<items.length-1){selected++;active?.select(selected);updateNav()}};
 const observer=new MutationObserver(sync);for(const id of ['welcome','story','generate','analyze','exportFilm','toPreview','cancelNarration']){const e=document.getElementById(id);if(e)observer.observe(e,{attributes:true,attributeFilter:['hidden','disabled']})}
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{observer.disconnect();release()},{once:true});
 sync()
}
