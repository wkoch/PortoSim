// Áreas, recortes e interseções de polígonos planos, usados por sobras.mjs.
export const area=p=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
export const ccw=p=>area(p)<0?p.slice().reverse():p;
const limpa=p=>p.filter((a,i)=>{const b=p[(i+1)%p.length];return Math.hypot(a[0]-b[0],a[1]-b[1])>.01});
// recorte de convexo por convexo
export const corta=(s,c)=>{let o=s;for(let i=0;i<c.length&&o.length;i++){const a=c[i],b=c[(i+1)%c.length],d=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]),n=[];for(let j=0;j<o.length;j++){const p=o[j],q=o[(j+1)%o.length],e=d(p),f=d(q);if(e>=0)n.push(p);if(e>0&&f<0||e<0&&f>0){const t=e/(e-f);n.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}o=n}return o};
const conv=p=>p.every((a,i)=>{const b=p[(i+1)%p.length],c=p[(i+2)%p.length];return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>=-1e-6});
export const partes=p0=>{let p=limpa(ccw(p0));if(p.length<3)return[];if(conv(p))return[p];const o=[];let g=0;p=p.slice();while(p.length>3&&g++<400){let ok=false;for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(cr<=1e-9){if(Math.abs(cr)<1e-9){p.splice(i,1);ok=true;break}continue}const T=[a,b,c];if(p.some(q=>q!==a&&q!==b&&q!==c&&T.every((u,k)=>{const v=T[(k+1)%3];return (v[0]-u[0])*(q[1]-u[1])-(v[1]-u[1])*(q[0]-u[0])>1e-9})))continue;o.push(T);p.splice(i,1);ok=true;break}if(!ok)break}if(p.length>=3)o.push(p);return o};
export const inter=(A,B)=>{let s=0;for(const a of A)for(const b of B){const r=corta(a,b);if(r.length>2)s+=Math.abs(area(r))}return s};
// espessura da sobreposição: área / maior comprimento da interseção
export const esp=(A,B)=>{let s=0,q=[];for(const a of A)for(const b of B){const r=corta(a,b);if(r.length>2){s+=Math.abs(area(r));q.push(...r)}}let L=0;for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)L=Math.max(L,Math.hypot(q[i][0]-q[j][0],q[i][1]-q[j][1]));return [s,L?s/L:0,q.length?[q.reduce((a,b)=>a+b[0],0)/q.length,q.reduce((a,b)=>a+b[1],0)/q.length]:null]};
export const caixa=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,y] of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}return[a,b,c,d]};
