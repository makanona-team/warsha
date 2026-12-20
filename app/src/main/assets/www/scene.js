// المشهد ثلاثي الأبعاد للصفحة الرئيسية. محرك WebGL2 صغير بلا مكتبات خارجية.
{
const $=i=>document.getElementById(i);
/* ---------- أمثلة الأرقام: كلها محسوبة هنا ---------- */
const U=.0409; // متر لكل وحدة رسم: المسافة بين المحورين 90 مم
const P=750,n1=1450,z1=15,z2=45,eff=.97;
const T1=P/(2*Math.PI*n1/60),n2=n1*z1/z2,T2=T1*z2/z1*eff,d2=.135;
const Ft=2*T2/d2,Fr=Ft*Math.tan(Math.PI/9),Fg=(Ft+Fr)*Math.SQRT1_2,Fc=600;
const XG=-2.4,XA=-1,XC=1,XB=3;
const RB=(Fc*(XC-XA)+Fg*(XA-XG))/(XB-XA),MA=Fg*(XA-XG)*U,MC=RB*(XB-XC)*U;
const f=(v,d=0)=>v.toFixed(d);
/* ---------- المحطات ---------- */
const S=[
{n:'الآلة',h:'آلة واحدة، وكل أدواتك فيها',p:'مرّر للأعلى لتدخل إلى أجزائها، أو المس أي جزء. اسحب يميناً ويساراً لتدويرها.',c:[.1,3.5,-.4],R:4.15,y:.62,t:.26},
{n:'⚡ نقل الحركة',h:'⚡ نقل الحركة',p:`محرك ${P/1000} كيلوواط يدور ${n1} دورة في الدقيقة. من هذين الرقمين يبدأ حساب العزم في كل ما بعده.`,v:['drive'],c:[-.2,5.55,-1.56],R:1.75,y:.85,t:.22,g:['motor']},
{n:'⚙️ المسننات',h:'⚙️ المسننات',p:`${z1} سناً تدير ${z2} سناً: السرعة تنقص إلى الثلث، والعزم يزيد ثلاث مرات تقريباً.`,v:['~gear'],c:[-2.4,4.65,-.5],R:2.55,y:-1.02,t:.14,g:['gears']},
{n:'📐 الأعمدة',h:'📐 الأعمدة والعزوم',p:'البرتقالي عزم الانحناء والبنفسجي عزم الفتل. أخطر مقطع تحت الكامة، حيث يجتمع أكبر انحناء مع الفتل.',v:['shaft','key'],c:[.5,4.15,0],R:3.4,y:.2,t:.2,g:['shaft','gears','cam']},
{n:'🎯 التوافقات',h:'🎯 توافقات ISO 286',p:'البيرنغ مفكك ليظهر مكان جلوسه على العمود. التوافق k6 يشدّه بتداخل بين 2 و25 ميكرون، فلا ينزلق.',v:['fits','bearing'],c:[3.75,4.25,0],R:1.5,y:.82,t:.2,g:['bear','shaft']},
{n:'🔄 الكامات',h:'🔄 الكامات',p:'شكل الكامة هو الذي يقرر متى ينزل المكبس وكم يقف ومتى يعود. النابض يبقي البكرة ملامسة لها.',v:['~cam'],c:[1,3.45,0],R:1.6,y:.62,t:.16,g:['cam','ram','shaft']},
{n:'📄 ثني الصاج',h:'📄 ثني الصاج',p:'السنبك يدفع الصاج داخل القالب. الأداة تحسب لك طول القطعة قبل الثني حتى تخرج بالمقاس الصحيح.',v:['bend'],c:[1,1.5,.1],R:1.3,y:.3,t:.2,g:['press','ram']},
{n:'📏 القياس',h:'📏 القدمة والميكرومتر',p:'القطعة خرجت، والآن نقيسها. ستتدرب على قراءة التدريج بإصبعك ويصحح لك التطبيق كل قراءة.',v:['vernier','micro'],c:[-.95,1.45,1.75],R:1.2,y:-.12,t:.16,g:['mic']},
{n:'💧 المضخات',h:'💧 المضخات ومحركاتها',p:'السائل يدخل من المركز، والمروحة تقذفه إلى الحلزون فيخرج بضغط أعلى. احسب الرفع أولاً، ثم القدرة والمحرك.',v:['tdh','motor'],c:[2.15,1.75,1.7],R:1.55,y:-.8,t:.18,g:['pump']},
{n:'🧰 الكل',h:'🧰 اختر من أين تبدأ',p:'',c:[.1,3.5,-.4],R:4.15,y:.4,t:.3}];
const N=S.length,TAB=64;let live=true;
$('nav').innerHTML=S.map((s,i)=>`<button data-go="${i}">${s.n}</button>`).join('');
$('steps').innerHTML=S.map(()=>'<section></section>').join('');
$('deck').innerHTML=S.map((s,i)=>i==0?`<article><h1>${s.h}</h1><p>${s.p}</p><button class="go" data-go="1">ابدأ الجولة</button><a class="go alt" href="#tools">🧰 كل الأدوات</a><p class="by">تجهيز: <b>${NEWS.by}</b></p></article>`
:i==N-1?`<article><h2>${s.h}</h2><div class="grid">${S.slice(1,-1).map((q,k)=>`<button data-go="${k+1}">${q.n}</button>`).join('')}</div><a class="go" href="#tools">🧰 كل الأدوات</a></article>`
:`<article><h2>${s.h}</h2><p>${s.p}</p><div class="acts">${s.v.map(App.cardBtn).join('')}</div></article>`).join('');
const cards=[...$('deck').children],navB=[...$('nav').children];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const go=i=>window.scrollTo({top:i*$('steps').children[0].offsetHeight,behavior:calm.matches?'auto':'smooth'});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});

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
const gear=(z,m)=>{const r=m*z/2,rb=r*cos(PI/9),ra=r+m,rf=r-1.25*m,inv=a=>Math.tan(a)-a,h=PI/2/z+inv(PI/9),pts=[];
 for(let k=0;k<z;k++){const c=k*2*PI/z,fl=[];for(let i=0;i<=6;i++){const q=mix(Math.max(rb,rf),ra,i/6),al=Math.acos(Math.min(1,rb/q));fl.push([q,h-inv(al)-.0035])}
  const add=(q,t)=>pts.push([q*cos(c+t),q*sin(c+t)]);add(rf,-PI/z*.98);add(rf,-fl[0][1]-.01);fl.forEach(([q,t])=>add(q,-t));[...fl].reverse().forEach(([q,t])=>add(q,t));add(rf,fl[0][1]+.01)}return pts};
