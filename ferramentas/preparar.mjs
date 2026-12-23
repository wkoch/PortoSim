// Gera dados/cidade.js a partir do OpenStreetMap (Overpass) e do Microsoft Building Footprints.
// uso: node ferramentas/preparar.mjs osm.json predios.json dados/cidade.js
import fs from 'fs';
const [,, fOsm, fMs, fOut] = process.argv;
const el = JSON.parse(fs.readFileSync(fOsm)).elements, ms = JSON.parse(fs.readFileSync(fMs));
const LA0=-25.5255, LO0=-48.5355, KX=100480, KY=110790;            // centro do recorte
const X0=-4775, X1=4775, Y0=-3600, Y1=3600;                          // recorte em metros
const xy=(lon,lat)=>[(lon-LO0)*KX,(lat-LA0)*KY];
const G=e=>(e.geometry||[]).filter(Boolean).map(p=>xy(p.lon,p.lat));
const dentro=([x,y],m=0)=>x>X0-m&&x<X1+m&&y>Y0-m&&y<Y1+m;
const T=e=>e.tags||{};
// ---------- raster ----------
const C=4, W=Math.ceil((X1-X0)/C), H=Math.ceil((Y1-Y0)/C);
const idx=(x,y)=>{const i=Math.floor((x-X0)/C),j=Math.floor((y-Y0)/C);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
function preenche(m,segs,v=1){ // par-ímpar por varredura; aceita anéis soltos e furos
  for(let j=0;j<H;j++){const y=Y0+(j+.5)*C,xs=[];
    for(const [a,b] of segs) if((a[1]<=y)!==(b[1]<=y)) xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]));
    xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){const i0=Math.max(0,Math.ceil((xs[k]-X0)/C-.5)),i1=Math.min(W-1,Math.floor((xs[k+1]-X0)/C-.5));for(let i=i0;i<=i1;i++)m[j*W+i]=v}}}
const segsDe=g=>g.slice(1).map((p,i)=>[g[i],p]);
const segsEl=e=>e.type==='relation'?(e.members||[]).filter(m=>m.geometry&&m.role!=='label').flatMap(m=>segsDe(m.geometry.filter(Boolean).map(p=>xy(p.lon,p.lat)))):segsDe(G(e));
const linha=(m,a,b,v)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(C*.4))||1;for(let k=0;k<=n;k++){const q=idx(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);if(q>=0)m[q]=v}};
const costa=new Uint8Array(W*H);
for(const e of el) if(e.type==='way'&&T(e).natural==='coastline') for(const [a,b] of segsDe(G(e))) linha(costa,a,b,1);
const agua=new Uint8Array(W*H);
{ const q=[idx(...xy(-48.52,-25.4955))];agua[q[0]]=1;
  while(q.length){const c=q.pop(),i=c%W;for(const d of [i?c-1:-1,i<W-1?c+1:-1,c-W,c+W]) if(d>=0&&d<W*H&&!agua[d]&&!costa[d]){agua[d]=1;q.push(d)}}
  const o=agua.slice();for(let c=0;c<W*H;c++) if(costa[c]&&(o[c-1]||o[c+1]||o[c-W]||o[c+W])) agua[c]=1; }
const nCosta=agua.reduce((a,b)=>a+b,0);
for(const e of el){const t=T(e);if(t.natural==='water'&&(e.type!=='node')) preenche(agua,segsEl(e))}
const mangue=new Uint8Array(W*H),mata=new Uint8Array(W*H),porto=new Uint8Array(W*H),grama=new Uint8Array(W*H);
for(const e of el){ if(e.type==='node')continue;const t=T(e);
  if(t.natural==='wetland')preenche(mangue,segsEl(e)); if(t.natural==='wood'||t.landuse==='forest')preenche(mata,segsEl(e));
  if(t.landuse==='industrial'||(t.landuse==='commercial'&&/Cont/.test(t.name||''))||t.amenity==='parking')preenche(porto,segsEl(e));
  if(t.leisure==='park'||t.leisure==='pitch'||t.landuse==='grass'||t.landuse==='cemetery'||t.leisure==='stadium')preenche(grama,segsEl(e)); }
