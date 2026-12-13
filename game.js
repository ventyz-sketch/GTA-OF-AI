'use strict';
const $ = id => document.getElementById(id), clamp = (v,a,b) => Math.max(a,Math.min(b,v)), rnd = (a,b) => a+Math.random()*(b-a);
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function gunzip(u8){ return await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
const angDiff = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));
const DEF = {master:.8,radio:.7,quality:2,view:700,fov:65,sens:1,invert:false,minimap:true,char:0,ctrl:'auto',btnScale:1,layout:{}};
const ST = Object.assign({}, DEF); try{ Object.assign(ST, JSON.parse(localStorage.getItem('cd9_settings')||'{}')); }catch(e){}
const saveST = () => { try{ localStorage.setItem('cd9_settings', JSON.stringify(ST)); }catch(e){} };
const CHARS = [{n:'Выживший',model:true,skin:0xe0b08a,shirt:0x555555,pants:0x333333,hair:0x222222},{n:'Алекс',skin:0xf1c27d,shirt:0x2f9bff,pants:0x24305e,hair:0x3b2a1a},{n:'Мия',skin:0xd9a066,shirt:0xff4fa3,pants:0x333344,hair:0x151515},{n:'Дэнни',skin:0x8d5524,shirt:0xffd24f,pants:0x2a2a2a,hair:0x222222}];
const SHOPT = [{n:'Оружейный',c:'#ff5555'},{n:'Продукты',c:'#4ff0e6'},{n:'Книги',c:'#ffe14f'},{n:'Ресторан',c:'#ffa54f'},{n:'Банк',c:'#9aff9a'}];
const WEAP = [null,{n:'Пистолет',rate:.32,spread:.012,dmg:1,price:350},{n:'Автомат',rate:.085,spread:.04,dmg:1,price:900}];
const VD = {mclaren:{name:'McLaren 720S',top:78,acc:15,brake:26,wb:2.7,rev:9},porsche:{name:'Porsche 911 GT3 RS',top:72,acc:13.5,brake:25,wb:2.45,rev:9},bmw:{name:'BMW 330i',top:58,acc:10,brake:22,wb:2.85,rev:8},police:{name:'Полицейская машина',top:64,acc:11.5,brake:24,wb:2.9,rev:8},bmwlow:{name:'Машина',top:17,acc:6,brake:16,wb:2.85,rev:5},
  tank:{name:'Танк Т-64',top:15,acc:5.5,brake:14,wb:3,rev:5,tank:true,mass:6,cam:1.6,cp:[[1.9,4.2],[-1.9,4.2],[1.9,-4.2],[-1.9,-4.2],[1.9,0],[-1.9,0],[0,4.4],[0,-4.4]],cr:[3,0,-3],crr:2.1},
  taxi:{name:'Такси',top:60,acc:11,brake:23,wb:2.95,rev:8,cp:[[1.05,2.5],[-1.05,2.5],[1.05,-2.5],[-1.05,-2.5],[1.05,0],[-1.05,0],[0,2.6],[0,-2.6]]}};
const PC = {plane:{maxV:105,acc:13,vr:38,stall:34,pr:1.6,rr:2.2,tr:.5,r:26,name:'самолёт',cm:9,ca:12},fighter:{maxV:240,acc:40,vr:52,stall:44,pr:2.8,rr:4.5,tr:.85,r:16,name:'истребитель',cm:5,ca:8}};
const MN = [-1405,-20,-1125], MX = [2800,230,2250], MAPW = 4205, MAPH = 3375;

const R = new THREE.WebGLRenderer({canvas:$('c'),antialias:true,logarithmicDepthBuffer:true}); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
const S = new THREE.Scene(); S.fog = new THREE.Fog(0xf08a7a, 200, ST.view);
const cam = new THREE.PerspectiveCamera(ST.fov, innerWidth/innerHeight, 0.3, 5000);
function applyGfx(){ R.setPixelRatio([1,Math.min(devicePixelRatio,1.5),Math.min(devicePixelRatio,2)][ST.quality]); R.setSize(innerWidth,innerHeight); S.fog.far = ST.view; cam.aspect = innerWidth/innerHeight; cam.fov = ST.fov; cam.updateProjectionMatrix(); $('mm').style.display = ST.minimap?'block':'none'; try{ document.body.classList.toggle('touch',editOpen||touchUI()); applyLayout(); }catch(e){} }
addEventListener('resize', applyGfx);
const sc = document.createElement('canvas'); sc.width = 2; sc.height = 256; const sg = sc.getContext('2d'), gr = sg.createLinearGradient(0,0,0,256);
[[0,'#2b1055'],[.3,'#a73a8f'],[.46,'#ff7f6e'],[.5,'#ffd27a'],[1,'#f08a7a']].forEach(s => gr.addColorStop(s[0],s[1])); sg.fillStyle = gr; sg.fillRect(0,0,2,256);
const skyTex = new THREE.CanvasTexture(sc); skyTex.encoding = THREE.sRGBEncoding;
const sky = new THREE.Mesh(new THREE.SphereGeometry(3500,24,16), new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false})); sky.renderOrder = -10; S.add(sky);
try{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,12), new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide}))); S.environment = new THREE.PMREMGenerator(R).fromScene(es).texture; }catch(e){ console.warn(e); }
S.add(new THREE.HemisphereLight(0xffd0e8,0x5a4a7a,0.9)); const sunL = new THREE.DirectionalLight(0xffb070,1.2); sunL.position.set(-1,0.7,0.5); S.add(sunL);

// ---------- world grids ----------
let FL, HG, BH;
const fi = (x,z) => { const ix = ((x-D.ox)*2)|0, iz = ((z-D.oz)*2)|0; return (x<D.ox||z<D.oz||ix>=D.fw||iz>=D.fh)?-1:iz*D.fw+ix; };
const flag = (x,z) => { const i = fi(x,z); return i<0?1:FL[i]; };
const free = (x,z) => !(flag(x,z)&1), isRoad = (x,z) => !!(flag(x,z)&2), inside = (x,z) => !!(flag(x,z)&4), isWater = (x,z) => !!(flag(x,z)&8);
const hAt = (x,z) => { const ix = ((x-D.ox)/2)|0, iz = ((z-D.oz)/2)|0; return (x<D.ox||z<D.oz||ix>=D.hw||iz>=D.hh)?-5:HG[iz*D.hw+ix]*0.05-20; };
const bhAt = (x,z) => { const ix = ((x-D.ox)/4)|0, iz = ((z-D.oz)/4)|0; return (x<D.ox||z<D.oz||ix>=D.bw||iz>=D.bh_)?0:BH[iz*D.bw+ix]/250*230; };

// ---------- map geometry (tiled for culling) ----------
const TXN = 12, TZN = 10, TW = MAPW/TXN, TD = MAPH/TZN;
const POFF = new Set(['LaneMarkings','Runways','AirportApron','Roads','Floor_Tile','Floor_Wood','Floor_Dark','Floor_Concrete']);
function addPrim(m, buf, getTex){
  const n = m.n, q = new Uint16Array(buf,m.p,n*3), c = new Uint8Array(buf,m.c,n*3), P = new Float32Array(n*3), C = new Float32Array(n*3);
  let a = 0, b = 0, cc = 0; const kx = (MX[0]-MN[0])/65535, ky = (MX[1]-MN[1])/65535, kz = (MX[2]-MN[2])/65535;
  for(let i=0;i<n;i++){ a = (a+q[i*3])&0xffff; b = (b+q[i*3+1])&0xffff; cc = (cc+q[i*3+2])&0xffff; P[i*3] = MN[0]+a*kx; P[i*3+1] = MN[1]+b*ky; P[i*3+2] = MN[2]+cc*kz; C[i*3] = c[i*3]/255; C[i*3+1] = c[i*3+1]/255; C[i*3+2] = c[i*3+2]/255; }
  const d = new Int32Array(buf,m.i,m.ni), I = new Uint32Array(m.ni); let s = 0; for(let i=0;i<m.ni;i++){ s += d[i]; I[i] = s; }
  const nT = m.ni/3, tid = new Uint16Array(nT), cnt = new Uint32Array(TXN*TZN+1);
  for(let t=0;t<nT;t++){ const o = I[t*3]*3, tx = clamp(((P[o]+1405)/TW)|0,0,TXN-1), tz = clamp(((P[o+2]+1125)/TD)|0,0,TZN-1), k = tz*TXN+tx; tid[t] = k; cnt[k+1]++; }
  for(let k=0;k<TXN*TZN;k++) cnt[k+1] += cnt[k];
  const pos = cnt.slice(), J = new Uint32Array(m.ni);
  for(let t=0;t<nT;t++){ const o = pos[tid[t]]++*3; J[o] = I[t*3]; J[o+1] = I[t*3+1]; J[o+2] = I[t*3+2]; }
  const ia = new THREE.BufferAttribute(J,1), pa = new THREE.BufferAttribute(P,3), ca = new THREE.BufferAttribute(C,3);
  const tmp = new THREE.BufferGeometry(); tmp.setAttribute('position',pa); tmp.setIndex(ia); tmp.computeVertexNormals(); const na = tmp.getAttribute('normal');
  let ua = null; if(m.u !== undefined){ const uq = new Uint16Array(buf,m.u,n*2), U = new Float32Array(n*2); for(let i=0;i<n;i++){ U[i*2] = m.ul[0]+uq[i*2]/65535*m.us[0]; U[i*2+1] = m.ul[1]+uq[i*2+1]/65535*m.us[1]; } ua = new THREE.BufferAttribute(U,2); }
  const mat = new THREE.MeshLambertMaterial({vertexColors:true,map:m.img!==undefined?getTex(m.img):null,side:THREE.DoubleSide});
  if(m.am==='MASK') mat.alphaTest = 0.5;
  if(POFF.has(m.name)||m.name.startsWith('Shop_')){ mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2; }
  for(let k=0;k<TXN*TZN;k++){ if(cnt[k+1]<=cnt[k]) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position',pa); g.setAttribute('normal',na); g.setAttribute('color',ca); if(ua) g.setAttribute('uv',ua); g.setIndex(ia); g.setDrawRange(cnt[k]*3,(cnt[k+1]-cnt[k])*3);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(((k%TXN)+.5)*TW-1405,32,(((k/TXN)|0)+.5)*TD-1125), Math.hypot(TW/2,TD/2,38)+70);
    S.add(new THREE.Mesh(g,mat)); }
}

// ---------- vehicle models ----------
const models = {};
const mtc = {}; function getMTex(i){ return mtc[i] || (mtc[i] = (() => { const t = new THREE.TextureLoader().load(D.mtex[i]); t.encoding = THREE.sRGBEncoding; t.flipY = false; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })()); }
function buildModel(m, buf){
  const g = new THREE.Group(); const sx = (m.mx[0]-m.mn[0])/65535, sy = (m.mx[1]-m.mn[1])/65535, sz = (m.mx[2]-m.mn[2])/65535;
  m.g.forEach(gr => {
    const q = new Uint16Array(buf,gr.p,gr.n*3), P = new Float32Array(gr.n*3);
    for(let i=0;i<gr.n;i++){ P[i*3] = m.mn[0]+q[i*3]*sx; P[i*3+1] = m.mn[1]+q[i*3+1]*sy; P[i*3+2] = m.mn[2]+q[i*3+2]*sz; }
    const d = new Int32Array(buf,gr.i,gr.ni), I = new Uint32Array(gr.ni); let a = 0; for(let i=0;i<gr.ni;i++){ a += d[i]; I[i] = a; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setIndex(new THREE.BufferAttribute(I,1)); geo.computeVertexNormals(); if(gr.u!==undefined) geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(buf,gr.u,gr.n*2),2));
    const c = new THREE.Color(gr.c[0],gr.c[1],gr.c[2]), ds = THREE.DoubleSide; let mat;
    if(gr.t!==undefined) mat = new THREE.MeshStandardMaterial({map:getMTex(gr.t),roughness:.5,metalness:.2,side:ds});
    else if(gr.k==='body') mat = new THREE.MeshStandardMaterial({color:c,metalness:.55,roughness:.28,side:ds});
    else if(gr.k==='glass') mat = new THREE.MeshStandardMaterial({color:0x14202e,metalness:.9,roughness:.06,transparent:true,opacity:.6,side:ds});
    else if(gr.k==='tire') mat = new THREE.MeshLambertMaterial({color:c,side:ds});
    else if(gr.k==='light') mat = new THREE.MeshBasicMaterial({color:(c.r>c.g*2&&c.r>0.1)?0xff2a2a:0xfff2c0,side:ds});
    else if(gr.k==='siren') mat = new THREE.MeshBasicMaterial({color:0xff0000,side:ds});
    else mat = new THREE.MeshStandardMaterial({color:c,metalness:.3,roughness:.55,side:ds});
    mat.userData.kind = gr.k; g.add(new THREE.Mesh(geo,mat));
  });
  return g;
}
function cloneModel(k, tint){
  const g = models[k].clone(), sir = [];
  g.traverse(o => { if(!o.material) return; const kd = o.material.userData.kind;
    if(kd==='siren'){ o.material = o.material.clone(); sir.push(o.material); }
    else if(kd==='body' && tint){ o.material = o.material.clone(); o.material.color.setHSL(Math.random(),0.55,0.42); } });
  g.userData.sir = sir; return g;
}

// ---------- characters ----------
const mcache = {}, lm = c => mcache[c] || (mcache[c] = new THREE.MeshLambertMaterial({color:c}));
const GEO = {torso:new THREE.CylinderGeometry(.21,.17,.62,10), hips:new THREE.CylinderGeometry(.17,.18,.2,10), head:new THREE.SphereGeometry(.115,12,10), hair:new THREE.SphereGeometry(.122,12,8,0,Math.PI*2,0,Math.PI*.55), neck:new THREE.CylinderGeometry(.045,.05,.08,8),
  thigh:new THREE.CylinderGeometry(.085,.07,.42,8), shin:new THREE.CylinderGeometry(.065,.055,.42,8), shoe:new THREE.BoxGeometry(.1,.07,.24), uarm:new THREE.CylinderGeometry(.052,.045,.3,8), farm:new THREE.CylinderGeometry(.045,.038,.28,8), hand:new THREE.SphereGeometry(.045,8,6), gun:new THREE.BoxGeometry(.05,.1,.28)};
function part(parent,geo,mat,x,y,z){ const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); parent.add(m); return m; }
function pivot(parent,x,y,z){ const p = new THREE.Group(); p.position.set(x,y,z); parent.add(p); return p; }
function makeChar(s){
  if(s.model&&SKIN) return makeSkinChar();
  const g = new THREE.Group(), u = g.userData, body = pivot(g,0,0,0); u.body = body;
  const sk = lm(s.skin), sh = lm(s.shirt), pa = lm(s.pants), ha = lm(s.hair), so = lm(0x1a1a1a);
  part(body,GEO.torso,sh,0,1.15,0).scale.z = .62; part(body,GEO.hips,pa,0,.84,0).scale.z = .66; part(body,GEO.neck,sk,0,1.5,0);
  part(body,GEO.head,sk,0,1.62,0).scale.y = 1.12; part(body,GEO.hair,ha,0,1.64,-.005);
  const hip = (x,k) => { const p = pivot(body,x,.8,0); part(p,GEO.thigh,pa,0,-.21,0); const kn = pivot(p,0,-.42,0); part(kn,GEO.shin,pa,0,-.21,0); part(kn,GEO.shoe,so,0,-.45,.05); u[k] = p; u[k+'k'] = kn; };
  hip(-.1,'l'); hip(.1,'r');
  const arm = (x,k) => { const p = pivot(body,x,1.4,0); part(p,GEO.uarm,sh,0,-.15,0); const e = pivot(p,0,-.3,0); part(e,GEO.farm,sk,0,-.14,0); part(e,GEO.hand,sk,0,-.3,0); u[k] = p; u[k+'e'] = e; };
  arm(-.27,'la'); arm(.27,'ra');
  u.gun = part(u.rae,GEO.gun,lm(0x222222),0,-.3,.12); u.gun.visible = false; u.up = 0; g.scale.setScalar(.88); return g;
}
function animChar(g,ph,amp,crouch,aim,swim){
  if(g.userData.skin) return animSkin(g,ph,amp,crouch,aim,swim);
  const u = g.userData, s = Math.sin(ph)*amp, c = crouch||0;
  u.l.rotation.x = s-1.0*c; u.r.rotation.x = -s-1.0*c; u.lk.rotation.x = Math.max(0,-s)*amp*1.3+1.9*c; u.rk.rotation.x = Math.max(0,s)*amp*1.3+1.9*c;
  u.la.rotation.x = -s*.8; u.lae.rotation.x = -.2-Math.max(0,s)*.3; u.body.position.y = -.38*c; u.body.rotation.x = .25*c;
  if(aim){ u.ra.rotation.x = -1.45; u.rae.rotation.x = -.1; } else if(u.up>0){ u.ra.rotation.x = u.la.rotation.x = -2.8; } else { u.ra.rotation.x = s*.8; u.rae.rotation.x = -.2-Math.max(0,-s)*.3; }
}

