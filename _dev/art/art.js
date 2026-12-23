// Draws theme/art/*.svg: node _dev/art/art.js
const fs=require('fs'),path=require('path'),G=require('./g.js');const{rng,f1,hexPath,pt,nb,grow,draw,svgLines,SX}=G;
const C={mask:'#0A3F3A',teal:'#0F5E57',trace:'#2C7F75',paper:'#F7F7F4',ink:'#17181A',mute:'#55565B',line:'#E2E2DC',nectar:'#FF9000',honey:'#D97A00',comb:'#FFC04D',soil:'#33281F',loam:'#5C4C3D',bark:'#B4A58F',spore:'#EDECE9',leaf:'#7C964D'};
const S={packages:{n:'Open source',c:'#0F5E57',t:0,h:''},papers:{n:'Papers',c:'#5B3A5E',t:0,h:'papers.mitchelloharawild.com'},slides:{n:'Slides',c:'#B3261E',t:1,h:'slides.mitchelloharawild.com'},books:{n:'Books',c:'#7A4B00',t:1,h:''},propagate:{n:'Propagate',c:'#5C4C3D',t:1,h:''}};
// ---- hero art
function hero(P={bg:C.mask,trace:C.trace}){const W=1400,H=560,R=50,rand=rng(11);const ox=W-1.0*R*SX*2*2.0,oy=H/2-15;let o='';const occ=new Set(),keep=[];
 // hexagon centres: lattice points with (i, j) on the sublattice
 const px=ox,py=oy;const cells=[];
 for(let a=-16;a<=4;a++)for(let b=-9;b<=9;b++){const cx=px+(a+ (Math.abs(b)%2)/2)*R*SX*2,cy=py+b*R*1.5;if(cy<-R||cy>H+R||cx>W+R)continue;const dx=(px-cx)/R/1.73,edge=2.3+1.5*Math.sin(b*1.15+.6)+.9*Math.sin(b*2.3);cells.push({cx,cy,d:dx-edge})}
 const near=(x,y)=>Math.hypot(x-px,y-py)<R*3.2;
 cells.forEach(c=>{if(c.d>.3||c.cy<R*.95||(P.whole&&c.cy>H-R))return;const full=true,t=Math.max(0,Math.min(1,.9-c.d*.55)),big=near(c.cx,c.cy);
  if(!big){const u=rand();o+=full?`<path d="${hexPath(c.cx,c.cy,R-5,3)}" fill="${u<.13?C.nectar:u<.2?C.comb:'none'}" stroke="${u>=.13&&u<.2?C.comb:C.nectar}" stroke-width="4" stroke-linejoin="round"></path>`:`<path d="${hexPath(c.cx,c.cy,R-3.5,1+10*t)}" fill="none" stroke="${c.d<.8?C.nectar:C.trace}" stroke-width="${c.d<.8?4:3}"></path>`}
  c.on=1});
 // traces leave from the comb edge on a lattice of half the spacing
 const h=R/2,on=cells.filter(c=>c.on),I=(x,y)=>{const i=Math.round((x-px)/(h*SX)),j=Math.round((y-py-(Math.abs(i)%2)*h/2)/h);return[i,j]};
 for(let i=-90;i<30;i++)for(let j=-30;j<30;j++){const[x,y]=pt(i,j,h,px,py);if(on.some(c=>Math.hypot(c.cx-x,c.cy-y)<R*1.5)||near(x,y)||(x<705&&y<452&&y>-20)||(x>900&&y<60))occ.add(i+','+j)}
 const free=[];on.filter(c=>c.d>-.75).forEach(c=>{const p=I(c.cx-R*SX*2,c.cy);if(near(c.cx-R*SX*2,c.cy)||on.some(q=>Math.hypot(q.cx-(c.cx-R*SX*2),q.cy-c.cy)<R))return;occ.delete(p.join());free.push([...p,[-SX,c.cy<H/2?-.5:.5]])});
 const ch=grow({seeds:free,g:[-.75,0],s:h,ox:px,oy:py,box:[470,14,W,H-14],steps:30,branch:.1,rand,occ,keep:1.7,len:34}).map((c,i,a)=>c.par<0&&c.p.length<5&&!a.some(d=>d.par===i)?{...c,p:[]}:c);
 const r=draw(ch,0,{s:h,w:6,pad:8});ch.filter(c=>c.par<0&&c.p.length>1).forEach(c=>{const[x,y]=c.p[0],g=q=>`M${f1(x-q)} ${f1(y)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`;r.pads+=g(8);r.holes+=g(3.4)});
 // right of the photo: the comb ends raggedly and traces run on to the edge
 const w=2030,rr=rng(5),RC=[];for(let a=1;a<=9;a++)for(let b=-9;b<=9;b++){const cx=px+(a+(Math.abs(b)%2)/2)*R*SX*2,cy=py+b*R*1.5;if(cx<=W+R||cy<R*.95||cy>H+R)continue;const d=(cx-px)/R/1.73-(3.1+1.1*Math.sin(b*1.7+1)+.7*Math.sin(b*2.9));if(d>.3)continue;RC.push({cx,cy,d});const u=rr();o+=`<path d="${hexPath(cx,cy,R-5,3)}" fill="${u<.13?C.nectar:u<.2?C.comb:'none'}" stroke="${u>=.13&&u<.2?C.comb:C.nectar}" stroke-width="4" stroke-linejoin="round"></path>`}
 const all=[...on,...RC],occR=new Set();for(let i=-10;i<50;i++)for(let j=-30;j<30;j++){const[x,y]=pt(i,j,h,px,py);if(all.some(c=>Math.hypot(c.cx-x,c.cy-y)<R*1.5))occR.add(i+','+j)}
 const seedR=[];all.filter(c=>c.cx>px+R*3&&!all.some(q=>Math.abs(q.cy-c.cy)<1&&q.cx>c.cx)).forEach(c=>{const p=I(c.cx+R*SX*2,c.cy);occR.delete(p.join());seedR.push([...p,[SX,c.cy<H/2?-.5:.5]])});
 const cr=grow({seeds:seedR,g:[.75,0],s:h,ox:px,oy:py,box:[px,14,w-14,H-14],steps:30,branch:.1,rand:rr,occ:occR,keep:1.7,len:34}).map((c,i,a)=>c.par<0&&c.p.length<5&&!a.some(d=>d.par===i)?{...c,p:[]}:c);
 const r2=draw(cr,0,{s:h,w:6,pad:8});cr.filter(c=>c.par<0&&c.p.length>1).forEach(c=>{const[x,y]=c.p[0],g=q=>`M${f1(x-q)} ${f1(y)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`;r2.pads+=g(8);r2.holes+=g(3.4)});
 const pr=146;
 return{W:w,H,px,py,pr,svg:`<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true" style="display: block">${svgLines(r,P.trace,P.pad||C.comb,P.bg)}${svgLines(r2,P.trace,P.pad||C.comb,P.bg)}${o}<path d="${hexPath(px,py,pr-2,5)}" fill="${P.bg}" stroke="${C.nectar}" stroke-width="4"></path></svg>`}}