for(let c=0;c<W*H;c++) if(agua[c]) mangue[c]=mata[c]=porto[c]=grama[c]=0; else if(porto[c]) mangue[c]=mata[c]=0; else if(mangue[c]) mata[c]=0;
const tcpR=new Uint8Array(W*H);for(const e of el) if(/^Terminal de Cont/.test(T(e).name||''))preenche(tcpR,segsEl(e));
// ---------- contornos (raster -> polígonos com furos) ----------
function contornos(m,minA,tol){
  const at=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&m[j*W+i]?1:0, prox=new Map(),k=(i,j)=>j*(W+1)+i;
  const add=(a,b)=>{const l=prox.get(a);l?l.push(b):prox.set(a,[b])};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++) if(at(i,j)){ // anti-horário: interior à esquerda
    if(!at(i,j-1))add(k(i,j),k(i+1,j)); if(!at(i+1,j))add(k(i+1,j),k(i+1,j+1));
    if(!at(i,j+1))add(k(i+1,j+1),k(i,j+1)); if(!at(i-1,j))add(k(i,j+1),k(i,j)); }
  const an=[];
  for(const [s,l] of prox) while(l.length){const r=[s];let a=s,b=l.pop(),da=b-a;
    while(b!==s){r.push(b);const o=prox.get(b);let n=0;if(o.length>1){const esq=da===1?(W+1):da===W+1?-1:da===-1?-(W+1):1;n=Math.max(0,o.findIndex(z=>z-b===esq))}
      const c=o.splice(n,1)[0];da=c-b;a=b;b=c} an.push(r)}
  const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
  const ex=[],fu=[];
  for(const r of an){let p=r.map(c=>[X0+(c%(W+1))*C,Y0+Math.floor(c/(W+1))*C]);
    const borda=q=>q[0]<=X0+1||q[0]>=X0+W*C-1||q[1]<=Y0+1||q[1]>=Y0+H*C-1;
    p=p.map((q,i)=>{if(borda(q))return q;const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length];return[(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]});
    const A=area(p);if(Math.abs(A)<minA)continue; p=dpAnel(p,tol); if(p.length<3)continue; (A>0?ex:fu).push({p,A:Math.abs(A)});}
  const ddp=(q,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>q[1])!==(p[j][1]>q[1])&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
  ex.sort((a,b)=>a.A-b.A);const out=ex.map(e=>[e.p]);
  for(const f of fu){const i=ex.findIndex(e=>e.A>f.A&&ddp(f.p[0],e.p));if(i>=0)out[i].push(f.p)}
  return out; }
function dp(p,t){if(p.length<3)return p;const f=new Uint8Array(p.length);f[0]=f[p.length-1]=1;const st=[[0,p.length-1]];
  while(st.length){const[a,b]=st.pop();let m=0,k=-1;const[ax,ay]=p[a],dx=p[b][0]-ax,dy=p[b][1]-ay,L=Math.hypot(dx,dy);
    for(let i=a+1;i<b;i++){const d=L?Math.abs((p[i][0]-ax)*dy-(p[i][1]-ay)*dx)/L:Math.hypot(p[i][0]-ax,p[i][1]-ay);if(d>m){m=d;k=i}}
    if(m>t){f[k]=1;st.push([a,k],[k,b])}} return p.filter((_,i)=>f[i])}
