// رياضيات ومجسمات مشتركة بين مشهد الرئيسية وعارض الأدوات ثلاثي الأبعاد
(function(root){
/* ---------- رياضيات ---------- */
const PI=Math.PI,sin=Math.sin,cos=Math.cos,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const r=new Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++)r[c*4+i]=a[i]*b[c*4]+a[4+i]*b[c*4+1]+a[8+i]*b[c*4+2]+a[12+i]*b[c*4+3];return r};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],Sc=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const RX=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],RZ=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};

/* ---------- بناء المجسمات ---------- */
const tri=(o,a,b,c,na,nb,nc)=>{if(!na)na=nb=nc=norm(cross(sub(b,a),sub(c,a)));o.push(...a,...na,...b,...nb,...c,...nc)};
const quad=(o,a,b,c,d,n1,n2)=>{tri(o,a,b,c,n1,n1&&(n2||n1),n2||n1);tri(o,a,c,d,n1,n2||n1,n1)};
// جسم دوراني حول المحور X من مقطع [x,r]
const rev=(pr,seg=48)=>{const o=[];for(let i=0;i+1<pr.length;i++){const[x0,r0]=pr[i],[x1,r1]=pr[i+1],dx=x1-x0,dr=r1-r0,l=Math.hypot(dx,dr);if(!l)continue;
 for(let k=0;k<seg;k++){const a=k/seg*2*PI,b=(k+1)/seg*2*PI,p=(x,r,t)=>[x,r*cos(t),r*sin(t)],n=t=>[-dr/l,dx/l*cos(t),dx/l*sin(t)];
  tri(o,p(x0,r0,a),p(x1,r1,a),p(x1,r1,b),n(a),n(a),n(b));tri(o,p(x0,r0,a),p(x1,r1,b),p(x0,r0,b),n(a),n(b),n(b))}}return o};
const cyl=(x0,x1,r,b=.03,seg=48)=>rev([[x0,0],[x0,r-b],[x0+b,r],[x1-b,r],[x1,r-b],[x1,0]],seg);
const ring=(x0,x1,ri,ro,b=.015,seg=56)=>rev([[x0,ri],[x0,ro-b],[x0+b,ro],[x1-b,ro],[x1,ro-b],[x1,ri],[x0,ri]],seg);
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
const ear=p=>{let ix=p.map((_,i)=>i);const out=[],cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let guard=0;
 while(ix.length>3&&guard++<5e3){let ok=0;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(cr(p[a],p[b],p[c])<=1e-9)continue;
  if(ix.some(q=>q!=a&&q!=b&&q!=c&&cr(p[a],p[b],p[q])>=0&&cr(p[b],p[c],p[q])>=0&&cr(p[c],p[a],p[q])>=0))continue;out.push([a,b,c]);ix.splice(i,1);ok=1;break}if(!ok)ix.splice(0,1)}
 out.push(ix);return out};
// بثق مضلع [a,b] بين c0 و c1 مع شطف للحواف. map يوزع المحاور
const ext=(p,c0,c1,map,bv=.03,hole=0)=>{const o=[];if(area(p)<0)p=[...p].reverse();const n=p.length;
 const en=p.map((a,i)=>{const b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[1]-a[1])/l,-(b[0]-a[0])/l]});
 const vn=p.map((_,i)=>{const a=en[(i+n-1)%n],b=en[i],d=1+a[0]*b[0]+a[1]*b[1];return[(a[0]+b[0])/Math.max(d,.4),(a[1]+b[1])/Math.max(d,.4)]});
 const q=p.map((a,i)=>[a[0]-vn[i][0]*bv,a[1]-vn[i][1]*bv]);
 const nn=(a,b)=>norm(sub(map(a[0],a[1],b||0),map(0,0,0)));
 for(let i=0;i<n;i++){const j=(i+1)%n,sA=en[(i+n-1)%n],sB=en[(j)%n],e=en[i],na=sA[0]*e[0]+sA[1]*e[1]>.8?norm([sA[0]+e[0],sA[1]+e[1],0]):e,nb=sB[0]*e[0]+sB[1]*e[1]>.8?norm([sB[0]+e[0],sB[1]+e[1],0]):e;
  quad(o,map(...p[i],c0+bv),map(...p[j],c0+bv),map(...p[j],c1-bv),map(...p[i],c1-bv),nn(na),nn(nb));
  if(bv){quad(o,map(...p[i],c1-bv),map(...p[j],c1-bv),map(...q[j],c1),map(...q[i],c1),nn(na,.8),nn(nb,.8));quad(o,map(...p[i],c0+bv),map(...p[j],c0+bv),map(...q[j],c0),map(...q[i],c0),nn(na,-.8),nn(nb,-.8))}
  if(hole){const u=a=>{const l=Math.hypot(...a);return[a[0]/l*hole,a[1]/l*hole]};for(const[c,s]of[[c0,-1],[c1,1]])quad(o,map(...q[i],c),map(...q[j],c),map(...u(q[j]),c),map(...u(q[i]),c),nn([0,0],s))}}
 if(!hole)for(const t of ear(q))for(const[c,s]of[[c0,-1],[c1,1]]){const N_=nn([0,0],s);tri(o,...t.map(k=>map(...q[k],c)),N_,N_,N_)}
 return o};