const HA=hero();
// ---- soil band: threads at the left become traces at the right
// small drawings, standing on (0, 0) and facing right
const at=(x,y,body,o={})=>`<g transform="translate(${f1(x)} ${f1(y)})${o.flip?' scale(-1 1)':''}${o.s?` scale(${o.s})`:''}">${body}</g>`;
const hen=(c,wing,peck,line='none')=>`<path d="M-3 0V-8M4 0V-8M-3 0H1M4 0H8" stroke="#D97A00" stroke-width="1.6" fill="none" stroke-linecap="round"></path><g${peck?' transform="rotate(62 0 -12)"':''}><path d="M9 -31Q8 -37 11 -35Q12 -39 14 -35Q17 -37 16 -30Z" fill="#C0342B"></path><path d="M15 -29L21 -26.500L15 -24Z" fill="#FF9000"></path><path d="M-19 -25Q-12 -17 -6 -17Q2 -18 5 -26Q7 -33 12 -32Q17 -31 16 -25Q16 -20 14 -15Q11 -5 0 -5Q-14 -5 -19 -25Z" fill="${c}" stroke="${line}" stroke-width="1.300" stroke-linejoin="round"></path><path d="M15 -23Q18 -21 16 -18Q13 -19 14 -23Z" fill="#C0342B"></path><path d="M-10 -14Q-3 -5 6 -13Q-2 -17 -10 -14Z" fill="${wing}"></path><circle cx="12.500" cy="-27.500" r="1.100" fill="#17181A"></circle></g>`;
const chick=`<path d="M-1 0V-4M2 0V-4" stroke="#D97A00" stroke-width="1.200"></path><ellipse cx="0" cy="-7" rx="6" ry="4.800" fill="#FFC04D"></ellipse><circle cx="4.500" cy="-12" r="3.600" fill="#FFC04D"></circle><path d="M7.500 -13L10.500 -11.800L7.500 -10.800Z" fill="#D97A00"></path><circle cx="5.500" cy="-12.700" r=".8" fill="#17181A"></circle>`;
const bee=`<ellipse cx="-1" cy="-5" rx="2.600" ry="4.200" transform="rotate(-24 -1 -5)" fill="#DDE8EA" stroke="#8FA3A6" stroke-width=".7"></ellipse><ellipse cx="2.500" cy="-5" rx="2.400" ry="3.800" transform="rotate(18 2.500 -5)" fill="#DDE8EA" stroke="#8FA3A6" stroke-width=".7"></ellipse><ellipse rx="6" ry="3.900" fill="#FF9000"></ellipse><path d="M-2.500 -3.500V3.500M.8 -3.800V3.800" stroke="#17181A" stroke-width="1.700"></path><circle cx="5" cy="-.3" r="2.400" fill="#17181A"></circle>`;
const trail=d=>`<path d="${d}" fill="none" stroke="#7B7C72" stroke-width="1.300" stroke-linecap="round" stroke-dasharray="1 4.500"></path>`;
const TR=['M-8 1C-26 10 -34 -14 -48 -8S-52 12 -38 6S-62 -20 -92 2','M-8 0C-24 -8 -36 10 -52 4S-78 -12 -96 8','M-8 1C-18 12 -30 14 -34 4S-22 -10 -26 2S-52 18 -74 6'];
const hive=`<path d="M-13 0V-5M13 0V-5" stroke="#5C4C3D" stroke-width="3"></path><path d="M-16 -5H16V-20H-16Z" fill="#fff" stroke="#8B7A63" stroke-width="1.400"></path><path d="M-16 -20H16V-34H-16Z" fill="#FFC04D" stroke="#8B7A63" stroke-width="1.400"></path><path d="M-18.500 -34H18.500V-39H-18.500Z" fill="#8B7A63"></path><path d="M-6 -7.500H6M-4 -27H4M-4 -13.500H4" stroke="#5C4C3D" stroke-width="2.200" stroke-linecap="round"></path>`;
const station=`<path d="M0 0V-66M-15 -57H15" stroke="#3F4045" stroke-width="2.200" fill="none" stroke-linecap="round"></path><path d="M-15 -57V-64M-22 -65H-8" stroke="#3F4045" stroke-width="1.600" fill="none"></path><circle cx="-22.500" cy="-65" r="3" fill="#FF9000"></circle><circle cx="-7.500" cy="-65" r="3" fill="#FF9000"></circle><circle cx="-15" cy="-66" r="2.300" fill="#3F4045"></circle><path d="M15 -57V-65M6 -65H25M25 -65L20.500 -68M25 -65L20.500 -62M6 -68V-62" stroke="#3F4045" stroke-width="1.600" fill="none" stroke-linecap="round"></path><path d="M-6 -46H6M-6 -42H6M-6 -38H6M-6 -34H6" stroke="#fff" stroke-width="3.400" stroke-linecap="round"></path><path d="M-7.500 -48H7.500M-7.500 -44H7.500M-7.500 -40H7.500M-7.500 -36H7.500M-7.500 -32H7.500" stroke="#8FA3A6" stroke-width="1" stroke-linecap="round"></path><path d="M2 -20L20 -27L20 -15L2 -8Z" fill="#0F5E57" stroke="#3F4045" stroke-width="1.200"></path><path d="M8 -22.300V-10.300M14 -24.700V-12.700M2 -14L20 -21" stroke="#8CC4BC" stroke-width=".9"></path>`;
const sensor=`<path d="M-8 -7H8V-27H-8Z" fill="#0F5E57" stroke="#0A3F3A" stroke-width="1.200"></path><circle cx="-3.500" cy="-22.500" r="1.800" fill="#FFC04D"></circle><path d="M0 -17H5V-12H0Z" fill="#17181A"></path><path d="M-4 -34Q0 -38 4 -34M-8 -38Q0 -45 8 -38" fill="none" stroke="#0F5E57" stroke-width="1.700" stroke-linecap="round"></path>`;
const probes=`<path d="M-4.500 -6V26L-3 30L-1.500 26V-6Z" fill="#FFC04D"></path><path d="M1.500 -6V26L3 30L4.500 26V-6Z" fill="#FFC04D"></path>`;
const WORM=['M-20 3Q-13 -8 -6 1T8 1T21 -4','M-18 -5Q-10 6 -3 -2T12 -1Q18 4 21 -3'];
const worm=k=>`<path d="${WORM[k]}" fill="none" stroke="#D58C80" stroke-width="5" stroke-linecap="round"></path><path d="${['M-7.500 -1Q-5 3 -1 3','M-7 1Q-5 1 -3 -2'][k]}" fill="none" stroke="#EFB9AE" stroke-width="5"></path>`;
// where things sit, from the middle of the page
const SCENES=[
 [['bee',-505,30,0],['hive',-572],['white',-400,0,1],['worm',-300,46,0],['bee',-150,38,2],['sensor',-62],['brown',118],['chick',158],['chick',186,0,1],['worm',250,58,1],['station',372],['bee',560,34,1],['peck',505,0,1],['brown',-800],['station',800]],
 [['station',-500],['peck',-352],['bee',-205,32,1],['worm',-262,54,1],['brown',-92,0,1],['chick',-132,0,1],['sensor',84],['bee',330,30,0],['hive',250],['worm',420,46,0],['white',520],['sensor',-800],['brown',800]],
 [['sensor',-470],['bee',-300,36,2],['hive',-240],['brown',-540,0,1],['worm',-130,50,0],['white',-50],['chick',-12],['bee',165,32,0],['station',214],['worm',330,58,1],['peck',430,0,1],['bee',590,40,1],['hive',820],['white',-800]],
 [['brown',-430],['chick',-388],['bee',-262,34,0],['worm',-330,54,0],['station',-170],['sensor',36],['worm',130,46,1],['bee',128,30,2],['peck',214,0,1],['white',330],['bee',500,38,1],['hive',556],['station',820],['sensor',-790]]];