// ---------- input ----------
let editOpen = false, editMode = 'car';
const keys = {}, once = {}, tk = {}, tOnce = {}; let prevBtn = [], padType = null, tv = {x:0,y:0}, clickFire = false;
addEventListener('keydown', e => { if(!e.repeat) once[e.code] = 1; keys[e.code] = 1; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => keys[e.code] = 0);
const getPad = () => { const l = navigator.getGamepads ? navigator.getGamepads() : []; for(const p of l) if(p && p.connected) return p; return null; };
const isPS = id => /dualshock|dualsense|playstation|wireless controller|054c/i.test(id);
addEventListener('gamepadconnected', e => { padType = isPS(e.gamepad.id)?'ps':'xb'; toast('Геймпад подключён: '+(padType==='ps'?'PlayStation':'Xbox')); });
addEventListener('gamepaddisconnected', () => { padType = null; });
const useKB = () => ST.ctrl==='auto'||ST.ctrl==='kb', usePad = () => ST.ctrl==='auto'||ST.ctrl==='pad', useTouch = () => ST.ctrl==='auto'||ST.ctrl==='touch';
const touchUI = () => ST.ctrl==='touch' || (ST.ctrl==='auto' && matchMedia('(pointer:coarse)').matches);
const L = {act:['F','Y','△'],hand:['Пробел','A','✕'],radio:['N','RB','R1'],pause:['Esc','Menu','Options'],thr:['W','RT','R2'],brk:['S','LT','L2'],sprint:['Shift','LB','L1'],map:['M','View','Share'],jump:['Пробел','A','✕'],crouch:['C','B','○'],fire:['X или клик','RT','R2'],weapon:['1/2','RB','R1']};
const lab = k => L[k][padType==='ps'?2:padType?1:0];
let camYaw = 0, camPitch = 0.3, camDist = 5, camMouse = 0, ptr = {};
$('c').addEventListener('pointerdown', e => { if(menuOpen||mapOpen||shopOpen) return; ptr[e.pointerId] = {x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),b:e.button}; $('c').setPointerCapture(e.pointerId); });
$('c').addEventListener('pointermove', e => { const p = ptr[e.pointerId]; if(!p) return; const dx = e.clientX-p.x, dy = e.clientY-p.y; p.x = e.clientX; p.y = e.clientY; camYaw -= dx*0.005*ST.sens; camPitch = clamp(camPitch+dy*0.004*ST.sens*(ST.invert?-1:1),-0.1,1.35); camMouse = performance.now(); });
const endPtr = e => { const p = ptr[e.pointerId]; if(p && e.pointerType==='mouse' && Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<6 && performance.now()-p.t<400 && p.b===0) clickFire = true; delete ptr[e.pointerId]; };
$('c').addEventListener('pointerup', endPtr); $('c').addEventListener('pointercancel', endPtr);
$('c').addEventListener('wheel', e => { camDist = clamp(camDist*Math.exp(e.deltaY*0.001),2,14); }, {passive:true});
// touch controls
const stick = $('stick'); let sid = null;
const stickMove = e => { const r = stick.getBoundingClientRect(), cx = r.left+r.width/2, cy = r.top+r.height/2; let dx = (e.clientX-cx)/60, dy = (e.clientY-cy)/60; const m = Math.hypot(dx,dy); if(m>1){ dx /= m; dy /= m; } tv.x = dx; tv.y = -dy; $('knob').style.transform = 'translate('+dx*45+'px,'+dy*45+'px)'; };
stick.addEventListener('pointerdown', e => { if(editOpen) return; sid = e.pointerId; stick.setPointerCapture(e.pointerId); stickMove(e); });
stick.addEventListener('pointermove', e => { if(e.pointerId===sid) stickMove(e); });
const stickEnd = e => { if(e.pointerId===sid){ sid = null; tv.x = tv.y = 0; $('knob').style.transform = ''; } };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
document.querySelectorAll('#tbtn [data-t]').forEach(b => { const k = b.dataset.t; b.addEventListener('pointerdown', e => { e.preventDefault(); if(editOpen) return; tk[k] = 1; tOnce[k] = 1; b.classList.add('on'); }); const up = () => { tk[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up); });
let tsteer = 0;
function readInput(dt){
  const K = c => keys[c]?1:0, kb = useKB(), I = {mx:0,my:0,thr:0,brk:0,hand:0,cx:0,cy:0,sprint:0,jump:false,crouch:0,act:false,fire:false,fireHold:0,trig:0,radio:false,map:false,pause:!!once.Escape,up:0,dn:0,yaw:0,wnext:false,w1:false,w2:false,alt:false,pad:false};
  I.nav = {up:K('ArrowUp')||K('KeyW'), down:K('ArrowDown')||K('KeyS'), left:K('ArrowLeft')||K('KeyA'), right:K('ArrowRight')||K('KeyD'), ok:!!once.Enter, back:false};
  if(kb){ I.mx = K('KeyD')+K('ArrowRight')-K('KeyA')-K('ArrowLeft'); I.my = K('KeyW')+K('ArrowUp')-K('KeyS')-K('ArrowDown'); I.thr = I.my>0?1:0; I.brk = I.my<0?1:0; I.hand = K('Space'); I.sprint = K('ShiftLeft')||K('ShiftRight'); I.jump = !!once.Space; I.crouch = K('KeyC'); I.act = !!(once.KeyF||once.KeyE); I.fireHold = K('KeyX'); I.fire = clickFire; I.radio = !!once.KeyN; I.taxi = !!once.KeyT; I.map = !!once.KeyM; I.up = K('ShiftLeft')||K('ShiftRight'); I.dn = K('ControlLeft')||K('ControlRight'); I.yaw = K('KeyE')-K('KeyQ'); I.w1 = !!once.Digit1; I.w2 = !!once.Digit2; I.alt = !!once.Digit3; if(K('KeyC')===0 && (I.dn)) I.crouch = 0; }
  const p = usePad() ? getPad() : null; if(p){
    if(!padType) padType = isPS(p.id)?'ps':'xb';
    const dz = v => Math.abs(v)<.15?0:v, b = i => p.buttons[i] ? p.buttons[i].value : 0, ed = i => p.buttons[i] && p.buttons[i].pressed && !prevBtn[i];
    const lx = dz(p.axes[0]), ly = dz(p.axes[1]); if(lx) I.mx = lx; if(ly) I.my = -ly;
    if(b(7)>.05){ I.thr = Math.max(I.thr,b(7)); I.up = Math.max(I.up,b(7)); } I.trig = Math.max(I.trig,b(7)); if(b(6)>.05){ I.brk = Math.max(I.brk,b(6)); I.dn = Math.max(I.dn,b(6)); }
    I.hand = I.hand||b(0)>.5; I.sprint = I.sprint||b(4)>.5||b(10)>.5; I.crouch = I.crouch||b(1)>.5; if(ed(0)) I.jump = true;
    I.cx = dz(p.axes[2]||0); I.cy = dz(p.axes[3]||0);
    if(ed(3)) I.act = true; if(ed(5)) { I.radio = true; I.wnext = true; } if(ed(9)) I.pause = true; if(ed(8)||ed(17)) I.map = true; if(ed(2)) { I.alt = true; I.fire = true; I.taxi = true; }
    if(ed(12)) I.w1 = true; if(ed(13)) I.w2 = true; if(b(4)>.5) I.yaw = -1; if(b(5)>.5) I.yaw = 1;
    const pn = {up:ed(12)||ly<-.6, down:ed(13)||ly>.6, left:ed(14)||lx<-.6, right:ed(15)||lx>.6, ok:ed(0), back:ed(1)}; I.pad = true;
    Object.keys(I.nav).forEach(k => I.nav[k] = I.nav[k]||pn[k]); prevBtn = p.buttons.map(x => x.pressed);
  }
  if(useTouch() && touchUI()){
    if(Math.abs(tv.x)>.1||Math.abs(tv.y)>.1){ I.mx = tv.x; I.my = tv.y; } const st = (tk.right?1:0)-(tk.left?1:0); tsteer += (st-tsteer)*Math.min(1,(dt||.016)*7); if(Math.abs(tsteer)>.03) I.mx = tsteer; if(tk.gas){ I.thr = 1; } if(tk.brake){ I.brk = 1; } I.hand = I.hand||tk.hand; I.sprint = I.sprint||tk.sprint||tk.nitro||Math.hypot(tv.x,tv.y)>.95; I.taxi = I.taxi||!!tOnce.taxi; I.crouch = I.crouch||tk.crouch;
    I.jump = I.jump||!!tOnce.jump; I.act = I.act||!!tOnce.act; I.fire = I.fire||!!tOnce.fire; I.radio = I.radio||!!tOnce.radio; I.map = I.map||!!tOnce.map; I.pause = I.pause||!!tOnce.menu; I.wnext = I.wnext||!!tOnce.weapon; I.up = Math.max(I.up,tk.up?1:0); I.dn = Math.max(I.dn,tk.dn?1:0);
  }
  return I;
}
// ---------- audio ----------
let AC = null; const ac = () => { if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return AC; };
function sfx(kind){ const a = ac(); if(!a||ST.master<=0) return; const t = a.currentTime, len = kind==='crash'?.35:kind==='shot'?.14:.2, buf = a.createBuffer(1,Math.floor(a.sampleRate*len),a.sampleRate), d = buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/d.length,kind==='shot'?3:2);
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind==='shot'?4000:kind==='crash'?500:1200; s.buffer = buf; g.gain.value = ST.master*(kind==='cash'?.15:.5); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); }
let rIdx = -1; const audio = new Audio(); audio.loop = false; const rUrls = [];
const rUrl = i => rUrls[i] || (rUrls[i] = URL.createObjectURL(new Blob([b64(D.radio[i].d)],{type:'audio/mpeg'})));
const setRadioVol = () => { audio.volume = clamp(ST.master*ST.radio,0,1); };
function playR(){ audio.src = rUrl(rIdx); setRadioVol(); audio.play().catch(()=>{}); }
audio.addEventListener('ended', () => { if(rIdx>=0&&mode==='car'){ rIdx = (rIdx+1)%D.radio.length; playR(); toast('♪ '+D.radio[rIdx].name); } });
function radioNext(){ rIdx = rIdx+1>=D.radio.length?-1:rIdx+1; if(rIdx<0){ audio.pause(); toast('Радио выключено'); } else { playR(); toast('♪ '+D.radio[rIdx].name); } }
// ---------- state ----------
let menuOpen = true, started = false, mapOpen = false, shopOpen = false, mode = 'foot', cash = 250, wanted = 0, heat = 0, bust = 0, boost = 0, ammo = 0, curW = 0, fireT = 0, clock = 0, last = 0, spawnT = 0;
const own = [true,false,false], cars = [], peds = [], planes = [], keepers = {}, shopCD = {}, pl = {x:0,y:0,z:0,h:0,vy:0,ph:0,crouch:0,g:null,car:null,plane:null,aim:false,hp:100,dmgT:0};
let wps = [], mcur = {x:0,z:0}, wpM = null, route = [], gpsD = null, gpsT = 0, beacon, mBeacon, tracers = [];
try{ wps = JSON.parse(localStorage.getItem('cd8_wps')||'[]'); }catch(e){}
const mmImg = new Image(); mmImg.src = 'data:image/png;base64,'+D.mm;
function toast(t){ const e = $('toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.opacity = 0, 2600); }
function crime(n){ heat = 0; if(n>wanted){ wanted = Math.min(5,n); toast('Розыск: '+'★'.repeat(wanted)); } }
function randRC(minD,maxD){ for(let i=0;i<80;i++){ const r = D.rc[(Math.random()*D.rc.length)|0], d = Math.hypot(r[0]-pl.x,r[1]-pl.z); if(d>=minD&&d<=maxD) return r; } return D.rc[(Math.random()*D.rc.length)|0]; }

// ---------- vehicles ----------
function addCar(k,x,z,h,role,tint){
  const model = cloneModel(k,tint), g = new THREE.Group(), b = new THREE.Group(); b.add(model); g.add(b); S.add(g);
  const c = {k,d:VD[k],g,b,sir:model.userData.sir,x,z,y:hAt(x,z),h,vx:0,vz:0,vf:0,sa:0,role,home:[x,z,h],pv:0,rv:0,pw:0,rw:0,by:0,bw:0,fxT:0,stuck:0,rev:0,lastVf:0}; g.position.set(x,c.y,z); g.rotation.y = h; if(k==='taxi'){ const sg = new THREE.Mesh(new THREE.BoxGeometry(.56,.16,.22),new THREE.MeshBasicMaterial({color:0x333333,toneMapped:false})); sg.position.set(0,1.6,-.4); b.add(sg); c.sign = sg; } cars.push(c); return c;
}
function removeCar(c){ S.remove(c.g); const i = cars.indexOf(c); if(i>=0) cars.splice(i,1); }
const SK = [], SM = []; let skI = 0, smI = 0, shake = 0;
function initFx(){
  const g = new THREE.PlaneGeometry(.3,.8), m = new THREE.MeshBasicMaterial({color:0x101010,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  for(let i=0;i<150;i++){ const s = new THREE.Mesh(g,m.clone()); s.rotation.order = 'YXZ'; s.rotation.x = -Math.PI/2; s.visible = false; s.userData.life = 0; S.add(s); SK.push(s); }
  const sm = new THREE.SpriteMaterial({color:0xdddddd,transparent:true,opacity:.45,depthWrite:false});
  for(let i=0;i<50;i++){ const s = new THREE.Sprite(sm.clone()); s.visible = false; s.userData.life = 0; S.add(s); SM.push(s); }
}
const EX = [];
function initEx(){ for(let i=0;i<5;i++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({color:0xffa030,transparent:true,opacity:.9,depthWrite:false,toneMapped:false})); s.visible = false; s.userData.life = 0; S.add(s); EX.push(s); } }
function explode(x,z,enemy){
  const y = hAt(x,z)+2, e = EX.find(q => q.userData.life<=0)||EX[0]; e.position.set(x,y,z); e.visible = true; e.userData.life = .6; e.scale.setScalar(4);
  cars.forEach(q => { if(q===pl.car&&!enemy) return; const d = Math.hypot(q.x-x,q.z-z); if(d<18){ const k = (1-d/18)*30, dd = Math.max(d,.5); q.vx += (q.x-x)/dd*k; q.vz += (q.z-z)/dd*k; q.bw += k*.3; if(d<7&&(q.role==='traffic'||q.role==='police')) q.dead = true; } });
  peds.forEach(q => { const d = Math.hypot(q.x-x,q.z-z); if(d<18) pedHit(q,(q.x-x)/Math.max(d,.5)*12,(q.z-z)/Math.max(d,.5)*12); }); sfx('crash');
  if(enemy){ const d = Math.hypot(pl.x-x,pl.z-z); if(d<10) damage(30*(1-d/10)*(mode==='foot'?1:.6)); }
}
function fxEmit(c,smoke){
  const sh = Math.sin(c.h), ch = Math.cos(c.h);
  for(const side of [-.85,.85]){ const x = c.x-sh*1.35+ch*side, z = c.z-ch*1.35-sh*side, y = hAt(x,z)+.13;
    const k = SK[skI++%SK.length]; k.position.set(x,y,z); k.rotation.y = c.h; k.visible = true; k.userData.life = 14; k.material.opacity = .5;
    if(smoke){ const s = SM[smI++%SM.length]; s.position.set(x,y+.4,z); s.visible = true; s.userData.life = .9; s.scale.setScalar(1); s.material.opacity = .45; } }
}
function fxUpdate(dt){
  SK.forEach(s => { if(s.userData.life>0){ s.userData.life -= dt; s.material.opacity = .5*Math.min(1,s.userData.life/5); if(s.userData.life<=0) s.visible = false; } });
  SM.forEach(s => { const u = s.userData; if(u.life>0){ u.life -= dt; s.position.y += dt*.9; const k = 1-u.life/.9; s.scale.setScalar(1+k*3.5); s.material.opacity = .45*(1-k); if(u.life<=0) s.visible = false; } });
  EX.forEach(s => { const u = s.userData; if(u.life>0){ u.life -= dt; const k = 1-u.life/.6; s.scale.setScalar(4+k*16); s.material.opacity = .9*(1-k); if(u.life<=0) s.visible = false; } });
  shake = Math.max(0,shake-dt*3);
}
const CPT = [[1,2.2],[-1,2.2],[1,-2.2],[-1,-2.2],[1,0],[-1,0],[0,2.3],[0,-2.3]];
function carHit(x,z,h,cp){ const s = Math.sin(h), c = Math.cos(h); for(const p of (cp||CPT)) if(!free(x+p[0]*c+p[1]*s,z-p[0]*s+p[1]*c)) return true; return false; }
function carStep(c,dt,thr,brk,steer,hand){
  { const wet = isWater(c.x,c.z)&&hAt(c.x,c.z)<-.8; c.wt = wet?(c.wt||0)+dt:Math.max(0,(c.wt||0)-dt*2); if(c.wt>.5){ thr = 0; brk = 0; steer = 0; hand = 0; const k = Math.exp(-1.4*dt); c.vx *= k; c.vz *= k; } }
  const d = c.d, sh = Math.sin(c.h), ch = Math.cos(c.h); let vf = c.vx*sh+c.vz*ch, vl = c.vx*ch-c.vz*sh;
  if(thr>0){ const nb = c.nit?1:0; vf += d.acc*(1+nb*.9)*thr*(1-Math.max(0,vf)/(d.top*(1+nb*.35)))*dt; }
  if(brk>0){ if(vf>0.6) vf -= d.brake*brk*dt; else vf = Math.max(vf-d.acc*.5*brk*dt,-d.rev); }
  if(!thr&&!brk) vf -= Math.sign(vf)*Math.min(Math.abs(vf),2.5*dt);
  vf -= vf*Math.abs(vf)*0.0004*dt; if(hand) vf -= Math.sign(vf)*Math.min(Math.abs(vf),d.brake*.5*dt);
  vl *= Math.exp(-(d.tank?22:(hand?1.4:(Math.abs(vl)>7?3.5:9)))*dt);
  if(d.tank){ c.sa += (steer*.3-c.sa)*Math.min(1,dt*8); c.h -= steer*.85*dt*(.35+.65*Math.min(1,Math.abs(vf)/5)); }
  else { const maxS = 0.62-Math.min(0.46,Math.abs(vf)/80); c.sa += (steer*maxS-c.sa)*Math.min(1,dt*8);
  c.h -= vf/d.wb*Math.tan(c.sa)*dt; if(hand) c.h -= steer*Math.min(1,Math.abs(vf)/18)*1.3*dt*Math.sign(vf); }
  c.vx = sh*vf+ch*vl; c.vz = ch*vf-sh*vl; let imp = 0;
  const nx = c.x+c.vx*dt, nz = c.z+c.vz*dt;
  if(!carHit(nx,nz,c.h,d.cp)){ c.x = nx; c.z = nz; }
  else if(!carHit(nx,c.z,c.h,d.cp)){ imp = Math.abs(c.vz); c.x = nx; c.vz *= -.3; c.vx *= .85; }
  else if(!carHit(c.x,nz,c.h,d.cp)){ imp = Math.abs(c.vx); c.z = nz; c.vx *= -.3; c.vz *= .85; }
  else { imp = Math.hypot(c.vx,c.vz); c.vx *= -.3; c.vz *= -.3; }
  const s2 = Math.sin(c.h), c2 = Math.cos(c.h); c.vf = c.vx*s2+c.vz*c2;
  const yf = hAt(c.x+s2*2,c.z+c2*2), yr = hAt(c.x-s2*2,c.z-c2*2), ty = c.wt>.2?Math.max(hAt(c.x,c.z)+.3,-.4-(c.wt-.2)*1.1):(yf+yr)/2; c.y += (ty-c.y)*Math.min(1,dt*(c.wt>.2?6:14));
  const ax = (c.vf-c.lastVf)/Math.max(dt,.001); c.lastVf = c.vf; const yawR = c.vf/d.wb*Math.tan(c.sa), slip = Math.abs(vl);
  const pT = clamp(-ax*.006,-.1,.1)-Math.atan2(yf-yr,4)+(c.wt>.2?.35:0), rT = clamp(-c.vf*yawR*.014,-.14,.14)+clamp(-vl*.01,-.06,.06);
  c.pw += (70*(pT-c.pv)-7*c.pw)*dt; c.pv += c.pw*dt; c.rw += (70*(rT-c.rv)-7*c.rw)*dt; c.rv += c.rw*dt;
  if(imp>3){ c.bw += imp*.14; if(imp>6) c.h += (Math.random()-.5)*Math.min(.25,imp*.012); } if(!isRoad(c.x,c.z)&&Math.abs(c.vf)>6) c.bw += (Math.random()-.5)*Math.abs(c.vf)*.03;
  c.bw += (-140*c.by-10*c.bw)*dt; c.by += c.bw*dt;
  c.g.position.set(c.x,c.y,c.z); c.g.rotation.y = c.h; c.b.rotation.x = c.pv; c.b.rotation.z = c.rv; c.b.position.y = c.by;
  c.fxT -= dt; if(!d.tank && c.fxT<=0 && (slip>3.5||(hand&&Math.abs(c.vf)>9)||(brk>.5&&c.vf>16))){ const dx = c.x-pl.x, dz = c.z-pl.z; if(dx*dx+dz*dz<22500){ c.fxT = .09; fxEmit(c,slip>6||hand); } }
  if(c===pl.car&&imp>6) shake = Math.max(shake,Math.min(1,imp/18)); return imp;
}
function runFree(x,z,a,dist){ const sx = Math.sin(a), cz = Math.cos(a); for(let d=3; d<=dist; d+=3) if(!free(x+sx*d,z+cz*d)||isWater(x+sx*d,z+cz*d)) return d-3; return dist; }
function aiDrive(c,dt,tx,tz,pursuit){
  if(pursuit){ const ct = chaseTarget(c,tx,tz); tx = ct[0]; tz = ct[1]; }
  const want = pursuit?Math.atan2(tx-c.x,tz-c.z):c.h; let best = c.h, bs = -1e9, brf = 36;
  for(const o of [-.9,-.45,0,.45,.9]){ const a = c.h+o, rf = runFree(c.x,c.z,a,36); let sc = rf*.6-Math.abs(angDiff(a,want))*(pursuit?22:6);
    if(!pursuit){ if(isRoad(c.x+Math.sin(a)*22,c.z+Math.cos(a)*22)) sc += 35; if(isRoad(c.x+Math.sin(a)*10,c.z+Math.cos(a)*10)) sc += 25; if(o===0) sc += 8; sc += Math.random()*2; } if(sc>bs){ bs = sc; best = a; brf = rf; } }
  let steer = clamp(-angDiff(best,c.h)*1.6,-1,1), ts = pursuit?c.d.top*(.5+wanted*.1):14; if(Math.abs(angDiff(best,c.h))>.6) ts *= .5; if(brf<14) ts *= .45;
  if(Math.abs(c.vf)<1.2) c.stuck += dt; else c.stuck = 0; if(c.stuck>1.6){ c.rev = 1.3; c.stuck = 0; }
  let thr = c.vf<ts?1:0, brk = c.vf>ts+3?.7:0; if(c.rev>0){ c.rev -= dt; thr = 0; brk = 1; steer = -steer; }
  return carStep(c,dt,thr,brk,steer,0);
}
function carPairs(){
  for(let i=0;i<cars.length;i++) for(let j=i+1;j<cars.length;j++){ const a = cars[i], b = cars[j]; if(Math.abs(a.x-b.x)>12||Math.abs(a.z-b.z)>12) continue;
    const ca = a.d.cr||[1.3,-1.3], cb = b.d.cr||[1.3,-1.3], R = (a.d.crr||1.15)+(b.d.crr||1.15), ma = a.d.mass||1, mb = b.d.mass||1;
    for(const oa of ca) for(const ob of cb){ const ax = a.x+Math.sin(a.h)*oa, az = a.z+Math.cos(a.h)*oa, bx = b.x+Math.sin(b.h)*ob, bz = b.z+Math.cos(b.h)*ob; let dx = bx-ax, dz = bz-az; const d = Math.hypot(dx,dz); if(d>=R||d<.001) continue; dx /= d; dz /= d;
      const ov = R-d, wa = (1/ma)/(1/ma+1/mb), wb = 1-wa; a.x -= dx*ov*wa; a.z -= dz*ov*wa; b.x += dx*ov*wb; b.z += dz*ov*wb; const rv = (b.vx-a.vx)*dx+(b.vz-a.vz)*dz;
      if(rv<0){ const im = -1.35*rv/(1/ma+1/mb); a.vx -= im/ma*dx; a.vz -= im/ma*dz; b.vx += im/mb*dx; b.vz += im/mb*dz;
        if(-rv>6){ sfx('crash'); if((a===pl.car&&b.role==='police')||(b===pl.car&&a.role==='police')) crime(2); if(a===pl.car||b===pl.car) shake = Math.max(shake,Math.min(1,-rv/18)); } } } }
}
// ---------- pedestrians ----------
function addPed(){
  for(let t=0;t<40;t++){ const a = rnd(0,6.28), r = rnd(30,170), x = pl.x+Math.sin(a)*r, z = pl.z+Math.cos(a)*r; if(!free(x,z)||isRoad(x,z)||inside(x,z)||isWater(x,z)) continue;
    const base = CHARS[1+((Math.random()*3)|0)], g = makeChar(Object.assign({},base,{shirt:(Math.random()*0xffffff)|0,pants:(Math.random()*0x555555)|0})); S.add(g); g.position.set(x,hAt(x,z),z); peds.push({g,x,z,h:rnd(0,6.28),t:0,ph:rnd(0,6),down:0}); return; }
}
function pedHit(p,vx,vz){ if(p.down) return; p.down = 1; p.vx = vx*.6; p.vz = vz*.6; p.g.rotation.x = -Math.PI/2; p.g.userData.body.position.y = 0; }
function updatePeds(dt){
  peds.forEach(p => {
    if(p.down){ p.down += dt; p.x += (p.vx||0)*dt; p.z += (p.vz||0)*dt; p.vx *= .9; p.vz *= .9; p.g.position.set(p.x,hAt(p.x,p.z)+.25,p.z); if(p.down>10) p.far = true; return; }
    p.t -= dt; if(p.t<=0){ p.h += rnd(-1.4,1.4); p.t = rnd(1,4); } const nx = p.x+Math.sin(p.h)*1.3*dt, nz = p.z+Math.cos(p.h)*1.3*dt;
    if(free(nx,nz)&&!isRoad(nx,nz)&&!isWater(nx,nz)){ p.x = nx; p.z = nz; } else p.h += 2.4; p.ph += dt*6; p.g.position.set(p.x,hAt(p.x,p.z),p.z); p.g.rotation.y = p.h; animChar(p.g,p.ph,.55,0,false);
    if(Math.hypot(p.x-pl.x,p.z-pl.z)>260) p.far = true; });
  for(let i=peds.length-1;i>=0;i--) if(peds[i].far){ S.remove(peds[i].g); peds.splice(i,1); }
  for(let k=0;k<3&&peds.length<38;k++) addPed();
}
// ---------- shop keepers ----------
function updateKeepers(){
  D.shops.forEach((s,i) => { const d = Math.hypot(s[3]-pl.x,s[4]-pl.z);
    if(d<140 && !keepers[i]){ const g = makeChar({skin:0xe0b08a,shirt:[0xd04040,0x40a060,0x4060d0,0xe0a030,0x8a8a9a][s[2]],pants:0x333333,hair:0x2a1a10}); g.position.set(s[3],hAt(s[3],s[4]),s[4]); g.rotation.y = Math.atan2(s[0]-s[3],s[1]-s[4]); S.add(g); keepers[i] = {g}; }
    else if(d>220 && keepers[i]){ S.remove(keepers[i].g); delete keepers[i]; } });
  for(const i in keepers){ const k = keepers[i]; k.g.userData.up = (k.up||0)>0?1:0; if(k.up>0) k.up -= 1/60; animChar(k.g,0,0,0,false); }
}
// ---------- shops ----------
const ITEMS = [[{n:'Пистолет + 36 патронов',p:350,f:()=>{own[1]=true;ammo+=36;curW = curW||1;}},{n:'Автомат + 90 патронов',p:900,f:()=>{own[2]=true;ammo+=90;curW = 2;}},{n:'Патроны ×30',p:60,f:()=>{ammo+=30;}}],
  [{n:'Энергетик: бег быстрее 60 с',p:12,f:()=>{boost = 60;}},{n:'Бутерброд',p:6,f:()=>toast('Вкусно!')}],[{n:'Путеводитель',p:20,f:()=>toast('Интересно!')},{n:'Роман',p:12,f:()=>toast('Хорошая книга')}],[{n:'Бургер',p:15,f:()=>toast('Вкусный бургер')},{n:'Кофе: бег быстрее 30 с',p:5,f:()=>{boost = 30;}}]];
let shopIdx = -1;
function openShop(i){
  shopIdx = i; shopOpen = true; const s = D.shops[i]; $('shn').textContent = SHOPT[s[2]].n; const root = $('p-shop'); root.innerHTML = '';
  ITEMS[s[2]].forEach(it => { const b = document.createElement('button'); b.textContent = it.n+' ($'+it.p+')'; b.onclick = () => { if(cash<it.p){ toast('Не хватает денег'); return; } cash -= it.p; it.f(); sfx('cash'); }; root.appendChild(b); });
  const rb = document.createElement('button'); rb.className = 'red'; rb.textContent = 'Ограбить (нужно оружие в руках)'; rb.onclick = () => { if(curW<1||ammo<1){ toast('Нужно оружие и патроны: выбери оружие 1/2'); return; } rob(i); }; root.appendChild(rb);
  const cb = document.createElement('button'); cb.textContent = 'Выйти'; cb.onclick = closeShop; root.appendChild(cb); $('shopui').hidden = false; nav = 0;
}
function closeShop(){ shopOpen = false; $('shopui').hidden = true; }
function rob(i){
  closeShop(); if((shopCD[i]||0)>Date.now()){ toast('Здесь уже нечего брать'); return; } shopCD[i] = Date.now()+240000;
  const s = D.shops[i], sum = Math.floor(s[2]===4?rnd(4000,9000):rnd(150,500)*(s[2]===0?1.6:1)); cash += sum; sfx('shot'); setTimeout(() => sfx('cash'),250); toast((s[2]===4?'Ограбление банка! +$':'Ограбление! +$')+sum); crime(s[2]===4?5:3); if(keepers[i]) keepers[i].up = 6; heat = 0;
}
function busted(){
  toast('Тебя задержали! Штраф и оружие конфисковано'); cash = Math.floor(cash*.7); own[1] = own[2] = false; curW = 0; ammo = 0; wanted = 0; bust = 0;
  for(let i=cars.length-1;i>=0;i--) if(cars[i].role==='police') removeCar(cars[i]);
  if(pl.car){ pl.car = null; } if(pl.plane){ pl.plane.occ = false; pl.plane = null; } mode = 'foot'; pl.x = D.start[0]; pl.z = D.start[1]; pl.y = hAt(pl.x,pl.z); pl.g.visible = true;
}
function policeUpdate(dt){
  const want = [0,1,2,3,4,6][wanted]; let cp = 0, near = 1e9; cars.forEach(c => { if(c.role==='police'||c.role==='military'){ if(c.role==='police') cp++; near = Math.min(near,Math.hypot(c.x-pl.x,c.z-pl.z)); } });
  spawnT -= dt; if(cp<want && spawnT<=0){ const r = randRC(130,260); addCar('police',r[0],r[1],r[2],'police',false); spawnT = 2.5; }
  if(wanted){ if(near<110) heat = 0; else heat += dt; if(heat>18){ wanted--; heat = 6; if(!wanted) toast('Розыск снят'); }
    const spd = pl.car?Math.abs(pl.car.vf):(pl.plane?99:Math.hypot(pl.vx||0,pl.vz||0)), lim = pl.car?5:4.5; if(near<(pl.car?9:5.5)&&spd<lim) bust += dt; else bust = Math.max(0,bust-dt); if(bust>2.2) busted(); }
  else cars.forEach(c => { if((c.role==='police'||c.role==='military') && Math.hypot(c.x-pl.x,c.z-pl.z)>180) c.dead = true; });
}
// ---------- health, military zone ----------
let zoneOn = false;
function damage(n){ pl.hp -= n; pl.dmgT = 0; shake = Math.max(shake,.7); sfx('crash'); if(pl.hp<=0) wasted(); }
function wasted(){
  toast('Вас уничтожили! Штраф, оружие потеряно'); cash = Math.floor(cash*.7); own[1] = own[2] = false; curW = 0; ammo = 0; wanted = 0; bust = 0; pl.hp = 100; zoneOn = false;
  for(let i=cars.length-1;i>=0;i--) if(cars[i].role==='police'||cars[i].role==='military') removeCar(cars[i]);
  if(pl.car){ pl.car = null; } if(pl.plane){ pl.plane.occ = false; pl.plane = null; } mode = 'foot'; pl.x = D.start[0]; pl.z = D.start[1]; pl.y = hAt(pl.x,pl.z); pl.g.visible = true; audio.pause();
}
const inZone = (x,z) => x>D.zone[0]&&x<D.zone[1]&&z>D.zone[2]&&z<D.zone[3];
function spawnMilitary(){
  cars.forEach(c => { if(c.k==='tank'&&c.role==='owned'&&c!==pl.car&&inZone(c.x,c.z)) c.role = 'military'; });
  let n = cars.filter(c => c.role==='military').length; (D.tanks||[]).forEach(p => { if(n<3){ addCar('tank',p[0]+rnd(-6,6),p[1]+rnd(-6,6),p[2],'military',false); n++; } });
}
function zoneUpdate(){
  const low = mode!=='air'||(pl.plane&&pl.plane.y-hAt(pl.plane.x,pl.plane.z)<250), inz = low&&inZone(pl.x,pl.z);
  if(inz){ if(!zoneOn){ zoneOn = true; toast('Военная база! Розыск ★★★★, поднята тревога'); spawnMilitary(); } crime(4); } else zoneOn = false;
}
function enemyFire(c,dt){
  c.fireT = (c.fireT===undefined?2.5:c.fireT)-dt; const d = Math.hypot(pl.x-c.x,pl.z-c.z); if(c.fireT>0||d>300||d<12) return; if(mode==='air'&&pl.plane&&pl.plane.y-hAt(pl.plane.x,pl.plane.z)>30) return; c.fireT = 3.2+Math.random()*1.6;
  const lead = mode==='car'?1.1:.3, vx = mode==='car'?pl.car.vx:(pl.vx||0), vz = mode==='car'?pl.car.vz:(pl.vz||0), ax = pl.x+vx*lead+rnd(-9,9), az = pl.z+vz*lead+rnd(-9,9);
  const dx = ax-c.x, dz = az-c.z, L = Math.hypot(dx,dz)||1; let tr = tracers.find(q => q.life<=0);
  if(!tr){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)); tr = {line:new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xff9040,fog:false})),life:0}; tr.line.frustumCulled = false; S.add(tr.line); tracers.push(tr); }
  const pa = tr.line.geometry.attributes.position; pa.setXYZ(0,c.x+dx/L*4,c.y+2.4,c.z+dz/L*4); pa.setXYZ(1,ax,hAt(ax,az)+1,az); pa.needsUpdate = true; tr.life = .15; tr.line.visible = true;
  sfx('shot'); explode(ax,az,true);
}
// ---------- planes ----------
function addPlane(p,key){ const g = models[key].clone(); S.add(g); const y = hAt(p[0],p[1]); g.position.set(p[0],y,p[1]); g.rotation.y = p[2]; planes.push({key,cfg:PC[key],g,x:p[0],y,z:p[1],yaw:p[2],pitch:0,roll:0,spd:0,thr:0,gnd:true,occ:false,home:p.slice()}); }
function resetPlane(p){ p.x = p.home[0]; p.z = p.home[1]; p.yaw = p.home[2]; p.y = hAt(p.x,p.z); p.pitch = p.roll = p.spd = p.thr = 0; p.gnd = true; p.occ = false; p.g.visible = true; }
function flyStep(p,I,dt){
  const c = p.cfg; p.thr = clamp(p.thr+(I.up-I.dn)*.6*dt,0,1);
  const target = Math.max(p.thr*c.maxV,p.gnd?0:c.stall*1.04), dv = clamp((target-p.spd)*.3,-9*c.acc/13,c.acc); p.spd = Math.max(0,p.spd+dv*dt);
  if(p.gnd){ if(p.thr<.02) p.spd = Math.max(0,p.spd-12*dt); if(I.hand) p.spd = Math.max(0,p.spd-30*dt); else if(I.dn>.5) p.spd = Math.max(0,p.spd-10*dt); }
  const canRot = p.spd>c.vr||!p.gnd; if(canRot) p.pitch -= I.my*c.pr*.55*dt; p.pitch -= p.pitch*.12*dt; p.pitch = clamp(p.pitch,p.gnd?0:-.7,.75);
  p.roll += (I.mx*.9*(p.gnd?0:1)-p.roll)*Math.min(1,dt*c.rr); const turn = p.gnd?-I.mx*Math.min(1,p.spd/12)*.35:-p.roll*c.tr*Math.min(1,p.spd/(c.vr*1.6)); p.yaw += (turn+(p.gnd?0:-I.yaw*.25))*dt+(p.gnd?-I.yaw*.3*dt:0);
  let vy = Math.sin(p.pitch)*p.spd; if(!p.gnd && p.spd<c.stall) vy -= (c.stall-p.spd)*.55; if(!p.gnd && p.spd<c.stall*.82) p.pitch = Math.max(-.5,p.pitch-dt*.5);
  const gh = hAt(p.x,p.z), alt = p.y-gh;
  if(!p.gnd && alt<30 && vy<0){ const lim = -(alt*.5+1.2); if(vy<lim) vy = lim+(vy-lim)*.15; }
  const hs = Math.cos(p.pitch)*p.spd; p.x += Math.sin(p.yaw)*hs*dt; p.z += Math.cos(p.yaw)*hs*dt; p.y += vy*dt; p.landT = Math.max(0,(p.landT||0)-dt);
  let crash = false; const g2 = hAt(p.x,p.z); if(isWater(p.x,p.z)&&p.y<.2&&g2<-1.5) crash = true;
  if(p.y<=g2+.05){
    if(g2<-1.5) crash = true;
    else if(!p.gnd){ if(-vy>16||Math.abs(p.roll)>.7||p.pitch<-.4) crash = true; else { p.gnd = true; p.roll = 0; p.pitch = Math.min(p.pitch,.04); p.landT = 1.2; if(-vy>5){ sfx('crash'); shake = Math.max(shake,.3); } toast('Посадка!'); } }
    p.y = g2; if(p.gnd){ p.pitch = Math.max(0,p.pitch*.9); if(p.landT<=0&&vy>.5&&p.spd>c.vr+2&&p.pitch>.05){ p.gnd = false; p.y = g2+.2; } }
  } else if(p.gnd && p.y>g2+.6) p.gnd = false;
  const bh = bhAt(p.x,p.z); if(bh>1 && p.y<bh+1) crash = true;
  if(p.x<-1450||p.x>2850||p.z<-1180||p.z>2300){ p.yaw += Math.PI*dt*.8; }
  p.g.position.set(p.x,p.y,p.z); p.g.rotation.set(-p.pitch,p.yaw,-p.roll,'YXZ'); return crash;
}