/* الكامة */
const LIFT=.45,rb0=.62,rr=.22,cyc=t=>t-sin(2*PI*t)/2/PI;
const camH=a=>{a=((a/(2*PI))%1+1)%1;return a<.27?cyc(a/.27):a<.4?1:a<.67?1-cyc((a-.4)/.27):0};
const camR=a=>rb0+LIFT*camH(a);
const camP=[...Array(120)].map((_,i)=>{const a=i/120*2*PI;return[camR(a)*cos(a),camR(a)*sin(a)]});
const follow=ph=>{let d=0;for(let i=-40;i<=40;i++){const a=i/40*1.1,r=camR(PI+a-ph),s=r*sin(a);if(Math.abs(s)<rr)d=Math.max(d,r*cos(a)+Math.sqrt(rr*rr-s*s))}return d};

/* ---------- WebGL ---------- */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){cv.remove();$('pause').remove();$('labels').innerHTML='<p class="nogl">جهازك لا يدعم العرض ثلاثي الأبعاد، والأدوات كلها تعمل كالمعتاد.</p>'}
const sh=(v,fr)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,fr]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'n');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
const parts=[];
const add=(g,geo,col,o={})=>{const q={g,col,metal:.2,m:null,...o};if(gl){const a=new Float32Array(geo);q.vao=gl.createVertexArray();gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);q.n=a.length/6}parts.push(q);return q};
const hex=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const C={green:hex('#3d8270'),dgreen:hex('#2a5d51'),blue:hex('#2160d4'),steel:hex('#c3cbd0'),dark:hex('#3b474b'),brass:hex('#d9a441'),red:hex('#d8432b'),sheet:hex('#e6ebee'),black:hex('#1f272a'),yel:hex('#f4b81c'),or:hex('#f07f13'),vio:hex('#7a3fd0')};

/* ---------- الآلة ---------- */
const Y=4,PY=Y+2.2*Math.SQRT1_2,PZ=-2.2*Math.SQRT1_2,MOD=2.2*2/(z1+z2);
let t=2.2,st={e:0};                        // t زمن الآلة
const W=.62,phiW=()=>-PI/4-W*t,phiP=()=>-PI/4+PI+PI/z1+3*W*t;
const ph=()=>-W*t;                          // طور العمود والكامة
const onS=(x=0)=>()=>mul(T(x,Y,0),RX(ph()));
// القاعدة
add('base',box(-3.3,3.9,.3,.6,-1.5,2.3,.05),C.green);
for(const x of[-2.9,3.5])for(const z of[-1.1,1.9])add('base',xf(cyl(0,.3,.2,.03,24),mul(T(x,0,z),RZ(PI/2))),C.black);
// علبة المسننات: غلاف يحيط بدائرتين
{const pts=[];const c1=[Y,0,1.95],c2=[PY,PZ,.95],d=2.2,ba=-PI/4,al=Math.acos((c1[2]-c2[2])/d);
 for(let i=0;i<=44;i++){const a=mix(ba+al,ba+2*PI-al,i/44);pts.push([c1[0]+c1[2]*cos(a),c1[1]+c1[2]*sin(a)])}
 for(let i=0;i<=16;i++){const a=mix(ba-al,ba+al,i/16);pts.push([c2[0]+c2[2]*cos(a),c2[1]+c2[2]*sin(a)])}
 add('house',ext(pts,-2.95,-1.85,mYZ,.07),C.green);add('house',ext(pts.map(p=>[Y+(p[0]-Y)*1.035,p[1]*1.035]),-2.47,-2.33,mYZ,.02),C.dgreen);
 add('house',box(-2.95,-1.85,.6,2.7,-1.1,1.1,.04),C.green);
 const b=[];for(const x of[-3,-1.85])for(let i=0;i<9;i++){const a=ba+al+.25+i*.44;b.push(...mv(cyl(0,.05,.07,.01,6),x,Y+1.78*cos(a),1.78*sin(a)))}add('house',b,C.steel,{metal:.9});
 add('house',mv(ring(-3.04,-2.95,0,.5),0,Y,0),C.dgreen);add('house',mv(ring(-3.02,-2.95,0,.34),0,PY,PZ),C.dgreen)}
