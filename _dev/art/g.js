// Graphics: hex lattice, branching growth, and the round-to-sharp morph
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f1=n=>+n.toFixed(1);
function hexPath(cx,cy,R,r){const P=[...Array(6)].map((_,k)=>{const a=Math.PI/3*k-Math.PI/2;return[cx+R*Math.cos(a),cy+R*Math.sin(a)]});
 const rr=typeof r==='function'?r:()=>r;let d='';
 P.forEach((p,k)=>{const a=P[(k+5)%6],b=P[(k+1)%6],q=Math.min(rr(k),R*.5)/R,m=(u)=>[p[0]+(u[0]-p[0])*q,p[1]+(u[1]-p[1])*q],s=m(a),e=m(b);
  d+=(k?'L':'M')+f1(s[0])+' '+f1(s[1])+'Q'+f1(p[0])+' '+f1(p[1])+' '+f1(e[0])+' '+f1(e[1])});return d+'Z'}
const SX=Math.sqrt(3)/2;
const pt=(i,j,s,ox,oy)=>[ox+i*s*SX,oy+j*s+(Math.abs(i)%2)*s/2];
const nb=(i,j)=>{const o=Math.abs(i)%2;return[[i,j+1,0,1],[i,j-1,0,-1],[i+1,j+o,SX,.5],[i+1,j+o-1,SX,-.5],[i-1,j+o,-SX,.5],[i-1,j+o-1,-SX,-.5]]};
// seeds:[i,j]; g: growth direction; returns chains of lattice points
function grow({seeds,g,s,ox,oy,box,steps,branch,rand,occ=new Set(),keep=1.1,len=99,spread=0}){
 const K=(i,j)=>i+','+j;const chains=[];let tips=[];
 seeds.forEach(([i,j,d])=>{occ.add(K(i,j));const c={p:[pt(i,j,s,ox,oy)],par:-1,o:0};chains.push(c);tips.push({i,j,c:chains.length-1,d:d||g,n:0,max:len*(.5+rand())})});
 for(let q=0;q<steps&&tips.length;q++){const nx=[];for(const t of tips){
  if(t.n>t.max)continue;
  const gx=g[0]+spread*(t.d[0]>0?1:-1)*Math.abs(t.d[0]),op=nb(t.i,t.j).filter(n=>{const[x,y]=pt(n[0],n[1],s,ox,oy);if(occ.has(K(n[0],n[1]))||x<box[0]||y<box[1]||x>box[2]||y>box[3])return false;
    if(n[2]*t.d[0]+n[3]*t.d[1]<.4)return false;
    return nb(n[0],n[1]).filter(m=>occ.has(K(m[0],m[1]))).length<=(2)})
   .map(n=>({n,w:n[2]*gx+n[3]*g[1]+keep*(n[2]*t.d[0]+n[3]*t.d[1])+rand()*1.1})).filter(o=>o.n[2]*g[0]+o.n[3]*g[1]>-.2).sort((a,b)=>b.w-a.w);
  if(!op.length)continue;
  const go=(o,c,n)=>{occ.add(K(o.n[0],o.n[1]));chains[c].p.push(pt(o.n[0],o.n[1],s,ox,oy));nx.push({i:o.n[0],j:o.n[1],c,d:[o.n[2],o.n[3]],n,max:t.max})};
  go(op[0],t.c,t.n+1);
  if(op[1]&&t.n>0&&rand()<branch){chains.push({p:[pt(t.i,t.j,s,ox,oy)],par:t.c,o:chains[t.c].o+1});go(op[1],chains.length-1,t.n+1)}
 }tips=nx}
 for(let z=chains.length-1;z>=0;z--)if(chains[z].p.length<4&&chains[z].par>=0&&!chains.some(c=>c.par===z&&c.p.length>1))chains[z].p=[chains[z].p[0]];
 return chains}