// ---------- GPS / waypoints ----------
const GC = 4, GWn = Math.ceil(MAPW/GC), GHn = Math.ceil(MAPH/GC); let gRoad = null;
function buildGps(){ gRoad = new Uint8Array(GWn*GHn); for(let iz=0;iz<D.fh;iz++){ const row = iz*D.fw, rr = ((iz/(GC*2))|0)*GWn; for(let ix=0;ix<D.fw;ix++) if(FL[row+ix]&2) gRoad[rr+((ix/(GC*2))|0)] = 1; } }
const gCell = (x,z) => (clamp(((z-D.oz)/GC)|0,0,GHn-1))*GWn+clamp(((x-D.ox)/GC)|0,0,GWn-1);
function nearRoadCell(c){ if(gRoad[c]) return c; const cx = c%GWn, cz = (c/GWn)|0; for(let r=1;r<60;r++) for(let dz=-r;dz<=r;dz++) for(let dx=-r;dx<=r;dx++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; const x = cx+dx, z = cz+dz; if(x<0||z<0||x>=GWn||z>=GHn) continue; if(gRoad[z*GWn+x]) return z*GWn+x; } return -1; }
function bfsField(c0){ const D_ = new Int32Array(GWn*GHn).fill(-1), q = new Int32Array(GWn*GHn); let h = 0, t = 0; q[t++] = c0; D_[c0] = 0;
  while(h<t){ const c = q[h++], cx = c%GWn, cz = (c/GWn)|0; for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dz) continue; const x = cx+dx, z = cz+dz; if(x<0||z<0||x>=GWn||z>=GHn) continue; const n = z*GWn+x; if(gRoad[n]&&D_[n]<0){ D_[n] = D_[c]+1; q[t++] = n; } } } return D_; }