// المسننات
const gw=gear(z2,MOD),gp=gear(z1,MOD),mW=()=>mul(T(0,Y,0),RX(phiW())),mP=()=>mul(T(0,PY,PZ),RX(phiP()));
add('gears',ext(gw,-2.62,-2.18,mYZ,0,1.32),C.steel,{metal:.95,m:mW});
add('gears',rev([[-2.62,1.33],[-2.62,1.3],[-2.46,1.26],[-2.46,.56],[-2.66,.5],[-2.66,.25],[-2.14,.25],[-2.14,.5],[-2.34,.56],[-2.34,1.26],[-2.18,1.3],[-2.18,1.33]],64),C.brass,{metal:.8,m:mW});
{const b=[];for(let i=0;i<6;i++)b.push(...xf(ring(-2.475,-2.325,0,.19,.01,28),mul(RX(i*PI/3),T(0,.9,0))));add('gears',b,C.dark,{metal:.4,m:mW})}
add('gears',ext(gp,-2.65,-2.15,mYZ,0,.2),C.steel,{metal:.95,m:mP});
add('gears',cyl(-2.8,-1.7,.21),C.steel,{metal:.95,m:mP});
// المحرك
const mM=()=>T(0,PY,PZ);
add('motor',ring(-1.85,-1.68,0,.93,.03),C.dark,{m:mM});
{const z=36,p=[];for(let i=0;i<z;i++){const a=i/z*2*PI,w=PI/z;for(const[r,k]of[[.7,-.98],[.7,-.42],[.86,-.3],[.86,.3],[.7,.42]])p.push([r*cos(a+k*w),r*sin(a+k*w)])}add('motor',ext(p,-1.5,.6,mYZ,0,.3),C.blue,{m:mM})}
add('motor',rev([[-1.68,0],[-1.68,.8],[-1.62,.84],[-1.5,.84],[-1.44,.72],[-1.44,0]]),C.blue,{m:mM});
add('motor',rev([[.55,0],[.55,.82],[.6,.88],[1.12,.88],[1.2,.8],[1.2,.66],[1.14,.66],[1.14,.74],[.68,.8],[.68,0]]),C.dark,{m:mM});
add('motor',ext([[.62,-.42],[1.02,-.42],[1.02,.42],[.62,.42]],-1.0,-.1,mYZ,.04),C.blue,{m:mM});
{const b=[];for(let i=0;i<9;i++)b.push(...xf(box(.75,1.05,.16,.7,-.015,.015,0),RX(i*2*PI/9)));b.push(...cyl(.7,1.12,.2));add('motor',b,C.yel,{m:mP})}
{const b=[];for(const r of[.22,.4,.58])b.push(...ring(1.15,1.175,r,r+.025,.004,40));for(let i=0;i<4;i++)b.push(...xf(box(1.14,1.165,.0,.7,-.015,.015,0),RX(i*PI/2+.4)));add('motor',b,C.black,{m:mM})}
// العمود
add('shaft',rev([[-2.95,0],[-2.95,.2],[-2.9,.245],[-1.3,.245],[-1.3,.3],[.3,.3],[.3,.36],[.55,.36],[.55,.3],[2.7,.3],[2.7,.245],[3.6,.245],[3.65,.2],[3.65,0]],48),C.steel,{metal:.95,m:onS()});
add('shaft',box(-.6,.1,.27,.36,-.06,.06,.01),C.brass,{metal:.8,m:onS()});
// المساند والبيرنغات
const ped=x=>ext([[.6,-.8],[.6,.8],[Y-.45,.55],[Y-.45,-.55]],x-.24,x+.24,mYZ,.04);
for(const[g,x]of[['bearA',XA],['house2',XB]]){add(g,ped(x),C.green);add(g,mv(ring(x-.28,x+.28,.58,.8,.04),0,Y,0),C.green);const b=[];for(const z of[-.62,.62])b.push(...box(x-.4,x+.4,.6,.75,z-.16,z+.16,.02));add(g,b,C.dgreen)}
for(const[g,x]of[['bearA',XA],['bear',XB]]){const ex=k=>()=>g=='bear'?st.e*k:0,o=ex(.42),q=ex(.85),u=ex(1.28);
 add(g,ring(x+.02,x+.32,.49,.58),C.steel,{metal:.95,m:()=>T(o(),Y,0)});
 const b=[];for(let i=0;i<9;i++)b.push(...xf(sph(.088),mul(RX(i*2*PI/9),T(x+.17,.41,0))));add(g,b,C.sheet,{metal:1,m:()=>mul(T(q(),Y,0),RX(ph()*.4))});
 add(g,ring(x+.13,x+.21,.385,.435,.005),C.brass,{metal:.8,m:()=>mul(T(q(),Y,0),RX(ph()*.4))});
 add(g,ring(x+.02,x+.32,.25,.335),C.steel,{metal:.95,m:()=>mul(T(u(),Y,0),RX(ph()))})}
// الكامة والمكبس
add('cam',ext(camP,.8,1.2,mYZ,.02),C.red,{metal:.35,m:onS()});
add('cam',ring(.66,1.34,.3,.46),C.steel,{metal:.9,m:onS()});
const fy=()=>Y-follow(ph());
add('ram',cyl(.84,1.16,rr,.02),C.steel,{metal:.95,m:()=>mul(T(0,fy(),0),RX(-ph()*2.8))});
const mR=()=>T(0,fy(),0);
add('ram',cyl(.62,1.38,.07,.01,20),C.dark,{metal:.8,m:mR});
add('ram',[...box(.64,.78,-.42,.14,-.14,.14,.02),...box(1.22,1.36,-.42,.14,-.14,.14,.02),...box(.64,1.36,-.5,-.36,-.2,.2,.02)],C.dark,{metal:.5,m:mR});
add('ram',xf(cyl(-1.62,-.45,.13,.01,28),mul(T(1,0,0),RZ(PI/2))),C.steel,{metal:.95,m:mR});
const RT=1.36; // ارتفاع رأس السنبك وهو مرفوع فوق الصاج
const base0=Y-(rb0+rr);
add('ram',ext([[-.3,-1.5],[-.3,-1.62],[-.07,-1.7],[-.012,base0*-1+RT+.04],[.012,base0*-1+RT+.04],[.07,-1.7],[.3,-1.62],[.3,-1.5]].map(([a,b])=>[a+1,b]),-.6,.6,mXY,.01),C.steel,{metal:.85,m:mR});
{const o=[],n=150,tn=5.5,r=.23,w=.028;const c=i=>{const a=i/n*tn*2*PI;return[r*cos(a),i/n,r*sin(a)]};for(let i=0;i<n;i++)for(let k=0;k<6;k++){const pt=(i,k)=>{const a=i/n*tn*2*PI,b=k/6*2*PI,q=c(i),nr=[cos(b)*cos(a),sin(b),cos(b)*sin(a)];return[[q[0]+w*nr[0],q[1]+w*nr[1]*1.2,q[2]+w*nr[2]],nr]};const[A,a]=pt(i,k),[B,b]=pt(i+1,k),[D,d]=pt(i+1,k+1),[E,e]=pt(i,k+1);tri(o,A,B,D,a,b,d);tri(o,A,D,E,a,d,e)}
 add('ram',o,C.yel,{metal:.5,m:()=>mul(T(1,2.02,0),Sc(1,fy()-.5-2.02,1))})}
