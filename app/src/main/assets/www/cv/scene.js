// المبنى ثلاثي الأبعاد: بناء يرتفع مرحلة بعد مرحلة مع التمرير. لا يعمل إلا بعد SceneStart عند أول دخول، ويتوقف كلياً عند الخروج. WebGL2 بلا مكتبات خارجية.
window.SceneStart=()=>{
const $=i=>document.getElementById(i),U=App.ui;
/* ---------- المراحل: c مركز النظر، R نصف قطر الإطار، y الدوران، t الميل، v الأدوات، l روابط ---------- */
const S=[
{n:'🏠 المبنى',h:'بناء كامل، من الحفر إلى السطح',p:'مرّر إلى الأعلى لترى كيف يرتفع مرحلة بعد مرحلة. اسحب يميناً ويساراً لتدويره، أو المس أي جزء.',c:[0,1.7,0],R:4.4,y:.62,t:.3},
{n:'🧭 الحفر',h:'🧭 الحفر',p:'الحفرة أوسع من الأساس، وجوانبها مائلة حتى لا تنهار. التراب المستخرج يكبر حجمه نحو الربع.',v:['dig'],l:['#l-4b','درس الحفر والردم'],c:[0,-.35,0],R:4.2,y:.5,t:.62},
{n:'🧱 الأساسات',h:'🧱 الأساسات',p:'بيتون نظافة، ثم أساس تحت كل عمود، ثم شيناجات تربطها. هذا أول ما يحمل البناء وآخر ما نستطيع إصلاحه.',v:['conc','cover'],l:['#l-1f','درس مخطط الأساسات'],c:[0,-.6,0],R:3.7,y:.72,t:.55},
{n:'📏 الأعمدة',h:'📏 الأعمدة',p:'رُدم حول الأساسات، وصُبت الأرضية، وارتفعت الأعمدة. فوق كل عمود أشاير تنتظر الطابق التالي.',v:['lap','ties'],l:['#l-3g','درس حديد العمود'],c:[0,1.1,0],R:3.8,y:.45,t:.24},
{n:'🧊 البلاطات',h:'🧊 الجوائز والبلاطات',p:'القالب والدعامات تحمل البيتون الطري. تبقى الدعامات حتى يحمل السقف نفسه، ولا تُفك قبل موعدها.',v:['conc','strike'],l:['#forms','نماذج استلام الصب'],c:[0,2,0],R:4.1,y:.78,t:.14},
{n:'🧱 الجدران',h:'🧱 البلوك',p:'الجدران تملأ ما بين الأعمدة. فوق كل نافذة وباب نجفة تحمل البلوك الذي فوقها.',v:['block','plast'],l:['#l-4e','درس البلوك والمونة'],c:[0,2.1,0],R:4.1,y:.4,t:.18},
{n:'🎨 الإكساء',h:'🎨 الإكساء',p:'طينة ودهان ونوافذ وأبواب ودرابزين. قبل البلاط يُجرّب عزل الحمامات بالماء.',v:['tile','paint'],l:['#fix','عندي مشكلة في الإكساء'],c:[0,2.1,0],R:4,y:.66,t:.16},
{n:'☀️ السطح',h:'☀️ السطح',p:'ميول وعزل وتصوينة ومصرف. أكثر تسرب السطوح يبدأ عند الأطراف والمصارف، لا في الوسط.',v:['area'],l:['#fx-roofl','شخّص تسرب السطح'],c:[0,4.1,0],R:3.5,y:.8,t:.55}];
const N=S.length,TAB=64;let live=true;
$('nav').innerHTML=S.map((s,i)=>`<button data-go="${i}">${s.n}</button>`).join('');
$('steps').innerHTML=S.map(()=>'<section></section>').join('');
$('deck').innerHTML=S.map((s,i)=>i==0?`<article><h1>${s.h}</h1><p>${s.p}</p><button class="go" data-go="1">ابدأ البناء</button><p class="by">إعداد وتجميع: <b>${NEWS.by}</b></p></article>`
:`<article><h2>${s.h}</h2><p>${s.p}</p><div class="acts">${s.v.map(k=>U.byId(k)).filter(k=>k&&U.on('tool_'+k.id)).map(k=>`<a class="go" href="#t-${k.id}">${k.icon} ${k.name}</a>`).join('')}</div><div class="acts"><a class="b" href="${s.l[0]}">${s.l[1]}</a></div></article>`).join('');
const cards=[...$('deck').children],navB=[...$('nav').children];
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const go=i=>window.scrollTo({top:i*$('steps').children[0].offsetHeight,behavior:calm.matches?'auto':'smooth'});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});