let chaseD = null, chaseT = 0;
function chaseTarget(c,tx,tz){
  if(!chaseD) return [tx,tz]; let cc = nearRoadCell(gCell(c.x,c.z)); if(cc<0||chaseD[cc]<0||chaseD[cc]<10||Math.hypot(tx-c.x,tz-c.z)<45) return [tx,tz];
  for(let s=0;s<4;s++){ const cx = cc%GWn, cz = (cc/GWn)|0; let b = cc, bd = chaseD[cc]; for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const x = cx+dx, z = cz+dz; if(x<0||z<0||x>=GWn||z>=GHn) continue; const n = z*GWn+x; if(chaseD[n]>=0&&chaseD[n]<bd){ bd = chaseD[n]; b = n; } } if(b===cc) break; cc = b; }
  return [D.ox+(cc%GWn+.5)*GC,D.oz+(((cc/GWn)|0)+.5)*GC];
}
function gpsBuild(){ gpsD = null; route = []; const w = wps[wps.length-1]; if(!w||!gRoad) return; const c0 = nearRoadCell(gCell(w[0],w[1])); if(c0<0) return;
  gpsD = new Int32Array(GWn*GHn).fill(-1); const q = new Int32Array(GWn*GHn); let h = 0, t = 0; q[t++] = c0; gpsD[c0] = 0;
  while(h<t){ const c = q[h++], cx = c%GWn, cz = (c/GWn)|0; for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dz) continue; const x = cx+dx, z = cz+dz; if(x<0||z<0||x>=GWn||z>=GHn) continue; const n = z*GWn+x; if(gRoad[n]&&gpsD[n]<0){ gpsD[n] = gpsD[c]+1; q[t++] = n; } } } }
function gpsRoute(){ route = []; const w = wps[wps.length-1]; if(!w||!gpsD) return; let c = nearRoadCell(gCell(pl.x,pl.z)); if(c<0||gpsD[c]<0) return;
  for(let s=0;s<1200&&gpsD[c]>0;s++){ const cx = c%GWn, cz = (c/GWn)|0; let b = c, bd = gpsD[c]; for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const x = cx+dx, z = cz+dz; if(x<0||z<0||x>=GWn||z>=GHn) continue; const n = z*GWn+x; if(gpsD[n]>=0&&gpsD[n]<bd){ bd = gpsD[n]; b = n; } } if(b===c) break; c = b; route.push([D.ox+(c%GWn+.5)*GC,D.oz+(((c/GWn)|0)+.5)*GC]); } }