// Draw chains at roundness T (number or function of x,y), 0 = trace, 1 = thread
function draw(chains,T,{s,w=4,pad=7,amp=.34}){
 const tf=typeof T==='function'?T:()=>T,H=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
 const N=(x,k)=>{const i=Math.floor(x),u=x-i,e=u*u*(3-2*u);return(H(i+k*57)*(1-e)+H(i+1+k*57)*e)*2-1};
 const B={},pads=[],curves=[];const add=(wd,P)=>{const k=Math.max(.6,Math.round(wd*2)/2);B[k]=(B[k]||'')+'M'+P.map(p=>f1(p[0])+' '+f1(p[1])).join('L')};
 chains.forEach((c,ci)=>{const P=c.p;if(P.length<2){curves.push(null);return}
  const L=(P.length-1)*s,at=a=>{a=Math.max(0,Math.min(L,a));const k=Math.min(P.length-2,Math.floor(a/s)),u=a/s-k;return[P[k][0]+(P[k+1][0]-P[k][0])*u,P[k][1]+(P[k+1][1]-P[k][1])*u]};
  const n=Math.round(L/s)*4,Q=[];
  for(let q=0;q<=n;q++){const a=L*q/n,b=at(a),t=tf(b[0],b[1],ci),sg=t*s*.75;let x=0,y=0,W=0;
   for(let u=-3;u<=3;u++){const e=Math.exp(-u*u/4),p=at(a+u/3*sg*1.6);x+=p[0]*e;y+=p[1]*e;W+=e}
   x/=W;y/=W;const f=1/(s*1.3),A=t*s*amp;x+=A*(N(b[1]*f,ci%7+1)+.4*N(b[1]*f*2.7,3));y+=A*(N(b[0]*f,ci%5+9)+.4*N(b[0]*f*2.7,5));Q.push([x,y,t])}
  if(c.par>=0&&curves[c.par]){let m=1e9,z;for(const p of curves[c.par]){const d=(p[0]-Q[0][0])**2+(p[1]-Q[0][1])**2;if(d<m){m=d;z=p}}
   const dx=z[0]-Q[0][0],dy=z[1]-Q[0][1];Q.forEach((p,k)=>{const e=Math.max(0,1-k/5);p[0]+=dx*e;p[1]+=dy*e})}
  if(c.end>=0&&curves[c.end]){const l=Q[Q.length-1];let m=1e9,z;for(const p of curves[c.end]){const d=(p[0]-l[0])**2+(p[1]-l[1])**2;if(d<m){m=d;z=p}}const dx=z[0]-l[0],dy=z[1]-l[1];Q.forEach((p,k)=>{const e=Math.max(0,1-(n-k)/5);p[0]+=dx*e;p[1]+=dy*e})}
  curves.push(Q);
  const base=w*(c.w||Math.pow(.8,c.o)),tp=c.taper||(f=>1-.72*f),seg=4;for(let k=0;k<n;k+=seg){const R=Q.slice(k,k+seg+1),t=R[0][2],fr=k/n;add(w*.72*(1-t)+t*base*1.35*tp(fr),t<.02?[R[0],...R.slice(1,-1).filter((p,q)=>Math.abs((p[0]-R[q][0])*(R[q+2][1]-p[1])-(p[1]-R[q][1])*(R[q+2][0]-p[0]))>.5),R[R.length-1]]:R)}
  const e=Q[n],t=e[2];if(t<.95&&!c.nopad)pads.push([e[0],e[1],pad*Math.pow(1-t,.6)]);
  if(t>.3)for(let k=6;k<=n;k+=5){const p=Q[k],o=Q[k-1],an=Math.atan2(p[1]-o[1],p[0]-o[0])+(H(ci*9+k)>.5?1:-1)*(.6+H(k+ci)*.5),l=s*(.35+H(k*3+ci)*.75)*(t-.2);
   const M=[p];for(let u=1;u<=4;u++){const z=an+N(u*.8+k,ci%9)*.7;M.push([M[u-1][0]+Math.cos(z)*l/3,M[u-1][1]+Math.sin(z)*l/3])}add(w*.3*t,M)}
 });
 const ring=(x,y,r)=>`M${f1(x-r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2*r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2*r)} 0Z`;
 return{lines:Object.entries(B).map(([w,d])=>({w:+w,d})),pads:pads.filter(p=>p[2]>.8).map(p=>ring(...p)).join(''),holes:pads.filter(p=>p[2]>.8).map(p=>ring(p[0],p[1],p[2]*.42)).join('')}}
const svgLines=(r,col,padc,hole)=>r.lines.map(l=>`<path d="${l.d}" fill="none" stroke="${col}" stroke-width="${l.w}" stroke-linecap="round" stroke-linejoin="round"></path>`).join('')+(r.pads?`<path d="${r.pads}" fill="${padc}"></path><path d="${r.holes}" fill="${hole}"></path>`:'');
module.exports={rng,f1,hexPath,pt,nb,grow,draw,svgLines,SX};