add('guide',box(-.78,2.78,1.72,2.0,-.42,.42,.04),C.green);
add('guide',xf(ring(1.66,2.06,.14,.3,.02),mul(T(1,0,0),RZ(PI/2))),C.brass,{metal:.8});
// القالب والصاج
add('press',ext([[.25,.6],[1.75,.6],[1.75,.78],[1.55,.84],[1.55,1.3],[1.42,1.3],[1,.8],[.58,1.3],[.45,1.3],[.45,.84],[.25,.78]],-.65,.65,mXY,.015),C.dark,{metal:.6});
const bend=()=>{const a=((ph()-PI)%(2*PI)+2*PI)%(2*PI)/(2*PI);return a};
// السير الزمني: h ارتفاع الكامة عند نقطة التماس
const cyclePos=()=>(((PI-ph())/(2*PI))%1+1)%1;
const wing=s=>()=>{const c=cyclePos(),down=(base0-fy()),tip=RT+.04-down;let d=cl(1.33-tip,0,.5),z=0;
 if(c>.4&&c<.9)d=Math.max(d,c<.67?.385:.385);                       // يبقى مثنياً بعد صعود السنبك
 if(c>.74&&c<.9){z=sm(.74,.9,c)*2.2}else if(c>=.9){d=0;z=-(1-sm(.9,.99,c))*1.6}
 const an=Math.atan2(d,.42);return mul(T(1,1.325-d*1.0,z),mul(Sc(s,1,1),RZ(an)))};
const alphaS=()=>{const c=cyclePos();return c>.74&&c<.9?1-sm(.8,.89,c):c>=.9?sm(.9,.96,c):1};
for(const s of[1,-1])add('press',box(0,.86,0,.045,-.5,.5,.004),C.sheet,{metal:1,m:wing(s),a:alphaS});
// الميكرومتر
{const mT=()=>T(-1.35,1.55,1.75),A=[],R=.52,r=.36;for(let i=0;i<=30;i++){const a=PI+i/30*PI;A.push([R*cos(a)*1.02,R*sin(a)])}A.push([R,.12],[r+.02,.12]);for(let i=30;i>=0;i--){const a=PI+i/30*PI;A.push([r*cos(a),r*sin(a)*.95])}A.push([-r,.12],[-R,.12]);
 add('mic',ext(A,-.07,.07,mXY,.02),C.blue,{m:mT});
 add('mic',cyl(-.42,-.026,.055,.006,24),C.steel,{metal:.95,m:mT});add('mic',cyl(.026,.5,.055,.006,24),C.steel,{metal:.95,m:mT});
 add('mic',cyl(.36,.98,.1,.01,32),C.sheet,{metal:.8,m:mT});
 {const b=[];for(let i=0;i<5;i++)b.push(...box(.54+i*.085,.546+i*.085,i%2?-.045:0,i%2?0:.05,.09,.1015,0));b.push(...box(.54,.92,-.003,.003,.095,.102,0));add('mic',b,C.black,{m:mT})}
 {const z=40,p=[];for(let i=0;i<z;i++){const a=i/z*2*PI;p.push([.15*cos(a),.15*sin(a)],[.142*cos(a+PI/z),.142*sin(a+PI/z)])}add('mic',ext(p,.92,1.3,mYZ,0,.05),C.dark,{metal:.7,m:mT})}
 add('mic',rev([[.8,.1],[.8,.112],[.92,.145],[.92,.05]]),C.sheet,{metal:.8,m:mT});add('mic',cyl(1.3,1.45,.075,.01,24),C.steel,{metal:.9,m:mT});
 add('mic',box(-.026,.026,-.28,.5,-.16,.16,.004),C.sheet,{metal:.9,m:mT});
 add('mic',[...box(-.2,.2,-.95,-.82,-.25,.25,.02),...box(-.05,.05,-.84,-.46,-.05,.05,.01)],C.black,{m:mT})}