function syncWps(){
  if(wpM){ S.remove(wpM); wpM = null; } const w = wps[wps.length-1];
  if(w){ wpM = new THREE.Mesh(new THREE.CylinderGeometry(3,3,700,12,1,true),new THREE.MeshBasicMaterial({color:0xff4fa3,transparent:true,opacity:.5,fog:false,side:THREE.DoubleSide})); wpM.position.set(w[0],Math.max(hAt(w[0],w[1]),0)+350,w[1]); S.add(wpM); }
  try{ localStorage.setItem('cd8_wps',JSON.stringify(wps)); }catch(e){} gpsBuild(); gpsRoute(); gpsT = 0;
}
function toggleWp(x,z){ let bi = -1, bd = 40/bv.s*.9+10; wps.forEach((w,i) => { const d = Math.hypot(w[0]-x,w[1]-z); if(d<bd){ bd = d; bi = i; } }); if(bi>=0){ wps.splice(bi,1); toast('Метка убрана'); } else { wps.push([Math.round(x),Math.round(z)]); if(wps.length>5) wps.shift(); toast('Метка поставлена: маршрут проложен'); } syncWps(); }
// ---------- big map ----------
const bv = {cx:0,cz:0,s:.4}; let bmDrag = null;
const bmSize = () => { const c = $('bm'); if(c.width!==innerWidth||c.height!==innerHeight){ c.width = innerWidth; c.height = innerHeight; } return c; };
const w2s = (x,z) => [(x-bv.cx)*bv.s+innerWidth/2,(z-bv.cz)*bv.s+innerHeight/2], s2w = (px,py) => [(px-innerWidth/2)/bv.s+bv.cx,(py-innerHeight/2)/bv.s+bv.cz];
function toggleMap(o){ mapOpen = o; $('bigmap').style.display = o?'block':'none'; if(o){ bv.s = Math.min(innerWidth/MAPW,innerHeight/MAPH)*.95; bv.cx = pl.x; bv.cz = pl.z; bv.s = Math.max(bv.s,.2); const ps = padType==='ps'; $('bmhelp').innerHTML = '<b>Карта</b><br>Тап или клик: поставить или убрать метку<br>Тащи: двигать карту, колесо или +/−: масштаб<br>Клавиатура и геймпад: стрелки или стик двигают карту, Q/E или '+(ps?'L1/R1':'LB/RB')+' масштаб, Enter или '+(ps?'✕':'A')+' метка в центре, 1 метка на аэропорт, 2 на военную базу, 3 на оружейный<br>Закрыть: M, Esc, ✕ или '+(ps?'○':'B'); } }
function mapStep(I,dt){
  bv.cx += I.mx*dt*600/bv.s; bv.cz -= I.my*dt*600/bv.s; bv.s = clamp(bv.s*Math.exp(I.yaw*dt*1.3),.12,6);
  if(I.nav.ok) toggleWp(bv.cx,bv.cz); if(I.w1) toggleWp((D.term[0]+D.term[1])/2,(D.term[2]+D.term[3])/2); if(I.alt){ let b = null, bd = 1e12; D.shops.forEach(s => { if(s[2]!==0) return; const d = (s[0]-pl.x)**2+(s[1]-pl.z)**2; if(d<bd){ bd = d; b = s; } }); if(b) toggleWp(b[0],b[1]); } if(I.w2) toggleWp(D.base[0],D.base[1]); drawBig();
}
$('bm').addEventListener('pointerdown', e => { bmDrag = {x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()}; $('bm').setPointerCapture(e.pointerId); });
$('bm').addEventListener('pointermove', e => { if(!bmDrag) return; bv.cx -= (e.clientX-bmDrag.x)/bv.s; bv.cz -= (e.clientY-bmDrag.y)/bv.s; bmDrag.x = e.clientX; bmDrag.y = e.clientY; });
$('bm').addEventListener('pointerup', e => { if(bmDrag && Math.hypot(e.clientX-bmDrag.x0,e.clientY-bmDrag.y0)<8){ const w = s2w(e.clientX,e.clientY); toggleWp(w[0],w[1]); } bmDrag = null; });
$('bm').addEventListener('wheel', e => { const before = s2w(e.clientX,e.clientY); bv.s = clamp(bv.s*Math.exp(-e.deltaY*.0015),.12,6); const after = s2w(e.clientX,e.clientY); bv.cx += before[0]-after[0]; bv.cz += before[1]-after[1]; }, {passive:true});
$('bmz1').onclick = () => bv.s = clamp(bv.s*1.5,.12,6); $('bmz2').onclick = () => bv.s = clamp(bv.s/1.5,.12,6); $('bmx').onclick = () => toggleMap(false);
function drawBig(){
  const c = bmSize(), g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#10153a'; g.fillRect(0,0,W,H);
  if(mmImg.complete){ const a = w2s(D.ox,D.oz); g.imageSmoothingEnabled = bv.s<1.2; g.drawImage(mmImg,a[0],a[1],MAPW*bv.s,MAPH*bv.s); }
  if(route.length){ g.strokeStyle = '#ff4fa3'; g.lineWidth = 4; g.beginPath(); let p = w2s(pl.x,pl.z); g.moveTo(p[0],p[1]); route.forEach(r => { p = w2s(r[0],r[1]); g.lineTo(p[0],p[1]); }); g.stroke(); }
  const dotR = clamp(bv.s*6,2,6); D.shops.forEach(s => { const p = w2s(s[0],s[1]); if(p[0]<-10||p[1]<-10||p[0]>W+10||p[1]>H+10) return; g.fillStyle = SHOPT[s[2]].c; g.fillRect(p[0]-dotR/2,p[1]-dotR/2,dotR,dotR); });
  g.textAlign = 'center'; g.font = 'bold 20px sans-serif'; g.fillStyle = '#fff'; (D.fighters||[]).forEach(q => { const p = w2s(q[0],q[1]); g.fillText('✈',p[0],p[1]+7); }); { const z0 = w2s(D.zone[0],D.zone[2]), z1 = w2s(D.zone[1],D.zone[3]); g.strokeStyle = '#ff3030'; g.lineWidth = 2; g.strokeRect(z0[0],z0[1],z1[0]-z0[0],z1[1]-z0[1]); }
  const tp = w2s((D.term[0]+D.term[1])/2,(D.term[2]+D.term[3])/2); g.font = 'bold 12px sans-serif'; g.fillText('Аэропорт',tp[0],tp[1]-14); const bp = w2s(D.base[0],D.base[1]); g.fillStyle = '#9aff9a'; g.fillText('Военная база',bp[0],bp[1]-14); g.fillStyle = '#fff';
  const mp = w2s(D.mission[0],D.mission[1]); g.fillStyle = '#ffe14f'; g.beginPath(); g.arc(mp[0],mp[1],8,0,7); g.fill(); g.fillStyle = '#1a0b2e'; g.font = 'bold 11px sans-serif'; g.fillText('M',mp[0],mp[1]+4);
  cars.forEach(q => { if(q.role==='police'){ const p = w2s(q.x,q.z); g.fillStyle = '#ff2a2a'; g.fillRect(p[0]-3,p[1]-3,6,6); } });
  wps.forEach((w,i) => { const p = w2s(w[0],w[1]); g.fillStyle = '#ff4fa3'; g.beginPath(); g.arc(p[0],p[1],11,0,7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.fillText(i+1,p[0],p[1]+4.5); });
  const pp = w2s(pl.x,pl.z), hd = mode==='car'?pl.car.h:mode==='air'?pl.plane.yaw:pl.h; g.save(); g.translate(pp[0],pp[1]); g.rotate(Math.PI-hd); g.fillStyle = '#fff'; g.strokeStyle = '#2b1055'; g.lineWidth = 2; g.beginPath(); g.moveTo(0,-11); g.lineTo(8,9); g.lineTo(-8,9); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.strokeStyle = '#4ff0e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(W/2-16,H/2); g.lineTo(W/2+16,H/2); g.moveTo(W/2,H/2-16); g.lineTo(W/2,H/2+16); g.stroke();
  g.textAlign = 'left'; g.font = '14px sans-serif'; g.fillStyle = '#fff'; g.fillText('До центра: '+Math.round(Math.hypot(bv.cx-pl.x,bv.cz-pl.z))+' м',W-200,26);
  SHOPT.forEach((t,i) => { g.fillStyle = t.c; g.fillRect(W-200,40+i*20,12,12); g.fillStyle = '#fff'; g.fillText(t.n,W-180,51+i*20); }); g.fillText('✈ Аэропорт, M миссия',W-200,52+SHOPT.length*20);
}
const mmc = $('mm').getContext('2d');
function drawMini(){
  if(!ST.minimap) return; const g = mmc, ox = pl.x, oz = pl.z; g.clearRect(0,0,220,176); if(mmImg.complete) g.drawImage(mmImg,(ox-D.ox)/2-110,(oz-D.oz)/2-88,220,176,0,0,220,176);
  const P = (x,z) => [(x-ox)/2+110,(z-oz)/2+88], on = p => p[0]>-4&&p[1]>-4&&p[0]<224&&p[1]<180;
  D.shops.forEach(s => { const p = P(s[0],s[1]); if(on(p)){ g.fillStyle = SHOPT[s[2]].c; g.fillRect(p[0]-1.5,p[1]-1.5,3,3); } });
  if(route.length){ g.strokeStyle = '#ff4fa3'; g.lineWidth = 2; g.beginPath(); g.moveTo(110,88); route.forEach(r => { const p = P(r[0],r[1]); g.lineTo(p[0],p[1]); }); g.stroke(); }
  const dot = (x,z,c,r) => { const p = P(x,z); if(on(p)){ g.fillStyle = c; g.beginPath(); g.arc(p[0],p[1],r,0,7); g.fill(); } };
  (D.fighters||[]).forEach(q => dot(q[0],q[1],'#9ad1ff',3)); dot(D.base[0],D.base[1],'#9aff9a',4); if(TX.target) dot(TX.target[0],TX.target[1],'#ffd24a',5); if(!M.on) dot(D.mission[0],D.mission[1],'#ffe14f',4); else if(M.cps[M.cur]) dot(M.cps[M.cur][0],M.cps[M.cur][1],'#4ff0e6',4);
  cars.forEach(q => { if(q.role==='police') dot(q.x,q.z,'#ff2a2a',3); }); wps.forEach(w => { const p = P(w[0],w[1]), a = Math.atan2(p[0]-110,p[1]-88), on_ = on(p); const px = on_?p[0]:110+Math.sin(a)*100, py = on_?p[1]:88+Math.cos(a)*78; g.fillStyle = '#ff4fa3'; g.beginPath(); g.arc(clamp(px,6,214),clamp(py,6,170),5,0,7); g.fill(); });
  const hd = mode==='car'?pl.car.h:mode==='air'?pl.plane.yaw:pl.h; g.save(); g.translate(110,88); g.rotate(Math.PI-hd); g.fillStyle = '#fff'; g.strokeStyle = '#2b1055'; g.beginPath(); g.moveTo(0,-7); g.lineTo(5,6); g.lineTo(-5,6); g.closePath(); g.fill(); g.stroke(); g.restore();
}
$('mm').addEventListener('click', () => { if(started&&!menuOpen&&!shopOpen) toggleMap(true); });
// ---------- missions ----------
const M = {on:false,cps:[],cur:0,time:0,score:0};
function startMission(){
  const pool = D.cps.filter(p => Math.hypot(p[0]-pl.x,p[1]-pl.z)<1300), cps = []; let from = [pl.x,pl.z];
  while(cps.length<8&&pool.length){ let bi = -1, bd = 1e9; pool.forEach((p,i) => { const d = Math.hypot(p[0]-from[0],p[1]-from[1]); if(d>180&&d<bd){ bd = d; bi = i; } }); if(bi<0) break; from = pool.splice(bi,1)[0]; cps.push(from); }
  if(!cps.length){ toast('Нет подходящих точек рядом'); return; } Object.assign(M,{on:true,cps,cur:0,time:420,score:0}); mBeacon.visible = false; beacon.visible = true; moveBeacon(); toast('Миссия: проезжай через голубые маяки на время');
}
function moveBeacon(){ const p = M.cps[M.cur]; beacon.position.set(p[0],hAt(p[0],p[1])+150,p[1]); }
function endMission(t){ M.on = false; beacon.visible = false; mBeacon.visible = true; toast(t); $('mis').textContent = ''; }
// ---------- shooting ----------
function shoot(){
  if(curW<1||ammo<1||fireT>0) return; fireT = WEAP[curW].rate; ammo--; sfx('shot'); crime(1);
  const a = pl.h+rnd(-WEAP[curW].spread,WEAP[curW].spread), ox = pl.x+Math.sin(pl.h)*.5, oy = pl.y+1.3, oz = pl.z+Math.cos(pl.h)*.5, dx = Math.sin(a), dz = Math.cos(a);
  let wd = 90; for(let t=2;t<90;t+=2) if(!free(ox+dx*t,oz+dz*t)){ wd = t; break; }
  let hit = null, hd = wd; peds.forEach(p => { if(p.down) return; const rx = p.x-ox, rz = p.z-oz, t = rx*dx+rz*dz; if(t<1||t>hd) return; const px = rx-dx*t, pz = rz-dz*t; if(px*px+pz*pz<.45){ hd = t; hit = p; } });
  if(hit){ pedHit(hit,dx*5,dz*5); crime(2); } cars.forEach(c => { if(c.role!=='police') return; const rx = c.x-ox, rz = c.z-oz, t = rx*dx+rz*dz; if(t>1&&t<wd){ const px = rx-dx*t, pz = rz-dz*t; if(px*px+pz*pz<5) crime(3); } });
  const len = Math.min(hd,wd); let tr = tracers.find(q => q.life<=0); if(!tr){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)); tr = {line:new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe08a,fog:false})),life:0}; tr.line.frustumCulled = false; S.add(tr.line); tracers.push(tr); }
  const pa = tr.line.geometry.attributes.position; pa.setXYZ(0,ox,oy,oz); pa.setXYZ(1,ox+dx*len,oy,oz+dz*len); pa.needsUpdate = true; tr.life = .06; tr.line.visible = true;
}
// ---------- player on foot ----------
function enterCar(c){ if(rIdx>=0){ audio.play().catch(()=>{}); }  if(c.role==='traffic'||c.role==='police'){ crime(c.role==='police'?3:1); } c.role = 'owned'; c.rev = 0; pl.car = c; mode = 'car'; pl.g.visible = false; camYaw = c.h+Math.PI; camMouse = 0; }
function ejectWater(){ const c = pl.car; audio.pause(); pl.x = c.x; pl.z = c.z; pl.y = -.55; pl.g.visible = true; pl.car = null; mode = 'foot'; pl.h = c.h; toast('Машина тонет! Плыви к берегу'); }
function exitCar(){
  const c = pl.car; audio.pause(); for(const off of [2.8,-2.8,4.5,-4.5,0]){ const x = c.x+Math.cos(c.h)*off, z = c.z-Math.sin(c.h)*off; if(free(x,z)||off===0){ pl.x = x; pl.z = z; break; } }
  pl.y = hAt(pl.x,pl.z); pl.g.visible = true; pl.car = null; mode = 'foot'; pl.h = c.h;
}
function boardPlane(p){ pl.plane = p; p.occ = true; mode = 'air'; pl.g.visible = false; camYaw = p.yaw+Math.PI; camPitch = .2; camMouse = 0; toast('Самолёт: газ вверх, на скорости 40+ потяни штурвал на себя'); }
function exitPlane(){ const p = pl.plane; pl.x = p.x+Math.cos(p.yaw)*16; pl.z = p.z-Math.sin(p.yaw)*16; if(!free(pl.x,pl.z)){ pl.x = p.x-Math.cos(p.yaw)*16; pl.z = p.z+Math.sin(p.yaw)*16; } pl.y = hAt(pl.x,pl.z); pl.g.visible = true; p.occ = false; p.spd = 0; p.thr = 0; pl.plane = null; mode = 'foot'; }
let tankCD = 0;
function tankFire(c,I,dt){
  tankCD -= dt; if(!(I.fire||I.fireHold||I.trig>.5||tk.fire)||tankCD>0) return; tankCD = 1.3; sfx('shot');
  const a = camYaw+Math.PI, dx = Math.sin(a), dz = Math.cos(a); let hx = c.x, hz = c.z, hit = false;
  for(let t=6;t<320;t+=3){ hx = c.x+dx*t; hz = c.z+dz*t; if(!free(hx,hz)||bhAt(hx,hz)>5||cars.some(q => q!==c&&Math.hypot(q.x-hx,q.z-hz)<3.5)){ hit = true; break; } }
  explode(hx,hz); crime(4); shake = Math.max(shake,.6); let tr = tracers.find(q => q.life<=0); if(!tr){ const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3)); tr = {line:new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffd070,fog:false})),life:0}; tr.line.frustumCulled = false; S.add(tr.line); tracers.push(tr); }
  const pa = tr.line.geometry.attributes.position; pa.setXYZ(0,c.x+dx*4,c.y+2.4,c.z+dz*4); pa.setXYZ(1,hx,c.y+1.5,hz); pa.needsUpdate = true; tr.life = .12; tr.line.visible = true;
}
function footStep(I,dt){
  pl.swim = isWater(pl.x,pl.z)&&hAt(pl.x,pl.z)<-.6; if(pl.swim) pl.air = false; pl.crouch += (((I.crouch&&!pl.swim)?1:0)-pl.crouch)*Math.min(1,dt*10); const out = curW>0; let mx = I.mx, my = I.my; const m = Math.min(1,Math.hypot(mx,my)); if(m>0){ mx /= Math.max(1,Math.hypot(mx,my)); my /= Math.max(1,Math.hypot(I.mx,I.my)); }
  const yaw = camYaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), spd = (pl.swim?(I.sprint?2.8:1.7):pl.crouch>.5?1.7:(I.sprint?6.4*(boost>0?1.3:1):3.2))*m;
  const vx = (fx*my+rx*mx)*spd, vz = (fz*my+rz*mx)*spd; pl.vx = vx; pl.vz = vz; const nx = pl.x+vx*dt, nz = pl.z+vz*dt, ok = (x,z) => free(x,z)&&free(x+.18,z)&&free(x-.18,z)&&free(x,z+.18)&&free(x,z-.18);
  if(ok(nx,nz)){ pl.x = nx; pl.z = nz; } else if(ok(nx,pl.z)) pl.x = nx; else if(ok(pl.x,nz)) pl.z = nz;
  if(m>.1){ if(!out) pl.h = Math.atan2(vx,vz); pl.ph += dt*(I.sprint?11:7.5); }
  if(out) pl.h += angDiff(camYaw+Math.PI,pl.h)*Math.min(1,dt*12);
  const gh = pl.swim?-.55:hAt(pl.x,pl.z); if(pl.air){ pl.vy -= 14*dt; pl.y += pl.vy*dt; if(pl.y<=gh){ pl.y = gh; pl.air = false; pl.vy = 0; } } else { pl.y += (gh-pl.y)*Math.min(1,dt*18); if(I.jump&&pl.crouch<.3&&!pl.swim){ pl.air = true; pl.vy = 5.2; } }
  pl.g.position.set(pl.x,pl.y,pl.z); pl.g.rotation.y = pl.h; pl.g.userData.gun.visible = out; animChar(pl.g,pl.ph,m>.05?(I.sprint?.95:.6):0,pl.crouch,out&&!pl.swim,pl.swim);
  if(out&&!pl.swim){ fireT -= dt; const hold = I.fireHold||I.trig>.5||tk.fire; if(I.fire||hold) shoot(); }
  if(I.w1) curW = own[1]?(curW===1?0:1):curW; if(I.w2) curW = own[2]?(curW===2?0:2):curW; if(I.wnext){ let n = curW; for(let k=0;k<3;k++){ n = (n+1)%3; if(own[n]||n===0) break; } curW = n; }
}
function footInteract(I){
  let nc = null, nd = 5; cars.forEach(c => { const d = Math.hypot(c.x-pl.x,c.z-pl.z), jack = c.role==='traffic'||c.role==='police'; if(d<(jack?3.4:nd)&&d<nd+jack*0){ nd = d; nc = c; } });
  if(nc){ if(I.act) enterCar(nc); return lab('act')+' — '+((nc.role==='traffic'||nc.role==='police')?'угнать ':'сесть: ')+(nc.role==='traffic'?'':nc.d.name); }
  for(const p of planes){ if(!p.occ&&Math.hypot(p.x-pl.x,p.z-pl.z)<p.cfg.r){ if(I.act) boardPlane(p); return lab('act')+' — в '+p.cfg.name; } }
  if(inside(pl.x,pl.z)&&pl.x>D.term[0]&&pl.x<D.term[1]&&pl.z>D.term[2]&&pl.z<D.term[3]){ const fp = planes.find(p => !p.occ&&p.key==='plane'); if(fp){ if(I.act){ if(cash>=50){ cash -= 50; boardPlane(fp); } else toast('Билет на самолёт стоит $50'); } return lab('act')+' — арендовать самолёт $50'; } }
  let bi = -1, bd = 3.6; for(const i in keepers){ const s = D.shops[i], d = Math.hypot(s[3]-pl.x,s[4]-pl.z); if(d<bd){ bd = d; bi = +i; } }
  if(bi>=0){ if(I.act) openShop(bi); return lab('act')+' — '+SHOPT[D.shops[bi][2]].n; }
  if(!M.on&&Math.hypot(pl.x-D.mission[0],pl.z-D.mission[1])<8) startMission(); return '';
}