function dpAnel(p,t){let k=0,m=0;p.forEach((q,i)=>{const d=Math.hypot(q[0]-p[0][0],q[1]-p[0][1]);if(d>m){m=d;k=i}});return[...dp(p.slice(0,k+1),t).slice(0,-1),...dp([...p.slice(k),p[0]],t).slice(0,-1)]}
// ---------- edificações ----------
const areaP=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)};
const centro=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return[x/p.length,y/p.length]};
function ret(p){const s=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=[];
  for(const L of [s,[...s].reverse()]){const u=[];for(const q of L){while(u.length>1&&cr(u.at(-2),u.at(-1),q)<=0)u.pop();u.push(q)}u.pop();h.push(...u)}
  let m=null;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length],t=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(t),n=Math.sin(t);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const q of h){const u=q[0]*c+q[1]*n,v=-q[0]*n+q[1]*c;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const A=(u1-u0)*(v1-v0);if(!m||A<m.A)m={A,w:u1-u0,h:v1-v0,t,x:(u0+u1)/2*c-(v0+v1)/2*n,y:(u0+u1)/2*n+(v0+v1)/2*c}}
  if(m&&m.h>m.w){[m.w,m.h]=[m.h,m.w];m.t+=Math.PI/2} return m}
const ocup=new Uint8Array(W*H), R=[],Pl=[],Tq=[],nomes=[];
const historico=xy(-48.5075,-25.5207), dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function tipo(A,c,t){ const b=t.building||'';
  if(b==='church'||b==='cathedral'||t.amenity==='place_of_worship')return 6; if(b==='silo'||t.man_made==='silo')return 4;
  if(A>900)return /retail|commercial|school|hospital|public|office|government/.test(b+(t.amenity||''))?2:3;
  if(dist(c,historico)<650)return 7; if(A>330)return 2; return 0 }
function poe(p,t){ if(p.length>2&&dist(p[0],p.at(-1))<.1)p=p.slice(0,-1); if(p.length<3)return;
  const c=centro(p); if(!dentro(c,-12))return; const A=areaP(p); if(A<14)return; const m=ret(p),k=tipo(A,c,t);
  let ref; if(A/m.A>.74){R.push([m.x,m.y,m.w,m.h,m.t,k]);ref=[0,R.length-1]}else{Pl.push([k,dp([...p,p[0]],.6).slice(0,-1)]);ref=[1,Pl.length-1]}
  if(t.name)nomes.push([t.name,c[0],c[1],Math.sqrt(A)]); return ref }
for(const e of el){const t=T(e); if(e.type!=='way'||(!t.building&&t.man_made!=='storage_tank'&&t.man_made!=='silo'))continue; let p=G(e);if(p.length<4)continue;
  preenche(ocup,segsDe(p)); const c=centro(p.slice(0,-1)); if(!dentro(c,-12))continue; const i=idx(...c);
  if(/tank/.test(t.building+t.man_made)||((t.man_made==='silo'||t.building==='silo')&&p.length>8)){Tq.push([c[0],c[1],Math.sqrt(areaP(p)/Math.PI),t.man_made==='silo'?1:0]);continue}
  if(agua[i])continue; poe(p,t) }
const nOsm=R.length+Pl.length+Tq.length;
const larg={motorway:9,trunk:9,primary:9,secondary:9,tertiary:8,unclassified:7,residential:6.5,living_street:6,service:5,motorway_link:6,trunk_link:6,secondary_link:6,tertiary_link:6,pedestrian:5};
const via=new Uint8Array(W*H);for(const e of el){const h=T(e).highway;if(e.type==='way'&&larg[h]&&h!=='service')for(const[a,b]of segsDe(G(e)))linha(via,a,b,1)}
let fAgua=0,fDup=0,fVia=0,fTcp=0;const dens=new Float32Array(W*H);
for(const [,q] of ms){const p=q.map(c=>xy(...c)),c=centro(p),i=idx(...c);if(i<0)continue;const A=areaP(p);
  if(agua[i]){fAgua++;continue} if(tcpR[i]){fTcp++;continue}
  let o=0,n=0;for(const s of [c,...p.map(v=>[(v[0]+c[0])/2,(v[1]+c[1])/2])]){n++;const z=idx(...s);if(z>=0&&ocup[z])o++} if(o/n>.2){fDup++;continue}
  if(via[i]&&A<200){fVia++;continue} poe(p,{});if(A<700)dens[i]++ }