// مضخة طاردة مركزية بمحركها، ومقطع الحلزون مفتوح لتظهر المروحة
{const mT=()=>T(0,1.35,1.7),spiral=[...Array(72)].map((_,i)=>{const a=i/72*2*PI,r=.43+.17*((((PI/2-a)/(2*PI))%1+1)%1);return[r*cos(a),r*sin(a)]});
 add('pump',ext(spiral,1.55,1.95,mYZ,.02,.385),C.blue,{m:mT});add('pump',ring(1.88,1.97,0,.43,.01),C.dark,{m:mT});
 const up=mul(T(0,0,.49),RZ(PI/2));add('pump',xf(cyl(0,.92,.115,.01,28),mul(T(1.75,0,0),up)),C.blue,{m:mT});add('pump',xf(cyl(.92,1.0,.2,.01,28),mul(T(1.75,0,0),up)),C.steel,{metal:.9,m:mT});
 add('pump',ring(1.0,1.56,.1,.145,.01,36),C.blue,{m:mT});add('pump',ring(.94,1.02,.1,.22,.01,36),C.steel,{metal:.9,m:mT});
 const b=[...ring(1.82,1.87,0,.365,.01,48),...cyl(1.58,1.86,.085,.02,28)];for(let i=0;i<6;i++){const o=[],n=10;for(let j=0;j<=n;j++){const r=mix(.07,.355,j/n),a=.95*j/n;o.push([r*cos(a)-.014*sin(a),r*sin(a)+.014*cos(a)])}for(let j=n;j>=0;j--){const r=mix(.07,.355,j/n),a=.95*j/n;o.push([r*cos(a)+.014*sin(a),r*sin(a)-.014*cos(a)])}b.push(...xf(ext(o,1.62,1.83,mYZ,0),RX(i*PI/3)))}
 add('pump',b,C.brass,{metal:.75,m:()=>mul(mT(),RX(-t*1.9))});
 add('pump',cyl(1.95,2.45,.06,.01,20),C.steel,{metal:.95,m:()=>mul(mT(),RX(-t*1.9))});add('pump',ring(2.08,2.3,.05,.15,.02,28),C.red,{m:()=>mul(mT(),RX(-t*1.9))});
 const z=28,p=[];for(let i=0;i<z;i++){const a=i/z*2*PI,w=PI/z;for(const[r,k]of[[.3,-.98],[.3,-.42],[.37,-.3],[.37,.3],[.3,.42]])p.push([r*cos(a+k*w),r*sin(a+k*w)])}
 add('pump',ext(p,2.48,3.3,mYZ,0,.1),C.green,{m:mT});add('pump',[...ring(2.4,2.5,.05,.37,.02),...ring(3.28,3.55,0,.36,.04)],C.dark,{m:mT});add('pump',box(2.7,3.05,.34,.5,-.14,.14,.02),C.green,{m:mT});
 add('pump',[...box(2.5,3.3,-.75,-.28,-.26,.26,.02),...box(1.62,1.92,-.75,-.4,-.22,.22,.02)],C.dgreen,{m:mT})}
// الأسهم والمخططات (k = المحطة التي تظهر فيها)
const arrow=(a,b,r=.05)=>{const d=sub(b,a),l=Math.hypot(...d),x=norm(d),y=norm(cross(Math.abs(x[1])>.9?[0,0,1]:[0,1,0],x)),z=cross(x,y);return xf(rev([[0,0],[0,r],[l-r*5,r],[l-r*5,r*2.6],[l,0]],20),[...x,0,...y,0,...z,0,...a,1])};
const arc=(x,R,a0,a1,r)=>{const o=[],n=40;for(let i=0;i<n;i++)for(let k=0;k<10;k++){const pt=(i,k)=>{const a=mix(a0,a1,i/n),b=k/10*2*PI,nr=[sin(b),cos(b)*cos(a),cos(b)*sin(a)];return[[x+r*nr[0],R*cos(a)+r*nr[1],R*sin(a)+r*nr[2]],nr]};const[A,a]=pt(i,k),[B,b]=pt(i+1,k),[D,d]=pt(i+1,k+1),[E,e]=pt(i,k+1);tri(o,A,B,D,a,b,d);tri(o,A,D,E,a,d,e)}
 const s=Math.sign(a1-a0),p=[x,R*cos(a1),R*sin(a1)],d=[0,-sin(a1)*s,cos(a1)*s];o.push(...arrow(p,[x,p[1]+d[1]*r*7,p[2]+d[2]*r*7],r*1.3));return o};
add('fx',mv(arc(1.45,.62,-.6,3.4,.05),0,PY,PZ),C.or,{k:1});
add('fx',mv(arc(-3.0,1.15,2.6,.2,.05),0,Y,0),C.or,{k:2});add('fx',mv(arc(-3.0,.36,-2.2,1.6,.035),0,PY,PZ),C.vio,{k:2});
{const k=1.05/MC,pl=(pts,y0,s,z)=>{const o=[];for(let i=0;i+1<pts.length;i++){const[a,u]=pts[i],[b,v]=pts[i+1];quad(o,[a,y0,z],[b,y0,z],[b,y0+s*v,z],[a,y0+s*u,z])}return o};
 const M=[[XG,0],[XA,MA*k],[XC,MC*k],[XB,0]];add('fx',pl(M,Y+.5,1,0),C.or,{k:3,al:.55,flat:1});
 const ln=[];for(let i=0;i<3;i++)ln.push(...arrowLine([M[i][0],Y+.5+M[i][1],0],[M[i+1][0],Y+.5+M[i+1][1],0]));ln.push(...arrowLine([XG,Y+.5,0],[XB,Y+.5,0]));add('fx',ln,C.or,{k:3,flat:1});
 const h=T2*k;add('fx',pl([[XG,h],[XC,h]],Y-.5,-1,0),C.vio,{k:3,al:.5,flat:1});const l2=[];for(const[a,b]of[[[XG,0],[XC,0]],[[XC,0],[XC,h]],[[XC,h],[XG,h]],[[XG,h],[XG,0]]])l2.push(...arrowLine([a[0],Y-.5-a[1],0],[b[0],Y-.5-b[1],0]));add('fx',l2,C.vio,{k:3,flat:1});
 S[3].top=Y+.5+MC*k;S[3].bot=Y-.5-h}