// ---------- camera ----------
function updateCamera(dt){
  let tx, ty, tz, dist; const now = performance.now();
  if(mode==='car'){ const c = pl.car; tx = c.x; ty = c.y+1.3; tz = c.z; dist = camDist*1.7*(c.d.cam||1)+Math.abs(c.vf)*.06; }
  else if(mode==='air'){ const p = pl.plane; tx = p.x; ty = p.y+6; tz = p.z; dist = camDist*p.cfg.cm+p.cfg.ca; }
  else { tx = pl.x; ty = pl.y+1.55-pl.crouch*.5; tz = pl.z; dist = camDist; }
  if(mode!=='foot' && now-camMouse>2200){ const hd = mode==='car'?pl.car.h:pl.plane.yaw; camYaw += angDiff(hd+Math.PI,camYaw)*Math.min(1,dt*3); camPitch += ((mode==='air'?.16:.2)-camPitch)*Math.min(1,dt*2); }
  const cp = Math.cos(camPitch), sp = Math.sin(camPitch), dx = Math.sin(camYaw)*cp, dy = sp, dz = Math.cos(camYaw)*cp; let dd = dist;
  if(mode!=='air') for(let k=1;k<=14;k++){ const t = dist*k/14, x = tx+dx*t, z = tz+dz*t, y = ty+dy*t; if(y<hAt(x,z)+.5||(y<6&&!free(x,z))){ dd = Math.max(.9,t-.6); break; } }
  const px = tx+dx*dd, pz = tz+dz*dd; let py = ty+dy*dd; if(mode!=='air'){ if(inside(tx,tz)) py = Math.min(py,3.1); py = Math.max(py,hAt(px,pz)+.45); }
  const want = new THREE.Vector3(px,py,pz); if(cam.position.distanceTo(want)>60) cam.position.copy(want); else cam.position.lerp(want,Math.min(1,dt*(mode==='foot'?16:10)));
  if(shake>0){ cam.position.x += (Math.random()-.5)*shake*.6; cam.position.y += (Math.random()-.5)*shake*.4; cam.position.z += (Math.random()-.5)*shake*.6; }
  cam.lookAt(tx,ty,tz); const f = ST.fov+(mode==='car'?Math.min(14,Math.abs(pl.car.vf)*.22):0); if(Math.abs(cam.fov-f)>.05){ cam.fov += (f-cam.fov)*Math.min(1,dt*4); cam.updateProjectionMatrix(); }
}
// ---------- main game update ----------
function trafficUpdate(){
  let n = 0; for(let i=cars.length-1;i>=0;i--){ const c = cars[i]; if(c===pl.car) continue; if(c.dead||c.wt>14||((c.role==='traffic'||c.role==='police'||c.role==='military')&&Math.hypot(c.x-pl.x,c.z-pl.z)>560)){ if(c.wt>14&&c.role==='owned'){ const h = c.home, k = c.k; setTimeout(() => addCar(k,h[0],h[1],h[2],'owned',false),25000); } removeCar(c); continue; } if(c.role==='traffic') n++; }
  if(n<16&&Math.random()<.15){ const r = randRC(160,420); if(!cars.some(c => Math.hypot(c.x-r[0],c.z-r[1])<14)) { const tq = Math.random()<.18, cc = addCar(tq?'taxi':'bmwlow',r[0],r[1],r[2],'traffic',!tq); if(tq) cc.sign.material.color.setHex(0xffe060); } }
}
let lastM = '', hintUntil = 30; const hc = {}; const setT = (id,v) => { if(hc[id]!==v){ hc[id] = v; $(id).textContent = v; } }, setH = (id,v) => { if(hc[id]!==v){ hc[id] = v; $(id).innerHTML = v; } };
function hintText(){
  if(touchUI()&&useTouch()) return '';
  if(mode==='car') return lab('thr')+' газ, '+lab('brk')+' тормоз и задний ход, руль A/D или левый стик<br>'+lab('hand')+' ручник (дрифт), '+lab('act')+' выйти, '+lab('radio')+' радио, T такси, Shift нитро<br>'+lab('map')+' карта и метки, '+lab('pause')+' меню';
  if(mode==='air') return 'Газ: Shift/RT вверх, Ctrl/LT вниз. Взлёт: разгон, потом держи S (или стик на себя)<br>Посадка: сбрось газ, нос чуть вниз (W), A/D крен, Q/E руль, Пробел тормоз<br>'+lab('act')+' выйти (на земле), '+lab('map')+' карта';
  return 'WASD или левый стик, камера: мышь (зажми) или правый стик<br>'+lab('sprint')+' бег, '+lab('jump')+' прыжок, '+lab('crouch')+' присесть, '+lab('act')+' взаимодействие<br>Оружие '+lab('weapon')+', огонь '+lab('fire')+'. '+lab('map')+' карта и метки, '+lab('pause')+' меню';
}

// ---------- такси: вызовы пассажиров как в GTA San Andreas ----------
const isTaxi = c => !!c&&c.k==='taxi'; let lastImp = 0;
const TX = {on:false,state:'idle',ped:null,target:null,delay:0,timer:0,pay:0,dist:0,lx:0,lz:0,dmg:0,limit:0,meter:0,earned:0,nitro:100,exits:[],total:0,beacon:null};
try{ TX.total = +(localStorage.getItem('cd_tx_total')||0)||0; }catch(e){}
const TXL = ['Привет! Отвези меня, пожалуйста','Быстрее, я опаздываю!','Поехали, по дороге расскажу','Только без лихачества, ладно?','Давай по газам, жду не дождусь'];
function txBeaconAt(p){ if(!TX.beacon){ TX.beacon = new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.5,250,14,1,true),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.5,fog:false,side:THREE.DoubleSide})); S.add(TX.beacon); } TX.beacon.visible = !!p; if(p) TX.beacon.position.set(p[0],hAt(p[0],p[1])+125,p[1]); TX.target = p; }
function txWp(p){ wps = p?[[Math.round(p[0]),Math.round(p[1])]]:[]; syncWps(); }
function txSign(c,on){ if(c&&c.sign) c.sign.material.color.setHex(on?0xffe060:0x333333); }
function spawnExit(c){ const g = makeChar(Object.assign({},CHARS[1+((Math.random()*3)|0)],{shirt:(Math.random()*0xffffff)|0})); g.position.set(c.x+Math.cos(c.h)*2.4,c.y,c.z-Math.sin(c.h)*2.4); S.add(g); TX.exits.push({g,t:6,h:c.h+1.2,x:g.position.x,z:g.position.z,ph:0}); }
function taxiEnd(msg){ if(TX.ped){ S.remove(TX.ped); TX.ped = null; } TX.on = false; TX.state = 'idle'; txBeaconAt(null); txWp(null); if(pl.car) txSign(pl.car,false); if(msg) toast(msg); }
function taxiFail(msg){ if(TX.ped){ S.remove(TX.ped); TX.ped = null; } if(TX.state==='ride'&&pl.car) spawnExit(pl.car); TX.state = 'search'; TX.delay = 4; txBeaconAt(null); txWp(null); toast(msg); }
function taxiToggle(){
  if(mode!=='car'||!isTaxi(pl.car)){ toast('Сядь в такси, чтобы начать смену'); return; }
  if(TX.on){ taxiEnd('Смена закончена. Заработано $'+TX.earned); return; }
  if(wanted>0){ toast('Пока в розыске, пассажиры не сядут'); return; }
  if(M.on){ toast('Сначала закончи миссию'); return; }
  TX.on = true; TX.state = 'search'; TX.delay = 1.5; TX.earned = 0; txSign(pl.car,true); toast('Смена такси началась. Ищем пассажира…');
}
function spawnFare(){
  for(let t=0;t<30;t++){ const r = randRC(150,520), sd = t%2?1:-1; let x = r[0]+Math.cos(r[2])*6.5*sd, z = r[1]-Math.sin(r[2])*6.5*sd; if(!free(x,z)||isWater(x,z)||inside(x,z)){ x = r[0]; z = r[1]; if(!free(x,z)) continue; }
    const g = makeChar(Object.assign({},CHARS[1+((Math.random()*3)|0)],{shirt:(Math.random()*0xffffff)|0,pants:(Math.random()*0x666666)|0})); g.position.set(x,hAt(x,z),z); g.userData.up = 1; S.add(g); TX.ped = g; txBeaconAt([x,z]); txWp([x,z]); TX.state = 'pickup'; TX.timer = 170; TX.dmg = 0; toast('Вызов! Пассажир ждёт, метка на карте'); return; }
  TX.delay = 3;
}
function taxiUpdate(dt,imp){
  TX.exits.forEach(e => { e.t -= dt; e.x += Math.sin(e.h)*1.4*dt; e.z += Math.cos(e.h)*1.4*dt; e.ph += dt*7; e.g.position.set(e.x,hAt(e.x,e.z),e.z); e.g.rotation.y = e.h; animChar(e.g,e.ph,.55,0,false,false); if(e.t<=0) S.remove(e.g); }); TX.exits = TX.exits.filter(e => e.t>0);
  const c = pl.car; if(c&&isTaxi(c)) txSign(c,TX.on);
  if(!TX.on) return;
  if(mode!=='car'||!isTaxi(c)){ if(TX.state==='ride') taxiFail('Ты бросил пассажира, оплаты не будет'); taxiEnd('Смена закончена. Заработано $'+TX.earned); return; }
  if(wanted>0){ taxiEnd('Полиция! Смена закончена, пассажир сбежал'); return; }
  const spd = Math.abs(c.vf);
  if(TX.state==='search'){ TX.delay -= dt; if(TX.delay<=0) spawnFare(); }
  else if(TX.state==='pickup'){ TX.timer -= dt; const p = TX.target; if(TX.ped){ TX.ped.userData.up = 1; animChar(TX.ped,0,0,0,false,false); }
    if(TX.timer<=0){ taxiFail('Пассажир не дождался и ушёл'); return; }
    if(Math.hypot(c.x-p[0],c.z-p[1])<14&&spd<7){ if(TX.ped){ S.remove(TX.ped); TX.ped = null; }
      const d = randRC(450,1700), L = Math.hypot(d[0]-c.x,d[1]-c.z); TX.pay = Math.round(25+L*.11); TX.limit = L/11+40; TX.timer = TX.limit; TX.dist = 0; TX.lx = c.x; TX.lz = c.z; TX.dmg = 0; TX.state = 'ride'; txBeaconAt([d[0],d[1]]); txWp([d[0],d[1]]);
      toast('Пассажир: «'+TXL[(Math.random()*TXL.length)|0]+'»'); sfx('cash'); } }
  else if(TX.state==='ride'){ TX.timer -= dt; TX.dist += Math.hypot(c.x-TX.lx,c.z-TX.lz); TX.lx = c.x; TX.lz = c.z; TX.meter = Math.round(Math.min(TX.pay,TX.pay*.3+TX.dist*.11));
    if(imp>5){ TX.dmg += imp; if(imp>8) toast('Пассажир: «Осторожнее!»'); if(TX.dmg>45){ const part = Math.round(TX.meter*.3); cash += part; taxiFail('Пассажир вышел: слишком жёстко. Заплатил $'+part); return; } }
    if(TX.timer<=0){ taxiFail('Время вышло, пассажир ушёл без оплаты'); return; }
    const p = TX.target; if(Math.hypot(c.x-p[0],c.z-p[1])<16&&spd<7){ const left = clamp(TX.timer/TX.limit,0,1), tip = Math.round(TX.pay*.6*left*clamp(1-TX.dmg/45,0,1)), tot = TX.pay+tip; cash += tot; TX.earned += tot; TX.total++; try{ localStorage.setItem('cd_tx_total',TX.total); }catch(e){}
      spawnExit(c); sfx('cash'); toast('Поездка завершена: $'+TX.pay+' и чаевые $'+tip);
      if(TX.total===10) setTimeout(() => toast('10 поездок: открыто нитро! Зажми Shift или LB в такси'),2600); if(TX.total===25){ cash += 2000; setTimeout(() => toast('25 поездок: премия $2000!'),2600); }
      TX.state = 'search'; TX.delay = 3; txBeaconAt(null); txWp(null); } }
}
const taxiHud = () => { const c = pl.car; if(mode!=='car'||!isTaxi(c)) return ''; const nit = TX.total>=10?' | Нитро '+Math.round(TX.nitro)+'%':'';
  if(!TX.on) return 'Такси: нажми T (X, □ или кнопка «Смена»), чтобы начать смену. Поездок: '+TX.total+nit;
  const base = 'Смена: $'+TX.earned+' | поездок '+TX.total+nit+'<br>';
  if(TX.state==='search') return base+'Ищем пассажира…';
  if(TX.state==='pickup') return base+'Подбери пассажира: '+Math.round(Math.hypot(pl.x-TX.target[0],pl.z-TX.target[1]))+' м, осталось '+Math.ceil(TX.timer)+' с';
  return base+'Везём: счётчик $'+TX.meter+', до цели '+Math.round(Math.hypot(pl.x-TX.target[0],pl.z-TX.target[1]))+' м, время '+Math.ceil(TX.timer)+' с'; };