function ground(seed){const W=2000,H=190,s=13,rand=rng(seed),top=x=>102+6*Math.sin(x/150+seed)+3.5*Math.sin(x/57+1);
 const scene=SCENES[seed%4].map(([k,x,a,b])=>({k,x:x+W/2,a,b})),clear=x=>!scene.some(o=>o.k!=='bee'&&o.k!=='worm'&&Math.abs(o.x-x)<26);
 // underground: one main line across the page, joined to the surface, with loops and loose ends off it
 const oy=106,cols=Math.ceil(W/(s*SX))+2,worms=scene.filter(o=>o.k==='worm'),P=(i,j)=>pt(i,j,s,0,oy),K=(i,j)=>i+','+j,occ=new Set(),ch=[],T=[];
 const wall=(x,y)=>y>H-9||y<top(x)+9||worms.some(o=>Math.abs(o.x-x)<34&&Math.abs(102+o.a-y)<13)||scene.some(o=>o.k==='sensor'&&Math.abs(o.x-x)<13&&y<142);
 const round=x=>{const u=x-W/2;return u<-300?1:u>300?0:rand()<.5-u/600?1:0},flip=W/2-20+rand()*60;
 const main=[];{let j=2,up=1,lim=8;for(let i=-1;i<cols;i++){const[x,y]=P(i,j);main.push([i,j]);const w=worms.find(o=>Math.abs(o.x-x)<62),goal=w?(w.a>50?131:134):147+7*Math.sin(x/170+seed);
  if((up<0&&y<goal-lim)||(up>0&&y>goal+(w?2:lim))){up=-up;lim=5+rand()*11}const o=Math.abs(i)%2;j+=up>0?(o?1:0):(o?0:-1)}}
 const push=(p,t,o)=>{p.forEach(q=>occ.add(K(...q)));ch.push({p:p.map(q=>P(...q)),par:-1,o:0,...o});T.push(t);return ch.length-1};
 push(main,(x)=>x<flip?1:0,{w:1.05,taper:()=>.72,nopad:1});
 // cheapest way through the free lattice, preferring straight runs
 const route=(a,goal,max)=>{const Q=[{c:0,n:a,d:null,b:null}],seen=new Set();while(Q.length){let m=0;Q.forEach((q,k)=>{if(q.c<Q[m].c)m=k});const q=Q.splice(m,1)[0],k=K(...q.n)+q.d;if(seen.has(k))continue;seen.add(k);if(q.c>max)return null;
  if(q.b&&goal(...q.n)){const out=[];for(let z=q;z;z=z.b)out.unshift(z.n);return out}
  if(q.b&&occ.has(K(...q.n)))continue;
  nb(...q.n).forEach((n,d)=>{const[x,y]=P(n[0],n[1]);if(wall(x,y)||n[0]<0||n[0]>cols)return;const e=q.d===null?0:n[2]*q.v[0]+n[3]*q.v[1];if(q.d!==null&&e<.4)return;
   const crowd=nb(n[0],n[1]).filter(z=>occ.has(K(z[0],z[1]))).length;Q.push({c:q.c+1+rand()*.5+(e<.9?.7:0)+(crowd>1?.8:0),n:[n[0],n[1]],d,v:[n[2],n[3]],b:q})})}return null};
 const near=x=>main.reduce((m,q)=>Math.abs(P(...q)[0]-x)<Math.abs(P(...m)[0]-x)?q:m);
 const ups=[];for(let x=14+rand()*40;x<W-10;x+=34+rand()*rand()*120+rand()*22){if(scene.some(o=>o.k==='sensor'&&Math.abs(o.x-x)<24))continue;
  const lean=(rand()<.5?-1:1)*(18+rand()*44),a=near(x+lean),t=round(x),p=route(a,(i,j)=>{const[X,Y]=P(i,j);return Math.abs(X-x)<9&&Y<top(X)+24},26);if(!p)continue;
  const id=push(p,t,{par:0,w:.85+rand()*.65,taper:f=>.42+.62*f,nopad:1}),e=ch[id].p;e.push([e[e.length-1][0],top(e[e.length-1][0])-2]);ups.push([id,p,t])}
 // loops that leave the main line and come back to it
 for(let x=60+rand()*90;x<W-60;x+=130+rand()*150){const a=near(x),z=near(x+70+rand()*70),p=route(a,(i,j)=>i===z[0]&&j===z[1],24);if(p&&p.length>6)push(p,round(x),{par:0,end:0,w:.8,taper:()=>.6,nopad:1})}
 // loose ends: root tips on the left, pads on the right
 const tip=(a,par,t)=>{const n=3+rand()*4|0,side=rand()<.5?-1:1;let best=null;for(const gx of[side,-side]){const x0=P(...a)[0],p=route(a,(i,j)=>{const[X,Y]=P(i,j);return!occ.has(K(i,j))&&(X-x0)*gx>=n*s*SX-1&&Y>P(...a)[1]-14},n+5);if(p&&p.every((q,k)=>!k||!nb(...q).some(z=>occ.has(K(z[0],z[1]))&&k>1))){best=p;break}}if(best)push(best,t,{par,w:.72,taper:f=>1-.75*f})};
 for(let k=3;k<main.length;k+=3+rand()*6|0)tip(main[k],0,round(P(...main[k])[0]));
 ups.forEach(([id,p,t])=>{if(p.length>4&&rand()<.7)tip(p[p.length/2|0],id,t)});
 const net=draw(ch,(x,y,i)=>typeof T[i]==='function'?T[i](x):T[i],{s,w:3,pad:3.6});
 // solder joint where the main line changes from root to trace, and at some junctions on the trace side
 const dot=([x,y])=>{const c=q=>`M${f1(x-q)} ${f1(y)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`;net.pads+=c(3.6);net.holes+=c(1.5)};
 dot(ch[0].p.reduce((m,q)=>Math.abs(q[0]-flip)<Math.abs(m[0]-flip)?q:m));ups.forEach(([id,p,t],k)=>{const q=ch[id].p[0];if(!t&&q[0]>flip&&k%2)dot(q)});
 // grass and flowers
 const bl=['','',''];const blade=(x,h,l,w)=>{const y=top(x)+4;return`M${f1(x-w)} ${f1(y)}Q${f1(x-w*.4+l*.2)} ${f1(y-h*.6)} ${f1(x+l)} ${f1(y-h)}Q${f1(x+w*.8+l*.3)} ${f1(y-h*.5)} ${f1(x+w)} ${f1(y)}Z`};
 for(let x=2;x<W;x+=2.8+rand()*3.6){const lush=.55+.45*Math.sin(x/83+seed*2)*Math.sin(x/31),k=rand()*3|0;bl[k]+=blade(x,(k===2?6:9)+rand()*(k===2?8:12)+(k===2?0:lush*13*rand()),(rand()-.5)*15,1.3+rand()*.9)}
 let st='',hd='';for(let x=30+rand()*30;x<W-20;x+=14+rand()*rand()*170){if(!clear(x))continue;const y=top(x)+3,h=22+rand()*22,l=(rand()-.5)*10,X=f1(x+l),Y=f1(y-h),k=rand();
  if(k<.12){hd+=`<path d="M${f1(x-2.6)} ${f1(y)}L${f1(x-1.8)} ${f1(y-22)}H${f1(x+1.8)}L${f1(x+2.6)} ${f1(y)}Z" fill="#CDB88F"></path><path d="M${f1(x-10)} ${f1(y-20)}Q${f1(x-8)} ${f1(y-32)} ${f1(x)} ${f1(y-32)}Q${f1(x+8)} ${f1(y-32)} ${f1(x+10)} ${f1(y-20)}Z" fill="#A8683A"></path>`;continue}
  st+=`M${f1(x)} ${f1(y)}Q${f1(x)} ${f1(y-h*.6)} ${X} ${Y}`;
  if(k<.45)hd+=[0,1,2,3,4,5].map(a=>`<circle cx="${f1(X+3.6*Math.cos(a*1.047))}" cy="${f1(Y+3.6*Math.sin(a*1.047))}" r="2.9" fill="#fff" stroke="#BDB59C" stroke-width=".9"></circle>`).join('')+`<circle cx="${X}" cy="${Y}" r="2.3" fill="${C.nectar}"></circle>`;
  else if(k<.72)hd+=`<circle cx="${X}" cy="${Y}" r="4" fill="${C.nectar}"></circle><circle cx="${X}" cy="${Y}" r="1.7" fill="${C.comb}"></circle>`;
  else hd+=[0,1,2,3,4].map(a=>`<ellipse cx="${f1(X+(a%2?1.5:-1.5)-l*a*.03)}" cy="${f1(Y+a*3)}" rx="2.3" ry="1.9" fill="${S.papers.c}"></ellipse>`).join('')}
 // layers: pale hill, grass, things, soil, turf, network
 const band=(f,z)=>{let d=`M0 ${f1(z(0))}`;for(let x=0;x<=W;x+=10)d+=`L${x} ${f1(f(x))}`;for(let x=W;x>=0;x-=10)d+=`L${x} ${f1(z(x))}`;return d+'Z'};
 const hill=band(x=>top(x)-9-6*Math.sin(x/210+seed*1.7)-3*Math.sin(x/88),x=>top(x)+4),dirt=band(top,()=>H),turf=band(x=>top(x)-1.5,x=>top(x)+7+1.8*Math.sin(x/9)+1.6*Math.sin(x/23+2)),lip=band(x=>top(x)-1.5,x=>top(x)+2.2+.8*Math.sin(x/17));
 const ART={hive:()=>hive,station:()=>station,sensor:()=>sensor,chick:()=>chick,brown:()=>hen('#A8683A','#7F4A25'),white:()=>hen('#FFFDF6','#D9CCB2',0,'#8B7A63'),peck:()=>hen('#6B4A35','#4E3425',1)};
 const things=scene.map(o=>o.k==='worm'?'':o.k==='bee'?at(o.x,o.a,trail(TR[o.b])+bee):at(o.x,top(o.x)+(/hive|station/.test(o.k)?2:-2.5),ART[o.k](),{flip:o.b,s:/brown|white|peck/.test(o.k)?1.12:0})).join('');
 const under=scene.map(o=>o.k==='worm'?at(o.x,102+o.a,worm(o.b)):o.k==='sensor'?at(o.x,top(o.x)-2.5,probes):'').join('');
 return`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="display: block; margin-bottom: -1px"><path d="${hill}" fill="#D3DDB4"></path><path d="${bl[0]}" fill="#A9BD78"></path><path d="${st}" fill="none" stroke="#566F30" stroke-width="1.6"></path>${hd}${things}<path d="${bl[1]}" fill="#7C964D"></path><path d="${bl[2]}" fill="#566F30"></path><path d="${dirt}" fill="${C.soil}"></path>${svgLines(net,'#D9CFBF',C.nectar,C.soil)}<path d="${turf}" fill="#48602A"></path><path d="${lip}" fill="#6B8740"></path>${under}</svg>`}