function arrowLine(a,b){const d=sub(b,a),l=Math.hypot(...d),x=norm(d),y=norm(cross(Math.abs(x[1])>.9?[0,0,1]:[0,1,0],x)),z=cross(x,y);return xf(rev([[0,.016],[l,.016]],8),[...x,0,...y,0,...z,0,...a,1])}
add('fx',arrow([XB+.17,Y+1.5,0],[XB+.17,Y+.84,0],.05),C.or,{k:4});
add('fx',arrow([1.75,3.35,0],[1.75,2.5,0],.05),C.or,{k:5});
add('fx',arrow([1,2.65,.75],[1,1.95,.75],.05),C.or,{k:6});
add('fx',arrow([.45,1.35,1.7],[.92,1.35,1.7],.05),hex('#1d8fe0'),{k:8});add('fx',arrow([1.75,2.42,2.19],[1.75,2.95,2.19],.05),hex('#1d8fe0'),{k:8});
/* بطاقات القيم فوق الرسم */
const L=[
[1,()=>[1.45,PY+.95,PZ],`العزم <bdi>${f(T1,1)} N·m</bdi>`],
[2,()=>[-2.7,PY+.85,PZ],`<bdi>${f(n1)} rpm</bdi>`],[2,()=>[-2.7,Y-1.15,.75],`<bdi>${f(n2)} rpm</bdi>، <bdi>${f(T2,1)} N·m</bdi>`],
[3,()=>[XC,S[3].top+.28,0],`أكبر انحناء <bdi>${f(MC,1)} N·m</bdi>`],[3,()=>[-.7,S[3].bot-.28,0],`الفتل <bdi>${f(T2,1)} N·m</bdi>`],
[4,()=>[XB+.17,Y+1.68,0],`حمل البيرنغ <bdi>${f(RB)} N</bdi>`],[4,()=>[XB+1.45,Y-.62,0],'الحلقة الداخلية على العمود <bdi>Ø20 k6</bdi>'],
[5,()=>[1.75,3.55,0],`القوة <bdi>${Fc} N</bdi>`],[5,()=>[1,4.95,0],()=>`المشوار <bdi>${f((base0-fy())*U*1000,1)} mm</bdi>`],
[6,()=>[1,2.85,.75],`<bdi>${Fc} N</bdi>`],
[7,()=>[-1.2,2.35,1.75],'سماكة الصاج <bdi>2.00 mm</bdi>'],
[8,()=>[.65,1.0,1.7],'السحب'],[8,()=>[1.75,3.12,2.19],'الدفع']];
for(const l of L){l.el=document.createElement('div');l.el.style.opacity=0;if(typeof l[2]=='string')l.el.innerHTML=l[2];if(gl)$('labels').append(l.el)}
const pickOf={motor:1,gears:2,house:2,shaft:3,bearA:3,bear:4,house2:4,cam:5,ram:6,guide:6,press:6,mic:7,pump:8};

/* ---------- المظللات ---------- */
if(gl){
const VS='in vec3 p,n;uniform mat4 V,M,LM;out vec3 w,N;out vec4 sp;void main(){vec4 q=M*vec4(p,1.);w=q.xyz;N=mat3(M)*n;sp=LM*q;gl_Position=V*q;}';
const main=sh(VS,`in vec3 w,N;in vec4 sp;out vec4 o;uniform vec3 col,eye,bg;uniform float al,metal,night,shade;uniform int mode;uniform sampler2DShadow sm;
float shd(float b){if(shade<.5)return 1.;vec3 c=sp.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;c.z-=b;float s=0.;vec2 d=vec2(1.1/1024.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(sm,vec3(c.xy+vec2(i,j)*d,c.z));return s/9.;}
vec3 env(vec3 r){float sky=smoothstep(-.35,.9,r.y);vec3 c=mix(vec3(.10,.12,.13),vec3(.62,.68,.72),sky);c+=vec3(1.5)*smoothstep(.72,.86,dot(r,normalize(vec3(.5,.75,.45))));c+=vec3(.7)*smoothstep(.55,.62,r.x*.2+r.y*.6+r.z*.5)*(1.-smoothstep(.72,.8,r.x*.2+r.y*.6+r.z*.5));c+=vec3(.25,.3,.38)*smoothstep(.6,.95,-r.x);return c;}
vec3 tone(vec3 c){return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}
void main(){
 if(mode==1){o=vec4(col,1.);return;}
 if(mode==2){float d=length(w.xz-vec2(.2,.2));float f=1.-smoothstep(5.,11.,d);vec3 c=bg*mix(1.,night>.5?1.35:.93,f);vec2 q=abs(w.xz-vec2(.3,.4))-vec2(4.5,2.95);float e=max(q.x,q.y);float ln=smoothstep(.10,.08,abs(e));c=mix(c,vec3(.95,.72,.1),ln*f*.85);c*=1.-(1.-shd(.0015))*.42*f;o=vec4(c,1.);return;}
 vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;
 if(mode==3){o=vec4(pow(col,vec3(1./2.2)),al);return;}
 vec3 l=normalize(vec3(.45,.85,.5));float nl=max(dot(n,l),0.),s=shd(.0022);
 vec3 amb=mix(vec3(.20,.21,.20),vec3(.50,.54,.56),n.y*.5+.5);float fr=pow(1.-max(dot(n,v),0.),5.);
 vec3 r=reflect(-v,n);vec3 dif=col*(amb+nl*s*1.25+max(dot(n,normalize(vec3(-.7,.2,.4))),0.)*.18);
 vec3 sp0=mix(vec3(.045),col,metal);vec3 spec=env(r)*(sp0+(1.-sp0)*fr*.5)*mix(.55,1.,s);
 vec3 c=dif*(1.-metal*.78)+spec*mix(.8,1.05,metal);float ao=smoothstep(-.6,1.6,w.y);c*=mix(.72,1.,ao);if(night>.5)c*=.88;
 o=vec4(tone(c),al);}`);
const depth=sh('in vec3 p;uniform mat4 V,M;void main(){gl_Position=V*M*vec4(p,1.);}','uniform float al;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int b[16]=int[](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);if(al<(float(b[q.y*4+q.x])+.5)/16.)discard;o=vec4(1.);}');
const SZ=1024,tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);
const ld=norm([.45,.85,.5]),LV=look(ld.map((v,i)=>v*14+[.2,2.6,0][i]),[.2,2.6,0]),LM=mul([1/6.2,0,0,0,0,1/6.2,0,0,0,0,-2/26,0,0,0,-1.08,1],LV);
const floor=add('floor',[-14,0,-14,0,1,0,14,0,-14,0,1,0,14,0,14,0,1,0,-14,0,-14,0,1,0,14,0,14,0,1,0,-14,0,14,0,1,0],[1,1,1]);parts.pop();