function play(I,dt){
  boost = Math.max(0,boost-dt); fireT -= dt; let prompt = ''; pl.dmgT += dt; if(pl.dmgT>8&&pl.hp<100) pl.hp = Math.min(100,pl.hp+3*dt); zoneUpdate(); if(I.taxi) taxiToggle();
  if(mode==='foot'){ footStep(I,dt); prompt = footInteract(I); }
  else if(mode==='car'){ const c = pl.car; if(I.radio) radioNext(); c.nit = TX.total>=10&&isTaxi(c)&&I.sprint&&TX.nitro>2; TX.nitro = c.nit?Math.max(0,TX.nitro-40*dt):Math.min(100,TX.nitro+10*dt); const imp = carStep(c,dt,I.thr,I.brk,I.mx,I.hand); if(imp>8) sfx('crash'); if(c.d.tank) tankFire(c,I,dt); if(c.wt>1) ejectWater(); lastImp = imp; pl.x = c.x; pl.y = c.y; pl.z = c.z; pl.vx = c.vx; pl.vz = c.vz; if(Math.abs(c.vf)<5){ prompt = lab('act')+' — выйти из машины'; if(I.act) exitCar(); } }
  else { const p = pl.plane; pl.x = p.x; pl.y = p.y; pl.z = p.z; if(flyStep(p,I,dt)){ sfx('crash'); toast('Авария! Самолёт разбит'); crime(2); resetPlane(p); pl.plane = null; mode = 'foot'; pl.x = p.x+22; pl.z = p.z; pl.y = hAt(pl.x,pl.z); pl.g.visible = true; } else if(p.gnd&&p.spd<6){ prompt = lab('act')+' — выйти'; if(I.act) exitPlane(); } else if(!p.gnd&&p.thr<.5&&p.y-hAt(p.x,p.z)<120) prompt = 'Посадка: нос чуть вниз (W), у земли отпусти, Пробел тормоз'; }
  taxiUpdate(dt,lastImp); lastImp = 0; const tgt = mode==='air'&&pl.plane?[pl.plane.x,pl.plane.z]:[pl.x,pl.z], fl = Math.floor(clock*6)%2;
  cars.forEach(c => { if(c===pl.car) return; if(c.role==='traffic') aiDrive(c,dt,0,0,false); else if(c.role==='police'||c.role==='military'){ aiDrive(c,dt,tgt[0],tgt[1],true); if(c.role==='military') enemyFire(c,dt); } else if(Math.abs(c.vx)+Math.abs(c.vz)>.05||c.wt>0||isWater(c.x,c.z)) carStep(c,dt,0,0,0,0);
    if(c.sir.length) c.sir.forEach((m,i) => m.color.setHex(c.role==='police'?(fl===i?0xff1020:0x1030ff):0x220808)); });
  carPairs();
  cars.forEach(c => { if(Math.abs(c.vx)+Math.abs(c.vz)<3.5) return; peds.forEach(p => { if(p.down) return; const dx = p.x-c.x, dz = p.z-c.z; if(dx*dx+dz*dz<3){ pedHit(p,c.vx,c.vz); sfx('crash'); if(c===pl.car){ crime(1); if(TX.state==='ride') TX.dmg += 12; } } }); });
  chaseT -= dt; if(wanted&&chaseT<=0){ const cc = nearRoadCell(gCell(tgt[0],tgt[1])); chaseD = cc>=0?bfsField(cc):null; chaseT = 1.2; }
  trafficUpdate(); updatePeds(dt); updateKeepers(); policeUpdate(dt);
  tracers.forEach(t => { if(t.life>0){ t.life -= dt; if(t.life<=0) t.line.visible = false; } });
  if(M.on){ M.time -= dt; const p = M.cps[M.cur]; if(M.time<=0) endMission('Время вышло! Доставлено: '+M.score);
    else if(p&&Math.hypot(pl.x-p[0],pl.z-p[1])<18){ M.score++; cash += 150; M.time += 60; M.cur++; sfx('cash'); if(M.score===2) crime(2); if(M.cur>=M.cps.length){ cash += 1500; endMission('Миссия выполнена! +$1500'); } else moveBeacon(); }
    if(M.on) setT('mis','Миссия: '+M.score+'/'+M.cps.length+', время '+Math.ceil(M.time)+' с'); } else setT('mis','');
  if(beacon) beacon.rotation.y += dt; if(mBeacon) mBeacon.rotation.y -= dt;
  updateCamera(dt); sky.position.copy(cam.position);
  // GPS
  gpsT -= dt; if(wps.length&&gpsT<=0){ gpsRoute(); gpsT = 1.2; }
  const w = wps[wps.length-1]; $('gps').hidden = !w; if(w){ let t = w; for(const r of route){ if(Math.hypot(r[0]-pl.x,r[1]-pl.z)>45){ t = r; break; } }
    const tx = t[0]-pl.x, tz = t[1]-pl.z, a = Math.atan2(tx*Math.cos(camYaw)-tz*Math.sin(camYaw),-(tx*Math.sin(camYaw)+tz*Math.cos(camYaw))); $('gpsa').style.transform = 'rotate('+a+'rad)'; setT('gpst',Math.round(Math.hypot(w[0]-pl.x,w[1]-pl.z))+' м'); }
  // HUD
  setT('cash','$'+cash); setT('hp',(pl.hp<100||zoneOn)?'Здоровье: '+Math.round(pl.hp):''); setT('wanted',wanted?'★'.repeat(wanted)+'☆'.repeat(5-wanted):''); setT('ammo',curW&&mode==='foot'?WEAP[curW].n+': '+ammo:'');
  const pr = $('prompt'); if(hc.pr!==prompt){ hc.pr = prompt; pr.style.display = prompt?'block':'none'; pr.textContent = prompt; }
  const dr = mode!=='foot'; $('speed').hidden = !dr; if(dr){ const v = mode==='car'?Math.abs(pl.car.vf):pl.plane.spd; setT('kmh',Math.round(v*3.6)); setT('alt',mode==='air'?'Высота '+Math.round(pl.plane.y-hAt(pl.plane.x,pl.plane.z))+' м, газ '+Math.round(pl.plane.thr*100)+'%':''); }
  setT('radio',mode==='car'?('♪ '+(rIdx>=0?D.radio[rIdx].name:'радио выкл')+' ['+lab('radio')+']'):'');
  if(mode!==lastM){ lastM = mode; hintUntil = clock+14; } setH('hint',hintText()); setH('tx',taxiHud()); setT('onl',MP.on?('Онлайн: '+(1+Object.keys(MP.remote).length)):''); const ho = clock<hintUntil?'.85':'0'; if(hc.ho!==ho){ hc.ho = ho; $('hint').style.opacity = ho; }
  fxUpdate(dt); updateTags(); mpSend(dt); updateRemotes(dt);
  ['foot','car','air'].forEach(m => document.body.classList.toggle('m-'+m,mode===m)); drawMini();
}
// ---------- shop tags ----------
const tags = []; let tagTex = [];
function initTags(){
  tagTex = SHOPT.map(t => { const c = document.createElement('canvas'); c.width = 256; c.height = 72; const g = c.getContext('2d'); g.fillStyle = t.c; g.fillRect(0,0,256,72); g.fillStyle = '#1a0b2e'; g.font = 'bold 38px Trebuchet MS,Verdana,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.n,128,38); const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; return tx; });
  for(let i=0;i<12;i++){ const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tagTex[0],transparent:true,toneMapped:false})); sp.scale.set(8,2.25,1); sp.visible = false; S.add(sp); tags.push(sp); }
}
function updateTags(){
  const near = []; for(const s of D.shops){ const d = Math.hypot(s[0]-pl.x,s[1]-pl.z); if(d<170) near.push([d,s]); } near.sort((a,b) => a[0]-b[0]);
  tags.forEach((sp,i) => { const n = near[i]; if(!n){ sp.visible = false; return; } sp.visible = true; sp.material.map = tagTex[n[1][2]]; sp.position.set(n[1][0],hAt(n[1][0],n[1][1])+4.6,n[1][1]); });
}
// ---------- button layout editor ----------
const lkey = el => el.id==='stick'?'stick':el.dataset.t+'|'+(el.dataset.m||''), lels = () => [...document.querySelectorAll('#tbtn [data-t], #stick')];
function applyLayout(){
  lels().forEach(el => { if(el.dataset.def===undefined) el.dataset.def = el.getAttribute('style')||''; const L = ST.layout&&ST.layout[lkey(el)], sc = ST.btnScale||1, d = el.dataset.def;
    if(L){ el.setAttribute('style',''); el.style.left = (L[0]*100)+'%'; el.style.top = (L[1]*100)+'%'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.transformOrigin = 'left top'; }
    else { el.setAttribute('style',d); el.style.transformOrigin = el.id==='stick'?'left bottom':(d.includes('right')?'right ':'left ')+(d.includes('bottom')?'bottom':'top'); }
    el.style.transform = sc===1?'':'scale('+sc+')'; });
}
let drag = null;
function initDrag(){
  lels().forEach(el => {
    el.addEventListener('pointerdown', e => { if(!editOpen) return; e.preventDefault(); const r = el.getBoundingClientRect(); drag = {el,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,h:r.height}; el.setPointerCapture(e.pointerId); }, true);
    el.addEventListener('pointermove', e => { if(!drag||drag.el!==el) return; const x = clamp(e.clientX-drag.dx,0,innerWidth-drag.w), y = clamp(e.clientY-drag.dy,0,innerHeight-drag.h); ST.layout = ST.layout||{}; ST.layout[lkey(el)] = [x/innerWidth,y/innerHeight];
      el.style.left = (x/innerWidth*100)+'%'; el.style.top = (y/innerHeight*100)+'%'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.transformOrigin = 'left top'; });
    const end = () => { if(drag&&drag.el===el){ drag = null; saveST(); } }; el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end); });
}
function setEditMode(m){ editMode = m; ['foot','car','air'].forEach(x => document.body.classList.toggle('m-'+x,x===m)); document.querySelectorAll('#etabs button').forEach(b => b.classList.toggle('sel',b.dataset.e===m)); }
function openEdit(){ editOpen = true; $('menu').style.display = 'none'; $('ebar').hidden = false; document.body.classList.add('edit','touch'); $('e-size').value = ST.btnScale||1; setEditMode(editMode); }
function closeEdit(){ editOpen = false; $('ebar').hidden = true; document.body.classList.remove('edit'); document.body.classList.toggle('touch',touchUI()); ['foot','car','air'].forEach(x => document.body.classList.remove('m-'+x)); $('menu').style.display = 'grid'; showPanel('p-set'); }
function resetLayout(){ ST.layout = {}; saveST(); applyLayout(); toast('Раскладка кнопок сброшена'); }
$('bLayout').onclick = openEdit; $('bLayoutReset').onclick = resetLayout; $('eReset').onclick = resetLayout; $('eDone').onclick = closeEdit;
document.querySelectorAll('#etabs button').forEach(b => { b.onclick = () => setEditMode(b.dataset.e); });
$('e-size').oninput = () => { ST.btnScale = parseFloat($('e-size').value); saveST(); applyLayout(); };
$('s-bsize').value = ST.btnScale||1; $('s-bsize').oninput = $('s-bsize').onchange = () => { ST.btnScale = parseFloat($('s-bsize').value); saveST(); applyLayout(); };
// ---------- menu ----------
let nav = 0, navT = 0;
function showPanel(id){ ['p-main','p-char','p-set','p-exit','p-online'].forEach(p => $(p).hidden = p!==id); nav = 0; }
function setMenu(open){ menuOpen = open; $('menu').style.display = open?'grid':'none'; if(open){ $('bPlay').textContent = started?'Продолжить':'Одиночная игра'; showPanel('p-main'); } }
function buildMenu(){
  $('chars').innerHTML = ''; CHARS.forEach((c,i) => { const b = document.createElement('button'); b.textContent = c.n; b.className = i===ST.char?'sel':''; b.onclick = () => { ST.char = i; saveST(); $('cn').textContent = c.n; S.remove(pl.g); pl.g = makeChar(c); pl.g.position.set(pl.x,pl.y,pl.z); S.add(pl.g); buildMenu(); showPanel('p-char'); }; $('chars').appendChild(b); });
  [['master','n'],['radio','n'],['quality','n'],['view','n'],['fov','n'],['sens','n'],['invert','b'],['minimap','b'],['ctrl','s']].forEach(([k,t]) => { const e = $('s-'+k); if(t==='b') e.checked = ST[k]; else e.value = ST[k]; e.onchange = e.oninput = () => { ST[k] = t==='b'?e.checked:t==='s'?e.value:parseFloat(e.value); saveST(); applyGfx(); setRadioVol(); }; });
}
$('bPlay').onclick = () => { started = true; setMenu(false); ac(); };
$('bChar').onclick = () => showPanel('p-char'); $('bSet').onclick = () => showPanel('p-set'); $('bExit').onclick = () => { showPanel('p-exit'); try{ window.close(); }catch(e){} };
$('bChB').onclick = $('bSetB').onclick = $('bExB').onclick = () => showPanel('p-main');
function menuPad(I,dt,root){
  if(!root||(document.activeElement&&document.activeElement.tagName==='INPUT'&&document.activeElement.type==='text')) return; const vis = [...root.querySelectorAll('button:not(:disabled),input,select')]; if(!vis.length) return; const P = I.nav; navT -= dt; nav = clamp(nav,0,vis.length-1);
  document.querySelectorAll('.f').forEach(e => e.classList.remove('f')); const cur = vis[nav]; (cur.closest('.row')||cur).classList.add('f');
  if(navT<=0&&(P.up||P.down)){ nav = clamp(nav+(P.down?1:-1),0,vis.length-1); navT = .18; }
  if(navT<=0&&(P.left||P.right)){ const s = P.right?1:-1; if(cur.type==='range'){ cur.value = clamp(+cur.value+s*+cur.step,+cur.min,+cur.max); cur.oninput(); navT = .1; } else if(cur.tagName==='SELECT'){ cur.selectedIndex = clamp(cur.selectedIndex+s,0,cur.options.length-1); cur.onchange(); navT = .25; } }
  if(P.ok){ if(cur.type==='checkbox'){ cur.checked = !cur.checked; cur.onchange(); } else if(cur.click) cur.click(); }
  if(P.back&&root.id!=='p-main'&&root.id!=='p-shop') showPanel('p-main');
}
function menuCam(){ const a = clock*.12, y = hAt(pl.x,pl.z); cam.position.set(pl.x+Math.sin(a)*13,y+4.5,pl.z+Math.cos(a)*13); cam.lookAt(pl.x,y+1.2,pl.z); sky.position.copy(cam.position); }
// ---------- boot ----------
async function init(){
  $('bPlay').disabled = true; $('bPlay').textContent = 'Загрузка города…'; applyGfx(); document.body.classList.toggle('touch',touchUI()); await new Promise(r => setTimeout(r,30));
  const buf = await gunzip(b64(D.blob)); FL = new Uint8Array(await gunzip(b64(D.flags))); HG = new Uint16Array(await gunzip(b64(D.hgt))); BH = new Uint8Array(await gunzip(b64(D.bh)));
  const tc = {}, ld = new THREE.TextureLoader(), getTex = i => tc[i] || (tc[i] = (() => { const t = ld.load(D.imgs[i]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; })());
  for(const m of D.meta){ addPrim(m,buf,getTex); await new Promise(r => setTimeout(r,0)); }
  const mb = await gunzip(b64(D.mblob)); D.models.forEach(m => models[m.name] = buildModel(m,mb)); try{ await loadSkin(); }catch(e){ console.error(e); SKIN = null; } buildWater();
  buildGps(); initFx(); initEx(); initTags(); (D.planes||[]).forEach(p => addPlane(p,'plane')); (D.fighters||[]).forEach(p => addPlane(p,'fighter')); (D.tanks||[]).forEach(p => addCar('tank',p[0],p[1],p[2],'owned',false));
  ['mclaren','porsche','bmw','police'].forEach((k,i) => { const p = D.park[i]; if(p){ const c = addCar(k,p[0],p[1],p[2],'owned',false); c.sir.forEach(m => m.color.setHex(0x220808)); } });
  (D.taxipark||[]).forEach(p => addCar('taxi',p[0],p[1],p[2],'owned',false));
  const p0 = D.park[0], side = [3,-3,0].find(o => free(p0[0]+Math.cos(p0[2])*o,p0[1]-Math.sin(p0[2])*o)); pl.x = p0[0]+Math.cos(p0[2])*(side||0); pl.z = p0[1]-Math.sin(p0[2])*(side||0); pl.y = hAt(pl.x,pl.z); pl.h = p0[2]; camYaw = p0[2]+Math.PI;
  pl.g = makeChar(CHARS[ST.char]); pl.g.position.set(pl.x,pl.y,pl.z); S.add(pl.g);
  mBeacon = new THREE.Mesh(new THREE.CylinderGeometry(4,4,300,16,1,true),new THREE.MeshBasicMaterial({color:0xffe14f,transparent:true,opacity:.45,side:THREE.DoubleSide,fog:false})); mBeacon.position.set(D.mission[0],hAt(D.mission[0],D.mission[1])+150,D.mission[1]); S.add(mBeacon);
  beacon = new THREE.Mesh(new THREE.CylinderGeometry(6,6,300,16,1,true),new THREE.MeshBasicMaterial({color:0x4ff0e6,transparent:true,opacity:.45,side:THREE.DoubleSide,fog:false})); beacon.visible = false; S.add(beacon);
  for(let i=0;i<30;i++) addPed(); updateKeepers(); syncWps(); $('cn').textContent = CHARS[ST.char].n; buildMenu(); setRadioVol(); initDrag(); applyLayout();
  $('bPlay').disabled = false; setMenu(true); last = performance.now(); requestAnimationFrame(tick);
}
function tick(now){
  requestAnimationFrame(tick); const dt = Math.min((now-last)/1000,0.05); last = now; clock += dt; let I = null;
  try{
    I = readInput(dt);
    if(I.map&&started&&!menuOpen&&!shopOpen) toggleMap(!mapOpen);
    if(mapOpen&&(I.pause||I.nav.back)){ toggleMap(false); I.pause = false; }
    if(shopOpen&&(I.pause||I.nav.back)){ closeShop(); I.pause = false; }
    if(editOpen&&I.pause){ closeEdit(); I.pause = false; }
    if(I.pause){ if(menuOpen){ if($('p-main').hidden) showPanel('p-main'); else if(started) setMenu(false); } else setMenu(true); }
    if(menuOpen){ if(!editOpen) menuPad(I,dt,document.querySelector('#menu .panel:not([hidden])')); menuCam(); }
    else if(shopOpen){ menuPad(I,dt,$('p-shop')); }
    else if(mapOpen) mapStep(I,dt);
    else play(I,dt);
  }catch(err){ console.error(err); }
  for(const k in once) delete once[k]; for(const k in tOnce) delete tOnce[k]; clickFire = false;
  try{ R.render(S,cam); }catch(err){ console.error(err); }
}
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- skinned character (survivor) ----------
let SKIN = null;
async function loadSkin(){
  const C = D.char, buf = await gunzip(b64(C.blob)), sx = [0,1,2].map(k => (C.mx[k]-C.mn[k])/65535);
  const mk = (g,skinned) => {
    const n = g.n, q = new Uint16Array(buf,g.p,n*3), P = new Float32Array(n*3), nm = new Int8Array(buf,g.nm,n*3), N = new Float32Array(n*3), uq = new Uint16Array(buf,g.u,n*2), U = new Float32Array(n*2);
    for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ P[i*3+k] = C.mn[k]+q[i*3+k]*sx[k]; N[i*3+k] = nm[i*3+k]/127; } U[i*2] = g.ul[0]+uq[i*2]/65535*g.us[0]; U[i*2+1] = g.ul[1]+uq[i*2+1]/65535*g.us[1]; }
    const d = new Int32Array(buf,g.i,g.ni), I = new Uint32Array(g.ni); let a = 0; for(let i=0;i<g.ni;i++){ a += d[i]; I[i] = a; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); geo.setAttribute('uv',new THREE.BufferAttribute(U,2)); geo.setIndex(new THREE.BufferAttribute(I,1));
    const jj = new Uint8Array(buf,g.j,n*4), ww = new Uint8Array(buf,g.w,n*4), SI = new Uint16Array(n*4), SW = new Float32Array(n*4); for(let i=0;i<n*4;i++){ SI[i] = jj[i]; SW[i] = ww[i]/255; }
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4)); geo.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4)); return geo;
  };
  const ld = new THREE.TextureLoader(), tx = s => { const t = ld.load('data:image/jpeg;base64,'+s); t.encoding = THREE.sRGBEncoding; t.flipY = false; t.anisotropy = 8; return t; };
  SKIN = {C,body:mk(C.body),eyes:mk(C.eyes),tb:tx(C.tex[0]),te:tx(C.tex[1]),ibm:C.ibm.map(a => new THREE.Matrix4().fromArray(a)),root:new THREE.Matrix4().fromArray(C.rootWorld)};
}
const AXL = new THREE.Vector3(-1,0,0), AXF = new THREE.Vector3(0,0,1);
const qa = (ax,ang) => new THREE.Quaternion().setFromAxisAngle(ax,ang);
function makeSkinChar(){
  const C = SKIN.C, g = new THREE.Group(), u = g.userData; u.skin = true; const body = new THREE.Group(); g.add(body); u.body = body;
  const model = new THREE.Group(); model.scale.setScalar(.9); model.rotation.y = -Math.atan2(C.fw[0],C.fw[2]); body.add(model);
  const rg = new THREE.Group(); rg.matrixAutoUpdate = false; rg.matrix.copy(SKIN.root); model.add(rg);
  const bones = C.bones.map(b => { const bn = new THREE.Bone(); bn.name = b.n; bn.position.fromArray(b.t); bn.quaternion.fromArray(b.r); bn.scale.fromArray(b.s); return bn; });
  C.bones.forEach((b,i) => { if(b.p>=0) bones[b.p].add(bones[i]); else rg.add(bones[i]); });
  const skel = new THREE.Skeleton(bones,SKIN.ibm);
  const m1 = new THREE.SkinnedMesh(SKIN.body,new THREE.MeshStandardMaterial({map:SKIN.tb,roughness:.9,metalness:0,skinning:true})), m2 = new THREE.SkinnedMesh(SKIN.eyes,new THREE.MeshStandardMaterial({map:SKIN.te,roughness:.3,metalness:0,skinning:true}));
  [m1,m2].forEach(m => { m.frustumCulled = false; model.add(m); });
  g.updateMatrixWorld(true); m1.bind(skel,new THREE.Matrix4()); m2.bind(skel,new THREE.Matrix4());
  u.bones = bones; u.names = C.bones.map(b => b.n); u.par = C.bones.map(b => b.p); u.idx = {}; u.names.forEach((n,i) => u.idx[n] = i);
  u.restLocal = bones.map(b => b.quaternion.clone()); u.restQ = bones.map(b => b.getWorldQuaternion(new THREE.Quaternion())); u.curQ = bones.map(() => new THREE.Quaternion());
  const rq = new THREE.Quaternion(), rp = new THREE.Vector3(), rs = new THREE.Vector3(); SKIN.root.decompose(rp,rq,rs); u.rootQ = rq.clone(); u.up = 0;
  { const wpos = n => new THREE.Vector3().setFromMatrixPosition(bones[u.idx[n]].matrixWorld), mkDown = (a,f,side) => new THREE.Quaternion().setFromUnitVectors(wpos(f).sub(wpos(a)).normalize(),new THREE.Vector3(side*.1,-1,.02).normalize()); u.armDown = {L:mkDown('LeftArm','LeftForeArm',1),R:mkDown('RightArm','RightForeArm',-1)}; }
  const gun = new THREE.Mesh(GEO.gun,lm(0x222222)); gun.position.set(.16,1.3,.45); gun.scale.set(1.2,1.2,1.4); gun.visible = false; body.add(gun); u.gun = gun; u.sw = 0;
  animSkin(g,0,0,0,false,false); return g;
}
function animSkin(g,ph,amp,crouch,aim,swim){
  const u = g.userData, s = Math.sin(ph)*amp*.9, c = crouch||0, d = {}, qL = (a) => qa(AXL,a), lean = qL(.22*c+(swim?0:amp*.08));
  const thigh = (side,sw) => qL(sw+c*1.0), knee = (sw) => qL(-(Math.max(0,sw)*amp*1.3+1.9*c));
  const leg = (nameU,nameL,sw,kv) => { const t = thigh(0,sw); d[nameU] = t; d[nameL] = qL(-(kv+1.9*c)).multiply(t); };
  if(swim){ const k = Math.sin(ph*1.5)*.45; leg('LeftUpLeg','LeftLeg',k,Math.max(0,-k)*.6); leg('RightUpLeg','RightLeg',-k,Math.max(0,k)*.6); }
  else { const cc = Math.cos(ph); leg('LeftUpLeg','LeftLeg',s,Math.max(0,cc)*amp*1.05); leg('RightUpLeg','RightLeg',-s,Math.max(0,-cc)*amp*1.05); }
  const arm = (nu,nl,sideSign,sw,elb,full) => { const down = sideSign>0?u.armDown.L:u.armDown.R; const a1 = lean.clone().multiply(qL(sw)).multiply(down); d[nu] = a1; d[nl] = qL(elb).multiply(a1); };
  if(u.up>0){ arm('LeftArm','LeftForeArm',1,2.9,.3); arm('RightArm','RightForeArm',-1,2.9,.3); }
  else if(swim){ const a = Math.sin(ph*.9)*.7; arm('LeftArm','LeftForeArm',1,2.5+a,.1); arm('RightArm','RightForeArm',-1,2.5-a,.1); }
  else if(aim){ arm('RightArm','RightForeArm',-1,1.5,.15); arm('LeftArm','LeftForeArm',1,1.15,.55); }
  else { arm('LeftArm','LeftForeArm',1,-s*.8,.25+Math.max(0,s)*.5); arm('RightArm','RightForeArm',-1,s*.8,.25+Math.max(0,-s)*.5); }
  d.Spine = lean; d.Spine1 = lean.clone(); d.Spine2 = lean.clone();
  const B = u.bones, n = B.length, cur = u.curQ;
  for(let i=0;i<n;i++){ const p = u.par[i], D = d[u.names[i]]; let W; if(D && (u.names[i]!=='Spine1'&&u.names[i]!=='Spine2')) W = D.clone().multiply(u.restQ[i]); else W = p>=0?cur[p].clone().multiply(u.restLocal[i]):u.restQ[i].clone(); cur[i] = W; const pq = p>=0?cur[p]:u.rootQ; B[i].quaternion.copy(pq.clone().invert().multiply(W)); }
  u.body.position.y = swim?.55:-.3*c; u.body.rotation.x = swim?1.25:0; u.gun.visible = !!aim&&!swim;
}
// ---------- online (WebRTC via PeerJS) ----------
const MP = {on:false,host:false,peer:null,conns:{},ws:null,id:'',remote:{},t:0,stop:false,busy:false};
const LOBBY_ID = 'cdrive-world-v1';
const mpStatus = t => { $('onl-st').textContent = t; };
function loadPeer(){
  const urls = ['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'];
  const one = u => new Promise((res,rej) => { const s = document.createElement('script'); s.src = u; s.onload = () => res(); s.onerror = () => rej(new Error('load')); document.head.appendChild(s); setTimeout(() => rej(new Error('timeout')),8000); });
  return (async () => { if(window.Peer) return; for(const u of urls){ try{ await one(u); if(window.Peer) return; }catch(e){} } throw new Error('Сетевая библиотека не загрузилась. Онлайн работает на сайте Netlify.'); })();
}
const TURN = {username:'openrelayproject',credential:'openrelayproject'};
const ICE = {config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},Object.assign({urls:'turn:openrelay.metered.ca:80'},TURN),Object.assign({urls:'turn:openrelay.metered.ca:443'},TURN),Object.assign({urls:'turn:openrelay.metered.ca:443?transport=tcp'},TURN)]}};
const myName = () => ($('onl-name').value||'Игрок').slice(0,14);
const srvUrl = () => ($('onl-srv').value||window.CD_SERVER||'').trim();
function killPeer(){ if(MP.peer){ const p = MP.peer; MP.peer = null; try{ p.destroy(); }catch(e){} } MP.conns = {}; }
function mpFail(e){ MP.busy = false; mpStatus((e&&e.message)||'Не удалось подключиться'); killPeer(); }
function mpLeave(){ MP.stop = true; for(const id in MP.remote) dropRemote(id); MP.on = false; MP.busy = false; if(MP.ws){ const w = MP.ws; MP.ws = null; try{ w.close(); }catch(e){} } killPeer(); mpStatus(MP.wasOn?'Отключено':''); MP.wasOn = false; }
function mpRetry(){ if(MP.stop) return; for(const id in MP.remote) dropRemote(id); MP.on = false; killPeer(); setTimeout(() => { if(!MP.stop) mpConnect(); },600+Math.random()*2400); }
function startOnline(){ MP.on = true; MP.wasOn = true; started = true; setMenu(false); mpStatus('Вы в онлайн-мире'); toast('Онлайн: друзья подключаются автоматически'); ac(); }
async function wsStart(url){
  try{ MP.busy = true; mpStatus('Подключаюсь к серверу…'); MP.host = false; MP.id = 'p'+Math.random().toString(36).slice(2,9); try{ localStorage.setItem('cd_srv',url); }catch(e){}
    const ws = await new Promise((res,rej) => { let w; try{ w = new WebSocket(url); }catch(e){ return rej(new Error('Неверный адрес сервера')); } const to = setTimeout(() => { try{ w.close(); }catch(e){} rej(new Error('Сервер не отвечает')); },12000);
      w.onopen = () => w.send(JSON.stringify({t:'join',id:MP.id}));
      w.onmessage = e => { let d; try{ d = JSON.parse(e.data); }catch(x){ return; } if(d.t==='joined'){ clearTimeout(to); res(w); } else if(d.t==='full'){ clearTimeout(to); rej(new Error('Сервер заполнен')); } else if(d.t==='s'){ d.at = performance.now(); upsertRemote(d); } else if(d.t==='left') dropRemote(d.id); };
      w.onerror = () => { clearTimeout(to); rej(new Error('Не удалось подключиться к серверу')); }; w.onclose = () => { if(MP.on){ toast('Связь с сервером потеряна'); mpLeave(); } }; });
    MP.ws = ws; MP.busy = false; startOnline();
  }catch(e){ MP.busy = false; mpStatus(e.message); }
}
async function mpConnect(){
  MP.stop = false; if(MP.busy||MP.on) return; MP.busy = true; const srv = srvUrl(); if(srv){ MP.busy = false; return wsStart(srv); }
  try{ mpStatus('Подключаюсь к онлайн-миру…'); await loadPeer(); }catch(e){ return mpFail(e); }
  const peer = new Peer(undefined,ICE); MP.peer = peer; let settled = false;
  const toNet = setTimeout(() => { if(!settled) mpFail(new Error('Сервер связи недоступен. Онлайн работает на сайте Netlify, а не в этом окне.')); },12000);
  peer.on('error',e => { if(settled) return; if(e.type==='peer-unavailable'){ settled = true; clearTimeout(toNet); becomeHost(); } else { clearTimeout(toNet); mpFail(new Error('Ошибка сети: '+e.type)); } });
  peer.on('open',id => { MP.id = id; const c = peer.connect(LOBBY_ID,{reliable:true}); const to = setTimeout(() => { if(!settled){ settled = true; clearTimeout(toNet); try{ c.close(); }catch(e){} becomeHost(); } },7000);
    c.on('open',() => { if(settled) return; settled = true; clearTimeout(toNet); clearTimeout(to); MP.busy = false; MP.host = false; MP.conns.host = c; startOnline(); });
    c.on('data',d => mpData(d,c)); c.on('close',() => { if(MP.on){ toast('Связь потеряна, переподключаюсь…'); mpRetry(); } }); c.on('error',() => {}); });
}
function becomeHost(){
  killPeer(); const peer = new Peer(LOBBY_ID,ICE); MP.peer = peer; MP.host = true; MP.id = 'host';
  peer.on('open',() => { MP.busy = false; startOnline(); });
  peer.on('connection',c => { c.on('open',() => { MP.conns[c.peer] = c; toast('Игрок подключился'); }); c.on('data',d => mpData(d,c)); c.on('close',() => { delete MP.conns[c.peer]; dropRemote(c.peer); }); });
  peer.on('error',e => { if(e.type==='unavailable-id'){ MP.busy = false; killPeer(); setTimeout(() => { if(!MP.stop) mpConnect(); },400+Math.random()*1200); } else mpFail(new Error('Ошибка сети: '+e.type)); });
}
function mpData(d,c){ if(!d||d.t!=='s') return; d.at = performance.now(); upsertRemote(d); if(MP.host){ for(const id in MP.conns){ if(MP.conns[id]!==c) try{ MP.conns[id].send(d); }catch(e){} } } }
function mpSend(dt){
  if(!MP.on) return; MP.t -= dt; if(MP.t>0) return; MP.t = .08; const s = {t:'s',id:MP.id,n:myName(),c:ST.char,m:mode,x:pl.x,y:pl.y,z:pl.z,h:pl.h,ph:pl.ph,cr:pl.crouch,sw:pl.swim?1:0,a:curW>0?1:0};
  if(mode==='car'){ s.k = pl.car.k; s.y = pl.car.y; s.h = pl.car.h; s.v = pl.car.vf; } if(mode==='air'){ s.k = pl.plane.key; s.h = pl.plane.yaw; s.p = pl.plane.pitch; s.r = pl.plane.roll; }
  if(MP.ws&&MP.ws.readyState===1) MP.ws.send(JSON.stringify(s));
  for(const id in MP.conns) try{ MP.conns[id].send(s); }catch(e){}
}
function nameSprite(t){ const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = 'bold 34px Trebuchet MS,Verdana,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0008'; g.fillRect(0,8,256,48); g.fillStyle = '#4ff0e6'; g.fillText(t,128,33);
  const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; const sp = new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,toneMapped:false})); sp.scale.set(4,1,1); sp.renderOrder = 9; return sp; }