const {PI,sin,cos,mix,cl,sm,I,mul,T,RX,RZ,norm,look,rev,cyl,ext,mXY,box,mv,xf,sph,hex}=Geo;
const K={soil:hex('#8a6a4a'),grass:hex('#6f8f52'),pit:hex('#a07f5a'),conc:hex('#b9bec4'),lean:hex('#d9d6cc'),dark:hex('#4b5258'),steel:hex('#7a4a35'),block:hex('#a9a59b'),paint:hex('#ece2cd'),band:hex('#c98a4b'),glass:hex('#6fb0d6'),wood:hex('#c99a5f'),door:hex('#7b4a2b'),prop:hex('#2f6fd0'),white:hex('#eef1f2'),roof:hex('#5a6470'),tank:hex('#2f7fc0'),leaf:hex('#4f8a4a')};
/* ---------- WebGL ---------- */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){cv.remove();$('pause').remove();$('labels').innerHTML='<p class="nogl">جهازك لا يدعم العرض ثلاثي الأبعاد، والأدوات كلها تعمل كالمعتاد.</p>'}
const sh=(v,fr)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,fr]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'n');gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
// s: أول مرحلة يظهر فيها الجزء، وe: آخر مرحلة (بلا e يبقى إلى النهاية)، k: المرحلة التي يفتحها لمسه
const parts=[],add=(s,geo,col,o={})=>{const q={s,col,metal:0,pat:0,k:s||1,...o};if(gl){const a=new Float32Array(geo);q.vao=gl.createVertexArray();gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);q.n=a.length/6}parts.push(q);return q};
const up=(r,y0,y1,x,z,seg=20)=>mv(xf(cyl(y0,y1,r,.01,seg),RZ(PI/2)),x,0,z),many=L=>L.reduce((a,g)=>{for(let i=0;i<g.length;i++)a.push(g[i]);return a},[]);
/* ---------- الأرض والحفرة ---------- */
const GX=5.4,GZ=4.3,PX=3.7,PZ=2.8,QX=3.35,QZ=2.45,D=-1.3,Bt=-1.75; // حدود الأرض، ثم الحفرة من الأعلى ومن الأسفل
add(0,many([box(-GX,-PX,D,-.05,-GZ,GZ,0),box(PX,GX,D,-.05,-GZ,GZ,0),box(-PX,PX,D,-.05,-GZ,-PZ,0),box(-PX,PX,D,-.05,PZ,GZ,0),box(-GX,GX,Bt,D,-GZ,GZ,0)]),K.soil);
add(0,many([box(-GX,-PX,-.05,0,-GZ,GZ,0),box(PX,GX,-.05,0,-GZ,GZ,0),box(-PX,PX,-.05,0,-GZ,-PZ,0),box(-PX,PX,-.05,0,PZ,GZ,0)]),K.grass);
{const o=[],w=(a,b,c,d)=>Geo.quad(o,a,b,c,d);w([-PX,0,-PZ],[-PX,0,PZ],[-QX,D,QZ],[-QX,D,-QZ]);w([PX,0,PZ],[PX,0,-PZ],[QX,D,-QZ],[QX,D,QZ]);w([-PX,0,PZ],[PX,0,PZ],[QX,D,QZ],[-QX,D,QZ]);w([PX,0,-PZ],[-PX,0,-PZ],[-QX,D,-QZ],[QX,D,-QZ]);add(0,o,K.pit)}
add(1,many([[-1.7,-3.55,.6],[-.5,-3.6,.55],[.6,-3.5,.48]].map(([x,z,h])=>mv(xf(rev([[0,h*1.25],[h*.55,h*.62],[h,0]],24),RZ(PI/2)),x,0,z))),K.pit,{e:2});
/* ---------- الهيكل ---------- */
const CX=[-2.6,0,2.6],CZ=[-1.7,1.7],each=f=>many(CX.flatMap(x=>CZ.map(z=>f(x,z)))),Y1=2,Y2=2.2,Y3=4.1,Y4=4.3;
add(2,each((x,z)=>box(x-.62,x+.62,D,D+.06,z-.62,z+.62,.005)),K.lean);add(2,each((x,z)=>box(x-.52,x+.52,D+.06,D+.42,z-.52,z+.52,.02)),K.conc);add(2,each((x,z)=>box(x-.15,x+.15,D+.42,0,z-.15,z+.15,.01)),K.conc);
add(2,many([...CZ.map(z=>box(-2.6,2.6,-.3,0,z-.11,z+.11,.01)),...CX.map(x=>box(x-.11,x+.11,-.3,0,-1.7,1.7,.01))]),K.conc);
const bars=(y0,y1)=>each((x,z)=>many([[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>up(.018,y0,y1,x+a*.1,z+b*.1,8))));
add(2,bars(0,.55),K.steel,{metal:.3,e:2});
add(3,box(-PX,PX,D+.01,-.01,-PZ,PZ,0),K.pit,{k:3});add(3,box(-3,3,-.02,.1,-2.1,2.1,.01),K.conc);
add(3,each((x,z)=>box(x-.15,x+.15,.1,Y1,z-.15,z+.15,.012)),K.conc);add(3,bars(Y1,Y1+.55),K.steel,{metal:.3,e:3});
const beams=(a,b)=>many([...CZ.map(z=>box(-2.75,2.75,a,b,z-.13,z+.13,.01)),...CX.map(x=>box(x-.13,x+.13,a,b,-1.7,1.7,.01))]);
add(4,beams(1.72,Y1),K.conc);add(4,box(-3,3,Y1,Y2,-2.1,2.1,.015),K.conc);add(4,box(-.2,2.8,Y1+.02,Y2,2.05,2.95,.015),K.conc);
add(4,each((x,z)=>box(x-.15,x+.15,Y2,Y3,z-.15,z+.15,.012)),K.conc);add(4,beams(3.82,Y3),K.conc);add(4,box(-3,3,Y3,Y4,-2.1,2.1,.015),K.conc);
{const P=[],W=[];for(const[a,b]of[[.1,1.96],[Y2,4.06]])for(let x=-2;x<=2;x+=.8)for(const z of[-1.1,0,1.1]){P.push(up(.035,a,b-.12,x,z,10));P.push(box(x-.1,x+.1,b-.12,b-.08,z-.1,z+.1,.005))}for(const y of[1.88,3.98])for(const z of[-1.1,0,1.1])W.push(box(-2.4,2.4,y,y+.07,z-.05,z+.05,.005));for(const y of[1.95,4.05])W.push(box(-2.42,2.42,y,y+.045,-1.5,1.5,.003));for(let x=.2;x<2.8;x+=.8)P.push(up(.035,0,1.95,x,2.6,10));W.push(box(-.2,2.8,1.95,2.02,2.15,2.95,.003));add(4,many(P),K.prop,{metal:.3,e:4});add(4,many(W),K.wood,{e:4})}
/* ---------- الجدران: فتحات [بداية، نهاية، أسفل، أعلى] ---------- */
const wall=(a,b,y0,y1,O,mk)=>{const o=[],X=[a,...O.flatMap(q=>[q[0],q[1]]),b];for(let i=0;i<X.length;i+=2)if(X[i+1]-X[i]>.01)o.push(mk(X[i],X[i+1],y0,y1));for(const[c,d,e,f]of O){if(e>.01)o.push(mk(c,d,y0,y0+e));if(y0+f<y1-.01)o.push(mk(c,d,y0+f,y1))}return o};
const FR=[[[-2.45,-.15],[[-1.75,-.85,.75,1.45]]],[[.15,2.45],[[.75,1.75,0,1.45]]]],BK=[[[-2.45,-.15],[[-1.7,-.9,.8,1.4]]],[[.15,2.45],[[.9,1.7,.8,1.4]]]],SD=[[[-1.55,1.55],[[-.5,.5,.75,1.45]]]],LV=[[.1,1.72],[Y2,3.82]];
const walls=t=>{const o=[];for(const[y0,y1]of LV){for(const[z,L]of[[1.7,FR],[-1.7,BK]])for(const[[a,b],O]of L)o.push(...wall(a,b,y0,y1,O,(p,q,r,s)=>box(p,q,r,s,z-t,z+t,0)));for(const x of[-2.6,2.6])for(const[[a,b],O]of SD)o.push(...wall(a,b,y0,y1,O,(p,q,r,s)=>box(x-t,x+t,r,s,p,q,0)))}return many(o)};
add(5,walls(.09),K.block,{pat:1});
{const o=[];for(const[y0]of LV)for(const[z,L]of[[1.7,FR],[-1.7,BK]])for(const[,O]of L)for(const[c,d,,f]of O)o.push(box(c-.12,d+.12,y0+f,y0+f+.12,z-.1,z+.1,.005));add(5,many(o),K.conc)}
/* ---------- الإكساء ---------- */
{const o=[];for(const[y0,y1]of LV){for(const[z,L,s]of[[1.7,FR,1],[-1.7,BK,-1]])for(const[[a,b],O]of L)o.push(...wall(a-.32,b+.32,y0,y1+.28,O,(p,q,r,w)=>box(p,q,r,w,z+(s>0?.09:-.19),z+(s>0?.19:-.09),0)));for(const x of[-2.6,2.6])for(const[[a,b],O]of SD)o.push(...wall(a-.34,b+.34,y0,y1+.28,O,(p,q,r,w)=>box(x+(x>0?.09:-.19),x+(x>0?.19:-.09),r,w,p,q,0)))}add(6,many(o),K.paint);
 const G=[],F=[];const win=(c,d,e,f,z,ax)=>{const bx=(p,q,r,s,m,n)=>ax?box(m,n,r,s,p,q,.004):box(p,q,r,s,m,n,.004);G.push(bx(c,d,e,f,z-.015,z+.015));for(const[p,q,r,s]of[[c,c+.05,e,f],[d-.05,d,e,f],[(c+d)/2-.02,(c+d)/2+.02,e,f],[c,d,e,e+.05],[c,d,f-.05,f]])F.push(bx(p,q,r,s,z-.04,z+.04))};
 for(const[y0]of LV){for(const[z,L]of[[1.76,FR],[-1.76,BK]])for(const[,O]of L)for(const[c,d,e,f]of O)if(e>.01||y0>1)win(c,d,y0+e,y0+f,z);for(const x of[-2.66,2.66])win(-.5,.5,y0+.75,y0+1.45,x,1)}
 add(6,many(G),K.glass,{metal:.9});add(6,many(F),K.white);add(6,box(.75,1.75,.1,1.55,1.72,1.79,.01),K.door);add(6,many([box(.5,2,0,.1,1.9,2.7,.01),box(.6,1.9,.1,.14,1.9,2.3,.01)]),K.lean);
 const R=[box(-.2,2.8,Y2+.5,Y2+.55,2.9,2.95,.01),box(-.2,-.15,Y2+.5,Y2+.55,2.1,2.95,.01),box(2.75,2.8,Y2+.5,Y2+.55,2.1,2.95,.01)];for(let x=-.17;x<2.8;x+=.147)R.push(box(x-.01,x+.01,Y2,Y2+.5,2.915,2.935,0));for(let z=2.15;z<2.9;z+=.147)for(const x of[-.175,2.775])R.push(box(x-.01,x+.01,Y2,Y2+.5,z-.01,z+.01,0));add(6,many(R),K.dark,{metal:.5});
 add(6,many([box(-3.02,3.02,Y1-.02,Y2+.01,2.09,2.12,.004),box(-3.02,3.02,Y3-.02,Y4+.01,2.09,2.12,.004),box(3,3.03,Y1-.02,Y2+.01,-2.1,2.1,.004),box(3,3.03,Y3-.02,Y4+.01,-2.1,2.1,.004)]),K.band)}
/* ---------- السطح ---------- */
add(7,box(-2.85,2.85,Y4,Y4+.05,-1.95,1.95,.01),K.roof);add(7,many([box(-3,3,Y4,Y4+.5,1.95,2.1,.012),box(-3,3,Y4,Y4+.5,-2.1,-1.95,.012),box(-3,-2.85,Y4,Y4+.5,-1.95,1.95,.012),box(2.85,3,Y4,Y4+.5,-1.95,1.95,.012)]),K.paint);
add(7,many([box(-3.05,3.05,Y4+.5,Y4+.56,1.9,2.15,.012),box(-3.05,3.05,Y4+.5,Y4+.56,-2.15,-1.9,.012),box(-3.05,-2.8,Y4+.5,Y4+.56,-1.95,1.95,.012),box(2.8,3.05,Y4+.5,Y4+.56,-1.95,1.95,.012)]),K.conc);
add(7,many([up(.42,Y4+.35,Y4+1.15,-1.6,-1,32)]),K.tank,{metal:.1});add(7,many([[-1.9,-1.3],[-1.3,-1.3],[-1.9,-.7],[-1.3,-.7]].map(([x,z])=>box(x-.03,x+.03,Y4+.05,Y4+.36,z-.03,z+.03,.004))),K.dark,{metal:.4});
{const g=[];for(let i=0;i<3;i++)g.push(...xf(box(-.42,.42,-.02,.02,-.62,.62,.005),mul(T(.45+i*.92,Y4+.42,-.7),RX(.5))));add(7,g,hex('#22406e'),{metal:.7,pat:2})}
add(7,many([up(.05,.1,Y4+.1,-2.9,2.2,14),up(.09,Y4+.05,Y4+.12,2.5,1.6,20)]),K.dark,{metal:.4});
add(7,many([[-4.5,3.2,1],[4.6,2.9,.8],[-4.6,-2.6,.9]].map(([x,z,k])=>up(.07*k,0,.7*k,x,z,12))),K.door);add(7,many([[-4.5,3.2,1],[4.6,2.9,.8],[-4.6,-2.6,.9]].map(([x,z,k])=>mv(sph(.55*k,12),x,1.1*k,z))),K.leaf);
/* ---------- بطاقات القيم فوق الرسم ---------- */
const L=[[1,[-3.5,-.5,.9],'ميل الجوانب'],[1,[-1.1,.95,-3.5],'ناتج الحفر'],[1,[0,D+.1,0],'منسوب التأسيس'],[2,[-2.6,-.55,1.7],'رقبة العمود'],[2,[1.3,.12,1.7],'شيناج أرضي'],[2,[2.6,-1,1.7],'أساس منفرد'],[3,[-2.6,Y1+.75,1.7],'أشاير'],[3,[2.6,1.1,1.7],'عمود'],[4,[-1,1,1.7],'دعامات'],[4,[2.7,Y2+.2,2.9],'ظفر (بلكون)'],[4,[-2.7,1.8,1.9],'جائز'],[5,[-1.3,1.8,1.95],'نجفة'],[5,[-.5,1,1.9],'مدماك'],[6,[1.3,Y2+.75,2.95],'درابزين'],[6,[-1.3,.62,1.95],'نافذة'],[7,[-1.6,Y4+1.4,-1],'خزان علوي'],[7,[2.95,Y4+.75,1.2],'تصوينة'],[7,[2.5,Y4+.25,1.6],'مصرف']];
for(const l of L){l.el=document.createElement('div');l.el.style.opacity=0;l.el.innerHTML=l[2];if(gl)$('labels').append(l.el)}

/* ---------- المظللات ---------- */
if(gl){
const VS='in vec3 p,n;uniform mat4 V,M,LM;out vec3 w,N,P;out vec4 sp;void main(){vec4 q=M*vec4(p,1.);w=q.xyz;P=p;N=mat3(M)*n;sp=LM*q;gl_Position=V*q;}';
const main=sh(VS,`in vec3 w,N,P;in vec4 sp;out vec4 o;uniform vec3 col,eye;uniform float al,metal,night,shade;uniform int mode,pat;uniform sampler2DShadow sm;
float shd(float b){if(shade<.5)return 1.;vec3 c=sp.xyz*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;c.z-=b;float s=0.;vec2 d=vec2(1.1/1024.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(sm,vec3(c.xy+vec2(i,j)*d,c.z));return s/9.;}
vec3 env(vec3 r){vec3 c=mix(vec3(.16,.17,.17),vec3(.62,.72,.82),smoothstep(-.35,.7,r.y));return c+vec3(1.1)*smoothstep(.75,.9,dot(r,normalize(vec3(.5,.75,.45))));}
vec3 tone(vec3 c){return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}
void main(){
 if(mode==1){o=vec4(col,1.);return;}
 vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;vec3 k=col;
 if(pat==1){float u=abs(n.x)>.5?P.z:P.x,y=P.y/.2,r=floor(y);float a=abs(fract(y)-.5),b=abs(fract(u/.4+mod(r,2.)*.5)-.5);float g=max(smoothstep(.44,.48,a),smoothstep(.47,.49,b));k=mix(k,k*.55,g*(1.-smoothstep(9.,22.,length(eye-w))*.6));}
 if(pat==2){vec2 q=abs(fract(vec2(P.x*6.,P.z*6.))-.5);k=mix(k,k*2.4,smoothstep(.46,.5,max(q.x,q.y)));}
 vec3 l=normalize(vec3(.55,.8,.6));float nl=max(dot(n,l),0.),s=shd(.0022);
 vec3 amb=mix(vec3(.26,.25,.24),vec3(.55,.60,.66),n.y*.5+.5);vec3 r=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
 vec3 c=k*(amb+nl*s*1.35)*(1.-metal*.6)+env(r)*(mix(vec3(.03),k,metal)+fr*.25*metal)*mix(.6,1.,s)*(.15+metal);
 if(night>.5)c*=.86;o=vec4(tone(c),al);}`);
const depth=sh('in vec3 p;uniform mat4 V,M;void main(){gl_Position=V*M*vec4(p,1.);}','uniform float al;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy)&3;int b[16]=int[](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);if(al<(float(b[q.y*4+q.x])+.5)/16.)discard;o=vec4(1.);}');
const SZ=1024,tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);
const ld=norm([.55,.8,.6]),LV2=look(ld.map((v,i)=>v*14+[0,1.6,0][i]),[0,1.6,0]),LM=mul([1/7.6,0,0,0,0,1/7.6,0,0,0,0,-2/28,0,0,0,-1.05,1],LV2);
/* ---------- الكاميرا والتمرير ---------- */
let vw,vh,dpr=Lite.dpr(),secH=1,ch=[],shade=Lite.on()?0:1,yawU=0,yawT=0,run=!calm.matches,dirty=3,wide=false,night=0,bg=[1,1,1],headH=110,t=0,last=-1,pos=0,V,eye;
const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
const size=()=>{if(!live)return;wide=innerWidth>=860;cv.width=Math.round(cv.clientWidth*dpr);cv.height=Math.round(cv.clientHeight*dpr);vw=cv.clientWidth;vh=cv.clientHeight;secH=$('steps').children[0].offsetHeight;ch=cards.map(c=>c.offsetHeight);headH=document.querySelector('header').offsetHeight;dirty=3};
const theme=()=>{probe.fillStyle=getComputedStyle(document.body).backgroundColor;probe.fillRect(0,0,1,1);const d=probe.getImageData(0,0,1,1).data;bg=[d[0]/255,d[1]/255,d[2]/255];night=bg[1]<.4?1:0;dirty=3};
addEventListener('resize',()=>{size();theme()});new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.fonts?.ready.then(size);addEventListener('scroll',()=>{if(live)dirty=3},{passive:true});
let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0,u:yawT}});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.m=Math.max(drag.m,Math.hypot(d,e.clientY-drag.y));if(drag.m>6){yawT=drag.u-d/vw*4;dirty=3}});
addEventListener('pointerup',e=>{if(drag&&drag.m<=8&&e.target==cv)pick(e.clientX,e.clientY);drag=null});addEventListener('pointercancel',()=>{drag=null});
const setRun=r=>{run=r;$('pause').innerHTML=run?'<span>⏸️</span>إيقاف':'<span>▶️</span>تشغيل';$('pause').setAttribute('aria-label',run?'إيقاف الحركة':'تشغيل الحركة');dirty=3};setRun(run);$('pause').onclick=()=>setRun(!run);
const camera=()=>{const p=cl(scrollY/secH,0,N-1),i=Math.min(N-2,Math.floor(p)),e=sm(.12,.88,p-i),a=S[i],b=S[i+1];pos=i+e;
 const near=Math.round(pos);if(near!=last){last=near;yawT=0;navB.forEach((q,k)=>{q.setAttribute('aria-current',k==near)});const q=navB[near],nv=$('nav');nv.scrollTo({left:q.offsetLeft-nv.clientWidth/2+q.offsetWidth/2,behavior:calm.matches?'auto':'smooth'})}
 cards.forEach((c,k)=>{const o=1-cl(Math.abs(pos-k)*2.6);c.style.opacity=o;c.classList.toggle('on',o>.02);c.inert=o<.5});
 const c=a.c.map((v,k)=>mix(v,b.c[k],e)),R=mix(a.R,b.R,e)+sin(e*PI)*.35,top=headH+8,bot=wide?vh-84:vh-mix(ch[i],ch[i+1],e)-24-TAB,right=wide?vw-Math.max(24,vw/2-620)-400:vw;
 const rh=Math.max(120,bot-top),cx=right/2,cy=(top+bot)/2,tf=Math.tan(.26),half=Math.min(right,rh*1.15)/vh*tf,d=R/half*(wide?.95:1);
 const el=mix(a.t,b.t,e),ya=mix(a.y,b.y,e)+yawU+sin(t*.25)*(pos<.5?.5:.16);eye=[c[0]+d*sin(ya)*cos(el),c[1]+d*sin(el),c[2]+d*cos(ya)*cos(el)];
 const asp=vw/vh,nr=.4*Math.max(1,d*.12),fa=d+40,ox=cx/vw*2-1,oy=1-cy/vh*2,Pm=[1/tf/asp,0,0,0,0,1/tf,0,0,-ox,-oy,-(fa+nr)/(fa-nr),-1,0,0,-2*fa*nr/(fa-nr),0];V=mul(Pm,look(eye,c))};