/* ---------- الكاميرا والتمرير ---------- */
let vw,vh,dpr=Math.min(devicePixelRatio||1,2),secH=1,ch=[],shade=1,yawU=0,yawT=0,run=!calm.matches,dirty=3,wide=false,night=0,bg=[1,1,1],headH=110;
const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const size=()=>{if(!live)return;vw=innerWidth;vh=innerHeight;wide=vw>=860;cv.width=Math.round(cv.clientWidth*dpr);cv.height=Math.round(cv.clientHeight*dpr);vw=cv.clientWidth;vh=cv.clientHeight;secH=$('steps').children[0].offsetHeight;ch=cards.map(c=>c.offsetHeight);headH=document.querySelector('header').offsetHeight;dirty=3};
const theme=()=>{probe.fillStyle=getComputedStyle(document.body).backgroundColor;probe.fillRect(0,0,1,1);const d=probe.getImageData(0,0,1,1).data;bg=[d[0]/255,d[1]/255,d[2]/255];night=bg[1]<.4?1:0;dirty=3};
addEventListener('resize',()=>{size();theme()});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);const themeObs=new MutationObserver(theme);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts?.ready.then(size);addEventListener('scroll',()=>{if(live)dirty=3},{passive:true});
let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0,u:yawT}});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.hypot(d,e.clientY-drag.y));if(drag.m>6){yawT=cl(drag.u-d/vw*2.6,-1.3,1.3);dirty=3}});
addEventListener('pointerup',e=>{if(drag&&drag.m<=8&&e.target==cv)pick(e.clientX,e.clientY);drag=null});addEventListener('pointercancel',()=>{drag=null});
let last=-1,pos=0,V,eye,w8={};
const setRun=r=>{run=r;$('pause').innerHTML=run?'<span>⏸️</span>إيقاف':'<span>▶️</span>تشغيل';$('pause').setAttribute('aria-label',run?'إيقاف الحركة':'تشغيل الحركة');dirty=3};setRun(run);$('pause').onclick=()=>setRun(!run);
const camera=()=>{const p=cl(scrollY/secH,0,N-1),i=Math.min(N-2,Math.floor(p)),e=sm(.12,.88,p-i),a=S[i],b=S[i+1];pos=i+e;
 const near=Math.round(pos);if(near!=last){last=near;yawT=0;navB.forEach((q,k)=>{q.setAttribute('aria-current',k==near)});const q=navB[near],nv=$('nav');nv.scrollTo({left:q.offsetLeft-nv.clientWidth/2+q.offsetWidth/2,behavior:calm.matches?'auto':'smooth'})}
 cards.forEach((c,k)=>{const o=1-cl(Math.abs(pos-k)*2.6);c.style.opacity=o;c.classList.toggle('on',o>.02);c.inert=o<.5});
 st.e=Math.max(0,1-Math.abs(pos-4)*1.3);st.e=sm(0,1,st.e);
 const c=a.c.map((v,k)=>mix(v,b.c[k],e)),hop=sin(e*PI)*.5,R=mix(a.R,b.R,e)+hop;
 const top=headH+8,bot=wide?vh-84:vh-mix(ch[i],ch[i+1],e)-24-TAB,left=0,right=wide?vw-Math.max(24,vw/2-620)-400:vw;
 const rw=right-left,rh=Math.max(120,bot-top),cx=(left+right)/2,cy=(top+bot)/2,tf=Math.tan(.26),half=Math.min(rw,rh)/vh*tf,d=R/half*(wide?.95:1);
 const el=mix(a.t,b.t,e),ya=mix(a.y,b.y,e)+yawU;eye=[c[0]+d*sin(ya)*cos(el),c[1]+d*sin(el),c[2]+d*cos(ya)*cos(el)];
 const asp=vw/vh,nr=.4*Math.max(1,d*.12),fa=d+40,ox=cx/vw*2-1,oy=1-cy/vh*2,Pm=[1/tf/asp,0,0,0,0,1/tf,0,0,-ox,-oy,-(fa+nr)/(fa-nr),-1,0,0,-2*fa*nr/(fa-nr),0];V=mul(Pm,look(eye,c));
 w8={};for(const[k,s]of[[i,1-e],[i+1,e]]){const g=S[k].g;for(const q of['base','house','house2','motor','gears','shaft','bearA','bear','cam','ram','guide','press','mic','pump'])w8[q]=(w8[q]||0)+s*(!g||g.includes(q)?1:0)}};