function upsertRemote(d){
  let r = MP.remote[d.id]; if(!r){ r = MP.remote[d.id] = {id:d.id,mode:'',x:d.x,y:d.y,z:d.z,h:d.h,ph:0,g:null,tag:nameSprite(d.n||'Игрок')}; S.add(r.tag); }
  r.tx = d.x; r.ty = d.y; r.tz = d.z; r.th = d.h; r.d = d; r.at = d.at;
  const key = d.m+'|'+(d.m==='foot'?d.c:d.k); if(r.key!==key){ if(r.g) S.remove(r.g); r.key = key; r.mode = d.m;
    r.g = d.m==='foot'?makeChar(CHARS[d.c]||CHARS[0]):(models[d.k]?cloneModel(d.k,false):new THREE.Group()); S.add(r.g); }
}
function dropRemote(id){ const r = MP.remote[id]; if(!r) return; if(r.g) S.remove(r.g); if(r.tag) S.remove(r.tag); delete MP.remote[id]; }
function updateRemotes(dt){
  const now = performance.now(); for(const id in MP.remote){ const r = MP.remote[id]; if(now-r.at>6000){ dropRemote(id); continue; }
    const k = Math.min(1,dt*10), px = r.x, pz = r.z; r.x += (r.tx-r.x)*k; r.y += (r.ty-r.y)*k; r.z += (r.tz-r.z)*k; r.h += angDiff(r.th,r.h)*k; const sp = Math.hypot(r.x-px,r.z-pz)/Math.max(dt,.001);
    r.g.position.set(r.x,r.y,r.z); r.g.rotation.y = r.h; const d = r.d||{};
    if(r.mode==='foot'){ r.ph += dt*(sp>4?11:7.5)*(sp>.3?1:0); if(r.g.userData.gun) r.g.userData.gun.visible = !!d.a; animChar(r.g,r.ph,sp>.3?(sp>4?.95:.6):0,d.cr||0,!!d.a,!!d.sw); }
    else if(r.mode==='air'){ r.g.rotation.set(-(d.p||0),r.h,0,'YXZ'); }
    r.tag.position.set(r.x,r.y+(r.mode==='foot'?2.3:r.mode==='air'?9:3.2),r.z); }
}
$('bOnline').onclick = () => showPanel('p-online'); $('oBack').onclick = () => showPanel('p-main'); $('oPlay').onclick = mpConnect; $('oLeave').onclick = mpLeave;
$('onl-name').value = 'Игрок'+((Math.random()*90+10)|0); try{ $('onl-srv').value = localStorage.getItem('cd_srv')||''; }catch(e){}

function buildWater(){
  const cs = 12, nx = Math.ceil(MAPW/cs), nz = Math.ceil(MAPH/cs), P = [], I = [];
  for(let iz=0;iz<nz;iz++) for(let ix=0;ix<nx;ix++){ const x = D.ox+ix*cs, z = D.oz+iz*cs; if(!(flag(x+cs/2,z+cs/2)&8)||(flag(x+cs/2,z+cs/2)&2)) continue; if((flag(x+1,z+1)|flag(x+cs-1,z+cs-1)|flag(x+1,z+cs-1)|flag(x+cs-1,z+1))&2) continue; const b = P.length/3; P.push(x,-.25,z,x+cs,-.25,z,x+cs,-.25,z+cs,x,-.25,z+cs); I.push(b,b+2,b+1,b,b+3,b+2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x3aa0c8,transparent:true,opacity:.55,roughness:.15,metalness:.25,depthWrite:false,side:THREE.DoubleSide})); m.renderOrder = 2; m.frustumCulled = false; S.add(m);
}
init();