// mancha urbana: densidade de casas em janela de ~50 m
const urb=new Uint8Array(W*H);{const r=11,I=new Float32Array((W+1)*(H+1));for(let j=0;j<H;j++){let s=0;for(let i=0;i<W;i++){s+=dens[j*W+i];I[(j+1)*(W+1)+i+1]=I[j*(W+1)+i+1]+s}}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=Math.max(0,i-r),b=Math.min(W,i+r+1),c=Math.max(0,j-r),d=Math.min(H,j+r+1);const s=I[d*(W+1)+b]-I[c*(W+1)+b]-I[d*(W+1)+a]+I[c*(W+1)+a];const q=j*W+i;if(s>=5&&!agua[q]&&!mangue[q])urb[q]=1}}
// pátio e área portuária pavimentada: tudo ao norte da José Lobo
const cais=[xy(-48.5262,-25.5019),xy(-48.5146,-25.5028),xy(-48.4923,-25.4997)];
// ---------- grafo e rotas ----------
function grafo(f,custo,oneway){const N=new Map(),adj=new Map(),pt=[];const no=p=>{const k=Math.round(p[0]*10)+','+Math.round(p[1]*10);let i=N.get(k);if(i===undefined){i=pt.length;N.set(k,i);pt.push(p);adj.set(i,[])}return i};
  for(const e of el){if(e.type!=='way'||!f(T(e)))continue;const g=G(e),o=oneway?T(e).oneway:'no',c=custo(T(e));for(let i=1;i<g.length;i++){const a=no(g[i-1]),b=no(g[i]);if(a===b)continue;const d=dist(g[i-1],g[i]);if(o!=='-1')adj.get(a).push([b,d*c,e]);if(o!=='yes'&&o!=='1')adj.get(b).push([a,d*c,e])}}
  return{pt,adj}}
function perto(g,p,sai){let m=1e9,k=0;g.pt.forEach((q,i)=>{const d=dist(p,q);if(d<m&&(!sai||g.adj.get(i).length)){m=d;k=i}});return k}
class Fila{constructor(){this.h=[]}push(d,v){const h=this.h;let i=h.push([d,v])-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}}pop(){const h=this.h,t=h[0],u=h.pop();if(h.length){h[0]=u;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[c],h[i]]=[h[i],h[c]];i=c}}return t}get n(){return this.h.length}}
function rota(g,pts,maxAng){ // Dijkstra por arestas (permite proibir curvas fechadas nos trilhos)
  let out=[];const cand=(p,sai)=>{const q=xy(p[1],p[0]),r=p[2]||30,l=[];g.pt.forEach((v,i)=>{if(dist(v,q)<r&&(!sai||g.adj.get(i).length))l.push(i)});return l.length?l:[perto(g,q,sai)]};
  // estado = (etapa, nó anterior, nó): resolve todos os pontos de passagem de uma vez, útil em feixes de vias paralelas
  const alvo=pts.map((p,i)=>new Set(cand(p,i===0))),D=new Map(),Pv=new Map(),F=new Fila(),K=(e,u,v)=>(e*6e4+u+1)*6e4+v;let fim=null,mx=0;
  for(const v of alvo[0]){F.push(0,[1,-1,v]);D.set(K(1,-1,v),0)}
  while(F.n){const[d,st]=F.pop();let[e,u,v]=st;if(d>D.get(K(e,u,v)))continue;if(e===pts.length){fim=st;break}mx=Math.max(mx,e);
    for(const[w,c]of g.adj.get(v)){if(w===u)continue;if(maxAng&&u>=0){const A=g.pt[u],B=g.pt[v],E=g.pt[w];const x=(B[0]-A[0])*(E[0]-B[0])+(B[1]-A[1])*(E[1]-B[1]);if(x/(dist(A,B)*dist(B,E))<Math.cos(maxAng))continue}
      const ne=alvo[e].has(w)?e+1:e,k=K(ne,v,w),nd=d+c;if(nd<(D.get(k)??1e18)){D.set(k,nd);Pv.set(k,st);F.push(nd,[ne,v,w])}}}
  if(!fim){console.log('  SEM ROTA, parou antes de',pts[mx]);return[]}
  let q=fim;while(q){out.push(q[2]);q=Pv.get(K(...q))}out.reverse();
  return out.map(i=>g.pt[i])}