// كل جزء ينزل إلى مكانه عندما تأتي مرحلته. وفي البداية يظهر البناء كاملاً
const prep=()=>{const whole=1-sm(.08,.6,pos);for(const q of parts){let a=q.s?sm(q.s-.55,q.s-.08,pos):1;if(q.e)a*=1-sm(q.e+.3,q.e+.75,pos);const f=q.e?0:whole;q._a=Math.max(a,f);q._m=T(0,q.s&&f<a?(1-a)*.9:0,0)}};
const draw=(q,pr,al)=>{gl.uniformMatrix4fv(pr.u.M,false,q._m);if(pr.u.al)gl.uniform1f(pr.u.al,al);gl.bindVertexArray(q.vao);gl.drawArrays(gl.TRIANGLES,0,q.n)};
const frame=()=>{prep();
 if(shade){gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth.p);gl.uniformMatrix4fv(depth.u.V,false,LM);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);for(const q of parts)if(q._a>.05)draw(q,depth,q._a)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...bg,1);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.useProgram(main.p);const u=main.u;gl.uniformMatrix4fv(u.V,false,V);gl.uniformMatrix4fv(u.LM,false,LM);gl.uniform3fv(u.eye,eye);gl.uniform1f(u.night,night);gl.uniform1f(u.shade,shade);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(u.sm,0);gl.uniform1i(u.mode,0);gl.disable(gl.BLEND);
 const go1=q=>{gl.uniform3fv(u.col,q.col);gl.uniform1f(u.metal,q.metal);gl.uniform1i(u.pat,q.pat);draw(q,main,q._a)};
 for(const q of parts)if(q._a>=.995)go1(q);
 const gh=parts.filter(q=>q._a<.995&&q._a>.01);if(gh.length){gl.colorMask(false,false,false,false);for(const q of gh)go1(q);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(const q of gh)go1(q);gl.disable(gl.BLEND)}
 for(const l of L){const o=sm(.75,.97,1-Math.abs(pos-l[0]));if(o!=l.o){l.el.style.opacity=l.o=o;l.el.style.visibility=o?'visible':'hidden'}if(!o)continue;
  const p=l[1],c=[0,1,3].map(r=>V[r]*p[0]+V[4+r]*p[1]+V[8+r]*p[2]+V[12+r]),W2=l.el.offsetWidth/2,H=l.el.offsetHeight,x=cl((c[0]/c[2]*.5+.5)*vw,W2+8,vw-W2-8),y=cl((.5-c[1]/c[2]*.5)*vh,headH+H/2+4,vh);l.el.style.transform=`translate(${x-W2}px,${y-H/2}px)`}};
