/* v3 film kit: one continuous picture per film. Everything is timed to a spoken phrase with P(scene, phrase, seconds). */
window.V3=(()=>{
 const I='#14213D',MU='#5B6478',GR='#2F7D4E',RD='#B8402E',GO='#C08A1E',BL='#2F5D8C',PU='#6D4B8C',PA='#FBFAF7',LI='#D9DCE4';
 const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=u=>{u=cl(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2},out=u=>1-Math.pow(1-cl(u),3),mix=(a,b,u)=>a+(b-a)*u;
 const n=v=>Math.round(v*100)/100,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),key=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
 const at=o=>(o.o!=null&&o.o<1?` opacity="${n(Math.max(0,o.o))}"`:'')+(o.st?` stroke="${o.st}" stroke-width="${o.w||2}"`:'')+(o.d?` stroke-dasharray="${o.d}"`:'')+(o.cap?' stroke-linecap="round" stroke-linejoin="round"':'');
 const R=(x,y,w,h,f,o={})=>w<=.05||h<=.05||o.o<=.01?'':`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}"${o.r?` rx="${o.r}"`:''}${at(o)}/>`;
 const L=(a,b,c,d,s,w=2,o={})=>o.o<=.01?'':`<line x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}"${at({...o,st:s,w})}/>`;
 const O=(x,y,r,f,o={})=>r<=.05||o.o<=.01?'':`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${at(o)}/>`;
 const D=(d,f,o={})=>o.o<=.01?'':`<path d="${d}" fill="${f}"${at(o)}/>`;
 const T=(x,y,s,o={})=>o.o<=.01||o.s===0||s===''?'':`<text x="${n(x)}" y="${n(y)}" font-size="${o.s||17}" fill="${o.c||I}" font-weight="${o.b||600}" text-anchor="${o.a||'start'}"${o.o!=null&&o.o<1?` opacity="${n(o.o)}"`:''}>${esc(s)}</text>`;
 const G=(s,o=1,tr='')=>o<=.01||!s?'':`<g${o<1?` opacity="${n(o)}"`:''}${tr?` transform="${tr}"`:''}>${s}</g>`;
 const at2=(s,x,y,k=1,r=0)=>`<g transform="translate(${n(x)} ${n(y)})${k!==1?` scale(${n(k)})`:''}${r?` rotate(${n(r)})`:''}">${s}</g>`;
 const H=(id,s)=>s?`<g data-card="${id}">${s}</g>`:'';
 /* a term with its meaning: the name in the colour of its shape, the meaning beneath it */
 const TM=(x,y,name,mean,c,o1,o2=0,a='start',s=20)=>T(x,y,name,{s,c,b:750,a,o:o1})+T(x,y+s*1.12,mean,{s:Math.max(14.5,s*.76),c:MU,b:500,a,o:o2});
 /* the operation, named beside the picture that performs it */
 const OP=(x,y,name,ex,o,a='start')=>T(x,y,name.toUpperCase(),{s:12.5,c:GO,b:800,a,o})+T(x,y+25,ex,{s:21,b:750,a,o});
 const OPB=(x,y,name,ex,o,a='start')=>T(x,y,name.toUpperCase(),{s:16,c:GO,b:800,a,o})+T(x,y+27,ex,{s:23,b:750,a,o});
 const mk=(t,C)=>{const W=C.words;if(!W._x){W._x=(Array.isArray(W.w)?W.w:W.w.split('|')).map(key)}
  const T0=(k,ph)=>{const c=C._t||(C._t={}),id=k+'|'+ph;if(id in c)return c[id];const q=ph.split(/\s+/).map(key).filter(Boolean),a=C.beats[k].t-.05,b=C.beats[k+1]?C.beats[k+1].t-.05:1e9;
    const Q=q.join('');for(let i=0;i<W._x.length;i++){if(W.t[i]<a||W.t[i]>=b)continue;let z='';for(let j=i;j<W._x.length&&z.length<Q.length;j++)z+=W._x[j];if(z.startsWith(Q))return c[id]=W.t[i]}
    throw new Error('not spoken in scene '+k+': '+ph)};
  const P=(k,ph,d=.6,lag=0)=>ez((t-T0(k,ph)-lag+.08)/d);
  const S=(k,d=.8,lag=0)=>ez((t-C.beats[k].t-lag+.1)/d);
  return {t,T0,P,S,k:C.beats.reduce((m,b,i)=>t>=b.t-.05?i:m,0)}};
 /* a price tag, coin, loaf and other real things, each centred on 0,0 at about 40 px */
 const loaf=(c='#D9A25B')=>D('M-22 10V-2C-29 -4 -27 -18 -15 -17C-9 -23 9 -23 15 -17C27 -18 29 -4 22 -2V10Z',c,{st:'#8A5A22',w:2,cap:1})+D('M-9 -12l4 7M1 -14l4 7M11 -12l4 7','none',{st:'#8A5A22',w:2,cap:1});
 const coin=(r=11)=>O(0,0,r,'#E0B04A',{st:'#9A6F12',w:2})+T(0,r*.38,'$',{s:r*1.15,c:'#7A5708',b:800,a:'middle'});
 const shop=(w=150,h=110,awn='#B8402E',nm='')=>{let s=R(-w/2,-h,w,h,'#F3E6D0',{st:I,w:2.5});const k=6,q=w*1.12/k;for(let i=0;i<k;i++){const x=-w*.56+i*q;s+=D(`M${n(x)} ${n(-h)}h${n(q)}v16a${n(q/2)} ${n(q/2)} 0 0 1 ${n(-q)} 0Z`,i%2?'#fff':awn,{st:I,w:2})}
   s+=R(-w*.4,-h*.6,w*.45,h*.4,'#CFE3EE',{st:I,w:2})+R(w*.14,-h*.6,w*.24,h*.6,'#7A4E2A',{st:I,w:2})+O(w*.33,-h*.28,2.5,'#E0B04A');return s};
 const van=(c='#E9EDF2')=>D('M-46 14V-22H14V14Z',c,{st:I,w:2.5,cap:1})+D('M14 -12H32L46 2V14H14Z',c,{st:I,w:2.5,cap:1})+D('M20 -7H30L38 2H20Z','#CFE3EE',{st:I,w:1.8})+[-28,28].map(x=>O(x,15,9,I)+O(x,15,3.6,'#fff')).join('');
 const oven=(k=1)=>R(-34,-62,68,62,'#8A93A6',{st:I,w:2.5,r:4})+R(-24,-40,48,28,'#F0A94A',{st:I,w:2})+[-20,-7,7,20].map(x=>O(x,-52,3.4,I)).join('');
 const sack=()=>D('M-20 0C-26 -20 -20 -34 -10 -40L-13 -50H13L10 -40C20 -34 26 -20 20 0Z','#E9D9B8',{st:I,w:2.5,cap:1})+L(-11,-40,11,-40,I,2.5)+T(0,-14,'FLOUR',{s:9.5,a:'middle',b:800,c:'#8A5A22'});
 const cash=m=>{let s='';for(let i=0;i<m;i++)s+=R(-24,-9*(i+1),48,8,'#8FBF9B',{st:'#2F7D4E',w:1.6,r:1.5});return s};
 const tick=(x,y,c=GR,k=1,o=1)=>D(`M${n(x-14*k)} ${n(y)}l${n(10*k)} ${n(11*k)}l${n(20*k)} ${n(-24*k)}`,'none',{st:c,w:5*k,cap:1,o});
 const cross=(x,y,c=RD,k=1,o=1)=>D(`M${n(x-10*k)} ${n(y-10*k)}l${n(20*k)} ${n(20*k)}m0 ${n(-20*k)}l${n(-20*k)} ${n(20*k)}`,'none',{st:c,w:5*k,cap:1,o});
 const arr=(x1,y1,x2,y2,c,o=1,w=3.5)=>{const a=Math.atan2(y2-y1,x2-x1),q=(d,r)=>n(x2+Math.cos(a+d)*r)+' '+n(y2+Math.sin(a+d)*r);return D(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${q(2.6,13)}L${n(x2)} ${n(y2)}L${q(-2.6,13)}`,'none',{st:c,w,cap:1,o})};
 const man=(c='#5C7FA8',sk='#E8B98C')=>O(0,-92,17,sk,{st:I,w:2.5})+D('M-24 0V-46Q-24 -70 0 -70Q24 -70 24 -46V0Z',c,{st:I,w:2.5,cap:1});
 const bank=()=>D('M-70 -86L0 -126L70 -86Z','#E9EDF6',{st:I,w:2.5,cap:1})+R(-62,-86,124,14,'#E9EDF6',{st:I,w:2.5})+[-46,-16,14,44].map(q0=>R(q0-7,-72,14,58,'#fff',{st:I,w:2})).join('')+R(-70,-14,140,14,'#E9EDF6',{st:I,w:2.5});
 const cup=(c='#fff')=>D('M-20 -30H20L15 14Q14 18 9 18H-9Q-14 18 -15 14Z',c,{st:I,w:2.5,cap:1})+D('M19 -22Q36 -22 33 -8Q30 4 17 2','none',{st:I,w:2.5})+D('M-8 -38q-5 -7 0 -14M6 -38q-5 -7 0 -14','none',{st:MU,w:2.2,cap:1});
 const plane=(c='#E9EDF6')=>D('M-92 -6Q-92 -18 -76 -18H52Q88 -14 94 0Q88 8 52 10H-70Q-88 10 -92 -6Z',c,{st:I,w:2.5,cap:1})+D('M-90 -8L-104 -44H-84L-60 -18Z','#2F5D8C',{st:I,w:2.5,cap:1})+D('M-14 2L-46 42H-26L22 4Z','#C7D1E1',{st:I,w:2.5,cap:1})+D('M-8 -18L-26 -40H-14L16 -18Z','#C7D1E1',{st:I,w:2.2,cap:1})+[-44,-28,-12,4,20,36].map(x=>O(x,-7,3.4,'#6FA3C7',{st:I,w:1.2})).join('')+D('M64 -12Q78 -10 82 -4H64Z','#CFE3EE',{st:I,w:1.6});
 const cal=(d,h,c='#B8402E',w=70)=>R(-w/2,-w/2,w,w,'#fff',{st:I,w:2.5,r:6})+D(`M${-w/2} ${-w/2+20}V${-w/2+6}Q${-w/2} ${-w/2} ${-w/2+6} ${-w/2}H${w/2-6}Q${w/2} ${-w/2} ${w/2} ${-w/2+6}V${-w/2+20}Z`,c,{st:I,w:2.5})+T(0,w/2+15,d,{s:15,b:800,a:'middle'})+T(0,w*.3,h,{s:w*.38,b:800,a:'middle'});
 const brace=(x1,x2,y,h,c,o=1)=>D(`M${n(x1)} ${y}v${h}H${n(x2)}v${-h}`,'none',{st:c,w:2.5,o,cap:1});
 return {tick,cross,arr,man,bank,cup,plane,cal,oven,sack,cash,I,MU,GR,RD,GO,BL,PU,PA,LI,cl,ez,out,mix,n,R,L,O,D,T,G,at2,H,TM,OP,OPB,mk,loaf,coin,shop,van,brace}})();
/* record: a vinyl disc, bottom-centre at 0,0; ten records stand for 10 each */
V3.rec=(c,o)=>`<g opacity="${o==null?1:o}"><circle cx="0" cy="-20" r="20" fill="#20242F"/><circle cx="0" cy="-20" r="14" fill="none" stroke="#4A5063" stroke-width="1.4"/><circle cx="0" cy="-20" r="7.5" fill="${c||'#C08A1E'}"/><circle cx="0" cy="-20" r="1.8" fill="#fff"/></g>`;
/* the first sentence of a film gets its own picture; it leaves when the scene's first shape arrives */
V3.opn=(k,t)=>{const {I,MU,GR,RD,GO,BL,PU,LI,R,L,O,D,T,G,at2,shop,loaf,cash,cal,coin,mix,cl,tick}=V3;const TE='#1F7A6D';
 const phone=()=>R(-34,-120,68,120,'#22304F',{st:I,w:2.5,r:10})+R(-27,-108,54,92,'#CFE3EE',{r:3})+O(0,-8,4,'#fff');
 const wr=()=>D('M-36 0L16 -52Q10 -74 30 -84L42 -86L30 -70L36 -60L46 -56L58 -70Q60 -44 32 -36L-20 14Q-30 20 -38 14Q-42 8 -36 0Z','#8A93A6',{st:I,w:2.5});
 const car=()=>D('M-46 8V-4Q-46 -12 -36 -13L-22 -15Q-10 -30 8 -30Q22 -30 32 -15L42 -11Q48 -9 48 -2V8Z','#B8402E',{st:I,w:2.4,cap:1})+D('M-15 -15Q-6 -25 4 -25V-15ZM9 -25Q18 -24 24 -15H9Z','#CFE3EE',{st:I,w:1.5})+[-27,28].map(x=>O(x,8,8,I)+O(x,8,3.2,'#fff')).join('');
 const q=(x,y,s,c=GO)=>T(x,y,'?',{s,b:800,c,a:'middle'}),lab=(x,y,s,c=I)=>T(x,y,s,{s:24,b:800,c,a:'middle'}),g=i=>cl((t-.3-i*.7)/.6);
 const steps=y=>[['gross profit',120,GR],['operating income',30,BL],['net income',24,PU]].map(([n,v,c],i)=>G(R(330,y+i*76,v*3.6,56,c)+T(312,y+36+i*76,n,{s:22,b:750,c,a:'end'}),g(i))).join('');
 const OP={
 c3operating:[8,()=>at2(shop(150,110),230,300,1.7)+lab(230,346,'North')+G(R(430,190,30*13*g(1),84,BL)+T(450,241,g(1)>.7?'profit from the business':'',{s:25,b:800,c:'#fff'}),1)],
 cs3coke:[5.75,()=>at2(D('M-13 0V-52C-13 -66 -6 -70 -6 -84V-96H6V-84C6 -70 13 -66 13 -52V0Z','#E9F1F0',{st:I,w:2.4})+D('M-11.5 -2V-52C-11.5 -60 -7 -66 -6.5 -72H6.5C7 -66 11.5 -60 11.5 -52V-2Z','#5A3323')+R(-7,-102,14,7,I),300,350,2.6)+G(R(200,62,200,306,'none',{st:RD,w:4,d:'12 9',r:12})+T(440,206,'worth a fortune,',{s:27,b:800})+T(440,246,'and not in the accounts',{s:27,b:800,c:RD}),g(2))],
 c3nested:[9,()=>steps(100)],
 c3quizinc:[5.6,()=>['Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>G(at2(cal(d,i+1),130+i*140,180,1.5),cl((t-.3-i*.35)/.4))).join('')+T(480,330,'which of the six days change the profit?',{s:26,b:750,a:'middle',o:g(4)})],
 c3revtiming:[5.6,()=>['Mon','Tue','Wed'].map((d,i)=>G(at2(cal(d,i+4),290+i*190,220,2),g(i))).join('')+G(q(480,350,70),g(3))],
 c3fivesteps:[7.8,()=>at2(R(-80,-190,160,190,'#fff',{st:I,w:3,r:5})+T(0,-154,'ONE DEAL',{s:20,b:800,a:'middle'})+L(-56,-138,56,-138,MU,2.5),480,350,1.35)+[0,1].map(i=>G(tick(430,222+i*62,GR,1.2)+T(458,234+i*62,'promise '+(i+1),{s:22,b:750}),g(i+2))).join('')],
 wm3apple:[8.5,()=>G(at2(phone(),340,300,1.5)+lab(340,342,'the phone'),g(0))+G(at2(wr(),610,250,1.7)+lab(620,342,'the repair plan'),g(1))],
 cs3livenation:[4.6,()=>[0,1,2,3,4].map(i=>G(at2(D('M-62 -28H62V-9A9 9 0 0 0 62 9V28H-62V9A9 9 0 0 0 -62 -9Z',['#6D4B8C','#C08A1E','#2F5D8C'][i%3],{st:I,w:2.5})+L(28,-22,28,22,'#fff',2.5,{d:'5 5'})+T(-16,8,'TICKET',{s:18,b:800,c:'#fff',a:'middle'}),210+i*135,200+(i%2)*56,1.05,-6),cl((t-.2-i*.4)/.5))).join('')+T(480,350,'sold ahead',{s:26,b:800,a:'middle',o:g(3)})],
 wm3revex1:[7,()=>at2(cash(8),300,280,2.2)+lab(300,330,'cash is here')+G(at2(R(-60,-140,120,140,'#fff',{st:RD,w:3,d:'9 7',r:4})+q(0,-46,64,RD),640,284,1.2)+lab(640,330,'something is still owed',RD),g(2))],
 c3matching:[6.1,()=>G(at2(coin(40),300,190,1.5)+lab(300,300,'when does revenue count?',GR)+tick(300,350,GR,2),g(0))+G(at2(cash(5),680,238,2)+lab(680,300,'when does a cost count?',RD)+q(680,372,56),g(3))],
 wm3tesla:[8.5,()=>[0,1,2].map(i=>at2(car(),270+i*160,200,1.45)).join('')+R(160,222,600,12,'#8A5A2B')+lab(460,276,'still on the shelf at the end')+T(460,350,'…and a figure nobody tells you',{s:26,b:800,c:RD,a:'middle',o:g(5)})],
 c5why:[3.4,()=>[0,1,2,3,4,5].map(i=>G(at2(loaf(),200+i*112,250,2.1),cl((t-.2-i*.3)/.4))).join('')+T(480,330,'a very large order',{s:26,b:800,a:'middle',o:g(1)})],
 c5cash:[6.8,()=>at2(cash(7),480,270,2.6)+T(480,330,'what counts as cash?',{s:27,b:800,a:'middle',o:g(3)})],
 c5threecos:[7.8,()=>[['Operating',GR],['Investing',BL],['Financing',PU]].map(([n,c],i)=>G(at2(cash(5),220+i*260,250,2)+L(130+i*260,262,310+i*260,262,c,7,{cap:1})+lab(220+i*260,302,n,c),g(i))).join('')+T(480,376,'why sort it at all?',{s:25,b:800,c:GO,a:'middle',o:g(4)})],
 wm5xyz1:[5.3,()=>at2(shop(150,110,'#2F5D8C'),480,290,2)+lab(480,344,'XYZ, a small company')],
 c5classify:[9.2,()=>at2(coin(40),480,120,1.3)+[['Operating',GR],['Investing',BL],['Financing',PU]].map(([n,c],i)=>G(L(110+i*280,330,310+i*280,330,c,7,{cap:1})+lab(210+i*280,370,n,c)+q(210+i*280,290,50,c),g(i+1))).join('')]};
 if(!OP[k])return '';const [b,f]=OP[k];if(t>=b)return '';return '<g data-card="open">'+G(f(),Math.min(cl((t-.05)/.35),cl((b-t)/.5)))+'</g>'};
V3.open3=F=>F.cards.open||(F.cards.open=F.scenes[0].say.match(/[^.?!]+[.?!]+/g).slice(0,3).join('').trim());

/* Business Mechanics (27 Dec 2026): the band over the picture, people, the cookie stand. Scene area y 56 to 440, ground at 380, names at 412 */
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,PU,cl,mix,ez,n,R,L,O,D,T,G,at2}=V3;
 const CC={sales:'#C99A2E',prod:'#B9743C',sell:'#DD8A3A',over:'#5B6B8C',int:'#7A5AA0',tax:'#B8402E',prof:'#2F7D4E',rein:'#2F6FA8',cash:'#1F6B45'};
 /* band: [[scene, 'spoken words', 'Term', 'meaning'], ...]; the scene's caption stands there until the first term is spoken */
 const BAND=(m,caps,defs)=>{const {P,k}=m;let b=null;for(const d of defs)if(d[0]===k){const u=P(k,d[1],.5);if(u>0)b=[d,u]}
  return R(0,0,960,52,'#fff')+L(0,52,960,52,'#C9D1DE',2)+(b?G(`<text x="28" y="35" font-size="23" font-weight="800" fill="#1F5B5E">${b[0][2]}<tspan font-size="20" font-weight="500" fill="#3B4560">: ${b[0][3]}</tspan></text>`,b[1]):T(28,35,caps[k],{s:20.5,b:700,c:MU}))};
 /* a card for all shapes of a scene that have none of their own: cards s0..s3 */
 const SC=(F,k,s)=>F.cards['s'+k]?`<g data-card="s${k}">`+s.replace(/<rect x="0" y="(52|244|246|380)" width="960"/g,'<rect pointer-events="none" x="0" y="$1" width="960"')+'</g>':s;
 const back=(c='#EFF2F6',gr='#D3D9E2')=>R(0,52,960,388,c)+R(0,380,960,60,gr)+L(0,380,960,380,'#B4BDCB',2.5);
 const SK=['#F0C49B','#D9A272','#8D5A3B','#F3CFAE'],HR=['#3B2A20','#7A4A24','#1E1E24','#B9843E','#8A8F9C'];
 /* a person, feet at 0,0, about 150 high; o: c shirt, i look 0..9, aL aR arm angles from straight down, m mood -1..1, w walking, t time, apron, cap */
 const pr=(o={})=>{const i=o.i||0,sk=SK[i%4],hr=HR[(i*3+1)%5],c=o.c||['#5C7FA8','#A8553F','#3E8E7E','#7E5C9A','#C08A3E'][i%5],w=o.w?Math.sin((o.t||0)*9)*9:0,md=o.m==null?.7:o.m,lg=i%2;
  const arm=(sg,a)=>{const r=a*Math.PI/180,x0=sg*21,y0=-88,x1=x0+sg*Math.sin(r)*42,y1=y0+Math.cos(r)*42;return L(x0,y0,x1,y1,c,11,{cap:1})+O(x1,y1,6.5,sk)};
  return L(-8,-42,-8-w,-4,'#33405F',12,{cap:1})+L(8,-42,8+w,-4,'#33405F',12,{cap:1})+(lg?D('M-21 -128Q0 -164 21 -128L24 -94H-24Z',hr):'')+arm(-1,o.aL==null?10:o.aL)+arm(1,o.aR==null?10:o.aR)+R(-22,-98,44,60,c,{r:14})+(o.apron?R(-15,-84,30,46,'#fff',{r:4,st:'#C9D1DE',w:1.5}):'')+O(0,-122,20,sk)+D('M-20 -124A20 20 0 0 1 20 -124Q8 -136 -20 -124Z',hr)+(o.cap?R(-19,-153,38,18,o.cap,{r:6})+R(-21,-140,42,6,o.cap,{r:3}):'')+O(-7,-120,2.6,'#22283A')+O(7,-120,2.6,'#22283A')+D(`M-7 ${n(-111-md*1.5)}Q0 ${n(-111+md*6)} 7 ${n(-111-md*1.5)}`,'none',{st:'#9A4B3A',w:2.4,cap:1})};
 const cookie=(r=20)=>O(0,0,r,'#C98B4A',{st:'#8A5A22',w:2})+[[-.4,-.35],[.35,-.45],[.05,.05],[-.45,.35],[.45,.35]].map(([x,y])=>O(x*r,y*r,r*.15,'#4A2B17')).join('');
 const stand=(o={})=>{let s=R(-80,-70,160,70,'#C9985C',{st:I,w:2.5})+R(-88,-80,176,14,'#8A5A2B',{st:I,w:2.5})+L(-74,-80,-74,-150,'#6B4423',7)+L(74,-80,74,-150,'#6B4423',7);const q=196/7;for(let i=0;i<7;i++){const x=-98+i*q;s+=D(`M${n(x)} -178h${n(q)}v26a${n(q/2)} ${n(q/2)} 0 0 1 ${n(-q)} 0Z`,i%2?'#fff':'#B8402E',{st:I,w:2})}
  if(!o.empty)s+=[-48,-16,16,48].map(x=>at2(cookie(13),x,-93)).join('');return s};
 const bill=(w=64,h=30)=>R(-w/2,-h/2,w,h,'#A9CDB0',{st:'#2F7D4E',w:2,r:3})+O(0,0,h*.27,'#DDEFDD',{st:'#2F7D4E',w:1.6});
 /* a pile of equal money blocks: n blocks (fraction allowed), each w x h, bottom at y, growing upward */
 const pile=(x,y,k,w,h,c,o={})=>{let s='';for(let i=0;i<Math.ceil(k-.001);i++){const f=Math.min(1,k-i);s+=R(x,y-i*h-h*f,w,Math.max(.5,h*f-3),c,{r:2,...o})}return s};
 const factory=(c='#7F8FA8')=>D('M-110 0V-80L-62 -112V-80L-14 -112V-80L34 -112V0Z',c,{st:I,w:2.5,cap:1})+R(34,-160,34,160,c,{st:I,w:2.5})+R(68,-70,42,70,c,{st:I,w:2.5})+[-92,-48,-4].map(x=>R(x,-58,30,24,'#FBE3A6',{st:I,w:2})).join('');
 const office=(c='#5B6B8C',f=4)=>R(-48,-f*34-14,96,f*34+14,c,{st:I,w:2.5,r:3})+[...Array(f*3).keys()].map(i=>R(-36+(i%3)*27,-f*34+Math.floor(i/3)*34-2,18,20,'#FBE3A6',{st:I,w:1.4})).join('');
 const horn=(c='#DD8A3A')=>D('M-40 -14L34 -46V46L-40 14Z',c,{st:I,w:2.5,cap:1})+R(-56,-16,18,32,c,{st:I,w:2.5,r:4})+D('M46 -22Q58 0 46 22M58 -34Q78 0 58 34','none',{st:c,w:5,cap:1});
 const crate=()=>R(-36,-52,72,52,'#D9B27C',{st:I,w:2.5})+L(-36,-35,36,-35,I,2)+L(-36,-17,36,-17,I,2);
 const card=()=>R(-56,-35,112,70,'#2F5D8C',{st:I,w:2.5,r:8})+R(-56,-20,112,14,'#14213D')+R(-44,8,30,12,'#E0B04A',{r:2});
 const bottle=(c='#5A3323')=>D('M-9 0V-40C-9 -56 -5 -60 -5 -74H5C5 -60 9 -56 9 -40V0Z',c,{st:I,w:2.4,cap:1})+R(-6,-80,12,7,'#B8402E',{st:I,w:1.6})+R(-9,-36,18,20,'#B8402E');
 const nm=(x,s,c=I,o=1,z=25,y=414)=>T(x,y,s,{s:z,b:800,c,a:'middle',o});
 const fr=(x,y,w,h,c,o=1)=>R(x,y,w,h,'none',{st:c,w:6,r:8,o});
 return {CC,BAND,SC,back,pr,cookie,stand,bill,pile,factory,office,horn,crate,card,bottle,nm,fr}})());
Object.assign(V3,(()=>{const {I,R,L,O,D,T,at2}=V3;
 /* a phone, a laptop, a tablet: feet at 0,0 */
 const ph=(q=1,c='#22304F')=>at2(R(-20,-78,40,78,c,{st:I,w:2.2,r:7})+R(-15,-69,30,56,'#8FD0E8',{r:2}),0,0,q);
 const lap=(q=1)=>at2(R(-46,-62,92,58,'#22304F',{st:I,w:2.5,r:5})+R(-38,-55,76,44,'#8FD0E8',{r:2})+[0,1,2].map(i=>L(-28,-44+i*11,[14,24,4][i],-44+i*11,'#2F6FA8',4)).join('')+R(-58,-4,116,8,'#8A93A6',{st:I,w:2,r:3}),0,0,q);
 const tab=(q=1)=>at2(R(-36,-96,72,96,'#22304F',{st:I,w:2.4,r:7})+R(-29,-87,58,76,'#8FD0E8',{r:2}),0,0,q);
 const chip=(q=1)=>at2(R(-24,-24,48,48,'#22304F',{st:I,w:2,r:3})+R(-12,-12,24,24,'#E0B04A')+[-15,-5,5,15].map(p=>L(p,-32,p,-24,I,3)+L(p,24,p,32,I,3)+L(-32,p,-24,p,I,3)+L(24,p,32,p,I,3)).join(''),0,0,q);
 const srv=(q=1,c='#5B6B8C')=>at2([0,1,2,3].map(i=>R(-32,-24-i*25,64,23,c,{st:I,w:2,r:3})+O(-20,-12-i*25,3.4,'#9BE0B0')+L(-6,-12-i*25,20,-12-i*25,'#fff',3)).join(''),0,0,q);
 const note=(q=1,c='#A8553F')=>at2(L(-8,-6,-8,-44,I,4)+L(18,-12,18,-50,I,4)+D('M-10 -46L20 -52V-42L-10 -36Z',I)+O(-15,-5,8,c,{st:I,w:2})+O(11,-11,8,c,{st:I,w:2}),0,0,q);
 const burger=(q=1)=>at2(D('M-34 -30Q-34 -58 0 -58Q34 -58 34 -30Z','#D9924A',{st:I,w:2.4})+[-16,0,16].map((x,i)=>O(x,-46+(i%2?-4:0),2.2,'#F6E3B0')).join('')+D('M-38 -30Q-28 -20 -18 -30Q-8 -20 2 -30Q12 -20 22 -30Q32 -20 38 -30Z','#6FA34B',{st:I,w:1.8})+R(-34,-26,68,12,'#6B3F22',{st:I,w:2,r:5})+D('M-34 -14H34V-8Q34 0 24 0H-24Q-34 0 -34 -8Z','#D9924A',{st:I,w:2.4}),0,0,q);
 return {ph,lap,tab,chip,srv,note,burger}})());
/* CDD chapter 5: scanners, clinics, hospitals. Feet at 0,0 */
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,R,L,O,D,T,G,at2,pr}=V3,TE='#1F7A6D';
 /* portable scanner, 30 wide, 34 high: carry handle, screen with a sound picture, probe on a cable */
 const scan=(c=TE,q=1,o={})=>at2(D('M-7 -29V-33H7V-29','none',{st:o.gh?c:I,w:2})+R(-15,-29,26,23,o.gh?'none':c,{st:o.gh?c:I,w:1.6,r:3,d:o.gh?'4 3':''})+(o.gh?'':D('M-2 -25L6 -11Q-2 -8 -10 -11Z','#DDF0F4'))+R(-17,-6,30,5,o.gh?'none':'#33405F',{st:o.gh?c:I,w:1.2,r:2})+(o.gh?'':D('M11 -20Q19 -18 16 -10','none',{st:I,w:1.6})+R(13.5,-11,5,8,'#fff',{st:I,w:1.2,r:1.5})),0,0,q);
 /* the large scanner that fills a room */
 const bigscan=(c='#8A93A6',q=1)=>at2(R(-24,-44,48,36,c,{st:I,w:2.2,r:4})+L(0,-44,0,-58,I,5)+R(-24,-88,48,32,'#22304F',{st:I,w:2.2,r:4})+D('M0 -84L15 -63Q0 -57 -15 -63Z','#DDF0F4')+R(-28,-48,56,6,'#33405F',{r:2})+O(-17,-4,5,I)+O(17,-4,5,I),0,0,q);
 const clinic=(q=1,c='#DCEFEA')=>at2(R(-55,-70,110,70,c,{st:I,w:2.5})+R(-62,-80,124,12,TE,{st:I,w:2.5})+R(-13,-36,26,36,'#7A4E2A',{st:I,w:2})+R(-46,-54,24,22,'#fff',{st:I,w:1.8})+R(22,-54,24,22,'#fff',{st:I,w:1.8})+R(-4,-64,8,22,RD)+R(-11,-57,22,8,RD),0,0,q);
 const hosp=(q=1)=>at2(R(-80,-130,160,130,'#DDE6F2',{st:I,w:2.5})+R(-88,-140,176,12,BL,{st:I,w:2.5})+[0,1,2].map(r=>[-64,-34,18,48].map(x=>R(x,-116+r*32,18,20,'#fff',{st:I,w:1.6})).join('')).join('')+R(-16,-34,32,34,'#7A4E2A',{st:I,w:2})+R(-5,-118,10,30,RD)+R(-15,-108,30,10,RD),0,0,q);
 const maker=(q=1,name='QUENBY')=>at2(R(-62,-64,124,64,'#F6E3B4',{st:I,w:2.5})+D('M-62 -64V-88L-21 -64V-88L20 -64V-88L62 -64Z',GO,{st:I,w:2.5,cap:1})+R(-14,-32,28,32,'#7A4E2A',{st:I,w:2})+T(0,-42,name,{s:17,b:800,a:'middle'}),0,0,q);
 const ware=(q=1)=>at2(D('M-70 0V-62L0 -92L70 -62V0Z','#E3DCEB',{st:I,w:2.5,cap:1})+R(-34,-46,68,46,'#6D4B8C',{st:I,w:2.5})+[-34,-22,-10].map(y=>L(-34,y,34,y,'#fff',1.5)).join(''),0,0,q);
 const heart=(x,y,q=1,c=RD,o=1)=>G(D('M0 9C-22 -6 -13 -21 -4 -17Q0 -15 0 -10Q0 -15 4 -17C13 -21 22 -6 0 9Z',c,{st:I,w:1.8}),o,`translate(${x} ${y}) scale(${q})`);
 /* thousand-dollar notes in a stack: k notes of height h, bottom at y */
 const notes=(x,y,k,o={})=>{let s='';const w=o.w||70,h=o.h||8;for(let i=0;i<Math.ceil(k-.01);i++)s+=R(x-w/2,y-(i+1)*h+1,w,h-1.5,o.c||'#8FBF9B',{st:o.st||GR,w:1.2,r:1.5});return s};
 /* a patient on a bed, a probe on the belly, sound going in and the picture on the screen */
 const exam=(t,q=1)=>at2(R(-150,-46,230,14,'#C7D1E1',{st:I,w:2.5,r:5})+L(-130,-32,-130,0,I,5)+L(60,-32,60,0,I,5)+R(-146,-62,44,17,'#fff',{st:I,w:2,r:7})+O(-112,-72,18,'#E8B98C',{st:I,w:2.5})+D('M-92 -48Q-90 -78 -50 -80Q0 -98 26 -74L72 -62V-48Z','#7FB3C9',{st:I,w:2.5,cap:1})
  +R(-22,-116,14,26,'#fff',{st:I,w:2.2,r:3})+D('M-15 -116Q-10 -168 60 -150Q100 -140 112 -120','none',{st:I,w:2.5})+[0,1,2].map(i=>{const u=((t*.7+i/3)%1);return D(`M${-15-5-u*9} ${-84+u*26}Q-15 ${-78+u*30} ${-15+5+u*9} ${-84+u*26}`,'none',{st:'#fff',w:3,cap:1,o:1-u})}).join('')
  +at2(scan(TE,3.6),165,0),0,0,q);
 const sheet=(w,h)=>R(-w/2,-h/2,w,h,'#fff',{st:I,w:2.5,r:3});
 return {TE,scan,bigscan,clinic,hosp,maker,ware,heart,notes,exam,sheet}})());
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,TE,R,L,O,D,T,G,at2,scan,cl,mix}=V3;
 const lab=(x,y,q,c=I,o=1,z=19)=>T(x,y,q,{s:z,b:800,c,a:'middle',o}),tx=(x,y,q,c=I,o=1,z=19,b=750)=>T(x,y,q,{s:z,b,c,o});
 /* a money or number bar with its label inside */
 const bar=(x,y,w,h,c,q='',o={})=>R(x,y,w,h,c,{r:o.r||0,st:o.st,w:o.w,d:o.d,o:o.o})+(q?lab(x+w/2,y+h/2+7,q,o.c||'#fff',o.o==null?1:o.o,o.z||21):'');
 /* the probe sends sound: three arcs that travel */
 const waves=(x,y,t,k=1)=>[0,1,2].map(i=>{const u=(t*.6+i/3)%1;return D(`M${x+u*36*k} ${y-18*k-u*20*k}Q${x+(10+u*42)*k} ${y} ${x+u*36*k} ${y+18*k+u*20*k}`,'none',{st:BL,w:4,cap:1,o:1-u})}).join('');
 const report=(q=1,ti='REPORT')=>at2(R(-60,-150,120,150,'#fff',{st:I,w:2.5,r:3})+T(0,-122,ti,{s:15,b:800,a:'middle'})+[0,1,2,3].map(i=>R(-40+i*21,-26-[24,40,54,70][i],15,[24,40,54,70][i],BL)).join('')+L(-44,-25,44,-25,I,2),0,0,q);
 const scis=(o)=>at2(L(-26,-14,22,10,'#8A93A6',6,{cap:1})+L(-26,14,22,-10,'#5B6478',6,{cap:1})+O(30,15,9,'none',{st:RD,w:5})+O(30,-15,9,'none',{st:RD,w:5}),0,0,o||1);
 const baby=(q=1)=>at2(R(-26,-14,52,24,'#F7D7C4',{st:I,w:2,r:11})+O(-16,-14,11,'#F0C49B',{st:I,w:2})+R(-30,8,60,7,'#7FB3C9',{st:I,w:1.6,r:3}),0,0,q);
 return {lab,tx,bar,waves,report,scis,baby}})());
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,R,L,O,D,T,G,at2,lab,tx}=V3;
 /* a number line: x0,y,x1, value range, ticks [[v,label,colour]] ; returns [svg, X] */
 const line=(x0,x1,y,a,b,tk,o=1)=>{const X=v=>x0+(v-a)/(b-a)*(x1-x0);return [G(L(x0,y,x1,y,I,4)+tk.map(([v,q,c])=>L(X(v),y-8,X(v),y+8,I,3)+lab(X(v),y+34,q,c||I,1,18)).join(''),o),X]};
 const xray=(q=1)=>at2(R(-34,-70,68,70,'#22304F',{st:I,w:2.5,r:4})+D('M-8 -58q8 -8 16 0M-14 -44h28M-12 -34h24M-10 -24h20M0 -56v40','none',{st:'#DDF0F4',w:3}),0,0,q);
 const globe=(q=1)=>at2(O(0,-28,28,'#CFE3EE',{st:I,w:2.5})+D('M-28 -28H28M0 -56V0M0 -56Q-22 -28 0 0Q22 -28 0 -56','none',{st:I,w:1.8}),0,0,q);
 const gel=(q=1)=>at2(D('M-16 0V-46L-7 -58V-70H7V-58L16 -46V0Z','#fff',{st:I,w:2.5,cap:1})+R(-13,-42,26,40,'#7FB3C9'),0,0,q);
 const paper=(q=1,ti='',ln=4)=>at2(R(-40,-104,80,104,'#fff',{st:I,w:2.5,r:3})+(ti?T(0,-82,ti,{s:13,b:800,a:'middle'}):'')+[...Array(ln).keys()].map(i=>L(-28,-64+i*15,[28,18,26,10][i%4],-64+i*15,'#B9C0CE',4,{cap:1})).join(''),0,0,q);
 const permit=(q=1)=>at2(R(-34,-50,68,50,'#fff',{st:I,w:2.5,r:3})+D('M-18 -18V-32L0 -42L18 -32V-18Z','#F6E3B4',{st:GO,w:2.5,cap:1})+T(0,-6,'PERMIT',{s:11,b:800,a:'middle'}),0,0,q);
 const dots=(n,cols,x,y,dx,dy,f)=>[...Array(n).keys()].map(i=>f(i,x+(i%cols)*dx,y+Math.floor(i/cols)*dy)).join('');
 return {line,xray,globe,gel,paper,permit,dots}})());
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,R,L,O,D,T,G,at2}=V3;
 /* store fridge with glass doors, 92 wide 116 high; sm = the simple one */
 const frg=(q=1,c='#2F5D8C',o={})=>at2(R(-46,-116,92,116,o.gh?'none':'#E4EAF3',{st:o.gh?c:I,w:2.5,r:3,d:o.gh?'7 5':''})+(o.gh?'':R(-46,-116,92,15,c,{st:I,w:2.5})+[0,1].map(i=>R(-40+i*41,-95,39,82,'#D5EAF2',{st:I,w:1.8})).join('')+[0,1,2].map(r=>[-35,-25,-15,6,16,26].map((x,j)=>R(x,-78+r*26,8,12,['#C08A1E','#B8402E','#2F7D4E','#6D4B8C'][(j+r)%4])).join('')+L(-40,-66+r*26,40,-66+r*26,I,1.5)).join('')+R(-46,-10,92,10,'#8A93A6',{st:I,w:2})),0,0,q);
 const mkt=(q=1,c='#1F7A6D')=>at2(R(-62,-70,124,70,'#F3E6D0',{st:I,w:2.5})+R(-68,-88,136,22,c,{st:I,w:2.5})+[-26,0,26].map((v,i)=>O(v,-76,6,i===1?'#fff':'#F2C94C')+D('M'+v+' -82q2 -5 6 -4','none',{st:'#fff',w:2})).join('')+R(-52,-48,44,34,'#D5EAF2',{st:I,w:2})+R(8,-48,40,48,'#D5EAF2',{st:I,w:2})+L(28,-48,28,0,I,2),0,0,q);
 const cloud=(q=1,c='#8A93A6')=>at2(O(-26,0,22,c)+O(4,-12,28,c)+O(34,2,20,c)+R(-28,0,64,22,c,{r:8}),0,0,q);
 const sun=(q=1)=>at2(O(0,0,20,'#E9B949',{st:'#9A6F12',w:2.5})+[0,1,2,3,4,5,6,7].map(i=>L(28*Math.cos(i*.785),28*Math.sin(i*.785),40*Math.cos(i*.785),40*Math.sin(i*.785),'#E9B949',5,{cap:1})).join(''),0,0,q);
 const kv=(q=1)=>V3.maker(q,'KELVANE');
 return {frg,mkt,cloud,sun,kv}})());
Object.assign(V3,(()=>{const {I,MU,GR,RD,GO,BL,TE,PU,R,L,O,D,T,G,at2,tx,lab}=V3;
 const nur=(i,x,y,q=1,o=1,z={})=>G(at2(V3.pr({i,c:'#3E8E86',...z}),x,y,q),o);
 const plan=(q=1,n=99)=>at2(R(-74,-104,148,96,'#33405F',{st:I,w:3,r:6})+R(-66,-97,132,82,'#fff')+['M','T','W','T','F','S'].map((d,i)=>T(-50+i*20,-84,d,{s:9,b:700,a:'middle',c:MU})).join('')+[0,1,2].map(r=>[0,1,2,3,4,5].map(c=>(r*6+c<n&&(r*2+c)%3<2)?R(-58+c*20,-78+r*20,16,15,[TE,GO,BL][(r+c)%3],{r:2}):R(-58+c*20,-78+r*20,16,15,'#E6E9F0',{r:2})).join('')).join('')+D('M-90 -8H90L82 2H-82Z','#8A93A6',{st:I,w:2.5,cap:1}),0,0,q);
 const sv=(q=1,c=GR,o={})=>at2(R(-34,-104,68,104,'#4B5875',{st:I,w:3,r:4})+[0,1,2,3].map(i=>R(-26,-94+i*23,52,16,'#2B3550',{r:2})+O(-18,-86+i*23,3.6,Array.isArray(c)?c[i]:c)+L(-6,-86+i*23,20,-86+i*23,'#8A93A6',2)).join(''),0,0,q);
 const rota=(q=1)=>at2(R(-50,-104,100,104,'#E3EAF4',{st:I,w:3})+R(-58,-126,116,28,PU,{st:I,w:3,r:4})+D('M-3.5 -123H3.5V-115.5H11V-108.5H3.5V-101H-3.5V-108.5H-11V-115.5H-3.5Z','#fff')+[0,1].map(r=>[0,1,2].map(c=>R(-38+c*28,-88+r*28,20,18,'#BFD9EE',{st:I,w:2})).join('')).join('')+R(-11,-30,22,30,'#7A4E2A',{st:I,w:2}),0,0,q);
 const VB=(x,b,w,h,c,t='',o=1,s=24)=>R(x,b-h,w,h,c,{o})+(t!==''?lab(x+w/2,b-h-10,t,c,o,s):'');
 const HB=(x,y,w,h,c,t='',o=1,s=24)=>R(x,y,Math.max(w,.1),h,c,{o})+(t!==''?lab(x+w/2,y+h/2+s*.36,t,'#fff',o,s):'');
 const W=(x,y,t,c,o=1,s=25)=>tx(x,y,t,c,o,s,800);
 const AR=(x,y,x2,y2,c=RD,o=1,w=6)=>{const a=Math.atan2(y2-y,x2-x),h=14;return D(`M${x} ${y}L${x2} ${y2}M${x2-h*Math.cos(a-.6)} ${y2-h*Math.sin(a-.6)}L${x2} ${y2}L${x2-h*Math.cos(a+.6)} ${y2-h*Math.sin(a+.6)}`,'none',{st:c,w,cap:1,o})};
 const lamp=(x,y,c,q=1,o=1)=>G(O(x,y,20*q,c,{st:I,w:3})+O(x-6*q,y-7*q,5*q,'#fff',{o:.6}),o);
 const key=(x,y,q=1,c=GO)=>at2(O(0,0,18,'none',{st:c,w:9})+L(18,0,70,0,c,9)+L(54,0,54,16,c,8)+L(68,0,68,18,c,8),x,y,q);
 const lock=(x,y,q=1,c=GO,open=0)=>at2(D(open?'M-20 0V-22a20 20 0 0 1 40 -6':'M-20 0V-22a20 20 0 0 1 40 0V0','none',{st:'#5A6478',w:8,cap:1})+R(-32,0,64,50,c,{st:I,w:3,r:6})+O(0,20,7,I)+R(-3,20,6,16,I),x,y,q);
 const plug=(x,y,q=1,c=BL)=>at2(R(-20,-26,40,34,c,{st:I,w:3,r:5})+L(-9,-26,-9,-42,I,6)+L(9,-26,9,-42,I,6)+D('M0 8V30','none',{st:I,w:6}),x,y,q);
 const clk=(x,y,r,a,b=null,o=1)=>G(O(x,y,r,'#fff',{st:I,w:4})+[0,1,2,3].map(i=>L(x+r*.8*Math.sin(i*1.571),y-r*.8*Math.cos(i*1.571),x+r*.92*Math.sin(i*1.571),y-r*.92*Math.cos(i*1.571),I,3)).join('')+L(x,y,x+r*.72*Math.sin(a),y-r*.72*Math.cos(a),RD,4,{cap:1})+(b===null?'':L(x,y,x+r*.5*Math.sin(b),y-r*.5*Math.cos(b),I,6,{cap:1})),o);
 const firm=(name,c=TE,q=1)=>at2(R(-50,-104,100,104,'#EDEFF3',{st:I,w:3})+R(-62,-126,124,28,c,{st:I,w:3,r:4})+T(0,-106,name,{s:name.length>7?18:20,b:800,a:'middle',c:'#fff'})+[0,1].map(r=>[0,1,2].map(k=>R(-38+k*28,-88+r*28,20,18,'#BFD9EE',{st:I,w:2})).join('')).join('')+R(-11,-30,22,30,'#7A4E2A',{st:I,w:2}),0,0,q);
 const xls=(q=1)=>at2(R(-60,-92,120,92,'#fff',{st:I,w:3})+R(-60,-92,120,16,GR,{st:I,w:3})+[1,2,3,4].map(i=>L(-60,-76+i*15.2,60,-76+i*15.2,'#A9B8A9',2)).join('')+[1,2,3].map(i=>L(-60+i*30,-76,-60+i*30,0,'#A9B8A9',2)).join(''),0,0,q);
 const riv=(k,q=1)=>k===0?rota(q):k===1?firm('WARDLINE','#C2703A',q):k===2?firm('MEDISHIFT',BL,q):xls(q);
 const thf=(x,y,q=1,o=1,z={})=>G(at2(V3.pr({i:2,c:'#2B3040',...z})+R(-19,-121,38,11,'#14171F',{r:4})+O(-8,-115.5,2.6,'#fff')+O(8,-115.5,2.6,'#fff'),x,y,q),o);
 const dor=(x,y,q=1,op=0,c='#7A4E2A')=>at2(R(-30,-104,60,104,'#1E2536',{st:I,w:4})+D(`M-30 -104L${30-34*op} ${-104+10*op}V${-0-10*op*-1}L-30 0Z`,c,{st:I,w:3})+O(20-30*op,-50,4,GO,{st:I,w:1.5}),x,y,q);
 const cam=(x,y,q=1,on=1)=>at2(R(-26,-14,44,26,'#5A6478',{st:I,w:3,r:4})+D('M18 -8L32 -14V12L18 6Z','#33405F',{st:I,w:3})+O(-14,-1,5,on?RD:'#C9C2B4')+L(-4,12,-4,28,I,5),x,y,q);
 const swp=(x,y,q=1,o=1,c=GR)=>G(at2(R(-34,-120,68,120,'#1E2536',{st:I,w:3,r:10})+R(-28,-108,56,92,'#EAF2FA')+R(-22,-100,20,16,TE)+R(2,-100,20,16,GO)+R(-22,-60,44,30,c,{st:I,w:2.5,r:8})+D('M-13 -49H11L5 -54M13 -41H-11L-5 -36','none',{st:'#fff',w:3,cap:1})+O(0,-8,4,'#8A93A6'),x,y,q),o);
 /* chapter 13: Bellini's ice cream */
 const cone=(x,y,q=1,o=1,c='#F2B8C6')=>G(at2(D('M-13 -26L0 14L13 -26Z','#D9A55A',{st:I,w:2.5})+L(-8,-14,7,-20,'#9A6F30',1.5)+L(-4,-2,9,-14,'#9A6F30',1.5)+O(0,-34,15,c,{st:I,w:2.5}),x,y,q),o);
 const sun2=(x,y,q=1,o=1)=>G(at2(D('M-20 -34H20L12 0H-12Z','#DCEBF5',{st:I,w:2.5})+R(-12,0,24,5,'#8A93A6',{st:I,w:2})+O(-10,-40,11,'#F2B8C6',{st:I,w:2.5})+O(10,-40,11,'#8B5A3C',{st:I,w:2.5})+O(0,-52,11,'#FFF3D6',{st:I,w:2.5})+O(0,-66,4.5,RD,{st:I,w:1.5}),x,y,q),o);
 const icv=(q=1,o={})=>at2(R(-74,-92,118,76,'#FFF3D6',{st:I,w:3,r:6})+D('M44 -66H64L80 -40V-16H44Z','#F2B8C6',{st:I,w:3})+D('M50 -60H62L72 -42H50Z','#BFD9EE',{st:I,w:2})+R(-60,-70,62,30,'#BFD9EE',{st:I,w:2.5})+[0,1,2,3,4].map(i=>R(-64+i*14,-80,14,12,i%2?'#fff':RD,{st:I,w:1.5})).join('')+D('M-22 -31L-14 -11L-6 -31Z','#D9A25A',{st:I,w:1.6})+O(-14,-33,8.5,'#F3B6C4',{st:I,w:1.6})+O(-42,-14,13,I)+O(-42,-14,5,'#C9C2B4')+O(56,-14,13,I)+O(56,-14,5,'#C9C2B4')+D('M10 -92l8 -8h16l8 8Z','#D9A55A',{st:I,w:2})+O(26,-108,11,'#F2B8C6',{st:I,w:2.5}),0,0,q);
 const cafe=(q=1)=>at2(R(-50,-64,100,64,'#F6E3B4',{st:I,w:3})+D('M-58 -64L-48 -84H48L58 -64Z',RD,{st:I,w:3})+R(-12,-36,24,36,'#7A4E2A',{st:I,w:2})+R(-42,-46,22,20,'#BFD9EE',{st:I,w:2})+R(20,-46,22,20,'#BFD9EE',{st:I,w:2})+D('M-9 -60h14v9a5 5 0 0 1 -5 5h-4a5 5 0 0 1 -5 -5Z','#fff',{st:I,w:2}),0,0,q);
 const frz=(q=1)=>at2(R(-46,-56,92,56,'#DCEBF5',{st:I,w:3,r:5})+R(-46,-66,92,14,'#8FB8D0',{st:I,w:3,r:4})+T(0,-20,'ICE',{s:22,b:800,a:'middle',c:BL}),0,0,q);
 const kid=(i,x,y,q=1,o=1,z={})=>G(at2(V3.pr({i,...z}),x,y,q*.62),o);
 /* chapter 13.2: Nora's lamps. nl(x,y,q,on,o) stands on y */
 const nl=(x,y,q=1,on=1,o=1,c='#C0504D')=>G(at2((on>0?D('M-30 -66L-58 -4H58L30 -66Z','#FFE9A8',{o:.55*on}):'')+R(-4,-66,8,56,'#B08A3C',{st:I,w:2})+R(-26,-12,52,12,'#B08A3C',{st:I,w:2.5,r:4})+D('M-20 -112H20L38 -64H-38Z',c,{st:I,w:3})+(on>0?O(0,-60,8,'#FFF3B0',{st:I,w:1.5,o:on}):''),x,y,q),o,);
 const hous=(q=1,c='#E9D8C3')=>at2(R(-40,-56,80,56,c,{st:I,w:3})+D('M-50 -56L0 -94L50 -56Z',RD,{st:I,w:3})+R(-10,-30,20,30,'#7A4E2A',{st:I,w:2})+R(-32,-44,16,16,'#BFD9EE',{st:I,w:2})+R(16,-44,16,16,'#BFD9EE',{st:I,w:2}),0,0,q);
 const hotl=(q=1)=>at2(R(-40,-110,80,110,'#D9E6F2',{st:I,w:3})+[0,1,2].map(r=>[0,1,2].map(i=>R(-30+i*22,-84+r*20,14,12,'#F6D77A',{st:I,w:1.5})).join('')).join('')+R(-10,-22,20,22,'#7A4E2A',{st:I,w:2})+T(0,-92,'HOTEL',{s:15,b:800,a:'middle',c:BL}),0,0,q);
 const oven=(q=1,f=1,t=0)=>at2(D('M-56 0V-60Q-56 -100 0 -100Q56 -100 56 -60V0Z','#B5573F',{st:I,w:4})+R(14,-138,24,46,'#8E4331',{st:I,w:3})+D('M-32 0V-36Q-32 -60 0 -60Q32 -60 32 -36V0Z','#33211C',{st:I,w:3})+(f>0?D(`M-22 0Q-26 -22 -10 ${-30-6*Math.sin(t*9)}Q-6 -16 0 ${-44-5*Math.sin(t*11)}Q8 -18 12 -30Q26 -18 22 0Z`,'#F2A33A',{o:f}):''),0,0,q);
 /* chapter 13.3: Kofi's bicycles. bik stands on y */
 const bik=(x,y,q=1,c='#C0504D',o=1)=>G(at2(O(-30,-20,19,'none',{st:I,w:4})+O(30,-20,19,'none',{st:I,w:4})+D('M-30 -20L-14 -50L22 -50L4 -20ZM4 -20L-14 -50M22 -50L30 -20','none',{st:c,w:5,cap:1})+D('M-22 -56H-6M-14 -56V-50M22 -50L18 -62H30','none',{st:I,w:4,cap:1})+O(4,-20,4,I),x,y,q),o);
 const whl=(x,y,q=1,o=1)=>G(at2(O(0,-20,19,'#fff',{st:I,w:4})+[0,1,2].map(i=>{const a=i*1.047;return L(-17*Math.cos(a),-20-17*Math.sin(a),17*Math.cos(a),-20+17*Math.sin(a),'#8A93A6',1.5)}).join('')+O(0,-20,3,I),x,y,q),o);
 const hal=(q=1)=>at2(D('M-90 0V-70L0 -112L90 -70V0Z','#E3E9F0',{st:I,w:4})+R(-34,-56,68,56,'#fff',{st:I,w:3})+O(0,-70,9,'none',{st:BL,w:3})+D('M-9 -70H9M0 -79V-61','none',{st:BL,w:1.5}),0,0,q);
 const shp=(q=1)=>at2(R(-46,-58,92,58,'#FFF3D6',{st:I,w:3})+[0,1,2,3,4].map(i=>R(-50+i*20,-74,20,18,i%2?'#fff':TE,{st:I,w:2})).join('')+R(-36,-46,40,30,'#BFD9EE',{st:I,w:2})+R(14,-40,22,40,'#7A4E2A',{st:I,w:2}),0,0,q);
 const shi=(q=1,c='#7A4E2A')=>at2(D('M-80 -20H80L58 10H-58Z',c,{st:I,w:3})+[0,1,2].map(i=>R(-52+i*36,-44,32,24,[RD,GO,BL][i],{st:I,w:2})).join('')+D('M-94 14q15 -8 30 0t30 0t30 0t30 0t30 0t30 0','none',{st:'#8FC1DE',w:4}),0,0,q);
 /* chapter 13.4: Ines's tea. tin stands on y */
 const tin=(x,y,q=1,o=1,c='#2E7D6B')=>G(at2(R(-20,-56,40,56,c,{st:I,w:3,r:3})+R(-22,-66,44,12,'#D9B25A',{st:I,w:2.5,r:2})+R(-18,-42,36,22,'#FFF9EA',{st:I,w:1.5})+D('M-11 -24Q-9 -38 11 -38Q11 -24 -11 -24ZM-13 -22L4 -33',c,{st:I,w:1.4}),x,y,q),o);
 const pot=(q=1)=>at2(D('M-34 0Q-46 -44 0 -48Q46 -44 34 0Z','#C9784A',{st:I,w:3})+D('M34 -20Q58 -24 60 -44','none',{st:I,w:8,cap:1})+D('M-36 -12Q-62 -16 -50 -36Q-44 -42 -34 -34','none',{st:I,w:6})+O(0,-52,6,I),0,0,q);
 const par=(x,y,q=1,o=1,c='#C99A62')=>G(at2(R(-28,-40,56,40,c,{st:I,w:3})+R(-5,-40,10,40,'#E9D3AE',{st:I,w:1}),x,y,q),o);
 /* line of quarters with its corridor: SPK(x,y,w,h,values,min,max,[bandlow,bandhigh],shown 0..1,colour) */
 const SPK=(x,y,w,h,V,mn,mx,bd,a=1,c=BL,o=1)=>{const Y=v=>y+h-(v-mn)/(mx-mn)*h,n=V.length,k=Math.max(1,Math.round(a*n));return G((bd?R(x,Y(bd[1]),w,Y(bd[0])-Y(bd[1]),'#CDE5D3'):'')+D('M'+V.slice(0,k).map((v,i)=>`${x+w*i/(n-1)} ${Y(v)}`).join('L')+(k<2?'l1 0':''),'none',{st:c,w:5,cap:1})+O(x+w*(k-1)/(n-1),Y(V[k-1]),7,c,{st:'#fff',w:2}),o)};
 /* row steps, one scale: B(x,y,h,k,[[value,colour,label,shown]..]) */
 const STP=(x,y,h,k,A)=>{let p=x;return A.map(([v,c,l,o=1])=>{const w=v*k,s=R(p,y,Math.max(w*o-2,0),h,c,{o:o>0?1:0})+(l&&o>.5?lab(p+w/2,y+h/2+8,l,'#fff',o,w>60?22:17):'');p+=w;return s}).join('')};
/* the hut in the mountains (Anna) and what's in it; sliders (Leo) */
const mnt=(q=1,o=1)=>G(at2(D('M-170 0L-70 -150L-20 -80L60 -190L190 0Z','#A9B7C6',{st:I,w:3})+D('M-90 -120L-70 -150L-50 -122L-62 -112L-72 -120ZM34 -154L60 -190L86 -152L70 -140L58 -152L46 -142Z','#fff',{st:I,w:2}),0,0,q),o);
const hut=(q=1,sn=0)=>at2(R(-60,-56,120,56,'#A97B45',{st:I,w:3})+[0,1,2].map(i=>L(-60,-42+i*14,60,-42+i*14,'#7A4E2A',2)).join('')+D('M-76 -54L0 -104L76 -54Z','#7A4E2A',{st:I,w:3})+(sn>0?D('M-76 -54L0 -104L76 -54L60 -60L0 -96L-60 -60Z','#fff',{st:I,w:2,o:sn}):'')+R(-12,-36,24,36,'#5A3A1E',{st:I,w:2})+R(-48,-40,22,20,'#FBE7A1',{st:I,w:2})+R(26,-40,22,20,'#FBE7A1',{st:I,w:2}),0,0,q);
const soup=(x,y,q=1,o=1)=>G(at2(D('M-26 -22H26Q24 0 8 0H-8Q-24 0 -26 -22Z','#E9EDF3',{st:I,w:3})+D('M-24 -22a24 6 0 0 1 48 0a24 6 0 0 1 -48 0','#C2703A',{st:I,w:2.5})+[-8,6].map(a=>D(`M${a} -34q-6 -8 0 -14q6 -7 0 -14`,'none',{st:MU,w:3,cap:1,o:.6})).join(''),x,y,q),o);
const flk=(x,y,r=8,o=1)=>G(L(x-r,y,x+r,y,BL,3)+L(x-r/2,y-r*.87,x+r/2,y+r*.87,BL,3)+L(x+r/2,y-r*.87,x-r/2,y+r*.87,BL,3),o);
const stov=(x,y,q=1,fire=1,o=1)=>G(at2(R(-32,-60,64,54,'#5A6478',{st:I,w:3,r:4})+R(-20,-46,40,26,'#1E2536',{st:I,w:2})+(fire>0?D('M-10 -22q-6 -12 4 -20q2 8 8 4q8 8 2 16z','#C2703A',{o:fire}):'')+L(-24,-6,-24,0,I,5)+L(24,-6,24,0,I,5)+R(12,-92,12,32,'#5A6478',{st:I,w:3}),x,y,q),o);
const log=(x,y,q=1,o=1)=>G(at2([[-22,-10],[0,-10],[22,-10],[-11,-29],[11,-29],[0,-48]].map(([a,b])=>O(a,b,10,'#C99A62',{st:I,w:2.5})+O(a,b,4,'none',{st:'#7A4E2A',w:2})).join(''),x,y,q),o);
const loaf=(x,y,q=1,o=1)=>G(at2(D('M-26 0q-10 -26 26 -26q36 0 26 26z','#D9A05B',{st:I,w:3})+[-12,0,12].map(a=>L(a-3,-20,a+3,-12,'#7A4E2A',2.5)).join(''),x,y,q),o);
const bed=(x,y,q=1,o=1)=>G(at2(R(-46,-22,92,14,'#C5D8EC',{st:I,w:3})+R(-46,-42,8,42,'#7A4E2A',{st:I,w:2})+R(38,-30,8,30,'#7A4E2A',{st:I,w:2})+R(-36,-32,26,11,'#fff',{st:I,w:2}),x,y,q),o);
/* a slider: v -1..1 */
const sld=(x,y,h,v=0,c=BL,o=1)=>G(R(x-4,y,8,h,'#C9C2B4',{st:I,w:2,r:4})+[0,.25,.5,.75,1].map(k=>L(x-16,y+h*k,x-8,y+h*k,MU,2)).join('')+R(x-18,y+h*(.5-v*.5)-9,36,18,c,{st:I,w:3,r:4}),o);

 const fzr=(x,y,q=1,o=1,c='#DCE9F2')=>G(at2(R(-34,-96,68,96,c,{st:I,w:4,r:4})+R(-26,-88,52,34,'#BFE0EE',{st:I,w:3})+R(-26,-48,52,34,'#BFE0EE',{st:I,w:3})+L(-26,-62,26,-62,I,2)+L(-26,-22,26,-22,I,2)+R(-20,-74,10,12,RD)+R(-4,-74,10,12,GO)+R(-14,-34,10,12,GR)+R(4,-34,10,12,PU),x,y,q),o);
 const mtr=(x,y,q=1,o=1,c='#8A93A6')=>G(at2(R(-22,-34,44,30,c,{st:I,w:4,r:8})+R(-30,-24,8,10,I)+R(22,-22,14,6,I)+R(-16,-4,8,6,I)+R(8,-4,8,6,I)+L(-10,-28,-10,-10,I,2.5)+L(0,-28,0,-10,I,2.5)+L(10,-28,10,-10,I,2.5),x,y,q),o);
 const shy=(x,y,q=1,o=1,c=BL)=>G(at2(D('M-56 -18H56L42 6H-44Z',c,{st:I,w:4})+R(-36,-36,22,18,RD,{st:I,w:2})+R(-13,-36,22,18,GO,{st:I,w:2})+R(10,-36,16,18,GR,{st:I,w:2})+R(30,-44,14,26,'#fff',{st:I,w:3})+D('M-64 10Q-48 2 -32 10T0 10T32 10T64 10','none',{st:'#8FB8D0',w:4}),x,y,q),o);
 /* hll: Greta's hall. The belt can only move while the shelf still has motors: S motors, pos = how far it wants to go */
 const hll=(x0,x1,y,sx,pos,S,o={})=>{const mix=(a,b,k)=>a+(b-a)*k,gap=o.gap||92,cap=30+S*gap,p=Math.min(pos,cap),n=p<30?0:Math.min(S,Math.floor((p-30)/gap)+1),stuck=pos>cap+1,k=o.cols||4,rows=Math.ceil((o.slots||S)/k),top=y-138-rows*30;let s=R(x0,y,x1-x0,12,'#5A6478',{st:I,w:3,r:6});
 for(let i=0;i*34<x1-x0-20;i++){const a=p*.12,cx=x0+18+i*34;s+=O(cx,y+22,9,'#C9D1DC',{st:I,w:3})+L(cx,y+22,cx+7*Math.cos(a),y+22+7*Math.sin(a),I,2.5)}
 for(let i=-8;i<12;i++){const X=sx-30-i*gap+p;if(X<x0+26||X>x1-26)continue;const has=i<n,e=Math.min(1,(X-x0-20)/30,(x1-20-X)/30);s+=G(fzr(X,y-22,.72)+R(X-24.5,y-23,49,23,'#fff',{st:I,w:3})+(has?mtr(X,y-2,.5):R(X-15,y-19,30,15,'none',{st:RD,w:stuck&&i===n?4:2.5,d:'4 3'})),Math.max(0,e))}
 const d=n<S?30+n*gap-p:0,g=n<S?Math.max(0,1-d/54):0,slots=o.slots||S,left=S-n-(g>.01?1:0);s+=R(sx-k*22-8,top,k*44+16,rows*30+8,'#F3E9D6',{st:I,w:4});for(let i=0;i<slots;i++){const cx=sx-(k-1)*22+(i%k)*44,cy=top+30+((i/k)|0)*30;s+=(i<slots-left?R(cx-14,cy-20,28,16,'none',{st:'#C9B48C',w:2,d:'4 3'}):mtr(cx,cy,.56))}
 for(let r=1;r<rows;r++)s+=L(sx-k*22-8,top+r*30+4,sx+k*22+8,top+r*30+4,'#8A5E0C',3);
 const hy=mix(y-128,y-20,g);s+=L(sx,y-130,sx,hy-14,I,4)+(n<S&&g>0?mtr(sx,hy+10,.5):D(`M${sx-9} ${hy-14}q0 14 9 14t9 -14`,'none',{st:I,w:4}));return s};
 const cbk=(x,y,q=1,o=1,c=TE)=>G(at2(O(-34,-18,17,'#fff',{st:I,w:4})+O(56,-14,13,'#fff',{st:I,w:4})+D('M-34 -18L-12 -48H8L-4 -18ZM-4 -18L56 -14M8 -48L22 -20','none',{st:RD,w:5,cap:1})+D('M-22 -55H-6M-14 -55V-48M8 -48V-64H-2','none',{st:I,w:4,cap:1})+R(14,-50,46,30,c,{st:I,w:3,r:3}),x,y,q),o);
 const vbr=(x,y,w,h,c,q=1)=>R(x,y-h*Math.max(q,.03),w,h*Math.max(q,.03),c,{o:Math.max(.25,q)});
 const hbr=(x,y,w,h,c,q=1)=>R(x,y,w*Math.max(q,.02),h,c,{o:Math.max(.25,q)});
 const gox=(e,x,y,o=1,k=1)=>G(at2(e,x,y,k),Math.max(.25,o));
 const ltx=(q,L0,x=140,y=90,d=66,z=30)=>L0.map(([n,c],i)=>O(x,y+i*d,z*.7,c,{st:I,w:3,o:Math.max(.25,q[i])})+T(x+z*1.5,y+10+i*d,n,{s:z,b:800,c:I,o:Math.max(.14,q[i])})).join('');
  return {hll,fzr,mtr,shy,cbk,vbr,hbr,gox,ltx,nur,plan,sv,rota,VB,HB,W,AR,lamp,key,lock,plug,clk,firm,xls,riv,thf,dor,cam,swp,cone,sun2,icv,frz,cafe,kid,STP,nl,hous,hotl,oven,bik,whl,hal,shp,shi,tin,pot,par,SPK,mnt,hut,soup,flk,stov,log,loaf,bed,sld}})());
V3.stage=(F,t,C)=>{V3.open3(F);const e=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
 return '<rect width="960" height="440" fill="#FBFAF7" pointer-events="none"/>'+F.draw(t,C).replace(/<g data-card="(\w+)">/g,(m,k)=>'<g data-v="'+e(F.cards[k]||'')+'">')};
window.CONCEPTS=window.CONCEPTS||{};