const cv={motorway:.6,trunk:.65,motorway_link:.7,trunk_link:.7,secondary:.7,secondary_link:.7,tertiary:.85,tertiary_link:.85,unclassified:1.1,residential:2.6,service:1.6};
const gv=grafo(t=>cv[t.highway]&&t.access!=='no',t=>cv[t.highway],true), gt=grafo(t=>t.railway==='rail'||t.railway==='disused',t=>t.railway==='disused'?3:t.service==='yard'?1.05:1,false);
const PT=JSON.parse(fs.readFileSync(new URL('./rotas.json',import.meta.url)));
const comp=p=>p.slice(1).reduce((s,q,i)=>s+dist(p[i],q),0);
const rotas={};for(const[n,r]of Object.entries(PT.caminhao)){rotas[n]=rota(gv,r);console.log('rota',n,Math.round(comp(rotas[n])),'m')}
const trens={};for(const[n,r]of Object.entries(PT.trem)){trens[n]=rota(gt,r.pts||r,.8);if(r.anexa)trens[n].push(...G(el.find(e=>e.type==='way'&&e.id===r.anexa)));console.log('trem',n,Math.round(comp(trens[n])),'m')}
// ---------- vias, trilhos e passagens ----------
const uso=new Map(),kn=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10);for(const e of el)if(e.type==='way'&&T(e).highway)for(const p of G(e))uso.set(kn(p),(uso.get(kn(p))||0)+1);
const dpNos=(g,t)=>{const o=[g[0]];let a=0;for(let i=1;i<g.length;i++)if(i===g.length-1||uso.get(kn(g[i]))>1){o.push(...dp(g.slice(a,i+1),t).slice(1));a=i}return o}; // simplifica sem perder cruzamentos
const vias=[],recorta=g=>{const o=[];let u=[];for(const p of g){if(dentro(p,0))u.push(p);else{if(u.length>1)o.push(u);u=[]}}if(u.length>1)o.push(u);return o};
const cls={motorway:0,trunk:0,secondary:1,tertiary:2,unclassified:3,residential:4,living_street:4,service:5,motorway_link:6,trunk_link:6,secondary_link:6,tertiary_link:6,pedestrian:7};
const nv=[],iv=new Map();for(const e of el){const t=T(e);if(e.type!=='way'||cls[t.highway]===undefined)continue;let n=-1;if(t.name){if(!iv.has(t.name)){iv.set(t.name,nv.length);nv.push(t.name)}n=iv.get(t.name)}
  for(const g of recorta(G(e)))vias.push([cls[t.highway],n,t.oneway==='yes'?1:0,t.bridge?1:0,dpNos(g,.5)])}