const mode=m=>gl.uniform1i(main.u.mode,m);
const draw=(q,pr,al)=>{gl.uniformMatrix4fv(pr.u.M,false,q._m);if(pr.u.al)gl.uniform1f(pr.u.al,al);gl.bindVertexArray(q.vao);gl.drawArrays(gl.TRIANGLES,0,q.n)};
const prep=()=>{for(const q of parts){q._m=q.m?q.m():(q._m||I());q._a=q.k!=null?sm(.55,.95,1-Math.abs(pos-q.k))*(q.al||1):mix(q.g=='base'?.16:.085,1,sm(0,1,w8[q.g]))*(q.a?q.a():1)}};
const frame=()=>{prep();
 if(shade){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth.p);gl.uniformMatrix4fv(depth.u.V,false,LM);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);for(const q of parts)if(q.k==null&&q._a>.12)draw(q,depth,(q._a-.085)/.915)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...bg,1);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.useProgram(main.p);const u=main.u;gl.uniformMatrix4fv(u.V,false,V);gl.uniformMatrix4fv(u.LM,false,LM);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.bg,bg);gl.uniform1f(u.night,night);gl.uniform1f(u.shade,shade);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.sm,0);
 gl.disable(gl.BLEND);mode(2);floor._m=I();draw(floor,main,1);mode(0);
 const go1=q=>{gl.uniform3fv(u.col,q.col);gl.uniform1f(u.metal,q.metal);draw(q,main,q._a)};
 for(const q of parts)if(q.k==null&&q._a>=.995)go1(q);
 for(const q of parts)if(q.k!=null&&q._a>=.995&&!q.flat)go1(q);
 // الأجزاء الباهتة: عمق أولاً ثم لون، فلا تظهر طبقاتها الداخلية
 const gh=parts.filter(q=>q.k==null&&q._a<.995&&q._a>.01);gl.colorMask(false,false,false,false);for(const q of gh)go1(q);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(const q of gh)go1(q);
 gl.disable(gl.DEPTH_TEST);for(const q of parts)if(q.k!=null&&q._a>.01&&(q.flat||q._a<.995)){mode(q.flat?3:0);go1(q)}gl.enable(gl.DEPTH_TEST);
 for(const l of L){const o=sm(.7,.97,1-Math.abs(pos-l[0]));if(o!=l.o){l.el.style.opacity=l.o=o;l.el.style.visibility=o?'visible':'hidden'}if(!o)continue;if(typeof l[2]=='function'){const h=l[2]();if(h!=l.h)l.el.innerHTML=l.h=h}
  const p=l[1](),c=[0,1,3].map(r=>V[r]*p[0]+V[4+r]*p[1]+V[8+r]*p[2]+V[12+r]),W2=l.el.offsetWidth/2,H=l.el.offsetHeight;const x=cl((c[0]/c[2]*.5+.5)*vw,W2+8,vw-W2-8),y=cl((.5-c[1]/c[2]*.5)*vh,headH+H/2+4,vh);l.el.style.transform=`translate(${x-W2}px,${y-H/2}px)`}};
const pick=(x,y)=>{camera();prep();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.useProgram(main.p);gl.uniformMatrix4fv(main.u.V,false,V);mode(1);
 for(const q of parts)if(pickOf[q.g]){gl.uniform3f(main.u.col,pickOf[q.g]*30/255,0,0);draw(q,main,1)}
 const r=Math.round(12*dpr),px=new Uint8Array(r*r*4),X=Math.round(x*dpr-r/2),Yp=Math.round(cv.height-y*dpr-r/2);gl.readPixels(X,Yp,r,r,gl.RGBA,gl.UNSIGNED_BYTE,px);const cnt={};for(let i=0;i<px.length;i+=4){const k=Math.round(px[i]/30);if(k)cnt[k]=(cnt[k]||0)+1}
 const b=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];frame();if(b)go(+b[0])};
/* ---------- الحلقة، مع تخفيف تلقائي للأجهزة الضعيفة ---------- */
let pt=0,acc=0,cn=0,fps=0;
const loop=now=>{if(!live){pt=now;requestAnimationFrame(loop);return}const raw=(now-pt)/1000,dt=Math.min(.05,raw);pt=now;if(run)t+=dt;const dy=yawT-yawU;yawU+=dy*Math.min(1,dt*9);if(Math.abs(dy)>.001)dirty=2;
 if(run&&raw<.5){acc+=raw;cn++;if(acc>1.5){fps=Math.round(cn/acc);if(fps<38){if(dpr>1.3){dpr=Math.max(1.25,dpr-.4);size()}else if(shade)shade=0;else if(dpr>.9){dpr=.85;size()}}App.perf=`${fps} إطاراً/ث، دقة ${dpr.toFixed(2)}×، الظلال ${shade?'مفعّلة':'متوقفة'}`;acc=cn=0}}
 if(run||dirty>0){camera();frame();dirty--}requestAnimationFrame(loop)};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
size();theme();requestAnimationFrame(loop);
window.Scene={show(){live=true;size();theme()},hide(){live=false},size};window.__dbg={set:(s,T0)=>{scrollTo({top:s*secH,behavior:'instant'});run=false;if(T0!=null)t=T0;dirty=5},get fps(){return fps}};
}else{window.Scene={show(){},hide(){},size(){}};const up=()=>{const k=Math.round(cl(scrollY/$('steps').children[0].offsetHeight,0,N-1));cards.forEach((c,i)=>{c.classList.toggle('on',i==k);c.style.opacity=i==k?1:0});navB.forEach((q,i)=>q.setAttribute('aria-current',i==k))};addEventListener('scroll',up,{passive:true});up()}
}