const mYZ=(a,b,c)=>[c,a,b],mXY=(a,b,c)=>[a,b,c];
const box=(x0,x1,y0,y1,z0,z1,b=.03)=>ext([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,mXY,b);
const mv=(g,x,y,z)=>{for(let i=0;i<g.length;i+=6){g[i]+=x;g[i+1]+=y;g[i+2]+=z}return g};
const xf=(g,m)=>{const o=[];for(let i=0;i<g.length;i+=6)for(const w of[1,0]){const k=i+(w?0:3),a=g[k],b=g[k+1],c=g[k+2];for(let r=0;r<3;r++)o.push(m[r]*a+m[4+r]*b+m[8+r]*c+m[12+r]*w)}return o};
const sph=(r,s=14)=>{const p=[];for(let i=0;i<=s;i++){const a=PI*i/s;p.push([-r*cos(a),r*sin(a)])}const o=rev(p,s*2);for(let i=0;i<o.length;i+=6){const n=norm([o[i],o[i+1],o[i+2]]);o[i+3]=n[0];o[i+4]=n[1];o[i+5]=n[2]}return o};
// مسنن بمنحنى involute حقيقي، زاوية ضغط 20
const gear=(z,m,bl=.0035,st=6)=>{const r=m*z/2,rb=r*cos(PI/9),ra=r+m,rf=r-1.25*m,inv=a=>Math.tan(a)-a,h=PI/2/z+inv(PI/9),pts=[];
 for(let k=0;k<z;k++){const c=k*2*PI/z,fl=[];for(let i=0;i<=st;i++){const q=mix(Math.max(rb,rf),ra,i/st),al=Math.acos(Math.min(1,rb/q));fl.push([q,h-inv(al)-bl])}
  const add=(q,t)=>pts.push([q*cos(c+t),q*sin(c+t)]);add(rf,-PI/z*.98);add(rf,-fl[0][1]-.01);fl.forEach(([q,t])=>add(q,-t));[...fl].reverse().forEach(([q,t])=>add(q,t));add(rf,fl[0][1]+.01)}return pts};
const arrow=(a,b,r=.05)=>{const d=sub(b,a),l=Math.hypot(...d),x=norm(d),y=norm(cross(Math.abs(x[1])>.9?[0,0,1]:[0,1,0],x)),z=cross(x,y);return xf(rev([[0,0],[0,r],[l-r*5,r],[l-r*5,r*2.6],[l,0]],20),[...x,0,...y,0,...z,0,...a,1])};
const hex=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const C={green:hex('#3d8270'),dgreen:hex('#2a5d51'),blue:hex('#2160d4'),steel:hex('#c3cbd0'),dark:hex('#3b474b'),brass:hex('#d9a441'),red:hex('#d8432b'),sheet:hex('#e6ebee'),black:hex('#1f272a'),yel:hex('#f4b81c'),or:hex('#f07f13'),vio:hex('#7a3fd0')};
const Geo={PI,sin,cos,mix,cl,sm,I,mul,T,Sc,RX,RZ,sub,cross,norm,dot,look,tri,quad,rev,cyl,ring,area,ear,ext,mYZ,mXY,box,mv,xf,sph,gear,arrow,hex,C};
if(typeof module!=="undefined")module.exports=Geo;else root.Geo=Geo;
})(this);