function reindex(W,H,s,seed,o){const rand=rng(seed),mid=Math.round(W/2/(s*SX)),ox=W/2-mid*s*SX,n=o.n;const seeds=[...Array(n)].map((_,k)=>{const i=Math.round(mid+(k-(n-1)/2)*2);return[i,Math.abs(i)%2?-1:0,[(k-(n-1)/2)*1.1,.8]]});
 return grow({seeds,g:[0,o.gy||.5],s,ox,oy:4,box:[s*.4,-s,W-s*.4,H-s*.5],steps:o.steps,branch:o.b,rand,keep:o.keep||.9,len:o.len||40,spread:o.spread||.8}).map(c=>({p:c.p.map(p=>p.map(f1)),par:c.par,o:c.o}))}
const tint={packages:'#4C938B',slides:'#E88A80',papers:'#A987AC'};
const OUT=path.join(__dirname,'../../theme/art/');
const save=(n,s)=>fs.writeFileSync(OUT+n+'.svg',s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ aria-hidden="true"| style="[^"]*"/g,'').replace(/><\/(path|circle|ellipse)>/g,'/>')+'\n');
save('hero',HA.svg);
// soil footers
for(const[n,seed]of[['home',8],['papers',17],['slides',18],['open-source',23]])save('soil-'+n,ground(seed).replace('width="100%" height="190"','width="2000" height="190"'));
// circuit traces behind the sharp panels
for(const[n,k,seed]of[['open-source','packages',23],['papers','papers',17]]){const ch=reindex(620,212,26,seed,{n:4,b:.6,steps:18,spread:.3,keep:.55,gy:.35}),net=draw(ch,0,{s:26,w:6,pad:8});ch.forEach(c=>{if(c.par<0){const[x,y]=c.p[0].map(Number),g=q=>`M${f1(x-q)} ${f1(y)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`;net.pads+=g(8);net.holes+=g(3.5)}});
 save('panel-'+n,`<svg width="620" height="244" viewBox="0 -22 620 244">${svgLines(net,tint[k],C.comb,S[k].c)}</svg>`)}
// honeycomb behind the round panels
for(const[n,col]of[['home',C.trace],['slides','#D9564B']]){let o='';const R=44;for(let b=0;b<3;b++)for(let a=0;a<9;a++){const x=600-(a+(b%2)/2)*R*SX*2,y=44+b*R*1.5;if(a>[4.4,3.4,6.4][b])continue;o+=`<path d="${hexPath(x,y,R-4,3)}" fill="${(a*3+b*5)%9<1?col:'none'}" stroke="${col}" stroke-width="3.5"></path>`}save('panel-'+n,`<svg width="620" height="244" viewBox="0 -12 620 244">${o}</svg>`)}
console.log(JSON.stringify({px:HA.px,py:HA.py,pr:HA.pr,W:HA.W,H:HA.H,clip:hexPath(HA.pr,HA.pr,HA.pr-8,4),glyph:hexPath(50,57.5,54,5)}));