const pick=(x,y)=>{camera();prep();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.useProgram(main.p);gl.uniformMatrix4fv(main.u.V,false,V);gl.uniform1i(main.u.mode,1);
 for(const q of parts)if(q._a>.5){gl.uniform3f(main.u.col,q.k*30/255,0,0);draw(q,main,1)}
 const r=Math.round(12*dpr),px=new Uint8Array(r*r*4);gl.readPixels(Math.round(x*dpr-r/2),Math.round(cv.height-y*dpr-r/2),r,r,gl.RGBA,gl.UNSIGNED_BYTE,px);const cnt={};for(let i=0;i<px.length;i+=4){const k=Math.round(px[i]/30);if(k)cnt[k]=(cnt[k]||0)+1}
 const b=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];frame();if(b)go(+b[0])};
/* ---------- الحلقة، مع تخفيف تلقائي للأجهزة الضعيفة ---------- */
let half=false,idle=0,pt=0,acc=0,cn=0,fps=0;
const loop=now=>{if(!live){idle=1;return}const raw=(now-pt)/1000,dt=Math.min(.05,raw);pt=now;if(run)t+=dt;const dy=yawT-yawU;yawU+=dy*Math.min(1,dt*9);if(Math.abs(dy)>.001)dirty=2;
 if(run&&raw<.5){acc+=raw;cn++;if(acc>1.5){fps=Math.round(cn/acc);if(fps<38){if(dpr>1.3){dpr=Math.max(1.25,dpr-.4);size()}else if(shade)shade=0;else if(dpr>.9){dpr=.85;size()}}App.perf=`${fps} إطاراً/ث، دقة ${dpr.toFixed(2)}×، الظلال ${shade?'مفعّلة':'متوقفة'}`;acc=cn=0}}
 if(Lite.on()&&run&&dirty<1&&(half=!half)){requestAnimationFrame(loop);return}if(run||dirty>0){camera();frame();dirty--}requestAnimationFrame(loop)};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
size();theme();requestAnimationFrame(loop);
window.Scene={show(){live=true;size();theme();if(idle){idle=0;pt=performance.now();requestAnimationFrame(loop)}},hide(){live=false},size};window.__dbg={set:(s,T0)=>{scrollTo({top:s*secH,behavior:'instant'});run=false;if(T0!=null)t=T0;dirty=5}};
}else{window.Scene={show(){},hide(){},size(){}};const up2=()=>{const k=Math.round(cl(scrollY/$('steps').children[0].offsetHeight,0,N-1));cards.forEach((c,i)=>{c.classList.toggle('on',i==k);c.style.opacity=i==k?1:0});navB.forEach((q,i)=>q.setAttribute('aria-current',i==k))};addEventListener('scroll',up2,{passive:true});up2()}
};