const trilhos=[];for(const e of el){const t=T(e);if(e.type==='way'&&/^(rail|disused)$/.test(t.railway||''))for(const g of recorta(G(e)))trilhos.push([t.railway==='rail'?0:1,dp(g,.3)])}
const cz=[];for(const e of el)if(e.type==='node'&&T(e).railway==='level_crossing'){const p=xy(e.lon,e.lat);if(!dentro(p))continue;const c=cz.find(c=>dist(c.c,p)<38);if(c){c.l.push(p);c.c=centro(c.l)}else cz.push({c:p,l:[p]})}
const nomeVia=p=>{let m=1e9,n='';for(const v of vias){if(v[1]<0)continue;for(let i=1;i<v[4].length;i++){const a=v[4][i-1],b=v[4][i],L=dist(a,b)**2||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L)),d=dist(p,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);if(d<m){m=d;n=nv[v[1]]}}}return m<60?n:''};
const pq=(p,L)=>{let m=1e9;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],q=dist(a,b)**2||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/q));m=Math.min(m,dist(p,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]))}return m};
const passagens=cz.map(z=>({c:z.c,n:nomeVia(z.c),tr:Object.keys(trens).filter(k=>z.l.some(p=>pq(p,trens[k])<4))}));
passagens.forEach((p,i)=>console.log('PN',i,p.n,(p.c[1]/KY+LA0).toFixed(5),(p.c[0]/KX+LO0).toFixed(5),p.tr.join(' ')));
// árvores: amostra determinística em mangue e mata
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const arv=[];
for(let c=0;c<W*H;c++){const p=mangue[c]?.017:mata[c]?.021:grama[c]?.02:(urb[c]&&!ocup[c]&&!via[c])?.008:0;if(p&&rnd()<p){const x=X0+(c%W+rnd())*C,y=Y0+(Math.floor(c/W)+rnd())*C;arv.push(x,y,mangue[c]?0:mata[c]?1:2)}}
const faixas=[];for(const e of el)if(e.type==='way'&&e.id>=952192054&&e.id<=952192066)faixas.push(G(e)); // 13 ruas internas do Pátio de Triagem
const tcpPol=contornos(tcpR,2000,3);
const terra=agua.map(v=>v?0:1);
const r1=v=>Math.round(v*2),L=g=>g.flatMap(p=>[r1(p[0]),r1(p[1])]),Ps=a=>a.map(q=>q.map(L)); // unidade: 0,5 m
const D={u:.5,ref:{LA0,LO0,KX,KY},cx:[X0,X1,Y0,Y1],terra:Ps(contornos(terra,300,2.2)),mangue:Ps(contornos(mangue,600,3)),mata:Ps(contornos(mata,600,3.5)),urb:Ps(contornos(urb,3000,4)),porto:Ps(contornos(porto,500,2.5)),grama:Ps(contornos(grama,150,2)),
 R:R.flatMap(b=>[r1(b[0]),r1(b[1]),r1(b[2]),r1(b[3]),Math.round(b[4]*100),b[5]]),P:Pl.map(p=>[p[0],L(p[1])]),Tq:Tq.flatMap(t=>[r1(t[0]),r1(t[1]),r1(t[2]),t[3]]),
 faixas:faixas.map(L),tcp:Ps(tcpPol),nv,vias:vias.map(v=>[v[0],v[1],v[2],v[3],L(v[4])]),trilhos:trilhos.map(t=>[t[0],L(t[1])]),arv:arv.map((v,i)=>i%3===2?v:r1(v)),
 rotas:Object.fromEntries(Object.entries(rotas).map(([k,v])=>[k,L(v)])),trens:Object.fromEntries(Object.entries(trens).map(([k,v])=>[k,L(v)])),
 passagens:passagens.map(p=>[r1(p.c[0]),r1(p.c[1]),p.n,p.tr]),nomes:nomes.map(n=>[n[0],r1(n[1]),r1(n[2]),r1(n[3])])};
fs.writeFileSync(fOut,'// Dados: © colaboradores do OpenStreetMap (ODbL) e Microsoft Building Footprints (ODbL). Gerado por ferramentas/preparar.mjs\nwindow.CIDADE='+JSON.stringify(D)+';\n');
console.log({W,H,nCosta,agua:agua.reduce((a,b)=>a+b,0)/W/H,ret:R.length,pol:Pl.length,tanques:Tq.length,nOsm,fAgua,fDup,fVia,fTcp,vias:vias.length,trilhos:trilhos.length,arv:arv.length/3,terra:D.terra.length,urb:D.urb.length,KB:Math.round(fs.statSync(fOut).size/1024)});
for(const k of Object.keys(D))console.log(k,Math.round(JSON.stringify(D[k]).length/1024)+'KB');
