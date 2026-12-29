/* FIN 625 live explorers: shared helpers. Each explorer mounts into <div data-widget="name">. */
(function(){
const F=window.FINW={};
const C=F.C={NAVY:"#0E1D45",GOLD:"#8A6622",GOLD2:"#B8913A",GREY:"#6E7380",RED:"#A33A2B",GREEN:"#2E6B4A",MID:"#24386E",TEAL:"#2F6F73",SLATE:"#4A5674",LIGHT:"#E9ECF3",PLUM:"#6B4FA0"}; /* same palette as kit.py, so a board colour name works in a widget too */
F.fmt=(n,d=0)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
F.usd=(n,d=0)=>(n<0?'-$':'$')+F.fmt(Math.abs(n),d);
F.pct=(n,d=2)=>F.fmt(n*100,d)+'%';
/* finance */
F.pmt=(r,n,pv,fv=0)=>r===0?(pv+fv)/n:(pv*Math.pow(1+r,n)+fv)*r/(Math.pow(1+r,n)-1);
F.pv=(r,n,pmt,fv=0)=>r===0?pmt*n+fv:pmt*(1-Math.pow(1+r,-n))/r+fv*Math.pow(1+r,-n);
F.fv=(r,n,pv,pmt=0)=>r===0?pv+pmt*n:pv*Math.pow(1+r,n)+pmt*(Math.pow(1+r,n)-1)/r;
F.bal=(r,n,pv,k)=>{const p=F.pmt(r,n,pv);return F.pv(r,n-k,p);};
F.npv=(r,cfs)=>cfs.reduce((a,c,i)=>a+c/Math.pow(1+r,i),0);
F.irr=(cfs)=>{let lo=-0.99,hi=2,f=x=>F.npv(x,cfs);if(f(lo)*f(hi)>0)return NaN;for(let i=0;i<200;i++){const m=(lo+hi)/2;(f(lo)*f(m)<=0)?hi=m:lo=m;}return (lo+hi)/2;};
F.rate=(n,pmt,pv,fv=0)=>{let lo=0,hi=1;const g=r=>F.pv(r,n,pmt,fv)-pv;for(let i=0;i<200;i++){const m=(lo+hi)/2;g(m)>0?lo=m:hi=m;}return (lo+hi)/2;};
/* controls */
/* creator-level guard (2026-12-03): the default always lands exactly on the given value. If the step can't reach it,
   the step is refined (÷2, ÷5, ÷10 …) until it does, and the range widens to include it. */
F.slider=(label,id,min,max,step,val)=>{min=Math.min(min,val);max=Math.max(max,val);let st=step;const ok=s=>Math.abs((val-min)/s-Math.round((val-min)/s))<1e-6;
 for(let k=0;k<12&&!ok(st);k++)st=+(step/[2,4,5,10,20,25,50,100,200,500,1000,10000][k]).toPrecision(6);if(!ok(st))st='any';
 return `<label class="wl"><span>${label}</span><div><input type="range" id="${id}" min="${min}" max="${max}" step="${st}" value="${val}"><output id="${id}o"></output></div></label>`;};
/* creator-level helpers: scale to the largest value a scene can reach, and words that follow the sign */
/* creator-level guard: a control that only matters in one mode switches to that mode when touched, so it is never dead */
F.linkCtl=(root,map)=>{root.addEventListener('input',e=>{const m=map[e.target.id];if(!m)return;const r=root.querySelector(`input[name=${m[0]}][value="${m[1]}"]`);if(r&&!r.checked)r.checked=true;},true);};
/* F.wfall, F.bridge and the other chart forms live in vizkit.js (loaded next). */
F.fit=(room,...vals)=>room/Math.max(1e-9,...vals.flat().map(v=>Math.abs(+v||0)));
F.sgn=(v,pos,neg,zero)=>v>0?pos:v<0?neg:(zero===undefined?pos:zero);
/* creator-level guard: after a widget draws, keep every label inside its drawing and push apart labels that collide */
F.fitSVG=el=>{if(!el)return;el.querySelectorAll('svg').forEach(sv=>{const vb=sv.viewBox&&sv.viewBox.baseVal;if(!vb||!vb.width)return;
 const ts=[...sv.querySelectorAll('text')].filter(t=>t.textContent.trim()&&!t.closest('.nofit'));const B=[];
 ts.forEach(t=>{let b;try{b=t.getBBox();}catch(e){return;}if(!b.width)return;let dx=0,dy=0;
  if(b.x<2)dx=2-b.x;else if(b.x+b.width>vb.width-2)dx=vb.width-2-b.x-b.width;if(b.y<2)dy=2-b.y;else if(b.y+b.height>vb.height-2)dy=vb.height-2-b.y-b.height;
  if(dx||dy){t.setAttribute('x',(+t.getAttribute('x')||0)+dx);t.setAttribute('y',(+t.getAttribute('y')||0)+dy);b={x:b.x+dx,y:b.y+dy,width:b.width,height:b.height};}B.push([t,b]);});
 for(let i=0;i<B.length;i++)for(let j=0;j<i;j++){const [t,a]=B[i],[,c]=B[j];const ix=Math.min(a.x+a.width,c.x+c.width)-Math.max(a.x,c.x),iy=Math.min(a.y+a.height,c.y+c.height)-Math.max(a.y,c.y);
  if(ix>1&&iy>1){const down=c.y+c.height+1-a.y,up=a.y+a.height+1-c.y,mv=(a.y+down+a.height<vb.height-2)?down:-up;t.setAttribute('y',(+t.getAttribute('y')||0)+mv);a.y+=mv;}}});};

F.mount=(root,ctl,fmts,draw)=>{root.innerHTML=`<div class="wgrid"><div class="wctl">${ctl}</div><div class="wout"></div></div>`;
 const out=root.querySelector('.wout');const v={};
 /* the class case: every widget can read its defaults as v._0 (to draw a ghost of the class numbers) */
 const v0={};for(const id in fmts){const x=root.querySelector('#'+id);if(x)v0[id]=parseFloat(x.value);}Object.defineProperty(v,'_0',{value:v0,enumerable:false});
 const go=()=>{for(const id in fmts){const x=root.querySelector('#'+id);if(!x){if(!F['_nc'+id])console.warn('widget: no control #'+id+' for its format');F['_nc'+id]=1;continue;}v[id]=parseFloat(x.value);root.querySelector('#'+id+'o').textContent=fmts[id](v[id]);}let h=draw(v);
 /* live "What is happening" panel for explorers and Try-it panels (not for metaphor views, which carry their own) */
 const cf=F.WCAP&&root.dataset.meta!=='1'&&F.WCAP[root.dataset.widget];let ct='';if(cf){try{ct=cf(v,root);}catch(e){}}
 /* creator-level guard: a Try-it with no written caption still gets one, read off its live result tiles, so none ships without the panel */
 if(!ct&&root.dataset.meta!=='1'&&root.dataset.widget){const kp=[...h.matchAll(/<div class="fk[^"]*"><small>([^<]*)<\/small><b>([^<]*)<\/b>/g)].map(m=>`${m[1].charAt(0).toUpperCase()+m[1].slice(1)}: <b>${m[2]}</b>`);if(kp.length)ct=kp.join('; ')+'.';}
 if(ct){const c=`<div class="mcap mcapm"><b>What is happening.</b> ${ct}</div>`;h=h.includes('<div class="wnote">')?h.replace('<div class="wnote">',c+'<div class="wnote">'):h+c;}
 out.innerHTML=h;F.fitSVG(out);};
 root.querySelectorAll('input,select').forEach(x=>x.addEventListener('input',go));F._first=true;try{go();}finally{F._first=false;}return {root,out,v,go};};
F.atDef=v=>Object.keys(v._0||{}).every(k=>Math.abs(v[k]-v._0[k])<1e-9);
F.kpis=list=>`<div class="fks">${list.map(([l,v,c])=>`<div class="fk ${c||''}"><small>${l}</small><b>${v}</b></div>`).join('')}</div>`;
F.note=s=>`<div class="wnote">${s}</div>`;
/* svg charts */
F.esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
F.t=(x,y,s,sz=12,c=C.NAVY,w=600,a='start')=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${c}" font-weight="${w}" text-anchor="${a}">${F.esc(s)}</text>`;
F.r=(x,y,w,h,c,rx=2,op=1,v)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${rx}" fill="${c}" opacity="${op}"${v?` data-v="${F.esc(v).replace(/"/g,'&quot;')}"`:''}/>`;
F.line=(pts,c=C.NAVY,w=2.5,dash='')=>`<path d="M${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L')}" fill="none" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linejoin="round"/>`;
F.area=(pts,base,c,op=.8)=>`<path d="M${pts[0][0]},${base} L${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L')} L${pts[pts.length-1][0]},${base} Z" fill="${c}" opacity="${op}"/>`;
F.svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Inter,Segoe UI,Arial,sans-serif">${body}</svg>`;
/* axes: returns {X,Y,body} for a plot box */
F.AX={};F._axn=0;
/* opt.band: the x values are categories (bars): pad half a slot at each end and label each whole category, so no bar sits on the y-axis labels */
/* Axis ticks: an even split of [min,max] when that split already lands on round values (0, 6, 12 … months; 0, 25, 50 %),
   otherwise round values (1, 2, 2.5, 5 × 10^k) inside the range, so an axis never reads 69%, 79%, 89% or −$13k, −$8k, −$2k.
   An array passed as the tick option is used as given. */
F.ticks=(mn,mx,n)=>{if(Array.isArray(n))return n;n=n||5;const r=mx-mn;if(!(r>0))return [mn];const ev=r/n,k=Math.pow(10,Math.floor(Math.log10(ev))),m=ev/k,eps=1e-9*Math.max(1,Math.abs(mx));
 const round=[1,1.5,2,2.5,3,4,5,6,7.5,8].some(q=>Math.abs(m-q)<1e-6)&&Math.abs(mn/ev-Math.round(mn/ev))<1e-6;
 if(round)return Array.from({length:n+1},(_,i)=>mn+ev*i);
 const st=[1,2,2.5,5,10].map(q=>q*k).find(q=>r/q<=n+.5)||10*k,out=[];for(let v=Math.ceil((mn-eps)/st)*st;v<=mx+eps;v+=st)out.push(Math.abs(v)<eps?0:+v.toPrecision(12));return out;};
F.axes=(x0,y0,w,h,xmin,xmax,ymin,ymax,opt={})=>{const cat=opt.band?[]:null;if(opt.band){for(let k=Math.ceil(xmin);k<=Math.floor(xmax);k++)cat.push(k);xmin-=.5;xmax+=.5;}const X=v=>x0+(v-xmin)/(xmax-xmin)*w,Y=v=>y0+h-(v-ymin)/(ymax-ymin)*h;
 const yt=opt.yticks||5,xt=opt.xticks||5,sg=f=>v=>String(f(v)).replace(/^([$€£])\s?[-−]/,'−$1').replace(/^-/,'−'),yf=sg(opt.yfmt||(v=>F.fmt(v))),xf=sg(opt.xfmt||(v=>F.fmt(v))); /* sg: a currency sign never precedes the minus ("$-5M" → "−$5M") */
 /* register the plot so hovering a curve or bar can read its value back off the axes */
 const id='a'+(++F._axn);F.AX[id]={x0,y0,w,h,xmin,xmax,ymin,ymax,xf,yf,xl:opt.xl||'',yl:opt.yl||''};if(F._axn>600)delete F.AX['a'+(F._axn-600)];
 let b=`<rect class="fplot" data-ax="${id}" x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" pointer-events="none"/><line data-role="xaxis" x1="${x0}" y1="${y0+h}" x2="${x0+w}" y2="${y0+h}" stroke="#9AA3B5" stroke-width="1.5"/><line data-role="yaxis" x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0+h}" stroke="#9AA3B5" stroke-width="1.5"/>`;
 for(const v of F.ticks(ymin,ymax,yt)){b+=`<line x1="${x0}" y1="${Y(v)}" x2="${x0+w}" y2="${Y(v)}" stroke="#EEF0F5"/>`+F.t(x0-6,Y(v)+4,yf(v),10.5,C.GREY,500,'end').replace('<text ','<text class="ftk" ');}
 (cat||F.ticks(xmin,xmax,xt)).forEach(v=>{b+=F.t(X(v),y0+h+15,xf(v),10.5,C.GREY,500,'middle').replace('<text ','<text class="ftk" ');});
 if(opt.xl)b+=F.t(x0+w/2,y0+h+32,opt.xl,11,C.GREY,700,'middle');if(opt.yl)b+=F.t(x0,y0-8,opt.yl,11,C.GREY,700,'start');return {X,Y,body:b};};
/* Live "What is happening" captions for widgets that build their own DOM (a course's WREG toolkit) rather than F.mount:
   F.RCAP[name](root) returns the caption from the widget's current state; it is re-run after every input, change or click. */
F.RCAP=F.RCAP||{};
F.rcap=d=>{const cf=F.RCAP[d.dataset.widget];if(!cf||d.dataset.meta==='1')return;const c=document.createElement('div');c.className='mcap mcapm';d.appendChild(c);
 const up=()=>setTimeout(()=>{try{let t=cf(d);if(t&&/NaN|Infinity/.test(t))t='Enter a number above zero in every box to see what is happening.';c.style.display=t?'':'none';if(t)c.innerHTML='<b>What is happening.</b> '+t;}catch(e){c.style.display='none';}},0);
 ['input','change','click'].forEach(ev=>d.addEventListener(ev,up));up();};
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-widget]').forEach(d=>{const f=F[d.dataset.widget]||(window.WREG||{})[d.dataset.widget];if(!f){d.innerHTML='<p class="small">Widget failed to load: missing '+d.dataset.widget+'</p>';return;}try{f(d);if(!F[d.dataset.widget])F.rcap(d);}catch(e){d.innerHTML='<p class="small">Widget failed to load: '+e.message+'</p>';}}));
})();

/* vizkit.js: the engine's chart forms, one source for live widgets and static boards.
   Every helper is a pure SVG-string builder (no DOM), so the Python board build renders the same code through
   py/vizkit.py and node. Loaded after toolkit.js. Added 2026-12-03 after the ACT 513 form-fit scan.

   Each form states a claim; use the one whose claim the content supports:
   wfall/bridge  parts add up to a total (bridge: levels compared on a zoomed, visibly broken axis)
   ci            an estimate and its uncertainty; whether the interval crosses zero is the test
   slope         the same items ranked two ways; crossing lines are re-rankings
   sankey        an amount splits and flows on; ribbon width is money
   areaprod      a product of two factors; the rectangle's area is the result
   regions       a decision that depends on two inputs; each region is an answer
   dumbbell      before and after (or plan and actual) for several items
   stmt          the same numbers as a financial statement, linked row-to-mark with data-lk
   tree          an issue / hypothesis / driver / decision tree (parents built from children; op on the links)
   nest          nested totals (TAM ⊃ SAM ⊃ SOM): area to scale
   heat          a grid coloured by value (cohort triangle, risk heat map, RACI)
   tornado       one-at-a-time sensitivity around a base case, widest driver first
   funnel        stages to scale with step rates; the leakiest step is marked
   gantt         a workplan: tasks on a time axis, critical path, dependencies and gates
   mekko         market share by segment: column width = segment size, height = share
   quad          a 2×2 with items plotted
   fan           scenario paths with the low–high range shaded
*/
(function(){
const F=window.FINW,C=F.C,T=F.t,R=F.r,E=F.esc;
/* a label with a light halo, for text that sits over ribbons, regions or lines */
const TH=(...a)=>T(...a).replace('<text ','<text paint-order="stroke" stroke="#fff" stroke-width="3.5" stroke-opacity=".85" stroke-linejoin="round" ');F.th=TH;
const lk=k=>k===undefined||k===null?'':` data-lk="${E(k)}"`;
F.lk=lk;
/* animation is used on a board's first view and on a widget's first draw, never on each slider move */
const animOn=o=>o.anim!==undefined?o.anim:(F._first!==false);
const nice=v=>{if(v<=0)return 0;const p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return (m>=5?5:m>=2?2:1)*p;};
F.niceFloor=v=>{if(v<=0)return 0;const s=nice(v/5);return Math.floor(v/s)*s;};
/* wrap a label into lines that fit a slot, shrinking to an 8 px floor and hyphenating single long words */
F.wrapLab=(s,slot,maxSz=9.5)=>{const cap=Math.max(4,Math.floor(slot*.94/(8*.56))),wrap=Math.max(5,Math.floor(slot/5.6));
 const words=String(s).split(' ').flatMap(wd=>{const o=[];while(wd.length>cap){o.push(wd.slice(0,cap-1)+'-');wd=wd.slice(cap-1);}o.push(wd);return o;});
 const lines=[];let cur='';words.forEach(wd=>{if((cur+' '+wd).trim().length>wrap&&cur){lines.push(cur);cur=wd;}else cur=(cur+' '+wd).trim();});if(cur)lines.push(cur);
 const longest=Math.max(...lines.map(l=>l.length)),fs=Math.max(8,Math.min(maxSz,slot*.94/(longest*.56)));return {lines:lines.slice(0,3),fs:+fs.toFixed(1)};};
const zig=(x,y,w,c)=>{let d=`M${x} ${y}`;const n=6,s=w/n;for(let i=1;i<=n;i++)d+=` L${(x+i*s).toFixed(1)} ${y+(i%2?-3:3)}`;return `<path d="${d}" fill="none" stroke="#fff" stroke-width="3"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1"/>`;};

/* WATERFALL / BRIDGE.
   steps [{l, v, c, total, lk, vl (value label, e.g. '$3,660 U')}]: a total bar is drawn from the base at the running total (or at v).
   o: fmt; range [min,max] to share a scale; base (number or 'auto') to start the axis above zero with a break mark on
   every bar that reaches it; ghost [values or steps] drawn as dashed outlines (e.g. the class case);
   groups [[firstIndex,lastIndex,label]] for periods; anim; lk prefix for linking. */
F.wfall=(x,y,w,h,steps,o={})=>{const fmt=o.fmt||(v=>F.fmt(v,1));
 const run=st=>{let r=0;return st.map(s=>{if(s.total){r=s.v===undefined?r:s.v;return {...s,a:null,b:r};}const a=r;r+=s.v;return {...s,a,b:r};});};
 const pts=run(steps),gh=o.ghost?run(o.ghost.map((g,i)=>typeof g==='number'?{...steps[i],v:g}:g)):null;
 const all=pts.concat(gh||[]).flatMap(p=>[p.a,p.b]).filter(v=>v!==null);
 let base=o.base==='auto'?F.niceFloor(Math.min(...all)*0.92):(o.base||0);if(base>Math.min(...all))base=F.niceFloor(Math.min(...all));
 let mn=Math.min(base,...all),mx=Math.max(base,...all);if(o.range){mn=Math.min(mn,o.range[0]);mx=Math.max(mx,o.range[1]);}
 const top0=(o.groups?16:0)+(base?14:0),pad=15,sc=(h-top0-2*pad)/Math.max(1e-9,mx-mn),Y=v=>y+top0+pad+(mx-v)*sc,n=pts.length,slot=w/n,bw=Math.min(54,slot*.66),A=animOn(o);
 let g=`<line x1="${x}" y1="${Y(base)}" x2="${x+w}" y2="${Y(base)}" stroke="${C.GREY}" stroke-width="1.2"/>`;
 if(base)g+=T(x+w,y+(o.groups?26:9),'axis starts at '+fmt(base)+' (break marks on the bars)',9,C.GREY,600,'end');
 if(o.groups)o.groups.forEach(([i0,i1,lab],k)=>{const x0=x+slot*i0,x1=x+slot*(i1+1);g+=T((x0+x1)/2,y+10,lab,11,C.NAVY,800,'middle');if(k)g+=`<line x1="${x0}" y1="${y}" x2="${x0}" y2="${y+h}" stroke="${C.LIGHT}" stroke-width="2"/>`;});
 if(gh)gh.forEach((p,i)=>{const a=p.a===null?base:p.a,cx=x+slot*i+slot/2,t2=Math.min(Y(a),Y(p.b)),hh=Math.max(1.5,Math.abs(Y(a)-Y(p.b)));g+=`<rect class="vzghost" x="${cx-bw/2-3}" y="${t2}" width="${bw+6}" height="${hh}" rx="3" fill="none" stroke="${C.GREY}" stroke-width="1.2" stroke-dasharray="3 3"/>`;});
 pts.forEach((p,i)=>{const a=p.a===null?base:p.a,cx=x+slot*i+slot/2,top=Math.min(Y(a),Y(p.b)),hh=Math.max(1.5,Math.abs(Y(a)-Y(p.b))),c=p.c||(p.total?C.NAVY:(p.b>=a?C.GREEN:C.RED));
  const up=p.total?p.b>=base:p.b>=a,key=p.lk!==undefined?p.lk:(o.lk!==undefined?o.lk+i:undefined);
  g+=`<g${lk(key)}${A?` class="vzin ${up?'vzup':'vzdn'}" style="animation-delay:${i*110}ms"`:''}>`+R(cx-bw/2,top,bw,hh,c,3,1,`${p.l}: ${fmt(p.total?p.b:p.b-a)}`);
  if(p.total&&base>0&&p.b>base)g+=zig(cx-bw/2,Y(base)-6,bw,c);
  g+=T(cx,up?top-5:top+hh+12,p.vl!==undefined?p.vl:fmt(p.total?p.b:p.b-a),10.5,c,800,'middle')+'</g>';
  if(i<n-1&&!pts[i+1].total)g+=`<line x1="${cx+bw/2}" y1="${Y(p.b)}" x2="${cx+slot-bw/2}" y2="${Y(p.b)}" stroke="${C.GREY}" stroke-width="1" stroke-dasharray="3 3"/>`;
  const L=F.wrapLab(p.l,slot);L.lines.forEach((l,k)=>{g+=T(cx,y+h+14+k*(L.fs+2.5),l,L.fs,C.SLATE,600,'middle');});});
 return g;};
/* a bridge is a waterfall between two levels on a zoomed axis: first and last steps are totals */
F.bridge=(x,y,w,h,steps,o={})=>F.wfall(x,y,w,h,steps,{base:'auto',...o});

/* COEFFICIENT PLOT. rows [{l, b, se | t, c, head}] (head rows are group titles). An interval that excludes zero is
   drawn solid with a filled dot; one that crosses zero is hollow and labelled. o: range, fmt, unit, lk. */
F.ci=(x,y,w,h,rows,o={})=>{const fmt=o.fmt||(v=>F.fmt(v,1)),z=o.z||1.96;
 const rs=rows.map(r=>{if(r.head)return r;const se=r.se!==undefined?r.se:Math.abs(r.b/(r.t||1e-9));return {...r,se,lo:r.b-z*se,hi:r.b+z*se};});
 const est=rs.filter(r=>!r.head);let mn=o.range?o.range[0]:Math.min(0,...est.map(r=>Math.max(r.lo,r.b-4*Math.abs(r.b)-1))),mx=o.range?o.range[1]:Math.max(0,...est.map(r=>Math.min(r.hi,r.b+4*Math.abs(r.b)+1)));
 const pad=(mx-mn)*.06;mn-=pad;mx+=pad;const lw=o.labelW||150,rw=o.rightW||120,px=x+lw,pw=w-lw-rw,X=v=>px+(v-mn)/(mx-mn)*pw,rh=h/rs.length;
 let g=`<line x1="${X(0)}" y1="${y}" x2="${X(0)}" y2="${y+h}" stroke="${C.GREY}" stroke-width="1.4" stroke-dasharray="4 3"/>`+T(X(0),y+h+14,'0 = no effect',10,C.GREY,700,'middle');
 rs.forEach((r,i)=>{const cy=y+rh*i+rh/2;if(r.head){g+=T(x,cy+4,r.l,11.5,C.NAVY,800);return;}
  const sig=r.lo>0||r.hi<0,c=sig?(r.c||(r.b>0?C.GREEN:C.RED)):C.GREY,l0=Math.max(mn,r.lo),h0=Math.min(mx,r.hi);
  g+=`<g${lk(r.lk!==undefined?r.lk:(o.lk!==undefined?o.lk+i:undefined))}>`+T(x+10,cy+4,r.l,11,C.SLATE,700);
  g+=`<line x1="${X(l0)}" y1="${cy}" x2="${X(h0)}" y2="${cy}" stroke="${c}" stroke-width="${sig?4:2.5}" stroke-linecap="round" ${sig?'':'stroke-dasharray="5 3"'} data-v="${E(r.l)}: ${fmt(r.lo)} to ${fmt(r.hi)}"/>`;
  if(r.lo<mn)g+=`<path d="M${X(mn)+8} ${cy-5} L${X(mn)} ${cy} L${X(mn)+8} ${cy+5}" fill="none" stroke="${c}" stroke-width="2"/>`;
  if(r.hi>mx)g+=`<path d="M${X(mx)-8} ${cy-5} L${X(mx)} ${cy} L${X(mx)-8} ${cy+5}" fill="none" stroke="${c}" stroke-width="2"/>`;
  g+=`<circle cx="${X(Math.max(mn,Math.min(mx,r.b)))}" cy="${cy}" r="6" fill="${sig?c:'#fff'}" stroke="${c}" stroke-width="2.5"/>`;
  g+=T(X(Math.max(mn,Math.min(mx,r.b))),cy-10,fmt(r.b),10.5,c,800,'middle');
  g+=T(px+pw+12,cy-1,sig?'clear of zero':'crosses zero',10.5,sig?c:C.GREY,800)+T(px+pw+12,cy+12,(r.t!==undefined?'t = '+F.fmt(r.t,2)+' · ':'')+fmt(r.lo)+' to '+fmt(r.hi),9,C.GREY,600)+'</g>';});
 return g;};

/* SLOPE CHART: the same items ranked by two measures. spec {lt, rt, items:[{l, a, b, c, fa, fb}]}. Each side has its own
   scale; ranks are shown and items whose rank changes are drawn bold. */
F.slope=(x,y,w,h,spec,o={})=>{const it=spec.items,fa=o.fa||(v=>F.fmt(v,2)),fb=o.fb||fa;
 const sc=(k)=>{const vs=it.map(i=>i[k]),lo=Math.min(...vs),hi=Math.max(...vs);return v=>hi===lo?y+h/2:y+14+(hi-v)/(hi-lo)*(h-28);};
 const YA=sc('a'),YB=sc('b'),rank=k=>{const s=[...it].sort((p,q)=>q[k]-p[k]);return i=>s.indexOf(i)+1;},ra=rank('a'),rb=rank('b');
 const spread=(ys)=>{const idx=ys.map((v,i)=>[v,i]).sort((p,q)=>p[0]-q[0]);for(let k=1;k<idx.length;k++)if(idx[k][0]-idx[k-1][0]<26)idx[k][0]=idx[k-1][0]+26;const out=[];idx.forEach(([v,i])=>out[i]=v);return out;};
 const la=spread(it.map(i=>YA(i.a))),lb=spread(it.map(i=>YB(i.b))),x0=x+(o.labelW||150),x1=x+w-(o.labelW||150);
 let g=T(x0,y-8,spec.lt,11.5,C.GREY,800,'middle')+T(x1,y-8,spec.rt,11.5,C.GREY,800,'middle')+`<line x1="${x0}" y1="${y}" x2="${x0}" y2="${y+h}" stroke="${C.LIGHT}" stroke-width="3"/><line x1="${x1}" y1="${y}" x2="${x1}" y2="${y+h}" stroke="${C.LIGHT}" stroke-width="3"/>`;
 it.forEach((i,k)=>{const moved=ra(i)!==rb(i),c=i.c||C.NAVY;
  g+=`<g${lk(o.lk!==undefined?o.lk+k:i.lk)}><line x1="${x0}" y1="${YA(i.a)}" x2="${x1}" y2="${YB(i.b)}" stroke="${c}" stroke-width="${moved?4:2}" opacity="${moved?1:.55}"/>`;
  g+=`<circle cx="${x0}" cy="${YA(i.a)}" r="6" fill="${c}"/><circle cx="${x1}" cy="${YB(i.b)}" r="6" fill="${c}"/>`;
  g+=T(x0-12,la[k]+4,`#${ra(i)} ${i.l} ${i.fa||fa(i.a)}`,11.5,c,800,'end')+T(x1+12,lb[k]+4,`#${rb(i)} ${i.l} ${i.fb||fb(i.b)}`,11.5,c,800)+'</g>';});
 return g;};

/* SANKEY: spec {cols:[[{id,l,c,sub,v (the stated total, when it differs from the rounded sum)}],...], links:[{s,t,v,c}]}; ribbon width is the amount. First-column labels sit outside on
   the left, the others on the right, so leave room on both sides. o: fmt, gap, nodeW, flow (moving dashes), colorBy, linkLabels (default on: each ribbon's amount where it arrives). */
F.sankey=(x,y,w,h,spec,o={})=>{const fmt=o.fmt||(v=>F.usd(v)),nw=o.nodeW||14,gap=o.gap||12,cols=spec.cols,L=spec.links,nd={};
 cols.forEach((col,ci)=>col.forEach((n,ni)=>{nd[n.id]={...n,ci,ni,inV:0,outV:0};}));L.forEach(l=>{nd[l.s].outV+=l.v;nd[l.t].inV+=l.v;});
 const val=n=>Math.max(n.inV,n.outV),colTot=cols.map(col=>col.reduce((a,n)=>a+val(nd[n.id]),0)),k=Math.min(...cols.map((col,ci)=>(h-gap*(col.length-1))/Math.max(1e-9,colTot[ci])));
 const cx=ci=>x+(w-nw)*ci/Math.max(1,cols.length-1);
 cols.forEach((col,ci)=>{let yy=y+(h-(colTot[ci]*k+gap*(col.length-1)))/2;col.forEach(n=>{const q=nd[n.id];q.x=cx(ci);q.y=yy;q.h=Math.max(2,val(q)*k);q.so=0;q.to=0;yy+=q.h+gap;});});
 let g='';const A=animOn(o);
 [...L].sort((p,q)=>nd[p.s].ni-nd[q.s].ni||nd[p.t].ni-nd[q.t].ni).forEach((l,i)=>{const s=nd[l.s],t=nd[l.t],th=l.v*k,y0=s.y+s.so+th/2,y1=t.y+t.to+th/2;s.so+=th;t.to+=th;
  const x0=s.x+nw,x1=t.x,mx=(x0+x1)/2,c=l.c||(o.colorBy==='source'?s.c:t.c)||s.c||C.SLATE,d=`M${x0} ${y0} C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  g+=`<g${lk(l.lk)}><path d="${d}" fill="none" stroke="${c}" stroke-width="${Math.max(1,th)}" opacity=".42" data-v="${E(s.l+' → '+t.l)}: ${fmt(l.v)}"/>`;
  if(o.linkLabels!==false)(t.lab=t.lab||[]).push([y1,fmt(l.v),c]);
  if(o.flow&&th>3)g+=`<path class="vzflow" d="${d}" fill="none" stroke="#fff" stroke-width="${Math.min(3,th/3)}" stroke-dasharray="2 14" opacity=".75"/>`;g+='</g>';});
 /* each ribbon's amount, written where it arrives, spread so neighbours never touch */
 Object.values(nd).forEach(q=>{if(!q.lab)return;const L=q.lab.sort((p,r)=>p[0]-r[0]);for(let k=1;k<L.length;k++)if(L[k][0]-L[k-1][0]<12)L[k][0]=L[k-1][0]+12;L.forEach(([yy,txt,c])=>{g+=TH(q.x-6,yy+3.5,txt,9.5,c===C.SLATE?C.NAVY:c,800,'end');});});
 Object.values(nd).forEach(q=>{const last=q.ci===cols.length-1,first=q.ci===0;g+=`<g${lk(q.lk)}>`+R(q.x,q.y,nw,q.h,q.c||C.NAVY,2,1,`${q.l}: ${fmt(val(q))}`);
  const tx=first?q.x-8:q.x+nw+8,an=first?'end':'start',sub=q.sub?1:0,cy=q.y+q.h/2-(sub?7:0);if(first||last||o.midLabels!==false){g+=TH(tx,cy-2,q.l,11,C.NAVY,800,an)+TH(tx,cy+11,fmt(q.v!==undefined?q.v:val(q)),10,C.SLATE,700,an)+(sub?TH(tx,cy+24,q.sub,10,q.sc||C.GOLD,800,an):'');}g+='</g>';});
 return g;};

/* AREA AS PRODUCT: spec {xl, yl, xmax, ymax, items:[{l, a, b, c}], iso:true, fa, fb, fp}; each rectangle runs from the
   origin to (a, b), so its area is a × b. The iso curve passes through the first item's product. */
F.areaprod=(x,y,w,h,spec,o={})=>{const it=spec.items,fa=spec.fa||(v=>F.fmt(v,1)),fb=spec.fb||(v=>F.fmt(v,1)),fp=spec.fp||(v=>F.fmt(v,2));
 const xmax=spec.xmax||Math.max(...it.map(i=>i.a))*1.15,ymax=spec.ymax||Math.max(...it.map(i=>i.b))*1.15,ax=F.axes(x+40,y+22,w-60,h-58,0,xmax,0,ymax,{xl:spec.xl,yl:spec.yl,xfmt:fa,yfmt:fb,xticks:5,yticks:4});
 let g=ax.body;if(spec.iso!==false){const k=it[0].a*it[0].b,pts=[];for(let i=0;i<=60;i++){const xv=Math.max(k/ymax,1e-6)+(xmax-k/ymax)*i/60;pts.push([ax.X(xv),ax.Y(Math.min(ymax,k/xv))]);}g+=F.line(pts,C.GREY,1.5,'5 4')+`<line x1="${ax.X(0)+230}" y1="${y+10}" x2="${ax.X(0)+252}" y2="${y+10}" stroke="${C.GREY}" stroke-width="1.5" stroke-dasharray="5 4"/>`+T(ax.X(0)+258,y+14,'same product everywhere on this curve: '+fp(k),10,C.GREY,700);}
 it.forEach((i,k)=>{const c=i.c||[C.NAVY,C.GOLD,C.TEAL,C.RED][k%4],X0=ax.X(0),Y0=ax.Y(0),X1=ax.X(i.a),Y1=ax.Y(i.b);
  g+=`<g${lk(o.lk!==undefined?o.lk+k:i.lk)}><rect x="${X0}" y="${Y1}" width="${X1-X0}" height="${Y0-Y1}" fill="${c}" opacity="${i.op||.28}" stroke="${c}" stroke-width="2.5" data-v="${E(i.l)}: ${fa(i.a)} × ${fb(i.b)} = ${fp(i.a*i.b)}"/>`;
  const low=Y0-Y1<40,ly=low?Y1-34:Y1-8,an=(i.la==='left'||X1>ax.X(xmax)-150)?'end':'start',lx=X1+(an==='end'?-8:8);g+=`<circle cx="${X1}" cy="${Y1}" r="5" fill="${c}"/>`+TH(lx,ly,i.l,11.5,c,800,an)+TH(lx,ly+14,`${fa(i.a)} × ${fb(i.b)} = ${fp(i.a*i.b)}`,10.5,c,700,an)+'</g>';});
 return g;};

/* DECISION REGIONS: spec {xr:[min,max], yr:[min,max], xl, yl, cls:(x,y)=>key (or a JS expression string in x and y),
   regions:{key:{c,l}}, lines:[{pts:[[x,y],[x,y]], c, l, dash}], dot:[x,y,label], fx, fy, n}. */
F.regions=(x,y,w,h,spec,o={})=>{const n=spec.n||72,[x0,x1]=spec.xr,[y0,y1]=spec.yr,cls=typeof spec.cls==='function'?spec.cls:new Function('x','y','return ('+spec.cls+');');
 const ax=F.axes(x+44,y,w-60,h-38,x0,x1,y0,y1,{xl:spec.xl,yl:spec.yl,xfmt:spec.fx,yfmt:spec.fy,xticks:5,yticks:5}),cw=(w-60)/n,ch=(h-38)/n,acc={},P={};let g='';
 for(let j=0;j<n;j++){let run=null,start=0;const yv=y1-(j+.5)/n*(y1-y0);for(let i=0;i<=n;i++){const key=i<n?cls(x0+(i+.5)/n*(x1-x0),yv):null;
   if(i<n){const A=acc[key]||(acc[key]={sx:0,sy:0,c:0});A.sx+=i;A.sy+=j;A.c++;}
   if(key!==run){if(run!==null){(P[run]=P[run]||[]).push(`M${(ax.X(x0)+start*cw).toFixed(1)} ${(y+j*ch).toFixed(1)}h${((i-start)*cw).toFixed(1)}v${ch.toFixed(2)}h${(-(i-start)*cw).toFixed(1)}Z`);}run=key;start=i;}}}
 for(const k in P){const rg=spec.regions[k]||{};g+=`<path d="${P[k].join('')}" fill="${rg.c||C.LIGHT}" fill-opacity="${rg.op||.5}" shape-rendering="crispEdges"/>`;}
 g=`<g class="vzreg">${g}</g>`+ax.body;
 (spec.lines||[]).forEach(L=>{const p=L.pts.map(([a,b])=>[ax.X(a),ax.Y(b)]);g+=F.line(p,L.c||C.NAVY,L.w||2.2,L.dash||'');if(L.l)g+=TH(p[1][0]+(L.dx||-6),p[1][1]+(L.dy||-8),L.l,10.5,L.c||C.NAVY,800,L.anchor||'end');});
 Object.entries(acc).forEach(([key,A])=>{const rg=spec.regions[key];if(!rg||!rg.l||A.c<n*n*.015)return;const cxp=ax.X(x0)+(A.sx/A.c+.5)*cw,cyp=y+(A.sy/A.c+.5)*ch;
  const L=String(rg.l).split('\n');L.forEach((s,k)=>{g+=TH(cxp,cyp+(k-(L.length-1)/2)*14+4,s,k?10.5:11.5,rg.tc||C.NAVY,k?600:800,'middle');});});
 if(spec.dot){const [dx,dy,dl]=spec.dot,cl=Math.max(x0,Math.min(x1,dx)),cy2=Math.max(y0,Math.min(y1,dy));g+=`<circle cx="${ax.X(cl)}" cy="${ax.Y(cy2)}" r="8" fill="${C.NAVY}" stroke="#fff" stroke-width="3"/>`;if(dl)g+=TH(ax.X(cl)+12,ax.Y(cy2)-10,dl,11.5,C.NAVY,800);}
 return g;};

/* DUMBBELL: rows [{l, a, b, la, lb, better:'up'|'down'}] on one scale; the bar between the dots is the change. */
F.dumbbell=(x,y,w,h,rows,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),vs=rows.flatMap(r=>[r.a,r.b]),mn=o.range?o.range[0]:Math.min(0,...vs),mx=o.range?o.range[1]:Math.max(...vs)*1.08;
 const lw=o.labelW||140,px=x+lw,pw=w-lw-(o.rightW||90)-80,X=v=>px+(v-mn)/(mx-mn)*pw,rh=h/rows.length;let g='';
 rows.forEach((r,i)=>{const cy=y+rh*i+rh/2,good=(r.better||'up')==='up'?r.b>=r.a:r.b<=r.a,c=r.c||(good?C.GREEN:C.RED);
  g+=`<g${lk(o.lk!==undefined?o.lk+i:r.lk)}>`+T(x,cy+4,r.l,11.5,C.NAVY,800)+`<line x1="${X(r.a)}" y1="${cy}" x2="${X(r.b)}" y2="${cy}" stroke="${c}" stroke-width="6" opacity=".35" stroke-linecap="round"/>`;
  g+=`<circle cx="${X(r.a)}" cy="${cy}" r="6.5" fill="#fff" stroke="${C.GREY}" stroke-width="2.5"/><circle cx="${X(r.b)}" cy="${cy}" r="6.5" fill="${c}"/>`;
  const left=r.a<=r.b;g+=T(X(r.a)+(left?-10:10),cy+4,(r.la||'')+fmt(r.a),10,C.GREY,700,left?'end':'start')+T(X(r.b)+(left?10:-10),cy+4,(r.lb||'')+fmt(r.b),10.5,c,800,left?'start':'end');
  if(o.delta!==false)g+=T(x+w,cy+4,o.dfmt?o.dfmt(r):(r.b-r.a>=0?'+':'−')+fmt(Math.abs(r.b-r.a)),11,c,800,'end');g+='</g>';});
 return g;};

/* STATEMENT ROWS: rows [{l, v, total, c, lk}]: a financial statement whose rows light up the marks they match. */
F.stmt=(x,y,w,rows,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),lh=o.lh||19;let g=o.title?T(x,y,o.title,11,C.GREY,800):'';const y0=y+(o.title?18:4);
 rows.forEach((r,i)=>{const yy=y0+i*lh,c=r.c||(r.total?C.NAVY:r.v<0?C.RED:C.GREEN),key=r.lk!==undefined?r.lk:(o.lk!==undefined?o.lk+i:undefined);
  g+=`<g${lk(key)}><rect x="${x-4}" y="${yy-13}" width="${w+8}" height="${lh}" fill="#000" opacity="0" rx="3"/>`+(r.total?`<line x1="${x}" y1="${yy-14}" x2="${x+w}" y2="${yy-14}" stroke="${C.GREY}" stroke-width=".8"/>`:'')+T(x,yy,r.l,r.total?12:11.5,r.total?C.NAVY:C.SLATE,r.total?900:700)+T(x+w,yy,(r.v<0?'−':'')+fmt(Math.abs(r.v)),r.total?12:11.5,c,r.total?900:800,'end')+'</g>';});
 return g;};

/* ================= forms added 2026-12-03 for sources beyond courses (first used by the CDD playbook) ================= */

/* luminance of a #rrggbb fill (0 dark … 1 light), so labels can choose white or navy against whatever colour a mark is given */
F.lum=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return 1;const v=[0,2,4].map(i=>{const c=parseInt(m[1].slice(i,i+2),16)/255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];};

/* TREE: an issue, hypothesis, driver or decision tree laid out left to right. node {l, v, sub, c, lk, kids:[...], op}
   (op: the operator joining a node's children, e.g. '×' or '+', drawn on the links). Leaves are spaced evenly; parents centre on
   their children. o: nodeW, nodeH, gapX, fmt (for v), title */
F.tree=(x,y,w,h,root,o={})=>{const nw=o.nodeW||150,nh=o.nodeH||44,fmt=o.fmt||(v=>F.fmt(v));
 const depth=n=>1+Math.max(0,...(n.kids||[]).map(depth)),D=depth(root),gx=D>1?(w-nw)/(D-1):0;
 const leaves=[];const walk=(n,d)=>{n._d=d;if(!(n.kids&&n.kids.length))leaves.push(n);else n.kids.forEach(k=>walk(k,d+1));};walk(root,0);
 const ly=h/Math.max(1,leaves.length);leaves.forEach((n,i)=>n._y=y+ly*i+ly/2);
 const place=n=>{if(n.kids&&n.kids.length){n.kids.forEach(place);n._y=(n.kids[0]._y+n.kids[n.kids.length-1]._y)/2;}n._x=x+n._d*gx;};place(root);
 let g='';const nodes=[];const links=n=>{nodes.push(n);(n.kids||[]).forEach((k,i)=>{const x0=n._x+nw,x1=k._x,mx=(x0+x1)/2;
   g+=`<path d="M${x0} ${n._y} C${mx} ${n._y} ${mx} ${k._y} ${x1} ${k._y}" fill="none" stroke="${C.GREY}" stroke-width="1.6"/>`;
   if(n.op&&i>0)g+=TH(mx,(n.kids[i-1]._y+k._y)/2+4,n.op,13,C.GOLD,900,'middle');links(k);});};links(root);
 nodes.forEach(n=>{const c=n.c||(n._d===0?C.NAVY:n.kids&&n.kids.length?C.MID:C.SLATE),hh=n.sub?nh+12:nh,L=F.wrapLab(n.l,nw-10,11.5);
  g+=`<g${lk(n.lk)}>`+R(n._x,n._y-hh/2,nw,hh,c,8,1,n.l+(n.v!==undefined?': '+fmt(n.v):''));
  const lines=L.lines.slice(0,2),blk=lines.length*13+(n.v!==undefined?14:0)+(n.sub?12:0),ty=n._y-blk/2+10; /* the text block centred in the node, whatever its height */lines.forEach((l,k)=>{g+=T(n._x+nw/2,ty+k*13,l,Math.max(10,L.fs+1.5),'#fff',800,'middle');});
  let yy=ty+lines.length*13;if(n.v!==undefined){g+=T(n._x+nw/2,yy+1,fmt(n.v),12,'#FFE7A8',900,'middle');yy+=14;}
  if(n.sub)g+=T(n._x+nw/2,yy+1,n.sub,9.5,'#DDE3F0',600,'middle');g+='</g>';});
 return g;};

/* NEST: nested totals (TAM ⊃ SAM ⊃ SOM), each a square whose AREA is its value, sharing the bottom-left corner.
   items [{l, v, c, sub}] largest first. o: fmt */
F.nest=(x,y,w,h,items,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),mx=items[0].v,S=Math.min(w*.62,h),sd=v=>S*Math.sqrt(Math.max(0,v)/mx);let g='';
 items.forEach((it,i)=>{const s=sd(it.v),c=it.c||['#9AA3B5',C.MID,C.GOLD,C.GREEN][i%4];g+=`<g${lk(it.lk!==undefined?it.lk:(o.lk!==undefined?o.lk+i:undefined))}>`+R(x,y+h-s,s,s,c,6,1,`${it.l}: ${fmt(it.v)}`);
  const lx=x+S+24,ly=y+h-s+14+(i?0:0);g+=`<line x1="${x+s}" y1="${y+h-s+10}" x2="${lx-6}" y2="${ly-4}" stroke="${c}" stroke-width="1.4"/>`+T(lx,ly,it.l,12.5,c,900)+T(lx,ly+15,fmt(it.v)+(i?` · ${F.fmt(it.v/items[i-1].v*100,0)}% of ${items[i-1].l}`:''),11,C.NAVY,700)+(it.sub?T(lx,ly+29,it.sub,10,C.GREY,600):'')+'</g>';});
 return g+T(x,y+h+16,'area to scale',9.5,C.GREY,600);};

/* HEAT: a grid of values coloured on a scale (cohort triangles, risk heat maps, RACI). spec {rows, cols, cells:[[v|null|{v,t}]],
   lo, hi, colors:[low, high] or 'diverge', fmt, rl, cl (axis titles)}. Text in a cell is white over dark fills. */
F.heat=(x,y,w,h,spec,o={})=>{const R0=spec.rows,C0=spec.cols,fmt=spec.fmt||(v=>F.fmt(v)),lw=o.labelW||120,th=o.headH||26,cw=(w-lw)/C0.length,rh=(h-th)/R0.length;
 const vals=spec.cells.flat().map(c=>c&&typeof c==='object'?c.v:c).filter(v=>typeof v==='number'),lo=spec.lo!==undefined?spec.lo:Math.min(...vals),hi=spec.hi!==undefined?spec.hi:Math.max(...vals);
 const [ca,cb]=spec.colors||['#EEF1F7','#24386E'],hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=hex(ca),B=hex(cb),mix=t=>'#'+A.map((a,i)=>Math.round(a+(B[i]-a)*t).toString(16).padStart(2,'0')).join('');
 let g='';C0.forEach((c,j)=>{const L=F.wrapLab(c,cw-6,10.5),ls=L.lines.slice(0,2);ls.forEach((l,k)=>{g+=T(x+lw+cw*j+cw/2,y+th-9-(ls.length-1-k)*12,l,L.fs,C.SLATE,800,'middle');});}); /* column heads wrap to two lines rather than run into each other */if(spec.cl)g+=T(x+lw,y-6,spec.cl,10.5,C.GREY,700);
 R0.forEach((r,i)=>{const yy=y+th+rh*i;g+=T(x+lw-8,yy+rh/2+4,r,11,C.NAVY,700,'end');
  C0.forEach((c,j)=>{const cell=spec.cells[i][j];if(cell===null||cell===undefined)return;const v=typeof cell==='object'?cell.v:cell,t=typeof cell==='object'&&cell.t!==undefined?cell.t:(typeof v==='number'?fmt(v):String(v));
   const k=typeof v==='number'?Math.max(0,Math.min(1,(v-lo)/Math.max(1e-9,hi-lo))):.5,col=typeof cell==='object'&&cell.c?cell.c:mix(k);
   const dark=typeof cell==='object'&&cell.c?F.lum(cell.c)<.5:k>.55; /* text colour follows the fill actually drawn, including an explicit cell colour */
   g+=`<g${lk(cell&&cell.lk)}>`+R(x+lw+cw*j+1,yy+1,cw-2,rh-2,col,3,1,`${r} · ${c}: ${t}`)+T(x+lw+cw*j+cw/2,yy+rh/2+4,t,Math.min(11.5,rh*.45),dark?'#fff':C.NAVY,800,'middle')+'</g>';});});
 if(spec.rl)g+=T(x,y+th-9,spec.rl,10.5,C.GREY,700);return g;};

/* TORNADO: one-at-a-time sensitivity around a base value. rows [{l, lo, hi, ll, hl}] (lo/hi: the output when the driver is at its
   low/high case; ll/hl: the driver values, shown at the bar ends). Sorted widest first; the base line is the base case. */
F.tornado=(x,y,w,h,base,rows,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),rs=[...rows].sort((a,b)=>Math.abs(b.hi-b.lo)-Math.abs(a.hi-a.lo)),lw=o.labelW||170;
 const ext=rs.flatMap(r=>[r.lo,r.hi]).concat([base]),mn=Math.min(...ext),mx=Math.max(...ext),pad=(mx-mn)*.18||1,X=v=>x+lw+(v-(mn-pad))/((mx+pad)-(mn-pad))*(w-lw-10),rh=Math.min(34,h/rs.length);let g='';
 rs.forEach((r,i)=>{const cy=y+18+rh*i+rh/2,a=Math.min(r.lo,r.hi),b=Math.max(r.lo,r.hi);g+=`<g${lk(r.lk)}>`+T(x+lw-10,cy+4,r.l,11.5,C.NAVY,700,'end');
  g+=R(X(Math.min(r.lo,base)),cy-rh*.36,Math.abs(X(r.lo)-X(base)),rh*.72,r.lo<base?C.RED:C.GREEN,2,1,`${r.l} low case: ${fmt(r.lo)}`)+R(X(Math.min(r.hi,base)),cy-rh*.36,Math.abs(X(r.hi)-X(base)),rh*.72,r.hi<base?C.RED:C.GREEN,2,1,`${r.l} high case: ${fmt(r.hi)}`);
  g+=T(X(a)-5,cy+4,(r.lo<=r.hi?(r.ll||''):(r.hl||''))+' '+fmt(a),10,C.SLATE,700,'end')+T(X(b)+5,cy+4,fmt(b)+' '+(r.lo<=r.hi?(r.hl||''):(r.ll||'')),10,C.SLATE,700)+'</g>';});
 g+=`<line x1="${X(base)}" y1="${y+8}" x2="${X(base)}" y2="${y+18+rh*rs.length+4}" stroke="${C.NAVY}" stroke-width="2"/>`+T(X(base),y+4,'base '+fmt(base),11,C.NAVY,900,'middle');
 return g;};

/* FUNNEL: stages whose widths are to scale, with each step's conversion rate beside it and the weakest step marked.
   stages [{l, v, c}]. o: fmt, log (widths on a square-root scale when counts span orders of magnitude; said on the chart) */
F.funnel=(x,y,w,h,stages,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),n=stages.length,sh=h/n,mx=stages[0].v,sq=o.sqrt,lw=o.labelW||140,bmax=(w-lw)*.55,bw=v=>bmax*(sq?Math.sqrt(v/mx):v/mx),cx=x+lw+bmax/2,rx=x+lw+bmax+16; /* lanes: label | bar | rate */
 const rates=stages.map((s,i)=>i?s.v/stages[i-1].v:null),weak=rates.indexOf(Math.min(...rates.filter(r=>r!==null)));let g='';
 stages.forEach((s,i)=>{const yy=y+sh*i,ww=Math.max(2,bw(s.v)),c=s.c||C.MID;g+=`<g${lk(s.lk)}>`+R(cx-ww/2,yy+3,ww,sh-6,c,4,1,`${s.l}: ${fmt(s.v)}`)+T(x,yy+sh/2+4,s.l,11.5,C.NAVY,700);
  g+=ww>60?T(cx,yy+sh/2+4,fmt(s.v),11.5,'#fff',900,'middle'):T(cx+ww/2+6,yy+sh/2+4,fmt(s.v),11.5,c,900);
  if(i){const wk=i===weak;g+=T(rx,yy+sh/2-3,`${F.fmt(rates[i]*100,rates[i]<.1?1:0)}% of the stage above`,11,wk?C.RED:C.SLATE,wk?900:700)+(wk?T(rx,yy+sh/2+11,'the leakiest step',10,C.RED,800):'');}g+='</g>';});
 if(sq)g+=T(x,y+h+14,'widths on a square-root scale, so the small stages stay visible',9.5,C.GREY,600);return g;};

/* GANTT: tasks [{l, s, d, c, crit, lk}] on a week axis (s start, d duration), gates [{t, l}], deps [[from, to]] by index.
   Critical-path tasks are drawn bold with a red outline. o: unit ('wk'), labelW, tick (t => axis label, e.g. a T-minus count) */
F.gantt=(x,y,w,h,tasks,o={})=>{const lw=o.labelW||190,end=Math.max(...tasks.map(t=>t.s+t.d),...(o.gates||[]).map(gt=>gt.t)),X=t=>x+lw+t/end*(w-lw-10),rh=Math.min(28,(h-24)/tasks.length),u=o.unit||'wk';let g='';
 for(let t=0;t<=end;t++){g+=`<line x1="${X(t)}" y1="${y+16}" x2="${X(t)}" y2="${y+20+rh*tasks.length}" stroke="#EEF0F5"/>`+(t%Math.ceil(end/12||1)===0?T(X(t),y+10,o.tick?o.tick(t):`${u} ${t}`,9.5,C.GREY,600,'middle'):'');}
 tasks.forEach((t,i)=>{const yy=y+20+rh*i,c=t.c||(t.crit?C.NAVY:C.SLATE);g+=`<g${lk(t.lk)}>`+T(x+lw-8,yy+rh/2+4,t.l,11,C.NAVY,t.crit?800:600,'end')+R(X(t.s),yy+4,X(t.s+t.d)-X(t.s),rh-8,c,4,t.crit?1:.75,`${t.l}: ${u} ${t.s}–${t.s+t.d}`);
  if(t.crit)g+=`<rect x="${X(t.s)}" y="${yy+4}" width="${X(t.s+t.d)-X(t.s)}" height="${rh-8}" rx="4" fill="none" stroke="${C.RED}" stroke-width="2"/>`;g+='</g>';});
 (o.deps||[]).forEach(([a,b])=>{const A=tasks[a],B=tasks[b],ya=y+20+rh*a+rh/2,yb=y+20+rh*b+rh/2;g+=`<path d="M${X(A.s+A.d)} ${ya} C${X(A.s+A.d)+14} ${ya} ${X(B.s)-14} ${yb} ${X(B.s)} ${yb}" fill="none" stroke="${C.GREY}" stroke-width="1.3" marker-end="url(#ah)"/>`;});
 (o.gates||[]).forEach(gt=>{g+=`<line x1="${X(gt.t)}" y1="${y+16}" x2="${X(gt.t)}" y2="${y+24+rh*tasks.length}" stroke="${C.GOLD}" stroke-width="2" stroke-dasharray="5 3"/><path d="M${X(gt.t)} ${y+26+rh*tasks.length} l6 8 l-6 8 l-6 -8 z" fill="${C.GOLD}"/>`+T(X(gt.t),y+50+rh*tasks.length,gt.l,10.5,C.GOLD,800,'middle');});
 return g;};

/* MEKKO: segments as columns whose WIDTH is the segment's size; inside, each player's share is the height (market share by segment).
   spec {segs:[{l, v}], players:[{l, c}], share:[[%,...] per segment, summing to 100]}. o: fmt (segment sizes) */
F.mekko=(x,y,w,h,spec,o={})=>{const fmt=o.fmt||(v=>F.fmt(v)),tot=spec.segs.reduce((a,s)=>a+s.v,0);let g='',xx=x;
 spec.segs.forEach((s,i)=>{const sw=s.v/tot*w;let yy=y;spec.players.forEach((pl,j)=>{const sh=(spec.share[i][j]||0)/100*h;if(sh<=0)return;
   g+=`<g${lk('mk'+j)}>`+R(xx+1,yy,sw-2,sh-1,pl.c||[C.NAVY,C.GOLD,C.TEAL,C.SLATE,C.RED,C.MID][j%6],0,1,`${s.l} · ${pl.l}: ${spec.share[i][j]}%`)+(sh>15&&sw>34?T(xx+sw/2,yy+sh/2+4,spec.share[i][j]+'%',Math.min(11,sw/4),'#fff',800,'middle'):'')+'</g>';yy+=sh;});
  const L=F.wrapLab(s.l,sw-4,10.5);L.lines.forEach((l,k)=>{g+=T(xx+sw/2,y+h+14+k*12,l,L.fs,C.NAVY,700,'middle');});g+=T(xx+sw/2,y+h+16+L.lines.length*12,fmt(s.v),10,C.GREY,700,'middle');xx+=sw;});
 spec.players.forEach((pl,j)=>{g+=`<g${lk('mk'+j)}>`+R(x+w+14,y+j*20,12,12,pl.c||[C.NAVY,C.GOLD,C.TEAL,C.SLATE,C.RED,C.MID][j%6],2)+T(x+w+32,y+j*20+10,pl.l,11,C.NAVY,700)+'</g>';});
 return g+T(x,y-6,'column width = segment size; height = share within it',9.5,C.GREY,600);};

/* QUAD: a 2×2 with items plotted. spec {xl, yl, xr:[min,max], yr:[min,max], xm, ym (the dividing lines), q:[tl, tr, bl, br labels],
   items:[{l, x, y, r, c}]} (r: bubble radius in px, optional). */
F.quad=(x,y,w,h,spec,o={})=>{const [x0,x1]=spec.xr||[0,10],[y0,y1]=spec.yr||[0,10],xm=spec.xm!==undefined?spec.xm:(x0+x1)/2,ym=spec.ym!==undefined?spec.ym:(y0+y1)/2;
 const ax=F.axes(x+40,y+10,w-50,h-46,x0,x1,y0,y1,{xl:spec.xl,yl:spec.yl,xfmt:spec.fx||(()=>''),yfmt:spec.fy||(()=>''),xticks:spec.fx?4:1,yticks:spec.fy?4:1});let g='';
 const qs=[[x0,xm,ym,y1],[xm,x1,ym,y1],[x0,xm,y0,ym],[xm,x1,y0,ym]],qc=spec.qc||['#F4F5F8','#E4F0E8','#FBEAE7','#F4F5F8'];
 qs.forEach(([a,b,c,d],i)=>{g+=`<rect x="${ax.X(a)}" y="${ax.Y(d)}" width="${ax.X(b)-ax.X(a)}" height="${ax.Y(c)-ax.Y(d)}" fill="${qc[i]}"/>`;if(spec.q&&spec.q[i])g+=T(i%2?ax.X(b)-8:ax.X(a)+8,i<2?ax.Y(d)+16:ax.Y(c)-8,spec.q[i],11.5,C.GREY,800,i%2?'end':'start');});
 g+=ax.body+`<line x1="${ax.X(xm)}" y1="${ax.Y(y1)}" x2="${ax.X(xm)}" y2="${ax.Y(y0)}" stroke="${C.GREY}" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="${ax.X(x0)}" y1="${ax.Y(ym)}" x2="${ax.X(x1)}" y2="${ax.Y(ym)}" stroke="${C.GREY}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
 (spec.items||[]).forEach((it,i)=>{const c=it.c||C.NAVY,r=it.r||7;g+=`<g${lk(it.lk!==undefined?it.lk:'q'+i)}><circle cx="${ax.X(it.x)}" cy="${ax.Y(it.y)}" r="${r}" fill="${c}" opacity="${it.r?.75:1}" stroke="#fff" stroke-width="2"/>`+TH(ax.X(it.x)+r+5,ax.Y(it.y)+4,it.l,11,c,800)+'</g>';});
 return g;};

/* FAN: scenario paths over time from one starting point, with the range between the low and high cases shaded.
   spec {t:[labels], base:[...], lo:[...], hi:[...], extra:[{l, v:[...], c, dash}], yl, fmt}. */
F.fan=(x,y,w,h,spec,o={})=>{const fmt=spec.fmt||(v=>F.fmt(v)),n=spec.t.length,all=[spec.base,spec.lo,spec.hi].concat((spec.extra||[]).map(e=>e.v)).flat().filter(v=>v!==undefined),mn=Math.min(...all),mx=Math.max(...all),pad=(mx-mn)*.12||1;
 const ax=F.axes(x+54,y+10,w-150,h-40,0,n-1,mn-pad,mx+pad,{xl:spec.xl||'',yl:spec.yl||'',xfmt:i=>spec.t[Math.round(i)]||'',yfmt:fmt,xticks:n-1,yticks:4});let g=ax.body;
 const P=a=>a.map((v,i)=>[ax.X(i),ax.Y(v)]);g+=`<path d="M${P(spec.hi).map(p=>p.join(' ')).join(' L')} L${P(spec.lo).reverse().map(p=>p.join(' ')).join(' L')} Z" fill="${C.MID}" opacity=".12"/>`;
 const labs=[];const line=(a,c,l,dash,wd)=>{g+=F.line(P(a),c,wd||2.5,dash||'');labs.push({y:ax.Y(a[n-1])+4,s:`${l} ${fmt(a[n-1])}`,c});};
 line(spec.hi,C.GREEN,'upside','5 4',2);line(spec.lo,C.RED,'downside','5 4',2);line(spec.base,C.NAVY,'base',null,3);(spec.extra||[]).forEach(e=>line(e.v,e.c||C.GOLD,e.l,e.dash,2.5));
 /* end labels are spread at least 14px apart (top to bottom), so close paths never print on top of each other */
 labs.sort((p,q)=>p.y-q.y);for(let i=1;i<labs.length;i++)if(labs[i].y-labs[i-1].y<14)labs[i].y=labs[i-1].y+14;
 labs.forEach(L=>{g+=TH(ax.X(n-1)+8,L.y,L.s,11,L.c,800);});
 return g;};

/* ---- browser-only behaviour (skipped when rendered by node for a static board) ---- */
/* form tags: each chart form wraps its SVG in <g data-form="name"> so QA (qa/vizopp.py) can read what a board draws */
['wfall','bridge','ci','slope','sankey','areaprod','regions','dumbbell','stmt','tree','nest','heat','tornado','funnel','gantt','mekko','quad','fan'].forEach(k=>{const f=F[k];if(typeof f!=='function'||f._tag)return;
 F[k]=function(...a){const o=f.apply(this,a);return typeof o==='string'?'<g data-form="'+k+'">'+o+'</g>':o;};F[k]._tag=1;});
if(typeof document==='undefined'||document.__stub)return;
document.documentElement.classList.add('vzjs');
/* linked marks: resting on any [data-lk] element lights every element with the same key in that figure */
const box=el=>el.closest('figure,.wout,.m2stage,.s3wrap')||document.body;
document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-lk]');if(!el)return;const b=box(el),k=el.getAttribute('data-lk');
 b.classList.add('lk-dim');b.querySelectorAll('[data-lk]').forEach(m=>m.classList.toggle('lk-on',m.getAttribute('data-lk')===k));});
document.addEventListener('pointerout',e=>{const el=e.target.closest&&e.target.closest('[data-lk]');if(!el)return;const to=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('[data-lk]');if(to&&to.getAttribute('data-lk')===el.getAttribute('data-lk'))return;
 const b=box(el);b.classList.remove('lk-dim');b.querySelectorAll('.lk-on').forEach(m=>m.classList.remove('lk-on'));});
/* bars assemble once, when a board first scrolls into view */
const play=()=>{const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('vz-play');io.unobserve(en.target);}}),{threshold:.25}):null;
 document.querySelectorAll('svg').forEach(s=>{if(s.querySelector('.vzin')&&!s.closest('.wout')){if(io)io.observe(s);else s.classList.add('vz-play');}});};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',play);else play();
})();

/* FIN 625 interactive 3D: shared engine on Three.js (r158, inlined before this file).
   F.s3(root, opts) mounts a scene with sliders, drag-to-rotate camera, projected HTML labels and live readouts.
   WebGL contexts are created only while a scene is near the viewport and released when it scrolls away,
   so the page never holds more than a few at once. Without WebGL the readouts still work. */
(function(){
const F=window.FINW,C=F.C,T=window.THREE;
const HEX=s=>new T.Color(s);
const LIVE=[];const MAXLIVE=4;
F.s3=(root,o)=>{
 const H=o.height||430;
 root.innerHTML=`<div class="wgrid s3grid"><div class="wctl">${o.ctl||''}${o.buttons?`<div class="wbtns s3btns">${o.buttons.map((b,i)=>`<button data-b="${i}">${b[0]}</button>`).join('')}</div>`:''}</div>
  <div><div class="s3wrap" style="height:${H}px"><div class="s3c"></div><div class="s3lab"></div>
  <div class="s3ui">${o.replay?'<button class="s3play" aria-label="Replay">▶ Replay</button>':''}<button data-z="-1" aria-label="Zoom in">+</button><button data-z="1" aria-label="Zoom out">−</button><button data-z="0" aria-label="Reset view">⟲</button></div>
  <div class="s3hint">drag to rotate · + / − to zoom · ⟲ resets</div></div><div class="wout s3out"></div></div></div>`;
 const wrap=root.querySelector('.s3wrap'),host=root.querySelector('.s3c'),lab=root.querySelector('.s3lab'),out=root.querySelector('.s3out');
 const scene=new T.Scene();scene.background=HEX('#F7F8FB');
 scene.add(new T.HemisphereLight(0xffffff,0xC9D0DE,1.0));const dl=new T.DirectionalLight(0xffffff,1.1);dl.position.set(6,12,8);scene.add(dl);const dl2=new T.DirectionalLight(0xffffff,.35);dl2.position.set(-8,5,-6);scene.add(dl2);
 const cam=new T.PerspectiveCamera(38,1,.1,500);
 const c0=Object.assign({r:22,theta:-.6,phi:1.05,target:[0,2,0]},o.cam||{});const cv={...c0};
 const tgt=new T.Vector3(...c0.target);
 const place=()=>{cam.position.set(tgt.x+cv.r*Math.sin(cv.phi)*Math.sin(cv.theta),tgt.y+cv.r*Math.cos(cv.phi),tgt.z+cv.r*Math.sin(cv.phi)*Math.cos(cv.theta));cam.lookAt(tgt);};
 const labels=[];let ren=null,raf=0;
 const ctx={T,scene,C,F,
  mat:(c,op=1)=>new T.MeshLambertMaterial({color:HEX(c),transparent:op<1,opacity:op,depthWrite:op>=.6}),
  box:(w,h,d,c,x=0,y=0,z=0,opt={})=>{const m=new T.Mesh(ctx.UNIT,ctx.mat(c,opt.op??1));m.userData.box=1;
    if(opt.edge!==false){const e=new T.LineSegments(ctx.EDGE,new T.LineBasicMaterial({color:HEX(opt.ec||'#0E1D45'),transparent:true,opacity:opt.eo??.28}));m.add(e);}
    ctx.setBox(m,w,h,d,x,y,z);(opt.parent||scene).add(m);return m;},
  setBox:(m,w,h,d,x,y,z)=>{m.scale.set(Math.max(w,1e-4),Math.max(h,1e-4),Math.max(d,1e-4));m.position.set(x,y+Math.max(h,1e-4)/2,z);m.visible=h>1e-3&&w>1e-3&&d>1e-3;},
  cyl:(r,h,c,x=0,y=0,z=0,opt={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,opt.r2??r,h,opt.seg||24),ctx.mat(c,opt.op??1));m.position.set(x,y+h/2,z);(opt.parent||scene).add(m);return m;},
  line:(pts,c='#6E7380',opt={})=>{const g=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));const mo={color:HEX(c),transparent:true,opacity:opt.op??1};const L=opt.dash?new T.LineDashedMaterial({...mo,dashSize:.3,gapSize:.2}):new T.LineBasicMaterial(mo);const l=new T.Line(g,L);if(opt.dash)l.computeLineDistances();(opt.parent||scene).add(l);return l;},
  setLine:(l,pts)=>{l.geometry.setFromPoints(pts.map(p=>new T.Vector3(...p)));if(l.material.isLineDashedMaterial)l.computeLineDistances();},
  label:(html,x,y,z,cls='')=>{const el=document.createElement('div');el.className='s3l '+cls;el.innerHTML=html;lab.appendChild(el);const L={el,p:new T.Vector3(x,y,z),vis:true,
    set(h,x2,y2,z2,v=true){if(h!==null&&h!==undefined&&h!==this._h){this._h=h;el.innerHTML=h;}if(x2!==undefined)this.p.set(x2,y2,z2);this.vis=v;}};labels.push(L);return L;},
  ground:(w,d,c='#E9ECF3',y=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({color:HEX(c)}));m.rotation.x=-Math.PI/2;m.position.y=y-.001;scene.add(m);return m;},
  surface:(nx,ny,fn)=>{const g=new T.BufferGeometry(),pos=new Float32Array(nx*ny*3),col=new Float32Array(nx*ny*3),idx=[];
    for(let i=0;i<nx-1;i++)for(let j=0;j<ny-1;j++){const a=i*ny+j,b=(i+1)*ny+j;idx.push(a,b,a+1,b,b+1,a+1);}
    g.setIndex(idx);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.92}));
    const w=new T.LineSegments(new T.WireframeGeometry(g),new T.LineBasicMaterial({color:0x0E1D45,transparent:true,opacity:.08}));m.add(w);
    m.userData.upd=()=>{let k=0;const tc=new T.Color();for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const [x,y,z,c]=fn(i,j);pos[k]=x;pos[k+1]=y;pos[k+2]=z;tc.set(c);col[k]=tc.r;col[k+1]=tc.g;col[k+2]=tc.b;k+=3;}
      g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeVertexNormals();w.geometry.dispose();w.geometry=new T.WireframeGeometry(g);};
    m.userData.upd();scene.add(m);return m;},
  axis:(a,b,txt,c='#9AA3B5')=>{ctx.line([a,b],c);return ctx.label(txt,b[0],b[1],b[2],'ax');},
  lerpColor:(a,b,t)=>'#'+HEX(a).lerp(HEX(b),Math.max(0,Math.min(1,t))).getHexString(),
  render:()=>req(),
  /* hover tips: tip(meshes, fn) where fn(hit,v,st) returns {k:kind,t:title,v:value line,n:meaning} (html allowed) */
  tip:(ms,fn)=>{(Array.isArray(ms)?ms:[ms]).forEach(m=>{if(m)m.userData.tip=fn;});return ms;}};
 ctx.UNIT=new T.BoxGeometry(1,1,1);ctx.EDGE=new T.EdgesGeometry(ctx.UNIT);
 const draw=()=>{raf=0;if(!ren)return;let more=ctx.loop?ctx.loop(performance.now()):false;if(more&&root._still)more=ctx.loop(performance.now()+1e7);   /* a Try-it film is mid-play: jump the intro to its end */const w=host.clientWidth,h=host.clientHeight;if(ren.domElement.width!==Math.floor(w*ren.getPixelRatio())){ren.setSize(w,h,false);}
   cam.aspect=w/h;cam.updateProjectionMatrix();place();if(fitOn&&!fitZoom&&fitCam(!more))more=true;ren.render(scene,cam);
   const v=new T.Vector3(),act=[];labels.forEach(L=>{if(!L.vis){L.el.style.display='none';return;}v.copy(L.p).project(cam);if(v.z>1){L.el.style.display='none';return;}L.el.style.display='';
    act.push({L,x:(v.x+1)/2*w,y:(1-v.y)/2*h,w:L.el.offsetWidth+6,h:L.el.offsetHeight+4,ax:L.el.classList.contains('ax')});});
   /* push overlapping labels apart vertically, so labels never sit on top of each other */
   for(let it=0;it<40;it++){let moved=false;for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const a=act[i],b=act[j];
     const ox=(a.w+b.w)/2-Math.abs(a.x-b.x),oy=(a.h+b.h)/2-Math.abs(a.y-b.y);if(ox>0&&oy>0){const d=oy/2+.5,s=a.y<=b.y?-1:1;
      if(a.ax&&!b.ax)b.y-=s*2*d;else if(b.ax&&!a.ax)a.y+=s*2*d;else{a.y+=s*d;b.y-=s*d;}moved=true;}}if(!moved)break;}
   act.forEach(q=>{q.y=Math.max(q.h/2,Math.min(h-q.h/2,q.y));q.x=Math.max(q.w/2,Math.min(w-q.w/2,q.x));q.L.el.style.transform=`translate(${q.x}px,${q.y}px) translate(-50%,-50%)`;});if(more)req();};
 /* keep the whole scene in the picture (2026-12-09, Sid): the box of everything visible (the ground excepted), grown as the
    scene grows, must project inside the frame; the camera only pulls back from the scene's own distance, and stops once
    the reader zooms by hand (⟲ hands it back) */
 const fitOn=o.fit!==false;let fitZoom=false;const BX=new T.Box3(),PV=new T.Vector3(),C3=new T.Vector3();
 /* settled (true): ease the camera to the centre of everything visible at the distance that just fits it; still moving
    (false): only pull back if something has left the frame. Returns true while easing, so the caller keeps drawing. */
 const fitCam=settled=>{const b=new T.Box3();scene.traverse(m=>{if(!m.isMesh||!vis(m)||(m.geometry&&m.geometry.type==='PlaneGeometry'))return;BX.setFromObject(m);if(!BX.isEmpty())b.union(BX);});
   if(b.isEmpty())return false;const P=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])P.push([x,y,z]);
   const out=()=>{place();cam.updateMatrixWorld();return P.some(p=>{PV.set(p[0],p[1],p[2]).project(cam);return Math.abs(PV.x)>.86||PV.y>.74||PV.y<-.84||PV.z>1;});};
   const r0=cv.r,t0=tgt.clone();
   if(!settled){if(!out())return false;let hi=cv.r;for(let k=0;k<12&&out();k++){hi*=1.3;cv.r=hi;}place();return false;}
   b.getCenter(C3);tgt.copy(C3);let lo=Math.max(2,c0.r*.3),hi=c0.r*3;cv.r=hi;for(let k=0;k<12&&out();k++){hi*=1.4;cv.r=hi;}
   for(let k=0;k<14;k++){cv.r=(lo+hi)/2;if(out())lo=cv.r;else hi=cv.r;}const R=hi;
   const e=.28;cv.r=r0+(R-r0)*e;tgt.copy(t0).lerp(C3,e);place();return Math.abs(R-cv.r)>.02*R||t0.distanceTo(C3)>.02;}; const req=()=>{if(!raf)raf=requestAnimationFrame(draw);};
 ctx.view=(t,p,r)=>{cv.theta=t;cv.phi=Math.max(.05,Math.min(1.52,p));if(r)cv.r=r;place();req();};  /* camera preset, e.g. a top-down plan view */
 const start=()=>{if(ren)return;try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch(e){ren=null;wrap.classList.add('nogl');return;}
   ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));ren.domElement.style.width='100%';ren.domElement.style.height='100%';host.appendChild(ren.domElement);
   LIVE.push(stop);if(LIVE.length>MAXLIVE){const old=LIVE.shift();old();}req();};
 function stop(){if(!ren)return;const i=LIVE.indexOf(stop);if(i>=0)LIVE.splice(i,1);ren.dispose();ren.forceContextLoss();ren.domElement.remove();ren=null;}
 const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop()),{rootMargin:'250px'});io.observe(wrap);
 // camera controls
 let drag=null;
 host.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:cv.theta,p:cv.phi};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointerdown',e=>{hov.down={x:e.clientX,y:e.clientY};});
 host.addEventListener('pointermove',e=>{if(hov.pin)return;if(!drag)return;cv.theta=drag.t-(e.clientX-drag.x)*.008;if(e.pointerType!=='touch')cv.phi=Math.max(.15,Math.min(1.52,drag.p-(e.clientY-drag.y)*.006));req();});
 host.addEventListener('pointerup',()=>drag=null);host.addEventListener('pointercancel',()=>drag=null);
 host.addEventListener('dblclick',()=>{Object.assign(cv,c0);tgt.set(...c0.target);fitZoom=false;req();});
 host.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();fitZoom=true;cv.r=Math.max(c0.r*.35,Math.min(c0.r*2.2,cv.r*(1+Math.sign(e.deltaY)*.08)));req();},{passive:false});
 root.querySelectorAll('.s3ui button').forEach(b=>b.onclick=()=>{const z=+b.dataset.z;if(z===0){Object.assign(cv,c0);tgt.set(...c0.target);fitZoom=false;}else{fitZoom=true;cv.r=Math.max(c0.r*.35,Math.min(c0.r*2.2,cv.r*(1+z*.15)));}req();});
 const ro=new ResizeObserver(req);ro.observe(wrap);
 /* hover: name the block or read the surface under the pointer */
 const rc=new T.Raycaster(),ndc=new T.Vector2(),hov={on:false,m:null,e:null};let hdot=null;
 const vis=o=>{for(let q=o;q;q=q.parent)if(q.visible===false)return false;return true;};
 const tipOf=o=>{for(let q=o;q;q=q.parent)if(q.userData&&q.userData.tip)return q;return null;};
 const op=o=>o.material&&o.material.transparent?o.material.opacity:1;
 const nearLabel=p=>{let b=null,d=1e9;labels.forEach(L=>{if(!L.vis||!L.el.textContent.trim())return;const dd=L.p.distanceTo(p);if(dd<d){d=dd;b=L;}});return d<3.2?b:null;};
 const box=()=>document.getElementById('shp');
 const glow=(m,on)=>{if(!m)return;(m.isMesh?[m]:[]).concat(m.children.filter(c=>c.isMesh)).forEach(q=>{const mt=q.material;if(!mt||!mt.emissive)return;if(on){q.userData._em=mt.emissive.getHex();mt.emissive.setHex(0x4a3608);}else if(q.userData._em!==undefined)mt.emissive.setHex(q.userData._em);});req();};
 const hide=(force)=>{if(hov.pin&&!force)return;hov.pin=false;const b=box();if(b)b.classList.remove('pinned');if(b&&b.dataset.src==='3d'){b.hidden=true;b.dataset.src='';}glow(hov.m,false);hov.m=null;hov.on=false;if(hdot)hdot.visible=false;req();};
 const pick=e=>{if(!ren)return null;const r=host.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(ndc,cam);
  const hits=rc.intersectObjects(scene.children,true).filter(h=>h.object.isMesh&&vis(h.object)&&h.object!==hdot&&op(h.object)>.02);
  let h=hits.find(x=>tipOf(x.object)&&op(x.object)>=.2)||hits.find(x=>tipOf(x.object))||hits.find(x=>op(x.object)>=.2&&x.object.geometry&&x.object.geometry.type!=='PlaneGeometry');return h||null;};
 const render=(h,e)=>{const b=box();if(!b)return;const q=tipOf(h.object);let d=null;
  if(q){try{d=q.userData.tip(h,ctx.v||{},st);}catch(err){d=null;}}
  if(!d){const L=nearLabel(h.point);if(!L){hide();return;}const raw=L.el.innerHTML;d={k:'Part',t:raw};}
  if(d.dot){if(!hdot){hdot=new T.Mesh(new T.SphereGeometry(.13,14,10),new T.MeshBasicMaterial({color:0xB8913A}));scene.add(hdot);}hdot.position.copy(h.point);hdot.visible=true;}else if(hdot)hdot.visible=false;
  const m=q||h.object;if(m!==hov.m){glow(hov.m,false);hov.m=m;glow(m,true);}
  const strip=x=>{const q=document.createElement('div');q.innerHTML=x||'';return q.textContent.trim();};
  if(window.SHCARD){window.SHCARD.fill(b,{kind:strip(d.k)||'Part',title:strip(d.t),lines:d.sub?[strip(d.sub)]:[],value:d.v||'',notes:d.n?[{k:'i',txt:strip(d.n)}]:[],pinned:hov.pin,src:'3d',fig:root.closest('figure')});}
  else b.innerHTML=`<div class="sk">${d.k||'Part'}</div>${d.t?`<div class="st">${d.t}</div>`:''}${d.sub?`<div class="sa">${d.sub}</div>`:''}${d.v?`<div class="sv">${d.v}</div>`:''}${d.n?`<div class="sn s3n">${d.n}</div>`:''}`;
  b.dataset.src='3d';b.classList.toggle('pinned',!!hov.pin);b.hidden=false;const bw=b.offsetWidth,bh=b.offsetHeight,W=document.documentElement.clientWidth;
  let x=e.clientX+16,y=e.clientY+18;if(x+bw>W-10)x=Math.max(8,e.clientX-bw-16);if(y+bh>window.innerHeight-10)y=Math.max(8,e.clientY-bh-14);b.style.left=x+'px';b.style.top=y+'px';hov.on=true;req();};
 hov.refresh=()=>{if(hov.e){const h=pick(hov.e);h?render(h,hov.e):hide();}};
 host.addEventListener('pointermove',e=>{if(drag&&(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>3)){hide();return;}if(e.pointerType==='touch')return;hov.e=e;const h=pick(e);h?render(h,e):hide();});
 host.addEventListener('pointerleave',()=>{hov.e=null;hide();});
 host.addEventListener('click',e=>{const moved=hov.down&&Math.abs(e.clientX-hov.down.x)+Math.abs(e.clientY-hov.down.y)>4;if(moved)return;
  if(e.pointerType==='touch'||e.pointerType===''){hov.e=e;const h=pick(e);h?render(h,e):hide();return;}
  const h=pick(e);if(!h){if(hov.pin)hide(true);return;}hov.pin=false;hov.e=e;render(h,e);hov.pin=true;render(h,e);});
 if(!F._s3pinDoc){F._s3pinDoc=1;document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('[data-widget]').forEach(r=>r._s3unpin&&r._s3unpin());}});
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#shp'))return;document.querySelectorAll('[data-widget]').forEach(r=>{if(r._s3unpin&&!r.contains(e.target))r._s3unpin();});});}
 root._s3unpin=()=>{if(hov.pin)hide(true);};
 // sliders and buttons
 const v={};const st={};
 const go=()=>{for(const id in (o.fmts||{})){const x=root.querySelector('#'+id);v[id]=parseFloat(x.value);root.querySelector('#'+id+'o').textContent=o.fmts[id](v[id]);}
   let html=o.update(ctx,v,st)||'';
   /* model views get a live "What is happening" panel, written for the current slider values */
   const cf=!o.replay&&F.MCAP&&F.MCAP[root.dataset.widget];let ct='';if(cf){try{ct=cf(v,st);}catch(e){}}
   /* creator-level guard, as in F.mount: no 3D view ships without the panel; with no written caption it reads the live result tiles */
   if(!ct&&!o.replay){const kp=[...html.matchAll(/<div class="fk[^"]*"><small>([^<]*)<\/small><b>([^<]*)<\/b>/g)].map(m=>`${m[1].charAt(0).toUpperCase()+m[1].slice(1)}: <b>${m[2]}</b>`);if(kp.length)ct=kp.join('; ')+'.';}
   if(ct){const c=`<div class="mcap mcapm"><b>What is happening.</b> ${ct}</div>`;html=html.includes('<div class="wnote">')?html.replace('<div class="wnote">',c+'<div class="wnote">'):html+c;}
   out.innerHTML=html;ctx.v=v;ctx.st=st;req();if(hov.on)hov.refresh();};
 ctx.out=out;ctx.root=root;o.build(ctx,st);
 root._s3stop=()=>{io.disconnect();ro.disconnect();stop();hide(true);};
 if(o.replay){const pb=root.querySelector('.s3play');pb.onclick=()=>{o.replay(ctx,ctx.v||{},st);req();};}
 root.querySelectorAll('.wctl input,.wctl select').forEach(x=>x.addEventListener('input',go));
 (o.buttons||[]).forEach((b,i)=>{const el=root.querySelector(`[data-b="${i}"]`);el.onclick=()=>{root.querySelectorAll('.s3btns button').forEach(x=>x.classList.remove('on'));el.classList.add('on');b[1](ctx,st);go();};});
 if(o.buttons&&o.buttons.length)root.querySelector('[data-b="0"]').classList.add('on');
 go();
};
})();

/* Model | Metaphor: two scenes on one board, driven by the same sliders. Switching keeps every slider value. */
(function(){const F=window.FINW;
F.duo=(root,A,B)=>{let mode='model';const vals={};
 const mount=()=>{if(root._s3stop)root._s3stop();root.innerHTML='';(mode==='model'?A:B)(root);
  let moved=false;for(const id in vals){const x=root.querySelector('.wctl #'+id);if(x){x.value=vals[id];moved=true;}}
  if(moved){const x=root.querySelector('.wctl input');if(x)x.dispatchEvent(new Event('input'));}
  /* the Metaphor side may be a flat 2D scene (F.m2): a 3D metaphor tab has to use depth, otherwise the 2D scene is reused */
  const w=root.querySelector('.s3wrap');const t=document.createElement('div');t.className='s3mode'+(w?'':' s3modeflat');
  t.innerHTML=`<button data-m="model" class="${mode==='model'?'on':''}">Model</button><button data-m="meta" class="${mode==='meta'?'on':''}">Metaphor</button>`;if(w)w.appendChild(t);else root.prepend(t);
  t.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.m===mode)return;root.querySelectorAll('.wctl input').forEach(x=>vals[x.id]=x.value);mode=b.dataset.m;mount();});
  root.classList.toggle('s3meta',mode==='meta');const fig=root.closest('figure');if(fig)fig.classList.toggle('metaon',mode==='meta');};
 mount();};
/* tween helper for metaphors: eased progress 0..1 between two times */
F.ease=t=>t<0?0:t>1?1:t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
})();

/* F.surf3d: one result over two inputs, as a surface (moved here from FIN 625's widgets_3d_c.js so every guide draws surfaces
   the same way). o: {ctl,fmts,x:[lo,hi,label,fmt],z:[lo,hi,label,fmt],y:[lo,hi] or fn(v,lo,hi),yfmt,ylab,nx,nz,
   f(x,z,v,s)->y, color(x,z,y,v,s), prep(v,s), plane(v)->y or tilt(x,z,v)->y, f2/color2 (second surface),
   contour(v,s)->[[x,z,y]...], mark(v)->[x,z], markLabel(y,v), kpis(v,s,y)->html} */
(function(){const F=window.FINW;if(!F||!F.s3)return;
const RED='#A33A2B',GREEN='#2E6B4A',NAVY='#0E1D45',GOLD='#8A6622',MID='#24386E',TEAL='#2F6F73',SLATE='#4A5674',PLUM='#6B4FA0';
F.surf3d=(root,o)=>F.s3(root,{height:o.height||470,cam:o.cam||{r:25,theta:-.78,phi:1.02,target:[0,2.6,0]},ctl:o.ctl,fmts:o.fmts,
 build(x,s){s.yr=[0,1];const X=v=>-5+(v-o.x[0])/(o.x[1]-o.x[0])*10,Z=v=>5-(v-o.z[0])/(o.z[1]-o.z[0])*10;s.X=X;s.Z=Z;
  s.Y=y=>{const r=s.yr;if(!isFinite(y))return 0;return Math.max(-.2,Math.min(7,(y-r[0])/(r[1]-r[0]||1)*6.5));};
  const nx=o.nx||31,nz=o.nz||25,gx=i=>o.x[0]+i/(nx-1)*(o.x[1]-o.x[0]),gz=j=>o.z[0]+j/(nz-1)*(o.z[1]-o.z[0]);s.gx=gx;s.gz=gz;s.grid={};
  s.surf=x.surface(nx,nz,(i,j)=>{const xv=gx(i),zv=gz(j),y=s.grid[i+','+j];return s.v?[X(xv),s.Y(y),Z(zv),o.color(xv,zv,y,s.v,s)]:[X(xv),0,Z(zv),'#ffffff'];});
  s.grid2={};if(o.f2)s.surf2=x.surface(nx,nz,(i,j)=>{const xv=gx(i),zv=gz(j),y=s.grid2[i+','+j];return [X(xv),s.v?s.Y(y):0,Z(zv),o.color2||'#9AB0D6'];}),s.surf2.material.opacity=.38;
  if(o.plane)s.pl=x.box(10,.02,10,o.planeColor||SLATE,0,0,0,{op:o.planeOp??.2,ec:o.planeColor||SLATE,eo:.6}),s.pll=x.label('',5.4,0,-5.4,'ax');
  if(o.tilt){s.grid3={};s.tl=x.surface(2,2,(i,j)=>{const xv=o.x[0]+i*(o.x[1]-o.x[0]),zv=o.z[0]+j*(o.z[1]-o.z[0]);return [X(xv),s.v?s.Y(o.tilt(xv,zv,s.v)):0,Z(zv),o.tiltColor||'#4A5674'];});s.tl.material.opacity=o.tiltOp??.22;s.tll=x.label('',5.4,0,-5.4,'ax');}
  x.axis([-5,0,5.6],[5.6,0,5.6],o.x[2]+' →');x.axis([-5.6,0,5],[-5.6,0,-5.6],o.z[2]+' →');s.ya=x.axis([-5.6,0,5.6],[-5.6,7,5.6],'');
  s.xl0=x.label('',-5,-.35,6.1,'ax');s.xl1=x.label('',5,-.35,6.1,'ax');s.zl0=x.label('',-6.2,-.35,5,'ax');s.zl1=x.label('',-6.2,-.35,-5,'ax');s.yl0=x.label('',-6.6,1.25,5.6,'ax');s.yl1=x.label('',-6.3,6.5,5.6,'ax');
  if(o.contour)s.ct=x.line([[0,0,0],[0,0,0]],o.contourColor||RED);
  if(o.wire)s.surf.material.wireframe=true;if(o.surfOp!==undefined)s.surf.material.opacity=o.surfOp;if(o.decor)o.decor(x,s);
  s.dot=new x.T.Mesh(new x.T.SphereGeometry(.24,20,14),x.mat(RED));x.scene.add(s.dot);s.st=x.line([[0,0,0],[0,1,0]],RED);s.ld=x.label('',0,0,0,'red');s.o=o;
  /* hover: snap to the grid point under the pointer and read the surface there */
  const rd=a=>Number.isInteger(a)?a:+(+a).toFixed(2),fx=a=>(o.x[3]||(q=>q))(rd(a)),fz=a=>(o.z[3]||(q=>q))(rd(a)),fy=a=>(o.y.fmt||o.yfmt||(q=>q.toFixed(1)))(a);
  const snap=p=>{const xv=o.x[0]+(p.x+5)/10*(o.x[1]-o.x[0]),zv=o.z[0]+(5-p.z)/10*(o.z[1]-o.z[0]);const i=Math.round((xv-o.x[0])/(o.x[1]-o.x[0])*(nx-1)),j=Math.round((zv-o.z[0])/(o.z[1]-o.z[0])*(nz-1));return [gx(Math.max(0,Math.min(nx-1,i))),gz(Math.max(0,Math.min(nz-1,j)))];};
  const at=(xv,zv)=>`${o.x[2]} <b>${fx(xv)}</b> · ${o.z[2]} <b>${fz(zv)}</b>`;
  const side=(xv,zv,y,v)=>{const w=(a,b)=>Math.abs(a-b)<1e-6*(Math.abs(b)+1)?'On':a>b?'Above':'Below';if(o.plane){const py=o.plane(v);return w(y,py)+' the plane ('+(o.planeLabel?o.planeLabel(v):fy(py))+').';}if(o.tilt){const ty=o.tilt(xv,zv,v);return w(y,ty)+' the tilted plane ('+(o.tiltLabel||'')+').';}return '';};
  x.tip(s.surf,(h,v)=>{const [xv,zv]=snap(h.point),y=o.f(xv,zv,v,s);return {k:'Surface · '+(o.sname||o.ylab),t:`${o.sname||o.ylab}: <b>${fy(y)}</b>`,v:at(xv,zv),n:[o.hov?o.hov(xv,zv,y,v,s):'',side(xv,zv,y,v)].filter(Boolean).join(' '),dot:true};});
  if(s.surf2)x.tip(s.surf2,(h,v)=>{const [xv,zv]=snap(h.point),y=o.f2(xv,zv,v,s);return {k:'Surface · '+(o.f2name||'second surface'),t:`${o.f2name||o.ylab}: <b>${fy(y)}</b>`,v:at(xv,zv),n:o.hov2?o.hov2(xv,zv,y,v,s):'',dot:true};});
  if(s.pl)x.tip(s.pl,(h,v)=>({k:'Reference plane',t:o.planeLabel?o.planeLabel(v):fy(o.plane(v)),n:o.planeNote||'Points of the surface above this plane beat it; points below fall short.'}));
  if(s.tl)x.tip(s.tl,(h,v)=>({k:'Reference plane',t:o.tiltLabel||'',n:o.tiltNote||'Where the surface rises above this plane, the deal beats it.'}));
  x.tip(s.dot,(h,v)=>{const [mx,mz]=o.mark(v,s),y=o.f(mx,mz,v,s);return {k:'Your inputs',t:o.markLabel(y,v),v:at(mx,mz),n:'Set by the sliders on the left; the red stem drops to the floor grid.'};});},
 update(x,v,s){s.v=v;if(o.prep)o.prep(v,s);const nx=o.nx||31,nz=o.nz||25;let lo=1e18,hi=-1e18;s.grid2={};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const y=o.f(s.gx(i),s.gz(j),v,s);s.grid[i+','+j]=y;if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y);}if(o.f2){const y2=o.f2(s.gx(i),s.gz(j),v,s);s.grid2[i+','+j]=y2;if(isFinite(y2)){lo=Math.min(lo,y2);hi=Math.max(hi,y2);}}}
  s.yr=typeof o.y==='function'?o.y(v,lo,hi):[o.y[0]??lo,o.y[1]??hi];
  s.surf.userData.upd();if(s.surf2)s.surf2.userData.upd();if(s.tl)s.tl.userData.upd();
  const fx=o.x[3]||(a=>a),fz=o.z[3]||(a=>a),fy=o.y.fmt||o.yfmt||(a=>a.toFixed(1));
  s.xl0.set(fx(o.x[0]));s.xl1.set(fx(o.x[1]));s.zl0.set(fz(o.z[0]));s.zl1.set(fz(o.z[1]));s.yl0.set(fy(s.yr[0]));s.yl1.set(fy(s.yr[1]));s.ya.set((o.ylab||'')+' ↑',-5.6,7.3,5.6);
  if(s.pl){const py=o.plane(v);x.setBox(s.pl,10,.02,10,0,s.Y(py),0);s.pll.set(o.planeLabel?o.planeLabel(v):'',5.4,s.Y(py),-5.4);}
  if(s.tll)s.tll.set(o.tiltLabel||'',5.4,s.Y(o.tilt(o.x[1],o.z[0],v)),-5.4);
  if(s.ct){const pts=o.contour(v,s).map(([a,b,c])=>[s.X(a),s.Y(c)+.03,s.Z(b)]);if(pts.length>1)x.setLine(s.ct,pts);}
  const [mx,mz]=o.mark(v,s),my=o.f(mx,mz,v,s),X=s.X(Math.max(o.x[0],Math.min(o.x[1],mx))),Z=s.Z(Math.max(o.z[0],Math.min(o.z[1],mz))),Y=s.Y(my);
  s.dot.position.set(X,Y,Z);x.setLine(s.st,[[X,0,Z],[X,Y,Z]]);s.ld.set(o.markLabel(my,v),X,Y+.7,Z);
  return o.kpis(v,s,my);}});
})();

/* F.bars3d: a value over two inputs, drawn as a grid of towers (boxes) or coin stacks (cylinders), where the inputs are
   a few discrete settings rather than a continuum. o: {ctl,fmts,xs:[values],zs:[values],xlab,zlab,xfmt,zfmt,f(x,z,v)->y,
   y:[lo,hi] or fn(v,lo,hi),yfmt,ylab,color(y,v,x,z),shape:'box'|'coin',plane(v)->y,planeLabel,planeColor,cam,mark(v)->[x,z],
   markLabel(y,v),kpis(v,s,y)}. Negative values hang below the floor; the case nearest the sliders is outlined in red. */
(function(){const F=window.FINW;if(!F||!F.s3)return;const RED='#A33A2B',SLATE='#4A5674';
F.bars3d=(root,o)=>F.s3(root,{height:o.height||470,cam:o.cam||{r:25,theta:-.62,phi:1.0,target:[0,2.2,0]},ctl:o.ctl,fmts:o.fmts,
 build(x,s){const nx=o.xs.length,nz=o.zs.length,cw=10/Math.max(nx,nz);s.cw=cw;s.X=i=>-5+cw*(i+.5)*(Math.max(nx,nz)/nx);s.Z=j=>5-cw*(j+.5)*(Math.max(nx,nz)/nz);
  x.ground(11,11,'#EEF1F6');s.bars=[];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let m;
   if(o.shape==='coin'){m=new x.T.Mesh(new x.T.CylinderGeometry(cw*.34,cw*.34,1,24),x.mat('#B8913A'));x.scene.add(m);}
   else m=x.box(cw*.68,1,cw*.68,'#9AB0D6',s.X(i),0,s.Z(j),{eo:.35});
   m.userData.ij=[i,j];s.bars.push(m);
   x.tip(m,(h,v)=>{const [a,b]=m.userData.ij,y=o.f(o.xs[a],o.zs[b],v);return {k:o.ylab,t:`${o.ylab}: <b>${(o.yfmt||(q=>q.toFixed(1)))(y)}</b>`,v:`${o.xlab} <b>${(o.xfmt||(q=>q))(o.xs[a])}</b> · ${o.zlab} <b>${(o.zfmt||(q=>q))(o.zs[b])}</b>`,n:o.hov?o.hov(o.xs[a],o.zs[b],y,v):''};});}
  for(let i=0;i<nx;i++)x.label((o.xfmt||(q=>q))(o.xs[i]),s.X(i),-.35,5.9,'ax');
  for(let j=0;j<nz;j++)x.label((o.zfmt||(q=>q))(o.zs[j]),-5.9,-.35,s.Z(j),'ax');
  x.label(o.xlab+' →',0,-.9,6.8,'ax');x.label(o.zlab+' →',-6.9,-.9,0,'ax');
  if(o.plane){s.pl=x.box(10.6,.02,10.6,o.planeColor||SLATE,0,0,0,{op:o.planeOp??.18,ec:o.planeColor||SLATE,eo:.7});s.pll=x.label('',5.6,0,-5.6,'ax');}
  s.ya=x.axis([-5.6,0,5.6],[-5.6,7,5.6],'');s.yl0=x.label('',-6.6,1.25,5.6,'ax');s.yl1=x.label('',-6.3,6.5,5.6,'ax');
  s.ring=x.line([[0,0,0],[0,0,0]],RED);s.ld=x.label('',0,0,0,'red');},
 update(x,v,s){s.v=v;let lo=0,hi=0;const g=[];for(let i=0;i<o.xs.length;i++)for(let j=0;j<o.zs.length;j++){const y=o.f(o.xs[i],o.zs[j],v);g.push(y);if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y);}}
  const yr=typeof o.y==='function'?o.y(v,lo,hi):(o.y||[lo,hi]),span=(yr[1]-Math.min(0,yr[0]))||1,Y=y=>Math.max(-3,Math.min(7,y/span*6.5));
  s.bars.forEach((m,k)=>{const [i,j]=m.userData.ij,y=g[k],h=Math.abs(Y(y)),base=Math.min(0,Y(y));
   if(o.shape==='coin'){m.scale.set(1,Math.max(h,1e-3),1);m.position.set(s.X(i),base+h/2,s.Z(j));m.visible=h>1e-3;}else x.setBox(m,s.cw*.68,h,s.cw*.68,s.X(i),base,s.Z(j));
   m.material.color.set(o.color(y,v,o.xs[i],o.zs[j]));});
  const fy=o.yfmt||(q=>q.toFixed(1));s.yl0.set(fy(Math.min(0,yr[0])));s.yl1.set(fy(yr[1]));s.ya.set((o.ylab||'')+' ↑',-5.6,7.3,5.6);
  if(s.pl){const py=o.plane(v);x.setBox(s.pl,10.6,.02,10.6,0,Y(py),0);s.pll.set(o.planeLabel?o.planeLabel(v):'',5.6,Y(py),-5.6);}
  const [mx,mz]=o.mark(v);let bi=0,bj=0,bd=1e18;o.xs.forEach((a,i)=>o.zs.forEach((b,j)=>{const d=Math.pow((a-mx)/((o.xs[o.xs.length-1]-o.xs[0])||1),2)+Math.pow((b-mz)/((o.zs[o.zs.length-1]-o.zs[0])||1),2);if(d<bd){bd=d;bi=i;bj=j;}}));
  const my=o.f(mx,mz,v),X=s.X(bi),Z=s.Z(bj),H=Y(o.f(o.xs[bi],o.zs[bj],v)),r=s.cw*.42,top=Math.max(0,H)+.05;
  x.setLine(s.ring,[[X-r,top,Z-r],[X+r,top,Z-r],[X+r,top,Z+r],[X-r,top,Z+r],[X-r,top,Z-r]]);s.ld.set(o.markLabel(my,v),X,top+.8,Z);
  return o.kpis(v,s,my);}});
})();

/* F.m3: a 3D metaphor on an explorer's own controls, for the Try it | Metaphor | 3D metaphor switch (F.views in m2kit.js).
   o: {ctl, fmts, cam, h, dur, build(x, s), calc(v, root, s) -> d, frame(x, d, u, s, v) for u from 0 to 1, kpis(d, v, root), cap(d, v, root), brk}
   The story plays on first view and on ▶ Replay; moving a control shows the end state. Every scene writes its own
   "What is happening" (cap) and "Where the metaphor breaks" (brk). F.k3 holds shared shapes. (Promoted from the CDD deck, 2026-12-04.)
   Reserved on s: s.d (the calc result), s.v (the values), s.t0 (the clock). A scene that stores its own mesh there loses it. */
(function(){const F=window.FINW,T=window.THREE;if(!F||!T)return;
F.m3=(root,o)=>F.s3(root,{height:o.h||470,cam:o.cam,fit:o.fit,ctl:o.ctl,fmts:o.fmts,replay:(x,v,s)=>{s.t0=-1;},
 build(x,s){o.build(x,s);s.t0=-1;},
 update(x,v,s){s.d=o.calc(v,x.root,s);s.v=v;const fr=u=>{try{o.frame(x,s.d,u,s,v);}catch(e){console.error(e);}};
  if(s.t0===-1)fr(0);else{s.t0=null;fr(1);}
  x.loop=now=>{if(s.t0===-1)s.t0=now;if(s.t0==null)return false;const u=Math.min(1,(now-s.t0)/(o.dur||3600));fr(F.ease(u));if(u>=1){s.t0=null;return false;}return true;};
  return (o.kpis?o.kpis(s.d,v,x.root):'')+`<div class="mcap"><b>What is happening.</b> ${o.cap(s.d,v,x.root)}</div><div class="mbreak"><b>Where the metaphor breaks:</b> ${o.brk}</div>`;}});
const each=(m,f)=>{(m.isMesh?[m]:[]).concat(m.children||[]).forEach(q=>{if(q.isMesh&&q.material)f(q.material);});};
F.k3={
 col:(m,c)=>each(m,mt=>mt.color&&mt.color.set(c)),
 opa:(m,a)=>each(m,mt=>{mt.transparent=a<1;mt.opacity=a;mt.depthWrite=a>=.6;}),
 cylX:(x,r,len,c,cx,cy,cz,op=1)=>{const m=x.cyl(r,len,c,0,0,0,{op,seg:28});m.rotation.z=Math.PI/2;m.position.set(cx,cy,cz);return m;},
 tube:(x,pts,r,c,op=1)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(cv,24,r,8,false),x.mat(c,op));x.scene.add(m);return m;},
 beam:(m,a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),dv=B.clone().sub(A),L=dv.length();m.scale.set(r,Math.max(L,.001),r);m.position.copy(A.clone().add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dv.normalize());},
 person:(x,c,s=1)=>{const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(.3*s,.36*s,1.2*s,14),x.mat(c));b.position.y=.9*s;const h=new T.Mesh(new T.SphereGeometry(.28*s,16,12),x.mat('#E8C7A8'));h.position.y=1.78*s;g.add(b,h);x.scene.add(g);return g;},
 house:(x,c='#E9ECF3',roof='#A33A2B',s=1)=>{const g=new T.Group();x.box(2*s,1.5*s,1.8*s,c,0,0,0,{parent:g});const r=new T.Mesh(new T.ConeGeometry(1.55*s,1*s,4),x.mat(roof));r.position.y=2*s;r.rotation.y=Math.PI/4;g.add(r);x.scene.add(g);return g;}
};
})();

/* Visual-guide engine: 2D metaphor toolkit (F.m2 scene + caption, F.duo2 Explorer|Metaphor switch, Board|Metaphor switch).
   Originally from the FIN 625 pilot (2026-12-03). A metaphor view for flat illustrations:
   - boards get a Board | Metaphor switch in their header; the metaphor uses the Try-it's sliders when there is one
   - live explorers get an Explorer | Metaphor switch (F.duo2), carrying every slider across
   Each metaphor is an animated SVG scene (plays when first seen and on ▶ Replay), a "What is happening" caption that
   rewrites itself for the current values, and a "Where the metaphor breaks" note. F.WCAP holds the live captions for the
   normal explorers and Try-it panels. */
(function(){
const F=window.FINW,C=F.C,U=F.usd;
const RED='#A33A2B',GREEN='#2E6B4A',NAVY='#0E1D45',GOLD='#8A6622',GOLD2='#B8913A',MID='#24386E',TEAL='#2F6F73',SLATE='#4A5674',GREY='#9AA3B5',SKY='#4F86C6';
const T=F.t,R=F.r,ease=F.ease||(t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2),seg=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
const circ=(x,y,r,c,op=1,st='')=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(r,0).toFixed(1)}" fill="${c}" opacity="${op}" ${st}/>`;
const ln=(x1,y1,x2,y2,c,w=2,dash='')=>`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const poly=(pts,c,op=1)=>`<polygon points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="${c}" opacity="${op}"/>`;
const person=(x,y,c,s=1)=>circ(x,y-30*s,7*s,'#E8C7A8')+R(x-7*s,y-23*s,14*s,23*s,c,4*s);
const house=(x,y,w,h,c,roof)=>R(x,y-h,w,h,c,2)+poly([[x-6,y-h],[x+w/2,y-h-w*.42],[x+w+6,y-h]],roof||RED);

/* ---------- toolkit ---------- */
/* no text in a metaphor picture smaller than 12 px on screen (2026-12-09, Sid): pictures are drawn on a fixed canvas and
   scaled to their box, so a small label could shrink to 5 px; each frame lifts any text below the floor */
F.textFloor=(stage,px=12)=>{const s=stage&&stage.querySelector('svg');if(!s)return;const vb=s.viewBox&&s.viewBox.baseVal,w=s.getBoundingClientRect().width;if(!vb||!vb.width||!w)return;
 const min=px*vb.width/w;s.querySelectorAll('text, tspan').forEach(t=>{const fs=parseFloat(getComputedStyle(t).fontSize)||parseFloat(t.getAttribute('font-size'))||0;if(fs&&fs<min-.05){t.setAttribute('font-size',min.toFixed(1));t.style.fontSize=min.toFixed(1)+'px';}});};   /* a style rule or a tspan wins over the attribute, so both are set */
F.m2=(root,o)=>{root.dataset.meta='1';root.classList.add('m2root');const st=root._m2st||(root._m2st={});st.t0=null;
 const run=()=>{cancelAnimationFrame(st.raf);const stage=root.querySelector('.m2stage');if(!stage||!st.v)return;
  const step=now=>{if(st.t0===-1)st.t0=now;const u=st.t0==null?1:Math.min(1,(now-st.t0)/(o.dur||2600));stage.classList.toggle('m2anim',u<1);
   stage.innerHTML=F.svg(940,o.h||320,o.scene(st.v,u,root));F.textFloor(stage);if(u<1)st.raf=requestAnimationFrame(step);else{st.t0=null;F.fitSVG(stage);F.textFloor(stage);}};
  st.raf=requestAnimationFrame(step);};
 st.replay=()=>{st.t0=root._still?null:-1;run();};   /* root._still: a Try-it film is mid-play, so draw the end state, no story */
 const ui=F.mount(root,o.ctl||'',o.fmts||{},v=>{st.v=v;st.t0=null;setTimeout(run,0);
  let first='';try{first=F.svg(940,o.h||320,o.scene(v,1,root));}catch(e){}
  return (o.kpis?o.kpis(v,root):'')+`<div class="m2stage">${first}</div><div class="m2bar"><button class="m2play" type="button">▶ Replay</button></div><div class="mcap"><b>What is happening.</b> ${o.cap(v,root)}</div><div class="mbreak"><b>Where the metaphor breaks:</b> ${o.brk}</div>`;});
 if(o.onctl&&!root._m2on){root._m2on=1;root.addEventListener('input',e=>{try{o.onctl(e.target,root);}catch(err){}},true);}
 /* any redraw of the picture, by whatever path (a live update, a film, a resize), gets the text floor too */
 if(!root._m2floor&&window.MutationObserver){let q=0;const fl=()=>{q=0;root.querySelectorAll('.m2stage').forEach(st=>F.textFloor(st));};const ask=()=>{if(!q)q=requestAnimationFrame(fl);};
  root._m2floor=new MutationObserver(ms=>{if(ms.some(x=>x.target.closest&&x.target.closest('.m2stage')||(x.target.classList&&x.target.classList.contains('m2stage'))))ask();});root._m2floor.observe(root,{childList:true,subtree:true});
  if(window.ResizeObserver)new ResizeObserver(ask).observe(root);ask();}
 if(!root._m2click){root._m2click=1;root.addEventListener('click',e=>{if(e.target.closest('.m2play')&&root._m2st)root._m2st.replay();});}
 if(!root._m2io){root._m2io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&root._m2st&&!root._m2st.seen&&root.offsetParent){root._m2st.seen=1;root._m2st.replay();}}),{threshold:.25});root._m2io.observe(root);}
 return ui;};
/* Views on one live explorer: Try it | Metaphor | 3D metaphor (any number of tabs), driven by the same controls.
   list: [[label, mountFn, kind]] with kind '' (the explorer), 'm' (a 2D F.m2 metaphor) or '3' (an F.s3 scene).
   Switching keeps every slider, tick box and radio, stops a 3D renderer before the next view mounts,
   and replays a metaphor's story from the start. */
F.views=(root,list)=>{let mode=0;const vals={};
 const save=()=>root.querySelectorAll('.wctl input,.wctl select').forEach(x=>{if(x.type==='radio'){if(x.checked)vals['r:'+x.name]=x.value;}else if(x.type==='checkbox'){if(x.id)vals['c:'+x.id]=x.checked;}else if(x.id)vals['v:'+x.id]=x.value;});
 const mount=()=>{if(root._m2st)cancelAnimationFrame(root._m2st.raf);if(root._s3stop){try{root._s3stop();}catch(e){}delete root._s3stop;}
  const kind=list[mode][2]||'';root.innerHTML='';root.dataset.meta=kind?'1':'';if(kind!=='m'){delete root._m2st;root.classList.remove('m2root');}
  root.classList.toggle('s3meta',kind==='3');list[mode][1](root);
  let moved=false;for(const k in vals){const [kd,key]=k.split(':');let x=null;   /* sliders by id; tick boxes by id; radios by name and value */
   if(kd==='r')x=root.querySelector(`.wctl input[type=radio][name="${key}"][value="${vals[k]}"]`);else if(key)x=root.querySelector('.wctl #'+CSS.escape(key));
   if(!x)continue;if(kd==='r'||kd==='c')x.checked=kd==='r'?true:vals[k];else x.value=vals[k];moved=true;}
  if(moved){const x=root.querySelector('.wctl input,.wctl select');if(x)x.dispatchEvent(new Event('input'));}
  const t=document.createElement('div');t.className='m2mode';
  t.innerHTML=list.map((v,i)=>`<button type="button" data-m="${({'':'a',m:'b','3':'c'})[v[2]||'']||'a'}" class="${i===mode?'on':''}">${v[0]}</button>`).join('');root.prepend(t);
  t.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i===mode)return;save();
   /* keep the reader's place: the view swap empties the panel for a moment (and the figure may swap its drawing), which used to
      collapse the page and throw the scroll to the top. Hold the height, then put the mode buttons back where they were on screen. */
   const y0=t.getBoundingClientRect().top;root.style.minHeight=root.offsetHeight+'px';
   mode=i;mount();if(list[mode][2]==='m'&&root._m2st){root._m2st.seen=1;root._m2st.replay();}
   const back=()=>{const t2=root.querySelector(':scope > .m2mode');if(!t2)return;const d=t2.getBoundingClientRect().top-y0;if(Math.abs(d)>2)window.scrollBy(0,d);};
   back();requestAnimationFrame(()=>{root.style.minHeight='';back();setTimeout(back,120);});});
  const fig=root.closest('figure');if(fig)fig.classList.toggle('metaon',!!kind);};
 mount();};
/* Explorer | Metaphor on one live explorer (the two-tab case) */
F.duo2=(root,A,B,labA)=>F.views(root,[[labA||'Explorer',A,''],['Metaphor',B,'m']]);
/* Board | Metaphor on boards: swap the drawing for the metaphor; bring the Try-it's values across */
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.vmode').forEach(t=>{const fig=t.closest('figure');
 t.querySelectorAll('button').forEach(b=>b.onclick=()=>{const m=b.dataset.m==='m';t.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fig.classList.toggle('metaon',m);
  if(!m)return;const w=fig.querySelector('.bmeta [data-widget]');if(!w)return;let moved=false;
  fig.querySelectorAll('.tryit .wctl input').forEach(i=>{const o=w.querySelector('.wctl #'+i.id);if(o&&o.value!==i.value){o.value=i.value;moved=true;}});
  if(moved){const x=w.querySelector('.wctl input');if(x)x.dispatchEvent(new Event('input'));}
  if(w._m2st){w._m2st.seen=1;setTimeout(()=>w._m2st.replay(),30);}});}));

})();

/* Visual-guide engine: metaphor builders shared by every deck (2026-12-04).
   F.cols2(o)  a 2D metaphor scene of vessels (jars, towers, coin stacks, tanks, bars) that fill in turn, with hovers on
               every layer, a legend, an optional decoration layer and the usual live caption and "where it breaks" note.
   F.cols3(o)  the 3D twin: animated stacked columns on a ground plane, with hovers, labels and optional props.
   F.tabs(name, list) / F.addTabs(name, {m2, c3, label})  give a Try-it its Try it | Metaphor | 3D metaphor tabs and
               remember the list, so a later file can add a missing tab without losing the original Try-it.
   Both builders take: ctl() -> controls html, fmts, calc(v) -> d, cols(v,d) -> [{lab, tag, kind, x?, z?, segs:[[value, colour, name, opacity?]]}],
   kpis(d), cap(d) (d.v holds the slider values) and brk. */
(function(){
const F=window.FINW;if(!F||!F.m2)return;
const GREY='#9AA3B5',NAVY='#0E1D45',SLATE='#4A5674';
const T=(x,y,s,sz,c,w,a)=>F.t(x,y,s,sz||12,c||NAVY,w||700,a||'start');
const num=x=>isFinite(x)?x:0;
const fmt0=x=>{const a=Math.abs(x);return (x<0?'−':'')+(a>=1e9?F.fmt(a/1e9,2)+'B':a>=1e6?F.fmt(a/1e6,2)+'M':a>=1e4?F.fmt(a/1e3,0)+'K':F.fmt(a,a<10?2:0));};

/* ---------- metaphor objects (2026-12-09, Sid) ----------
   A column can be drawn as the thing its story names. Every object keeps the data exact: a filled object (jar, tank,
   bucket, wave, sieve, meter, garage, tower, weed) fills its outline to the same heights the bars had; a counted object
   (coins, bulbs, people, pages, crates) shows the value as a number of items, each coloured by the part it belongs to.
   F.KIND names each object for captions ("strings of lights"); cols3 draws the same objects in 3D. */
F.KIND={bar:'bars',jar:'jars',tank:'tanks',tower:'buildings',coins:'stacks of coins',weed:'weeds',bulbs:'strings of lights',bucket:'buckets',wave:'columns of water',
 sieve:'stacks of sieves',people:'groups of people',pages:'stacks of pages',crates:'stacks of crates',meter:'gauges',garage:'garages'};
const UNIT={coins:9,bulbs:30,people:40,pages:7,crates:20};   /* counted objects: px of value per item */
const unit2=(kind,x,w,y,hh,c,op,tip)=>{const cx=x+w/2,dv=` data-v="${tip.replace(/"/g,'&quot;')}"`,o=op??1;
 if(kind==='coins')return `<ellipse cx="${cx}" cy="${(y+hh/2).toFixed(1)}" rx="${w/2}" ry="${Math.max(2.5,hh/2).toFixed(1)}" fill="${c}" opacity="${o}" stroke="#fff" stroke-width=".8"${dv}/>`;
 if(kind==='bulbs'){const r=Math.min(hh*.4,w*.3);return `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y+hh}" stroke="#3A3F4B" stroke-width="1.5"/><rect x="${cx-r*.45}" y="${y+hh*.1}" width="${r*.9}" height="${r*.5}" fill="#6E7380"/><circle cx="${cx}" cy="${(y+hh*.1+r*.5+r).toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="${o}" stroke="#fff" stroke-width="1"${dv}/>`;}
 if(kind==='people'){const s=Math.min(hh/24,w/34);let g='';for(let i=0;i<3;i++){const px=x+w*(.2+.3*i);g+=`<circle cx="${px}" cy="${y+7*s}" r="${5*s}" fill="#E8C7A8"/><rect x="${px-7*s}" y="${y+12*s}" width="${14*s}" height="${13*s}" rx="${4*s}" fill="${c}" opacity="${o}"${dv}/>`;}return g;}
 if(kind==='pages')return `<rect x="${x+2}" y="${y+.5}" width="${w-4}" height="${Math.max(1,hh-1)}" fill="${c}" opacity="${o}" stroke="#fff" stroke-width=".6"${dv}/>`;
 if(kind==='crates')return `<rect x="${x+3}" y="${y+1}" width="${w-6}" height="${hh-2}" rx="2" fill="${c}" opacity="${o}"${dv}/><path d="M${x+3},${y+1} L${x+w-3},${y+hh-1} M${x+w-3},${y+1} L${x+3},${y+hh-1}" stroke="#fff" stroke-width="1.2" opacity=".35"/>`;
 return '';};
/* the outline a filled object is clipped to, and what is drawn over it */
const shape2=(kind,x,w,base,top,ht)=>{const cx=x+w/2,yT=base-ht;
 if(kind==='bucket')return {clip:`M${x},${top} L${x+w},${top} L${x+w*.86},${base} L${x+w*.14},${base} Z`,over:`<path d="M${x},${top} L${x+w},${top} L${x+w*.86},${base} L${x+w*.14},${base} Z" fill="none" stroke="${SLATE}" stroke-width="2.2"/><path d="M${x+w*.06},${top} Q${cx},${top-w*.55} ${x+w*.94},${top}" fill="none" stroke="${SLATE}" stroke-width="2"/>`};
 if(kind==='meter'){const r=w*.3,yb=base-r-2,tube=`M${x+w*.36},${top} h${w*.28} V${yb-r*.8} A${r},${r} 0 1 1 ${x+w*.36},${yb-r*.8} Z`;return {clip:tube,over:`<path d="${tube}" fill="none" stroke="${SLATE}" stroke-width="2"/>`+[.2,.4,.6,.8].map(f=>`<line x1="${x+w*.64}" y1="${top+(base-top)*f*.85}" x2="${x+w*.76}" y2="${top+(base-top)*f*.85}" stroke="${SLATE}" stroke-width="1.5"/>`).join('')};}
 if(kind==='weed'){const sw=Math.max(5,w*.12);let lv='';for(let yy=base-26;yy>yT+18;yy-=30){const s=((base-yy)/30|0)%2?1:-1;lv+=`<path d="M${cx},${yy} q${s*w*.34},-6 ${s*w*.42},-22 q${-s*w*.24},4 ${-s*w*.42},22 Z" fill="#3F7D4E" opacity=".9"/>`;}
  return {clip:`M${cx-sw/2},${top-40} h${sw} V${base} h-${sw} Z`,over:lv+(ht>4?`<circle cx="${cx}" cy="${yT-8}" r="${Math.min(14,w*.18)}" fill="#E8C877" stroke="#8A6622" stroke-width="1.5"/>`:''),under:`<rect x="${x-10}" y="${base}" width="${w+20}" height="8" rx="3" fill="#8B6A4E" opacity=".55"/>`};}
 if(kind==='wave')return {clip:`M${x},${base} V${yT+6} q${w/8},-12 ${w/4},0 t${w/4},0 t${w/4},0 t${w/4},0 V${base} Z`,over:`<path d="M${x},${yT+6} q${w/8},-12 ${w/4},0 t${w/4},0 t${w/4},0 t${w/4},0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`};
 if(kind==='sieve'){let m='';for(let yy=base-14;yy>top+4;yy-=28)m+=`<line x1="${x-4}" y1="${yy}" x2="${x+w+4}" y2="${yy}" stroke="${SLATE}" stroke-width="2.5" stroke-dasharray="3 3"/>`;return {clip:`M${x},${top} h${w} V${base} h-${w} Z`,over:m+`<path d="M${x},${top} V${base} M${x+w},${top} V${base}" stroke="${SLATE}" stroke-width="2" opacity=".7"/>`};}
 if(kind==='garage')return {clip:`M${x},${base} V${yT} h${w} V${base} Z`,over:ht>8?`<polygon points="${x-8},${yT} ${cx},${yT-w*.32} ${x+w+8},${yT}" fill="${SLATE}" opacity=".9"/>`+`<rect x="${x+w*.18}" y="${base-Math.min(ht*.55,w*.6)}" width="${w*.64}" height="${Math.min(ht*.55,w*.6)}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>`:''};
 return null;};
/* ---------- 2D vessels ---------- */
const vessel=(kind,x,w,base,top,c)=>{   /* outline drawn over the fill; top = y of the vessel's rim */
 if(kind==='jar')return `<path d="M${x-4},${top} h${w+8} M${x+w*.08},${top} v6 q-${w*.08},6 -${w*.08},16 V${base-8} q0,8 8,8 h${w-16} q8,0 8,-8 V${top+22} q0,-10 -${w*.08},-16 v-6" fill="none" stroke="${c||SLATE}" stroke-width="2" opacity=".75"/>`;
 if(kind==='tank')return `<ellipse cx="${x+w/2}" cy="${top}" rx="${w/2}" ry="7" fill="none" stroke="${c||SLATE}" stroke-width="2" opacity=".7"/><path d="M${x},${top} V${base} M${x+w},${top} V${base}" stroke="${c||SLATE}" stroke-width="2" opacity=".7"/><ellipse cx="${x+w/2}" cy="${base}" rx="${w/2}" ry="7" fill="none" stroke="${c||SLATE}" stroke-width="2" opacity=".7"/>`;
 return '';};
F.cols2=o=>root=>F.m2(root,{dur:o.dur||3200,h:o.h||350,ctl:o.ctl(),fmts:o.fmts,kpis:o.kpis?((v,root)=>o.kpis(Object.assign(o.calc(v,root),{v}))):null,
 scene:(v,u,root)=>{const d=Object.assign(o.calc(v,root),{v}),cc=o.cols(v,d).filter(Boolean),n=cc.length,H=o.h||350;
  const base=o.base||H-46,top=o.top||96,room=base-top;
  const pos=cc.map(c=>c.segs.reduce((q,g)=>q+Math.max(0,num(g[0])),0)),neg=cc.map(c=>c.segs.reduce((q,g)=>q+Math.min(0,num(g[0])),0));
  const hasNeg=neg.some(x=>x<0),mx=o.max?o.max(v,d,cc):Math.max(...pos,...neg.map(Math.abs),1e-9);
  const up=hasNeg?room*.62:room,sc=up/mx,b0=hasNeg?top+up:base;
  const span=o.span||[90,850],step=(span[1]-span[0])/Math.max(n,1),w=Math.min(o.w||120,step*.56);
  let s=o.title?T(470,22,o.title(v,d),16,NAVY,800,'middle'):'';
  const k=1.15+.22*(n-1),geo=[];
  const hasLeg=o.legend!==false&&new Set(cc.flatMap(c=>c.segs.filter(g=>num(g[0])).map(g=>g[2]))).size>1;   /* the legend names the colours, so bars need not */
  s+=`<line x1="40" y1="${b0}" x2="900" y2="${b0}" stroke="${GREY}" stroke-width="1.5"/>`;
  cc.forEach((c,i)=>{const t=Math.max(0,Math.min(1,u*k-i*.22)),x=span[0]+step*(i+.5)-w/2,kind=c.kind||o.kind||'bar';let yU=b0,yD=b0;
   const ht=Math.max(0,pos[i])*sc*t;
   if(kind==='tower'){s+=F.r(x-6,b0-ht-4,w+12,ht+4,'#E4E7EE',3);}
   const shp=shape2(kind,x,w,b0,b0-up-12,ht);let body='';if(shp&&shp.under)s+=shp.under;
   if(UNIT[kind]&&kind!=='coins'){c.segs.forEach(g=>{const val=num(g[0]);if(!(val>0))return;const h=val*sc*t,tip=`**${c.lab||''}** · ${g[2]}: ${(c.fmt||o.fmt||fmt0)(val)}`,uh=UNIT[kind],nU=Math.max(1,Math.round(h/uh)),hh=h/nU;
     for(let j=0;j<nU&&j<60;j++){s+=unit2(kind,x,w,yU-(j+1)*hh,hh,g[1],g[3],tip);}yU-=h;});}
   else c.segs.forEach(g=>{const val=num(g[0]);if(!val)return;const h=Math.abs(val)*sc*t;const tip=`**${c.lab||''}** · ${g[2]}: ${(c.fmt||o.fmt||fmt0)(val)}`;
    if(kind==='coins'&&val>0){const nC=Math.max(1,Math.round(h/9));for(let j=0;j<nC;j++){const yy=yU-(j+1)*h/nC;s+=`<ellipse cx="${x+w/2}" cy="${(yy+h/nC/2).toFixed(1)}" rx="${w/2}" ry="${Math.max(2.5,h/nC/2).toFixed(1)}" fill="${g[1]}" opacity="${g[3]??1}" stroke="#fff" stroke-width=".8" data-v="${tip.replace(/"/g,'&quot;')}"/>`;}yU-=h;return;}
    if(val>0&&shp){yU-=h;body+=F.r(x-20,yU,w+40,h,g[1],0,g[3]??.9,tip);return;}
    if(val>0){yU-=h;s+=F.r(x+(kind==='jar'?3:0),yU,w-(kind==='jar'?6:0),h,g[1],kind==='bar'?2:1,g[3]??(kind==='jar'?.82:1),tip);
     if(!hasLeg&&h>20&&g[2].length*7.2<w-8)s+=T(x+w/2,yU+h/2+5,g[2],12,'#fff',800,'middle');}
    else{s+=`<rect x="${x}" y="${yD}" width="${w}" height="${h}" fill="${g[1]}" opacity="${g[3]??.55}" data-v="${tip.replace(/"/g,'&quot;')}"/>`+`<rect x="${x}" y="${yD}" width="${w}" height="${h}" fill="url(#cols2hatch)"/>`;yD+=h;}});
   if(shp){const id='cl'+(F._clipN=(F._clipN||0)+1);s+=`<clipPath id="${id}"><path d="${shp.clip}"/></clipPath><g clip-path="url(#${id})">${body}</g>`+shp.over;}
   if(kind==='tower'){for(let yy=b0-12;yy>b0-ht+6;yy-=16)for(let xx=x+8;xx<x+w-8;xx+=16)s+=F.r(xx,yy-6,7,8,'#fff',1,.35);s+=`<polygon points="${x-8},${b0-ht-4} ${x+w/2},${b0-ht-22} ${x+w+8},${b0-ht-4}" fill="${SLATE}" opacity="${t>0?.9:0}"/>`;}
   s+=vessel(kind,x,w,b0,b0-up-12,c.edge);
   if(c.tag&&t>.98)s+=T(x+w/2,(kind==='jar'||kind==='tank'||kind==='bucket'||kind==='meter'||kind==='sieve')?b0-up-22:Math.min(yU,b0)-(kind==='tower'||kind==='garage'?w*.32+10:kind==='weed'?30:10),c.tag,14,c.tc||NAVY,900,'middle');
   s+=T(x+w/2,(hasNeg?Math.max(yD,b0)+18:b0+(kind==='weed'?26:20)),c.lab||'',13,NAVY,800,'middle');if(c.sub)s+=T(x+w/2,(hasNeg?Math.max(yD,b0)+30:b0+32),c.sub,10.5,GREY,700,'middle');
   geo.push({x,w,top:yU,bot:yD,mid:x+w/2,t});});
  const seen={},leg=[];cc.forEach(c=>c.segs.forEach(g=>{if(num(g[0])&&!seen[g[2]]){seen[g[2]]=1;leg.push(g);}}));
  if(o.legend!==false&&leg.length>1){let lx=40;leg.slice(0,7).forEach(g=>{const lab=g[2].length>26?g[2].slice(0,25)+'…':g[2];if(lx>860)return;s+=F.r(lx,36,12,12,g[1],2,g[3]??1,'**Legend** · '+g[2])+T(lx+17,46,lab,13,SLATE,700);lx+=34+lab.length*7.4;});}
  if(o.deco)s+=o.deco(v,d,u,geo,{b0,sc,top,base,H})||'';
  return `<defs><pattern id="cols2hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#fff" stroke-width="1.5" opacity=".5"/></pattern></defs>`+s;},
 cap:(v,root)=>o.cap(Object.assign(o.calc(v,root),{v})),brk:o.brk});

/* ---------- 3D objects (2026-12-09, Sid): the same objects as the 2D picture ---------- */
const U3={coins:.16,bulbs:.78,people:1,pages:.07,crates:.6},FILL3={jar:1,tank:1,bucket:1,meter:1,wave:1,sieve:1};
const hideCol=(s,i)=>{(s.m[i]||[]).forEach(m=>m.visible=false);['pk','fl','xt'].forEach(key=>{const P=s[key]&&s[key][i];if(P)P.items.forEach(m=>m.visible=false);});};
/* counted objects: a pool of 40 items per column, made the first time a column shows that object */
const pool3=(x,s,i,kind,o)=>{s.pk=s.pk||[];let P=s.pk[i];if(P&&P.kind===kind)return P;if(P)P.items.forEach(m=>m.visible=false);const T=x.T,K=F.k3||{};P={kind,items:[]};
 const mk=()=>{if(kind==='coins')return x.cyl(.82,.13,'#B8913A',0,0,0,{seg:28});
  if(kind==='bulbs'){const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.3,16,12),x.mat('#E8C877')),sk=new T.Mesh(new T.CylinderGeometry(.11,.11,.2,10),x.mat('#6E7380'));b.position.y=.32;sk.position.y=.66;g.add(b,sk);x.scene.add(g);g.userData.body=b;return g;}
  if(kind==='people'){const g=K.person?K.person(x,'#24386E',.7):x.box(.6,1.4,.4,'#24386E');g.userData.body=g.children&&g.children[0]||g;return g;}
  if(kind==='pages')return x.box(1.7,.05,1.25,'#FFFFFF',0,0,0,{eo:.12});
  return x.box(1.45,.5,1.45,'#8B6A4E',0,0,0,{eo:.45});};
 for(let j=0;j<40;j++){const m=mk();m.visible=false;x.tip(m,()=>{const c=s.cc&&s.cc[i],g=c&&c.segs[m.userData.j];return g?{k:c.lab,t:g[2]+': '+(o.fmt||fmt0)(g[0])}:{k:'',t:''};});P.items.push(m);}s.pk[i]=P;return P;};
/* filled objects: six slices inside a glass shell (a bucket tapers; a sieve has plates; a weed is a stem with leaves and a head) */
const fill3=(x,s,i,kind,o)=>{s.fl=s.fl||[];let P=s.fl[i];if(P&&P.kind===kind)return P;if(P)P.items.forEach(m=>m.visible=false);const T=x.T;P={kind,items:[],seg:[],extra:[]};
 const rT=kind==='bucket'?1.05:kind==='meter'?.42:kind==='weed'?.2:.9,rB=kind==='bucket'?.78:rT;
 for(let j=0;j<6;j++){const m=new T.Mesh(new T.CylinderGeometry(rT,rB,1,28),x.mat('#9AA3B5'));m.visible=false;x.scene.add(m);x.tip(m,()=>{const c=s.cc&&s.cc[i],g=c&&c.segs[j];return g?{k:c.lab,t:g[2]+': '+(o.fmt||fmt0)(g[0])}:{k:'',t:''};});P.seg.push(m);P.items.push(m);}
 if(kind!=='weed'){const sh=new T.Mesh(new T.CylinderGeometry(rT*1.06,rB*1.06,1,28,1,true),x.mat('#C9D0DE',.22));sh.visible=false;x.scene.add(sh);P.shell=sh;P.items.push(sh);}
 if(kind==='sieve')for(let j=0;j<5;j++){const d=new T.Mesh(new T.CylinderGeometry(rT*1.1,rT*1.1,.05,28),x.mat('#4A5674',.7));d.visible=false;x.scene.add(d);P.extra.push(d);P.items.push(d);}
 if(kind==='weed'){for(let j=0;j<6;j++){const l=x.box(1.1,.05,.42,'#3F7D4E');l.visible=false;P.extra.push(l);P.items.push(l);}const hd=new T.Mesh(new T.SphereGeometry(.45,16,12),x.mat('#E8C877'));hd.visible=false;x.scene.add(hd);P.head=hd;P.items.push(hd);}
 if(kind==='meter'){const bl=new T.Mesh(new T.SphereGeometry(.62,20,14),x.mat('#9AA3B5'));bl.visible=false;x.scene.add(bl);P.bulb=bl;P.items.push(bl);}
 s.fl[i]=P;return P;};
/* a building or garage gets a roof */
const roof3=(x,s,i)=>{s.xt=s.xt||[];let P=s.xt[i];if(P)return P;const T=x.T,r=new T.Mesh(new T.ConeGeometry(1.4,.8,4),x.mat('#4A5674'));r.rotation.y=Math.PI/4;r.visible=false;x.scene.add(r);P={items:[r],roof:r};s.xt[i]=P;return P;};
/* ---------- 3D columns ---------- */
F.cols3=F.cols3||(o=>root=>F.m3(root,{ctl:o.ctl(),fmts:o.fmts,cam:o.cam||{r:24,theta:-.55,phi:1.1,target:[0,3,0]},h:o.h||480,dur:o.dur||4000,
 build(x,s){const K=F.k3||{};x.ground(26,16,'#E4E7EE');s.m=[];s.l=[];for(let i=0;i<Math.max(o.n||0,8);i++){s.m.push([0,1,2,3,4,5].map(()=>x.box(1,1,1,GREY,0,0,0,{eo:.3})));s.l.push(x.label('',0,0,0));}
  s.m.forEach((row,i)=>row.forEach((m,j)=>x.tip(m,()=>{const c=s.cc[i];if(!c||!c.segs[j])return {k:'',t:''};const g=c.segs[j];return {k:c.lab,t:g[2]+': '+(o.fmt||fmt0)(g[0]),n:o.note?o.note(i,j,s.v):''};})));if(o.props){const m=s.m,l=s.l;o.props(x,s);if(s.m!==m||s.l!==l)console.warn('cols3: props() overwrote s.m/s.l; use another name');s.m=m;s.l=l;}},
 calc:(v,root)=>Object.assign(o.calc(v,root),{v}),
 frame(x,d,u,s,v){const K=F.k3||{};const cc=o.cols(v,d);s.cc=cc;s.v=v;const mx=o.max?o.max(v,d,cc):Math.max(...cc.map(c=>c.segs.reduce((q,g)=>q+Math.max(0,num(g[0])),0)),1e-9),sc=(o.H||6)/mx;
  cc.forEach((c,i)=>{if(!s.m[i])return;let b=0;const t=Math.max(0,Math.min(1,u*(1.15+.15*(cc.length-1))-i*.15)),kind=c.kind||o.kind||'bar',cz=c.z||0;hideCol(s,i);
   if(U3[kind]){const P=pool3(x,s,i,kind,o),uh=U3[kind];let j=0,top=0;c.segs.forEach((g,si)=>{const h=Math.max(0,num(g[0]))*sc*t,n=Math.round(h/uh);
     for(let q=0;q<n&&j<40;q++,j++){const m=P.items[j],body=m.userData.body||m;m.userData.j=si;K.col&&K.col(body,g[1]);
      if(kind==='people'){const row=Math.floor(j/3),col=j%3;m.position.set(c.x+(col-1)*.75,row*.55,cz-row*.6);top=row*.55+1.6;}
      else if(kind==='bulbs'){m.position.set(c.x,j*uh,cz);top=(j+1)*uh;}
      else{m.position.set(c.x,j*uh+(kind==='coins'?uh/2:kind==='pages'?.03:.25),cz);top=(j+1)*uh;}m.visible=true;}});b=top;}
   else if(FILL3[kind]||kind==='weed'){const P=fill3(x,s,i,kind,o);const tot=Math.max(0,(o.max?o.max(v,d,cc):0)||0)*sc||c.segs.reduce((q,g)=>q+Math.max(0,num(g[0])),0)*sc;
     c.segs.forEach((g,j)=>{const m=P.seg[j];if(!m)return;const h=Math.max(0,num(g[0]))*sc*t;m.scale.set(1,Math.max(h,.001),1);m.position.set(c.x,b+h/2+(kind==='meter'?.9:0),cz);m.visible=h>.01;K.col&&K.col(m,g[1]);if(g[3]!=null)K.opa&&K.opa(m,g[3]);b+=h;});
     if(kind==='meter'){b+=.9;P.bulb.position.set(c.x,.6,cz);P.bulb.visible=true;const g0=c.segs.find(g=>num(g[0])>0);if(g0&&K.col)K.col(P.bulb,g0[1]);}
     if(P.shell){const H=Math.max(tot,b)+.15;P.shell.scale.set(1,H,1);P.shell.position.set(c.x,H/2+(kind==='meter'?.9:0),cz);P.shell.visible=true;}
     if(kind==='sieve')P.extra.forEach((d,j)=>{const y=(j+1)*Math.max(tot,b)/6;d.position.set(c.x,y,cz);d.visible=y<Math.max(tot,b);});
     if(kind==='weed'){P.extra.forEach((l,j)=>{const y=(j+1)*b/7;l.position.set(c.x+(j%2?.45:-.45),y,cz);l.rotation.z=(j%2?-1:1)*.5;l.visible=b>.3&&y<b-.2;});P.head.position.set(c.x,b+.3,cz);P.head.visible=b>.2;b+=.6;}}
   else{s.m[i].forEach((m,j)=>{const g=c.segs[j];if(!g){m.visible=false;return;}const h=Math.max(0,num(g[0]))*sc*t;x.setBox(m,c.w||1.8,Math.max(h,.001),c.d||1.8,c.x,b,cz);m.visible=h>.01;K.col&&K.col(m,g[1]);if(g[3]!=null)K.opa&&K.opa(m,g[3]);b+=h;});
    if(kind==='tower'||kind==='garage'){const R=roof3(x,s,i);R.roof.position.set(c.x,b+.4,cz);R.roof.visible=b>.2;b+=.8;}}
   s.l[i].set(c.lab?`<b>${c.lab}</b> ${c.tag||''}`:'',c.x,b+.5,(c.z||0)+1.2,!!c.lab);});
  for(let i=cc.length;i<s.m.length;i++){hideCol(s,i);s.l[i].set('',0,0,0,false);}if(o.after)o.after(x,d,u,s,v,sc);},
 kpis:o.kpis,cap:o.cap,brk:o.brk}));

/* ---------- tabs ---------- */
F.tabs=(name,list)=>{F[name]=root=>F.views(root,list);F[name]._list=list;F[name]._orig=list[0][1];};
F.addTabs=(name,o)=>{const cur=F[name];if(!cur)return;const list=cur._list?cur._list.slice():[[o.label||'Try it',cur,'']];
 const has=k=>list.some(t=>(t[2]||'')===k);
 if(o.m2&&!has('m'))list.splice(1,0,['Metaphor',typeof o.m2==='string'?(r=>F[o.m2](r)):o.m2,'m']);
 if(o.c3&&!has('3'))list.push(['3D metaphor',o.c3,'3']);
 F.tabs(name,list);};
})();

/* CDD playbook live widgets (batch 1: chapters 4–5). Each redraws its parent board's form with the reader's numbers. */
(function(){
const F=window.FINW,C=F.C;
const M=v=>'$'+(v>=1000?F.fmt(v/1000,1)+'B':F.fmt(v,1)+'M');

/* 4.2 margin of error vs completes, with the playbook's rule-of-thumb bands */
F.ty_moe=root=>F.mount(root,F.slider('Survey completes (n)','n',30,800,10,150),{n:v=>F.fmt(v)},v=>{
 const moe=n=>196*Math.sqrt(.25/n),a=F.axes(64,14,560,230,0,800,0,20,{xl:'completes',yl:'± points at 95%',xticks:8,yticks:4,yfmt:x=>'±'+F.fmt(x)});
 let g=a.body;
 g+=`<rect x="${a.X(100)}" y="${a.Y(10)}" width="${a.X(150)-a.X(100)}" height="${a.Y(8)-a.Y(10)}" fill="${C.MID}" opacity=".15"/>`+F.t(a.X(125),a.Y(10)-6,'100–150: ±8–10',10,C.MID,800,'middle');
 g+=`<rect x="${a.X(300)}" y="${a.Y(6)}" width="${a.X(400)-a.X(300)}" height="${a.Y(5)-a.Y(6)}" fill="${C.GOLD}" opacity=".2"/>`+F.t(a.X(350),a.Y(6)-6,'300–400: ±5–6',10,C.GOLD,800,'middle');
 const pts=[];for(let n=30;n<=800;n+=5)pts.push([a.X(n),a.Y(Math.min(20,moe(n)))]);g+=F.line(pts,C.NAVY,2.5);
 const m=moe(v.n);g+=`<circle cx="${a.X(v.n)}" cy="${a.Y(Math.min(20,m))}" r="7" fill="${C.RED}" stroke="#fff" stroke-width="2"/>`+F.t(a.X(v.n)+10,a.Y(Math.min(20,m))-10,`n = ${F.fmt(v.n)}: ±${F.fmt(m,1)} pts`,12,C.RED,900);
 return F.kpis([['Margin of error','±'+F.fmt(m,1)+' pts'],['Completes for half that margin',F.fmt(v.n*4)],['Playbook band',v.n>=300&&v.n<=400?'±5–6':v.n>=100&&v.n<=150?'±8–10':'—']])+F.svg(640,280,g)+F.note('Worst case: a proportion near 50%. Real answers nearer 0% or 100% are a little tighter.');});

/* 5.1 back-solve: the SAM a plan implies */
F.ty_back=root=>F.mount(root,F.slider('Plan revenue in the segment, year 3 ($M)','r',5,100,1,30)+F.slider('Share the plan assumes (%)','s',2,40,0.5,16)+F.slider('SAM the sizing found ($M)','m',50,600,5,240),
 {r:v=>'$'+F.fmt(v)+'M',s:v=>F.fmt(v,1)+'%',m:v=>'$'+F.fmt(v)+'M'},v=>{
 const need=v.r/(v.s/100),ok=v.m>=need,mx=Math.max(need,v.m)*1.15,X=x=>40+x/mx*560;let g='';
 g+=F.t(40,24,'minimum SAM the plan implies',11,C.NAVY,800)+`<rect x="40" y="32" width="${X(need)-40}" height="30" rx="4" fill="${C.MID}"/>`+F.t(X(need)+8,52,M(need),12,C.MID,900);
 g+=F.t(40,92,'SAM the sizing found',11,C.NAVY,800)+`<rect x="40" y="100" width="${X(v.m)-40}" height="30" rx="4" fill="${ok?C.GREEN:C.RED}"/>`+F.t(X(v.m)+8,120,M(v.m),12,ok?C.GREEN:C.RED,900);
 g+=`<line x1="${X(need)}" y1="26" x2="${X(need)}" y2="140" stroke="${C.GOLD}" stroke-width="2" stroke-dasharray="5 3"/>`;
 const sh=v.r/v.m*100;
 return F.kpis([['Implied minimum SAM',M(need)],['Share the found SAM requires',F.fmt(sh,1)+'%',ok?'good':'bad'],['Verdict',ok?'room for the plan':'plan needs more share',ok?'good':'bad']])+F.svg(640,160,g);});

/* 5.2 SaaS SAM as a live driver tree, with the playbook's suggested range */
F.ty_sam=root=>F.mount(root,F.slider('Firms in segment','f',4000,12000,100,8000)+F.slider('Adoption (%)','a',30,60,1,45)+F.slider('Seats per customer','s',60,200,5,120)+F.slider('ARPU per seat-month ($)','p',12,24,0.5,18),
 {f:v=>F.fmt(v),a:v=>v+'%',s:v=>F.fmt(v),p:v=>'$'+F.fmt(v,2)},v=>{
 const sam=v.f*v.a/100*v.s*v.p*12/1e6,lo=v.f*.40*v.s*16*12/1e6,hi=v.f*.50*v.s*20*12/1e6;
 const tr=F.tree(10,10,620,170,{l:'SaaS SAM',v:M(sam),c:C.NAVY,op:'×',kids:[{l:'Firms',v:F.fmt(v.f)},{l:'Adoption',v:v.a+'%'},{l:'Seats',v:F.fmt(v.s)},{l:'ARPU / seat-year',v:'$'+F.fmt(v.p*12)}]},{nodeW:170,nodeH:44,fmt:x=>x});
 const X=x=>40+(x-0)/Math.max(160,hi*1.2)*560;let g=tr;
 g+=F.t(40,214,'range from adoption 40–50% and ARPU $16–20, at these firm and seat counts',10.5,C.GREY,600)+`<rect x="${X(lo)}" y="222" width="${X(hi)-X(lo)}" height="22" rx="11" fill="${C.MID}" opacity=".2"/>`+F.t(X(lo)-6,238,M(lo),11,C.MID,800,'end')+F.t(X(hi)+6,238,M(hi),11,C.MID,800);
 g+=`<circle cx="${X(sam)}" cy="233" r="8" fill="${C.GOLD}" stroke="#fff" stroke-width="2"/>`;
 return F.kpis([['SAM',M(sam)],['Low bound',M(lo)],['High bound',M(hi)]])+F.svg(640,262,g)+F.note('Playbook example: 8,000 × 0.45 × 120 × $216 ≈ $93.3M.');});

/* 5.4 growth decomposition, computed in sequence */
F.ty_growth=root=>F.mount(root,F.slider('Category growth (%)','g',-5,15,0.1,6)+F.slider('Share gain, relative (%)','s',-5,10,0.1,2.8)+F.slider('Realised price (%)','p',-5,8,0.1,1.8)+F.slider('Mix shift (%)','m',-3,5,0.1,0.9),
 {g:v=>F.fmt(v,1)+'%',s:v=>F.fmt(v,1)+'%',p:v=>F.fmt(v,1)+'%',m:v=>F.fmt(v,1)+'%'},v=>{
 const r0=100,a=r0*(1+v.g/100),b=a*(1+v.s/100),c=b*(1+v.p/100),d=c*(1+v.m/100);
 const st=[{l:'Revenue t0',v:r0,total:true,c:C.SLATE},{l:'category',v:a-r0,c:C.TEAL},{l:'share',v:b-a,c:C.MID},{l:'price',v:c-b,c:C.GOLD},{l:'mix',v:d-c,c:C.PLUM},{l:'Revenue t1',total:true,c:C.NAVY}];
 const big=[['category',a-r0],['share',b-a],['price',c-b],['mix',d-c]].sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]))[0];
 return F.kpis([['Growth',(d>=r0?'+':'')+F.fmt(d-r0,1)+'%'],['Biggest driver',big[0]],['Market vs target',`${F.fmt(a-r0,1)} vs ${F.fmt(d-a,1)}`]])+F.svg(640,280,F.bridge(14,10,612,230,st,{fmt:x=>F.fmt(x,1)}));});
})();

/* CDD playbook live widgets, batch 2 (chapters 6–10) */
(function(){
const F=window.FINW,C=F.C,U=F.usd;
const curve=(a,pts,c,w,d)=>F.line(pts.map(([x,y])=>[a.X(x),a.Y(y)]),c,w||2.5,d||'');

/* 6.3 cohort retention curve */
F.ty_cohort=root=>F.mount(root,F.slider('Monthly churn (%)','c',0,3,0.1,0.8)+F.slider('Extra churn at month 12 renewal (%)','k',0,20,0.5,6)+F.slider('Monthly expansion of retained ARR (%)','x',0,3,0.1,1.2),
 {c:v=>F.fmt(v,1)+'%',k:v=>F.fmt(v,1)+'%',x:v=>F.fmt(v,1)+'%'},v=>{
 const g=[],n=[];let G=100,N=100;for(let m=0;m<=24;m++){if(m>0){G*=1-v.c/100;N*=(1-v.c/100)*(1+v.x/100);if(m===12){G*=1-v.k/100;N*=1-v.k/100;}}g.push([m,G]);n.push([m,N]);}
 const mx=Math.max(...n.map(p=>p[1]),100)*1.08,mn=Math.min(...g.map(p=>p[1]))*0.92,a=F.axes(60,14,560,220,0,24,mn,mx,{xl:'months since start',yl:'% of starting ARR',xticks:8,yticks:4,yfmt:x=>F.fmt(x)+'%',xfmt:x=>'M'+F.fmt(x)});
 let s=a.body+`<line x1="${a.X(12)}" y1="${a.Y(mx)}" x2="${a.X(12)}" y2="${a.Y(mn)}" stroke="${C.RED}" stroke-dasharray="4 3"/>`+F.t(a.X(12)+4,a.Y(mx)+12,'renewal',10,C.RED,800)+curve(a,g,C.GREY,2.5)+curve(a,n,C.NAVY,3);
 s+=F.t(a.X(24)+4,a.Y(g[24][1])+4,'GRR',11,C.GREY,900)+F.t(a.X(24)+4,a.Y(n[24][1])+4,'NRR',11,C.NAVY,900);
 return F.kpis([['GRR at M12',F.fmt(g[12][1],1)+'%'],['NRR at M12',F.fmt(n[12][1],1)+'%',n[12][1]>=100?'good':'bad'],['NRR at M24',F.fmt(n[24][1],1)+'%',n[24][1]>=100?'good':'bad']])+F.svg(660,270,s);});

/* 6.4 elasticity */
F.ty_elastic=root=>F.mount(root,F.slider('Price increase (%)','p',0,20,0.5,4)+F.slider('Own-price elasticity','e',-3,0,0.05,-0.6),
 {p:v=>'+'+F.fmt(v,1)+'%',e:v=>F.fmt(v,2)},v=>{
 const R=p=>((1+p/100)*(1+v.e*p/100)-1)*100,a=F.axes(60,14,560,220,0,20,-40,20,{xl:'price increase',yl:'change (%)',xticks:4,yticks:6,yfmt:x=>F.fmt(x)+'%',xfmt:x=>'+'+F.fmt(x)+'%'});
 const rv=[],vl=[];for(let p=0;p<=20;p+=0.5){rv.push([p,R(p)]);vl.push([p,Math.max(-40,v.e*p)]);}
 let s=a.body+`<line x1="${a.X(0)}" y1="${a.Y(0)}" x2="${a.X(20)}" y2="${a.Y(0)}" stroke="${C.NAVY}" stroke-width="1"/>`+`<line x1="${a.X(0)}" y1="${a.Y(-8)}" x2="${a.X(20)}" y2="${a.Y(-8)}" stroke="${C.RED}" stroke-dasharray="5 3"/>`+F.t(a.X(20),a.Y(-8)-5,'volume −8% (example churn bar)',10,C.RED,800,'end');
 s+=curve(a,vl,C.RED,2.5)+curve(a,rv,C.GREEN,3)+`<circle cx="${a.X(v.p)}" cy="${a.Y(R(v.p))}" r="7" fill="${C.GOLD}" stroke="#fff" stroke-width="2"/>`+F.t(a.X(20)-4,a.Y(rv[rv.length-1][1])-8,'revenue',10.5,C.GREEN,900,'end')+F.t(a.X(20)-4,a.Y(vl[vl.length-1][1])+16,'volume',10.5,C.RED,900,'end');
 return F.kpis([['Volume change',F.fmt(v.e*v.p,1)+'%',v.e*v.p<-8?'bad':''],['Revenue change',(R(v.p)>=0?'+':'')+F.fmt(R(v.p),1)+'%',R(v.p)>=0?'good':'bad'],['Elasticity regime',v.e>-1?'inelastic: price rise pays':'elastic: price rise loses']])+F.svg(660,270,s);});

/* 7.4 disruptor S-curve */
F.ty_scurve=root=>F.mount(root,F.slider('Disruptor\'s ceiling share (%)','m',5,50,1,22)+F.slider('Fastest-adoption quarter','q',2,16,0.5,6)+F.slider('Steepness','k',0.3,2,0.05,0.9)+F.slider('Gross price compression (bps)','g',0,800,10,500)+F.slider('Clawed back by the counter (%)','c',0,80,1,45),
 {m:v=>v+'%',q:v=>'Q'+F.fmt(v,1),k:v=>F.fmt(v,2),g:v=>v+' bps',c:v=>v+'%'},v=>{
 const S=t=>v.m/(1+Math.exp(-(t-v.q)*v.k)),a=F.axes(60,14,560,200,0,20,0,Math.max(25,v.m*1.1),{xl:'quarter',yl:'disruptor share',xticks:10,yticks:5,yfmt:x=>F.fmt(x)+'%',xfmt:x=>'Q'+F.fmt(x)});
 const pts=[];for(let t=0;t<=20;t+=0.25)pts.push([t,S(t)]);let t10=null;for(let t=0;t<=20;t+=0.05){if(S(t)>=10){t10=t;break;}}
 let s=a.body+curve(a,pts,C.RED,3)+`<line x1="${a.X(0)}" y1="${a.Y(10)}" x2="${a.X(20)}" y2="${a.Y(10)}" stroke="${C.GREY}" stroke-dasharray="4 3"/>`;
 if(t10!==null)s+=`<circle cx="${a.X(t10)}" cy="${a.Y(10)}" r="6" fill="${C.RED}"/>`+F.t(a.X(t10)+8,a.Y(10)-8,'10% at Q'+F.fmt(t10,1),11,C.RED,900);
 const net=v.g*(1-v.c/100);
 return F.kpis([['Time to 10% share',t10===null?'never':'Q'+F.fmt(t10,1)],['Share by Q12',F.fmt(S(12),1)+'%'],['Net price compression',F.fmt(net)+' bps',net>300?'bad':'']])+F.svg(660,250,s);});

/* 8.3 unit economics */
F.ty_unit=root=>F.mount(root,F.slider('ARPU a month ($)','a',100,3000,10,1000)+F.slider('Gross margin (%)','g',40,95,1,78)+F.slider('Cost to serve a month ($)','s',0,800,10,230)+F.slider('CAC ($)','cac',1000,40000,100,12000)+F.slider('Monthly churn (%)','c',0.3,5,0.1,1.5),
 {a:v=>U(v),g:v=>v+'%',s:v=>U(v),cac:v=>U(v),c:v=>F.fmt(v,1)+'%'},v=>{
 const cm2=v.a*v.g/100-v.s,pay=cm2>0?v.cac/cm2:Infinity,ltv=cm2>0?cm2/(v.c/100):0,H=48;
 const pts=[];let cum=-v.cac,surv=1;for(let m=0;m<=H;m++){if(m>0){cum+=cm2*surv;surv*=1-v.c/100;}pts.push([m,cum]);}
 const mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(0,...pts.map(p=>p[1])),a=F.axes(70,14,550,210,0,H,mn*1.05,mx*1.1+1,{xl:'months',yl:'cumulative CM2 − CAC',xticks:8,yticks:4,yfmt:x=>U(x/1000,0)+'k',xfmt:x=>'M'+F.fmt(x)});
 let s=a.body+`<line x1="${a.X(0)}" y1="${a.Y(0)}" x2="${a.X(H)}" y2="${a.Y(0)}" stroke="${C.NAVY}"/>`+curve(a,pts,C.GOLD,3);
 const be=pts.find(p=>p[1]>=0);if(be)s+=`<circle cx="${a.X(be[0])}" cy="${a.Y(0)}" r="6" fill="${C.GREEN}"/>`+F.t(a.X(be[0])+8,a.Y(0)-8,'breakeven M'+be[0],11,C.GREEN,900);
 return F.kpis([['CM2 a month',U(cm2),cm2>0?'':'bad'],['Payback (simple)',isFinite(pay)?F.fmt(pay,1)+' mo':'never',pay<=18?'good':'bad'],['LTV (bound)',U(ltv)],['LTV / CAC',F.fmt(ltv/v.cac,1)+'×',ltv/v.cac>=3?'good':'bad']])+F.svg(660,260,s)+F.note('The curve keeps only surviving customers\' CM2, so it breaks even later than the simple payback.');});

/* 8.4 differentiation scorecard */
const SEGS=[['Enterprise, regulated',[25,30,30,15]],['Mid-market B2B',[30,35,20,15]],['SMB / self-serve, consumer',[35,30,15,20]],['Marketplaces / platforms',[25,30,30,15]]],BK=['Customer resonance','Economic yield','Durability','Operational readiness'];
F.ty_score=root=>F.mount(root,F.slider('Segment (1–4)','seg',1,4,1,2)+F.slider('Customer resonance (0–5)','r',0,5,1,4)+F.slider('Economic yield (0–5)','y',0,5,1,3)+F.slider('Durability (0–5)','d',0,5,1,2)+F.slider('Operational readiness (0–5)','o',0,5,1,3),
 {seg:v=>SEGS[v-1][0],r:v=>v,y:v=>v,d:v=>v,o:v=>v},v=>{
 const w=SEGS[v.seg-1][1],sc=[v.r,v.y,v.d,v.o],tot=sc.reduce((a,s,i)=>a+s*w[i]/100,0);let s='';
 BK.forEach((n,i)=>{const y=14+i*44;s+=F.t(190,y+20,n+' · '+w[i]+'%',11.5,C.NAVY,800,'end')+`<rect x="200" y="${y+4}" width="${3*80}" height="24" rx="4" fill="none" stroke="${C.GREY}" stroke-dasharray="4 3"/>`+`<rect x="200" y="${y+6}" width="${sc[i]*80}" height="20" rx="4" fill="${C.MID}"/>`+F.t(206+sc[i]*80,y+21,sc[i]+' × '+w[i]+'%',11,C.MID,800);});
 s+=F.t(200,200,'dashed: a rival at 3 on every bucket',10,C.GREY,600);
 return F.kpis([['Weighted score',F.fmt(tot,2)+' / 5',tot>=3?'good':'bad'],['Rival at 3s','3.00'],['Gap',(tot>=3?'+':'')+F.fmt(tot-3,2)]])+F.svg(660,210,s);});

/* 9.1 sales velocity */
F.ty_velocity=root=>F.mount(root,F.slider('Open opportunities','n',50,1000,10,400)+F.slider('Win rate (%)','w',5,60,1,22)+F.slider('Average selling price ($k)','a',5,200,1,40)+F.slider('Sales cycle (months)','l',1,18,0.5,6),
 {n:v=>F.fmt(v),w:v=>v+'%',a:v=>'$'+v+'k',l:v=>F.fmt(v,1)+' mo'},v=>{
 const vel=x=>x.n*x.w/100*x.a/x.l,V=vel(v),V0=vel(v._0);const lev=[['+10% opportunities',{...v,n:v.n*1.1}],['+10% win rate',{...v,w:v.w*1.1}],['+10% ASP',{...v,a:v.a*1.1}],['−10% cycle',{...v,l:v.l*0.9}]];
 let s='';lev.forEach(([l,x],i)=>{const d=vel(x)-V,y=14+i*40;s+=F.t(170,y+20,l,11.5,C.NAVY,800,'end')+`<rect x="180" y="${y+4}" width="${d/V*1800}" height="24" rx="4" fill="${i===3?C.GOLD:C.MID}"/>`+F.t(186+d/V*1800,y+21,'+$'+F.fmt(d)+'k a month',11,C.NAVY,800);});
 return F.kpis([['Velocity','$'+F.fmt(V)+'k a month'],['vs defaults',(V>=V0?'+':'')+F.fmt((V/V0-1)*100,0)+'%',V>=V0?'good':'bad']])+F.svg(660,180,s)+F.note('Cutting the cycle 10% adds 11%, because the cycle divides.');});

/* 9.4 CAC and payback */
F.ty_cac=root=>F.mount(root,F.slider('Cycle-aligned S&M cash a quarter ($M)','sp',1,15,0.1,6)+F.slider('New paying logos','lg',100,2000,10,750)+F.slider('CM2 per customer a month ($)','cm',200,4000,50,1200)+F.slider('Months of CM2 collected up front (annual prepay = 12)','pp',0,12,1,12),
 {sp:v=>'$'+F.fmt(v,1)+'M',lg:v=>F.fmt(v),cm:v=>U(v),pp:v=>v+' mo'},v=>{
 const cac=v.sp*1e6/v.lg,pay=cac/v.cm,cash=Math.max(0,(cac-v.pp*v.cm)/v.cm);const X=m=>60+m/24*560;let s=`<line x1="60" y1="120" x2="620" y2="120" stroke="${C.GREY}"/>`;
 s+=`<rect x="60" y="40" width="${X(Math.min(24,pay))-60}" height="26" rx="4" fill="${C.GOLD}"/>`+F.t(X(Math.min(24,pay))+6,58,'P&L payback '+F.fmt(pay,1)+' mo',11.5,C.GOLD,900);
 s+=`<rect x="60" y="80" width="${X(Math.min(24,cash))-60+1}" height="26" rx="4" fill="${C.GREEN}"/>`+F.t(X(Math.min(24,cash))+6,98,'cash payback '+F.fmt(cash,1)+' mo',11.5,C.GREEN,900);
 for(let m=0;m<=24;m+=6)s+=F.t(X(m),138,'M'+m,10,C.GREY,600,'middle');
 return F.kpis([['Blended CAC',U(cac)],['P&L payback',F.fmt(pay,1)+' mo',pay<=18?'good':'bad'],['Cash payback',cash<=0?'immediate':F.fmt(cash,1)+' mo']])+F.svg(660,150,s)+F.note('Simple payback is CAC ÷ monthly CM2; prepay collected up front reduces the cash still to recover.');});

/* 10.1 time to survive vs recover */
F.ty_tts=root=>F.mount(root,F.slider('Days of inventory + in-transit cover','s',0,90,1,25)+F.slider('Days to recover supply to ≥ 90%','r',5,120,1,62)+F.slider('Monthly revenue of the SKU family ($M)','m',0.5,20,0.5,4),
 {s:v=>v+' d',r:v=>v+' d',m:v=>'$'+F.fmt(v,1)+'M'},v=>{
 const gap=Math.max(0,v.r-v.s),rar=v.m*gap/30,X=d=>60+d/120*560;let s=`<line x1="60" y1="80" x2="620" y2="80" stroke="${C.GREY}"/>`;
 s+=`<rect x="60" y="40" width="${X(v.s)-60}" height="28" rx="4" fill="${C.GOLD}"/>`+F.t(64,58,'survive',11,'#fff',800);
 if(gap>0)s+=`<rect x="${X(v.s)}" y="40" width="${X(v.r)-X(v.s)}" height="28" fill="${C.RED}" opacity=".35"/>`+F.t((X(v.s)+X(v.r))/2,58,gap+' days uncovered',11,C.RED,900,'middle');
 s+=`<line x1="${X(v.r)}" y1="30" x2="${X(v.r)}" y2="84" stroke="${C.NAVY}" stroke-width="2"/>`+F.t(X(v.r),24,'recovered',10.5,C.NAVY,800,'middle');for(let d=0;d<=120;d+=30)s+=F.t(X(d),98,'day '+d,10,C.GREY,600,'middle');
 return F.kpis([['Gap (TTR − TTS)',gap+' days',gap>0?'bad':'good'],['Revenue at risk','$'+F.fmt(rar,2)+'M',gap>0?'bad':'good'],['Buffer to close the gap',gap+' more days of cover']])+F.svg(660,110,s);});

/* 10.2 utilisation and wait */
F.ty_queue=root=>F.mount(root,F.slider('Effective capacity (units a week)','c',300,1500,10,730)+F.slider('Demand (units a week)','d',100,1500,10,600),
 {c:v=>F.fmt(v),d:v=>F.fmt(v)},v=>{
 const u=Math.min(.99,v.d/v.c),Wt=x=>x/(1-x),a=F.axes(60,14,560,200,0.3,0.99,0,30,{xl:'utilisation of the constraint',yl:'relative wait',xticks:7,yticks:3,xfmt:x=>F.fmt(x*100)+'%'});
 const pts=[];for(let x=0.3;x<=0.99;x+=0.005)pts.push([x,Math.min(30,Wt(x))]);
 let s=a.body+`<rect x="${a.X(.8)}" y="${a.Y(30)}" width="${a.X(.85)-a.X(.8)}" height="${a.Y(0)-a.Y(30)}" fill="${C.GOLD}" opacity=".18"/>`+curve(a,pts,C.RED,3)+`<circle cx="${a.X(u)}" cy="${a.Y(Math.min(30,Wt(u)))}" r="7" fill="${C.NAVY}" stroke="#fff" stroke-width="2"/>`;
 return F.kpis([['Utilisation',F.fmt(v.d/v.c*100)+'%',v.d/v.c>.85?'bad':'good'],['Relative wait',v.d>=v.c?'unbounded':F.fmt(Wt(u),1)+'×'],['Headroom to 85%',F.fmt(Math.max(0,.85*v.c-v.d))+' units']])+F.svg(660,250,s);});
})();

/* CDD playbook live widgets, batch 3 (chapters 11–15) */
(function(){
const F=window.FINW,C=F.C,U=F.usd;
const curve=(a,pts,c,w,d)=>F.line(pts.map(([x,y])=>[a.X(x),a.Y(y)]),c,w||2.5,d||'');
/* bars with their values written at the bar's end; a zero line moves right when a value is negative, so a negative bar never covers its label */
const hbars=(rows,mx,lw,fmt)=>{fmt=fmt||(v=>F.fmt(v,1));const vs=rows.map(r=>r[1]),neg=Math.min(0,...vs),pos=Math.max(0,...vs),span=(pos-neg)||1,W=300,z=lw+(-neg)/span*W;let s=neg<0?`<line x1="${z}" y1="6" x2="${z}" y2="${10+rows.length*38}" stroke="#9AA3B5"/>`:'';
 rows.forEach(([l,v,c],i)=>{const y=10+i*38,w=Math.abs(v)/span*W;s+=F.t(lw-10,y+20,l,11.5,C.NAVY,800,'end')+`<rect x="${v>=0?z:z-w}" y="${y+4}" width="${Math.max(w,1)}" height="24" rx="4" fill="${c}"/>`+F.t(v>=0?z+w+6:z-w-6,y+21,fmt(v),11,C.NAVY,800,v>=0?'start':'end');});return s;};

/* 11.3 a recession through one segment */
F.ty_macro=root=>F.mount(root,F.slider('GDP shock (%)','g',-6,2,0.1,-2.5)+F.slider('Volume beta to GDP','b',0,4,0.1,1.8)+F.slider('Input-cost inflation (%)','i',0,15,0.5,6)+F.slider('Cost share of revenue (%)','s',20,80,1,50)+F.slider('Pass-through to price (%)','p',0,100,5,40)+F.slider('Starting CM2 margin (%)','m',5,50,1,25),
 {g:v=>F.fmt(v,1)+'%',b:v=>F.fmt(v,1)+'×',i:v=>F.fmt(v,1)+'%',s:v=>v+'%',p:v=>v+'%',m:v=>v+'%'},v=>{
 const dv=v.b*v.g/100,dp=v.p/100*v.i/100*v.s/100,R0=100,R1=R0*(1+dv)*(1+dp),cost0=R0*(1-v.m/100),costInfl=R0*v.s/100*v.i/100*(1+dv),
 cm0=R0-cost0,cm1=R1-cost0*(1+dv)-costInfl,lostVol=cm0*dv,price=R1-R0*(1+dv),infl=-costInfl;
 const st=[{l:'CM2 before',v:cm0,total:true,c:C.SLATE},{l:'lost volume',v:lostVol,c:C.RED},{l:'price passed through',v:price,c:C.GREEN},{l:'cost inflation',v:infl,c:C.RED},{l:'CM2 after',total:true,c:C.NAVY}];
 return F.kpis([['Volume',F.fmt(dv*100,1)+'%'],['Revenue',F.fmt((R1/R0-1)*100,1)+'%'],['CM2 change',F.fmt((cm1/cm0-1)*100,1)+'%',cm1>=cm0?'good':'bad'],['CM2 margin',F.fmt(cm1/R1*100,1)+'%']])+F.svg(660,270,F.wfall(14,10,632,220,st,{fmt:x=>F.fmt(x,1)}));});

/* 11.4 policy priority score */
const ITEMS=[['Marketplace take-rate +150 bps',128],['Tariff on a key component',90],['Reimbursement code change',70],['Late-shipment penalty',63],['Data-residency rule, EU',60],['EPR packaging fee',50]];
F.ty_pps=root=>F.mount(root,F.slider('Impact (I)','i',1,5,1,4)+F.slider('Likelihood (L)','l',1,5,1,3)+F.slider('Immediacy (M, sooner = higher)','m',1,5,1,3)+F.slider('Controllability (C, less = higher)','c',1,5,1,4),
 {i:v=>v,l:v=>v,m:v=>v,c:v=>v},v=>{const p=v.i*v.l*(v.m+v.c);const rows=ITEMS.concat([['This item',p]]).sort((a,b)=>b[1]-a[1]);
 let s='';rows.forEach(([n,x],k)=>{const y=8+k*30,me=n==='This item';s+=F.t(230,y+18,n,11.5,me?C.GOLD:C.NAVY,me?900:700,'end')+`<rect x="240" y="${y+4}" width="${x/250*380}" height="20" rx="4" fill="${me?C.GOLD:C.MID}"/>`+F.t(246+x/250*380,y+19,String(x),11,C.NAVY,800);});
 const rank=rows.findIndex(r=>r[0]==='This item')+1;
 return F.kpis([['PPS',String(p)+' / 250'],['Rank among 7',String(rank),rank<=3?'bad':''],['Formula',`${v.i}×${v.l}×(${v.m}+${v.c})`]])+F.svg(660,30*rows.length+16,s);});

/* 12.3 outage */
F.ty_outage=root=>F.mount(root,F.slider('Daily revenue in affected segments ($k)','r',50,2000,10,600)+F.slider('Share unable to transact (%)','u',10,100,5,70)+F.slider('Days down','d',0.5,14,0.5,3)+F.slider('SLA credits + expedites + overtime a day ($k)','c',0,500,10,120)+F.slider('Insurance retention ($k)','ret',0,2000,50,500)+F.slider('Insurance limit ($k)','lim',0,10000,250,3000),
 {r:v=>'$'+F.fmt(v)+'k',u:v=>v+'%',d:v=>F.fmt(v,1),c:v=>'$'+F.fmt(v)+'k',ret:v=>'$'+F.fmt(v)+'k',lim:v=>'$'+F.fmt(v)+'k'},v=>{
 const rar=v.r*v.u/100*v.d,mar=v.c*v.d,loss=rar+mar,rec=Math.min(v.lim,Math.max(0,loss-v.ret)),net=loss-rec;
 const st=[{l:'revenue at risk',v:rar,c:C.RED},{l:'margin at risk',v:mar,c:C.RED},{l:'gross loss',total:true,c:C.NAVY},{l:'insurance recovery',v:-rec,c:C.GREEN},{l:'net loss',total:true,c:C.GOLD}];
 return F.kpis([['Revenue at risk','$'+F.fmt(rar)+'k'],['Margin at risk','$'+F.fmt(mar)+'k'],['Net of insurance','$'+F.fmt(net)+'k','bad']])+F.svg(660,260,F.wfall(14,10,632,210,st,{fmt:x=>(x<0?'−':'')+'$'+F.fmt(Math.abs(x))+'k'}))+F.note('Revenue at risk is a top-line measure; the margin cost of lost revenue depends on its CM2.');});

/* 12.4 rNPV */
F.ty_rnpv=root=>F.mount(root,F.slider('Gate 1 probability (%)','p1',10,100,5,80)+F.slider('Gate 2 probability (%)','p2',10,100,5,70)+F.slider('Gate 3 probability (%)','p3',10,100,5,80)+F.slider('Annual cash flow once launched ($M)','cf',0.5,20,0.5,6)+F.slider('Launch year','ly',1,4,1,2)+F.slider('Stage costs ($M)','sc',0,15,0.5,3)+F.slider('Discount rate (%)','r',5,25,1,12),
 {p1:v=>v+'%',p2:v=>v+'%',p3:v=>v+'%',cf:v=>'$'+F.fmt(v,1)+'M',ly:v=>'year '+v,sc:v=>'$'+F.fmt(v,1)+'M',r:v=>v+'%'},v=>{
 const P=v.p1*v.p2*v.p3/1e6;let npv=0;for(let t=v.ly;t<=5;t++)npv+=v.cf/Math.pow(1+v.r/100,t);const unadj=npv-v.sc,radj=npv*P-v.sc;
 const mx=Math.max(Math.abs(unadj),Math.abs(radj),1);const s=hbars([['NPV if every gate clears',unadj,C.SLATE],['risk-adjusted NPV',radj,radj>=0?C.GREEN:C.RED]],mx,250,x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),1)+'M');
 /* the parent board's form: the probability of still being alive after each gate, shrinking stage by stage */
 const P1=v.p1/100,P2=P1*v.p2/100,P3=P2*v.p3/100,st=[['start',1],['gate 1',P1],['gate 2',P2],['gate 3',P3]];
 let g='';st.forEach(([l,p],i)=>{const x=20+i*160;g+=`<rect x="${x}" y="${18+ (1-p)*60}" width="120" height="${p*60}" rx="4" fill="${i===3?(p>=.7?C.GREEN:p>=.3?C.GOLD:C.RED):C.MID}"/>`+F.t(x+60,92,l,10.5,C.GREY,700,'middle')+F.t(x+60,12+(1-p)*60,F.fmt(p*100,0)+'%',11,C.NAVY,800,'middle');if(i<3)g+=F.t(x+140,52,'×',14,C.GREY,800,'middle');});
 return F.kpis([['Combined probability',F.fmt(P*100,0)+'%',P>=.7?'good':P>=.3?'':'bad'],['Case',P>=.7?'base case':P>=.3?'upside only':'below the upside bar'],['rNPV','$'+F.fmt(radj,1)+'M',radj>=0?'good':'bad']])+F.svg(660,100,g)+F.svg(660,90,s)+F.note('Bars above: the chance the initiative is still alive after each gate; below 30% it is not even upside. Cash flows run from the launch year to year 5; stage costs are taken as certain.');});

/* 13.1 price–volume bridge */
F.ty_pvm=root=>F.mount(root,F.slider('Price, period 0 ($)','p0',10,200,1,100)+F.slider('Units, period 0 (k)','q0',100,2000,10,1000)+F.slider('Price, period 1 ($)','p1',10,200,1,104)+F.slider('Units, period 1 (k)','q1',100,2000,10,1050),
 {p0:v=>U(v),q0:v=>F.fmt(v)+'k',p1:v=>U(v),q1:v=>F.fmt(v)+'k'},v=>{
 const R0=v.p0*v.q0/1000,R1=v.p1*v.q1/1000,pe=(v.p1-v.p0)*(v.q0+v.q1)/2/1000,ve=(v.q1-v.q0)*(v.p0+v.p1)/2/1000;
 const st=[{l:'Revenue 0',v:R0,total:true,c:C.SLATE},{l:'price',v:pe,c:C.GOLD},{l:'volume',v:ve,c:C.TEAL},{l:'Revenue 1',total:true,c:C.NAVY}];
 return F.kpis([['Revenue change','$'+F.fmt(R1-R0,1)+'M'],['Price effect','$'+F.fmt(pe,1)+'M'],['Volume effect','$'+F.fmt(ve,1)+'M'],['Check',Math.abs(pe+ve-(R1-R0))<1e-6?'adds exactly':'gap']])+F.svg(660,270,F.bridge(14,10,632,220,st,{fmt:x=>'$'+F.fmt(x,1)+'M'}));});

/* 13.3 cash conversion */
F.ty_ccc=root=>F.mount(root,F.slider('Annual revenue ($M)','rev',10,1000,10,200)+F.slider('DSO (days)','dso',0,120,1,48)+F.slider('DIO (days)','dio',0,150,1,62)+F.slider('DPO (days)','dpo',0,120,1,45)+F.slider('DCL, deferred revenue (days)','dcl',0,180,1,0),
 {rev:v=>'$'+F.fmt(v)+'M',dso:v=>v,dio:v=>v,dpo:v=>v,dcl:v=>v},v=>{
 const ccc=v.dso+v.dio-v.dpo-v.dcl,cash=v.rev/365*ccc,d=v.rev/365;const rows=[['DSO +10',10*d,C.RED],['DIO +7',7*d,C.RED],['DPO −5',5*d,C.RED]];
 const s=hbars(rows,0,200,x=>'+$'+F.fmt(x,1)+'M tied up');
 /* the parent board's form first: the cash-cycle timeline, live, with the class case as a dashed ghost */
 const mx=Math.max(150,v.dio+v.dso,v.dpo+v.dcl)*1.04,X=t=>90+t/mx*550,bar=(a,b,y,c,l)=>b>a?`<rect x="${X(a)}" y="${y}" width="${X(b)-X(a)}" height="20" rx="4" fill="${c}"/>`+(X(b)-X(a)>60?F.t((X(a)+X(b))/2,y+14,l,10,'#fff',800,'middle'):''):'';
 let tl=F.t(80,24,'goods',10.5,C.NAVY,700,'end')+F.t(80,54,'supplier',10.5,C.NAVY,700,'end')+bar(0,v.dio,10,C.GOLD,'DIO '+v.dio+' d')+bar(v.dio,v.dio+v.dso,10,C.MID,'DSO '+v.dso+' d')
  +bar(0,v.dpo,40,C.TEAL,'DPO '+v.dpo+' d')+bar(v.dpo,v.dpo+v.dcl,40,C.PLUM,'DCL '+v.dcl+' d');
 const a=v.dpo+v.dcl,b=v.dio+v.dso;tl+=a<b?bar(a,b,70,C.RED,'CCC '+ccc+' days of cash tied up'):b<a?bar(b,a,70,C.GREEN,'customers and suppliers fund '+(-ccc)+' days'):F.t(X(b),84,'CCC 0: nothing tied up',10.5,C.GREY,700,'middle');
 tl+=`<rect x="${X(0)}" y="8" width="${X(110)-X(0)}" height="24" rx="4" fill="none" stroke="${C.GREY}" stroke-dasharray="4 3"/>`;
 for(let t=0;t<=mx;t+=30)tl+=F.t(X(t),108,'day '+t,9.5,C.GREY,600,'middle');
 return F.kpis([['Net CCC',ccc+' days',ccc<0?'good':''],['Cash tied up',(cash<0?'−$':'$')+F.fmt(Math.abs(cash),1)+'M',cash<0?'good':''],['Each day costs','$'+F.fmt(d,2)+'M']])+F.svg(660,116,tl)+F.note('Dashed outline: the class case, 62 + 48 = 110 days from buying the goods to collecting the cash. Below: what each lever is worth at this revenue.')+F.svg(660,130,s);});

/* 14.3 tornado with adjustable ranges */
F.ty_tornado=root=>F.mount(root,F.slider('Realised price range (± bps)','p',0,300,10,100)+F.slider('Volume range (± %)','q',0,15,0.5,5)+F.slider('Input-cost range (± %)','c',0,25,1,10)+F.slider('Take-rate range (± bps)','t',0,150,10,50),
 {p:v=>'±'+v,q:v=>'±'+v+'%',c:v=>'±'+v+'%',t:v=>'±'+v},v=>{
 const base=48,rev=192,rows=[{l:'realised price',lo:base-rev*v.p/1e4,hi:base+rev*v.p/1e4},{l:'volume',lo:base*(1-v.q/100),hi:base*(1+v.q/100)},
 {l:'input costs',lo:base+rev*.55*v.c/100*.4,hi:base-rev*.55*v.c/100*.4},{l:'take rate',lo:base+rev*v.t/1e4*1.45,hi:base-rev*v.t/1e4*1.45}];
 const top=[...rows].sort((a,b)=>Math.abs(b.hi-b.lo)-Math.abs(a.hi-a.lo))[0];
 return F.kpis([['Base year-2 CM2','$48M'],['Widest lever',top.l]])+F.svg(660,200,F.tornado(10,10,640,180,base,rows,{fmt:x=>'$'+F.fmt(x,1)+'M',labelW:130}))+F.note('Illustrative model: $192M revenue, 55% cost share of which 40% is exposed to input prices.');});

/* 15.2 run-rate vs cash */
F.ty_synergy=root=>F.mount(root,F.slider('Run-rate saving ($M a month)','rr',0.2,5,0.1,2)+F.slider('Half-way month','h',2,18,1,9)+F.slider('One-time cost ($M)','ot',0,40,1,12)+F.slider('Dis-synergy haircut (%)','dh',0,40,1,10),
 {rr:v=>'$'+F.fmt(v,1)+'M',h:v=>'M'+v,ot:v=>'$'+F.fmt(v)+'M',dh:v=>v+'%'},v=>{
 const S=m=>v.rr*(1-v.dh/100)/(1+Math.exp(-(m-v.h)*0.55));let cum=-v.ot,pay=null;const pts=[[0,cum]];for(let m=1;m<=24;m++){cum+=S(m);pts.push([m,cum]);if(pay===null&&cum>=0)pay=m;}
 const mn=Math.min(...pts.map(p=>p[1])),mx=Math.max(0,...pts.map(p=>p[1])),a=F.axes(60,14,560,200,0,24,mn*1.1,mx*1.1+0.5,{xl:'month',yl:'cumulative net savings ($M)',xticks:8,yticks:4,xfmt:x=>'M'+F.fmt(x),yfmt:x=>'$'+F.fmt(x)+'M'});
 let s=a.body+`<line x1="${a.X(0)}" y1="${a.Y(0)}" x2="${a.X(24)}" y2="${a.Y(0)}" stroke="${C.NAVY}"/>`+curve(a,pts,C.GOLD,3);
 const inper=pts[24][1]+v.ot;
 return F.kpis([['Run-rate after haircut','$'+F.fmt(v.rr*(1-v.dh/100),2)+'M a month'],['Saved in 24 months','$'+F.fmt(inper,1)+'M'],['Cash payback',pay?'M'+pay:'beyond M24',pay&&pay<=18?'good':'bad']])+F.svg(660,250,s);});
})();

/* CDD playbook live widgets, batch 4 (chapters 16–20) */
(function(){
const F=window.FINW,C=F.C;
/* 16.4 portfolio VaR with correlation */
F.ty_portvar=root=>F.mount(root,F.slider('Risk 1 Cash-VaR ($M)','a',0,20,0.5,8)+F.slider('Risk 2 Cash-VaR ($M)','b',0,20,0.5,6)+F.slider('Correlation ρ','r',-1,1,0.05,0.3),
 {a:v=>'$'+F.fmt(v,1)+'M',b:v=>'$'+F.fmt(v,1)+'M',r:v=>F.fmt(v,2)},v=>{
 const comb=Math.sqrt(Math.max(0,v.a*v.a+v.b*v.b+2*v.r*v.a*v.b)),sum=v.a+v.b,mx=Math.max(sum,1),X=x=>200+x/mx*400;
 const rows=[['Risk 1',v.a,C.SLATE],['Risk 2',v.b,C.SLATE],['Sum of the two',sum,'#9AA3B5'],['Combined, with ρ',comb,C.RED]];let s='';
 rows.forEach(([l,x,c],i)=>{const y=10+i*40;s+=F.t(190,y+20,l,11.5,C.NAVY,800,'end')+`<rect x="200" y="${y+4}" width="${X(x)-200}" height="24" rx="4" fill="${c}"/>`+F.t(X(x)+6,y+21,'$'+F.fmt(x,1)+'M',11,C.NAVY,800);});
 return F.kpis([['Combined VaR','$'+F.fmt(comb,1)+'M'],['Diversification benefit','$'+F.fmt(sum-comb,1)+'M',sum-comb>0?'good':''],['vs simple sum',F.fmt(comb/Math.max(sum,1e-9)*100,0)+'%']])+F.svg(660,176,s);});
/* 17.1 MOVE score */
const CANDS=[['Price fence tightening, Enterprise',4.4],['Parcel lane re-bid',3.95],['Cloud reserved-instance coverage',3.55],['Cohort NRR decline in SMB',3.9],['Bundle B attach upside',2.95],['Distributor consolidation risk',3.05]];
F.ty_move=root=>F.mount(root,F.slider('Materiality (M)','m',1,5,1,4)+F.slider('Operability (O)','o',1,5,1,3)+F.slider('Velocity (V)','vv',1,5,1,3)+F.slider('Evidence (E)','e',1,5,1,3),
 {m:v=>v,o:v=>v,vv:v=>v,e:v=>v},v=>{const sc=.4*v.m+.15*v.o+.2*v.vv+.25*v.e;const rows=CANDS.concat([['This claim',sc]]).sort((a,b)=>b[1]-a[1]);let s='';
 rows.forEach(([n,x],k)=>{const y=8+k*30,me=n==='This claim';s+=F.t(250,y+18,n,11.5,me?C.GOLD:C.NAVY,me?900:700,'end')+`<rect x="260" y="${y+4}" width="${x/5*340}" height="20" rx="4" fill="${me?C.GOLD:C.MID}"/>`+F.t(266+x/5*340,y+19,F.fmt(x,2),11,C.NAVY,800);});
 const rank=rows.findIndex(r=>r[0]==='This claim')+1;s+=`<line x1="20" y1="${8+4*30-2}" x2="640" y2="${8+4*30-2}" stroke="${C.RED}" stroke-dasharray="5 4"/>`;
 return F.kpis([['MOVE',F.fmt(sc,2)+' / 5'],['Rank of 7',String(rank)],['Verdict',rank<=4?'main story':'backup',rank<=4?'good':'bad']])+F.svg(660,30*rows.length+14,s);});
})();

/* CDD Playbook: metaphor views (Board | Metaphor and Try it | Metaphor), built on the engine's F.m2 / F.duo2.
   Each scene uses its Try-it's own slider ids and formulas, so values carry across and the numbers agree.
   Authoring rules (visual-guide standard, section 7): scale to the slider ranges, words follow the sign,
   the end frame tells the whole story, edge cases get their own message, labels sit in reserved lanes. */
(function(){
const F=window.FINW;if(!F||!F.m2)return;const C=F.C,T=F.t,R=F.r,U=F.usd;
const NAVY='#0E1D45',MID='#24386E',GOLD='#8A6622',GOLD2='#B8913A',RED='#A33A2B',GREEN='#2E6B4A',TEAL='#2F6F73',SLATE='#4A5674',GREY='#9AA3B5',SKY='#4F86C6',WATER='#5B8FC7',ICE='#BFDDF0',PLUM='#6B4FA0';
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,E=(u,a,b)=>ease(cl((u-a)/(b-a),0,1));
const f1=x=>F.fmt(x,1),f0=x=>F.fmt(x),pc=x=>(x>0?'+':x<0?'−':'')+F.fmt(Math.abs(x),1)+'%';
const circ=(x,y,r,c,op=1,st='')=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${Math.max(0,r).toFixed(1)}" fill="${c}" opacity="${op}" ${st}/>`;
const ln=(x1,y1,x2,y2,c,w=2,dash='')=>`<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const poly=(pts,c,op=1,st='')=>`<polygon points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="${c}" opacity="${op}" ${st}/>`;
const pth=(d,stroke,w=2,fill='none',op=1,dash='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="${fill}" opacity="${op}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const person=(x,y,c,s=1,op=1)=>circ(x,y-30*s,6.5*s,'#E8C7A8',op)+R(x-6.5*s,y-23*s,13*s,23*s,c,4*s,op);
const arrowR=(x1,y,x2,c,w=2)=>ln(x1,y,x2-6,y,c,w)+poly([[x2,y],[x2-9,y-5],[x2-9,y+5]],c);
const arrowD=(x,y1,y2,c,w=2)=>ln(x,y1,x,y2-6,c,w)+poly([[x,y2],[x-5,y2-9],[x+5,y2-9]],c);
const lbl=(x,y,s,sz,c,w,a)=>T(x,y,s,sz||11.5,c||NAVY,w||700,a||'start');

/* ---------- 1. 8.4 unit economics → a car dashboard (the playbook's "speedometer of a deal", corrected) ---------- */
const unitCalc=v=>{const cm2=v.a*v.g/100-v.s,pay=cm2>0?v.cac/cm2:Infinity;let cum=-v.cac,surv=1,be=null;for(let m=1;m<=48;m++){cum+=cm2*surv;surv*=1-v.c/100;if(be===null&&cum>=0)be=m;}
 return {cm2,pay,be,ltv:cm2>0?cm2/(v.c/100):0};};
F.m2_dash=root=>F.m2(root,{dur:3400,h:310,
 ctl:F.slider('ARPU a month ($)','a',100,3000,10,1000)+F.slider('Gross margin (%)','g',40,95,1,78)+F.slider('Cost to serve a month ($)','s',0,800,10,230)+F.slider('CAC ($)','cac',1000,40000,100,12000)+F.slider('Monthly churn (%)','c',0.3,5,0.1,1.5),
 fmts:{a:v=>U(v),g:v=>v+'%',s:v=>U(v),cac:v=>U(v),c:v=>F.fmt(v,1)+'%'},
 kpis:v=>{const k=unitCalc(v);return F.kpis([['Fuel economy: CM2 a month',U(k.cm2),k.cm2>0?'good':'bad'],['Simple payback',k.cm2>0?f1(k.pay)+' mo':'never'],['Breakeven with churn',k.be?'M'+k.be:'beyond M48',k.be?'':'bad'],['LTV / CAC',k.cm2>0?f1(k.ltv/v.cac)+'×':'—',k.ltv/v.cac>=3?'good':'']]);},
 scene:(v,u)=>{const k=unitCalc(v),cmMax=3000*.95;let s='';
  /* the gauge that matters here: fuel economy (CM2 per customer a month), scaled to the most the sliders allow */
  const gx=150,gy=150,gr=96,ang=x=>Math.PI*(1-cl(x,0,1)),fr=cl(Math.max(0,k.cm2)/cmMax,0,1)*E(u,0,.35);
  s+=pth(`M${gx-gr},${gy} A${gr},${gr} 0 0 1 ${gx+gr},${gy}`,'#D5DAE5',16)+pth(`M${gx-gr},${gy} A${gr},${gr} 0 0 1 ${(gx+gr*Math.cos(ang(fr))).toFixed(1)},${(gy-gr*Math.sin(ang(fr))).toFixed(1)}`,k.cm2>0?GREEN:RED,16);
  s+=ln(gx,gy,gx+(gr-20)*Math.cos(ang(fr)),gy-(gr-20)*Math.sin(ang(fr)),NAVY,4)+circ(gx,gy,8,NAVY);
  s+=lbl(gx,gy+30,'fuel economy',12,NAVY,900,'middle')+lbl(gx,gy+48,k.cm2>0?`${U(k.cm2)} of CM2 per customer a month`:'the engine burns more than it earns',11,k.cm2>0?GREEN:RED,800,'middle');
  /* the speedometer is growth: a different gauge, not set by this Try-it */
  s+=pth(`M${gx-58},${gy+120} A58,58 0 0 1 ${gx+58},${gy+120}`,'#E3E7EF',10)+lbl(gx,gy+108,'speedometer',10.5,GREY,800,'middle')+lbl(gx,gy+124,'= growth, another gauge',10.5,GREY,600,'middle');
  /* the road: fuel spent to win the customer (CAC) is earned back month by month; churn is a leak */
  const x0=330,x1=900,ry=210,X=m=>x0+cl(m,0,48)/48*(x1-x0);
  s+=R(x0,ry,x1-x0,18,'#3A3F4B',3)+[0,12,24,36,48].map(m=>ln(X(m),ry+18,X(m),ry+24,GREY,1.5)+lbl(X(m),ry+38,'M'+m,10.5,GREY,600,'middle')).join('');
  for(let m=2;m<48;m+=4)s+=R(X(m),ry+8,8,2,'#fff',0,.7);
  const stop=k.be?k.be:48,t=E(u,.3,1),cx=X(stop*t);
  if(k.cm2>0&&isFinite(k.pay)&&k.pay<=48)s+=ln(X(k.pay),ry-62,X(k.pay),ry,GOLD,2,'4 3')+lbl(X(k.pay),ry-68,`simple payback M${f1(k.pay)}`,10.5,GOLD,800,'middle');
  if(k.be)s+=ln(X(k.be),ry-34,X(k.be),ry,GREEN,2.5)+poly([[X(k.be),ry-34],[X(k.be)+16,ry-28],[X(k.be),ry-22]],GREEN)+lbl(X(k.be)+(k.be>40?-4:4),ry-40,`breakeven with churn M${k.be}`,10.5,GREEN,900,k.be>40?'end':'start');
  else s+=lbl(x1,ry-44,k.cm2>0?'no breakeven inside 48 months':'never breaks even',11,RED,900,'end');
  /* the car and its tank: the tank refills with earned CM2 until the CAC is repaid */
  let earned=0,sv=1;for(let m=1;m<=Math.floor(stop*t);m++){earned+=k.cm2*sv;sv*=1-v.c/100;}const filled=cl(earned/v.cac,0,1);
  s+=R(cx-34,ry-30,68,22,MID,8)+R(cx-20,ry-44,38,16,'#7B8DB8',6)+circ(cx-20,ry-6,7,'#222')+circ(cx+20,ry-6,7,'#222');
  s+=R(x0,96,150,24,'#fff',6,1)+`<rect x="${x0}" y="96" width="150" height="24" rx="6" fill="none" stroke="${SLATE}" stroke-width="1.5"/>`+R(x0+2,98,146*cl(filled,0,1),20,k.be?GREEN:GOLD,5)+lbl(x0,88,`tank to refill: the ${U(v.cac)} CAC`,11,NAVY,800);
  if(v.c>0)for(let i=0;i<Math.min(6,Math.round(v.c*2));i++){const dy=((u*3+i*.37)%1)*26;s+=circ(cx-34-4-i*5,ry-4+dy,2.6,WATER,.8);}
  s+=lbl(x0+170,112,`leak: ${f1(v.c)}% of customers lost each month`,11,WATER,800);
  return s;},
 cap:v=>{const k=unitCalc(v);if(k.cm2<=0)return `Each customer brings in ${U(v.a*v.g/100)} of gross profit a month but costs ${U(v.s)} to serve, so the fuel economy is negative: the car burns fuel just idling, and the ${U(v.cac)} spent to win the customer is never earned back.`;
  return `The playbook calls unit economics the speedometer of a deal, but what it reads is fuel economy: each customer adds ${U(k.cm2)} of CM2 a month. The ${U(v.cac)} spent to win them is a tank to refill, which takes ${f1(k.pay)} months on the simple count. Churn is a leak: with ${f1(v.c)}% of customers lost a month, the car ${k.be?`reaches breakeven at month ${k.be}`:'does not reach breakeven inside four years'}. How fast the business grows is the speedometer, a separate gauge.`;},
 brk:'fuel does not refill itself, but customers can: expansion (NRR above 100%) adds CM2 without new spend, which this car cannot show. And a real dashboard reads one car; unit economics should be read by segment and channel.'});

/* ---------- 2. 11.4 macro → a shopfront under the weather ---------- */
const macro=v=>{const dv=v.b*v.g/100,dp=v.p/100*v.i/100*v.s/100,R0=100,R1=R0*(1+dv)*(1+dp),cost0=R0*(1-v.m/100),costInfl=R0*v.s/100*v.i/100*(1+dv),cm0=R0-cost0,cm1=R1-cost0*(1+dv)-costInfl;return {dv,dp,R1,cm0,cm1};};
F.m2_weather=root=>F.m2(root,{dur:3400,h:310,
 ctl:F.slider('GDP shock (%)','g',-6,2,0.1,-2.5)+F.slider('Volume beta to GDP','b',0,4,0.1,1.8)+F.slider('Input-cost inflation (%)','i',0,15,0.5,6)+F.slider('Cost share of revenue (%)','s',20,80,1,50)+F.slider('Pass-through to price (%)','p',0,100,5,40)+F.slider('Starting CM2 margin (%)','m',5,50,1,25),
 fmts:{g:v=>F.fmt(v,1)+'%',b:v=>F.fmt(v,1)+'×',i:v=>F.fmt(v,1)+'%',s:v=>v+'%',p:v=>v+'%',m:v=>v+'%'},
 kpis:v=>{const k=macro(v);return F.kpis([['Customers through the door',pc(k.dv*100),k.dv<0?'bad':''],['CM2 change',pc((k.cm1/k.cm0-1)*100),k.cm1>=k.cm0?'good':'bad'],['CM2 margin',f1(k.cm1/k.R1*100)+'%']]);},
 scene:(v,u)=>{const k=macro(v),storm=cl(-v.g/6,0,1),sun=cl(v.g/2,0,1);let s='';
  s+=R(0,0,940,200,storm>0?`rgb(${Math.round(170-80*storm)},${Math.round(200-90*storm)},${Math.round(235-90*storm)})`:'#CFE3F7',0);
  if(sun>0||storm===0)s+=circ(120,60,30,'#F2C14E',cl(.4+sun,0,1));
  const nCloud=Math.round(storm*5);for(let i=0;i<nCloud;i++){const x=200+i*130;s+=circ(x,48,26,'#6E7686',.9)+circ(x+28,40,30,'#6E7686',.9)+circ(x+56,50,24,'#6E7686',.9);}
  s+=lbl(920,26,v.g<0?`GDP ${pc(v.g)}: storm`:v.g>0?`GDP ${pc(v.g)}: fair weather`:'GDP flat: calm',12,v.g<0?'#fff':NAVY,900,'end');
  /* cost rain: input inflation falls on the shop; the awning (pass-through) sheds part of it onto price */
  const sx=330,sw=280,sy=200,roofY=110,nDrop=Math.round(v.i*3),aw=sw*v.p/100;
  s+=R(sx,roofY,sw,sy-roofY,'#F4EEDF',2)+R(sx+20,140,70,60,'#9AA2B4',2)+R(sx+200,130,60,70,'#B9C4D6',2)+lbl(sx+sw/2,128,"the target's shop",12,NAVY,900,'middle');
  s+=poly([[sx-10,roofY],[sx+sw+10,roofY],[sx+sw+10+0,roofY-12],[sx-10,roofY-12]],RED);
  s+=R(sx+sw,roofY+8,aw*.5,10,GOLD,3)+(v.p>0?lbl(sx+sw+6,roofY+36,`awning: ${v.p}% passed to price`,11,storm>.3?'#fff':GOLD,900):'');
  for(let i=0;i<nDrop;i++){const x=sx+((i*53)%sw),fall=((u*2.2+i*.13)%1);const y=lerp(70,roofY-12,fall);s+=ln(x,y,x-2,y+8,'#3D6FAF',2,'');}
  s+=lbl(sx-14,170,`cost rain: inputs ${pc(v.i)}`,11.5,storm>.3?'#fff':'#2C5A94',900,'end');
  s+=R(0,200,940,110,'#E8ECF2',0)+ln(0,200,940,200,'#B9C0CC',2);
  /* customers: 12 before; those the weather keeps away walk off */
  const base=20,stay=Math.round(base*cl(1+k.dv,0,2)),t=E(u,.15,.8);
  for(let i=0;i<Math.max(base,stay);i++){const x0_=50+i*14,leaving=i>=stay,x=leaving?lerp(x0_,x0_-260-i*10,t):x0_,op=leaving?1-t*.7:1;s+=person(x,262,leaving?GREY:TEAL,.9,op);}
  s+=lbl(60,290,`${stay} of ${base} customers come in (volume ${pc(k.dv*100)})`,11.5,k.dv<0?RED:TEAL,800);
  /* CM2 jars: before and after, on one scale */
  const jm=Math.max(k.cm0,k.cm1,1),bh=x=>cl(x/jm,0,1)*120;
  [[k.cm0,'CM2 before',SLATE,720],[k.cm1*E(u,.4,1)+k.cm0*(1-E(u,.4,1)),'CM2 after',k.cm1>=k.cm0?GREEN:RED,820]].forEach(([x,l,c,jx])=>{s+=`<rect x="${jx}" y="${290-120}" width="60" height="120" rx="6" fill="none" stroke="${SLATE}" stroke-width="1.5"/>`+R(jx+2,290-bh(x),56,Math.max(0,bh(x)-2),c,4)+lbl(jx+30,160,f1(Math.max(0,x)),11.5,c,900,'middle')+lbl(jx+30,304,l,10.5,NAVY,800,'middle');});
  return s;},
 cap:v=>{const k=macro(v);return `The playbook calls macro the weather the target sells in. ${v.g<0?`A ${pc(v.g)} GDP storm`:v.g>0?`A ${pc(v.g)} GDP tailwind`:'Flat GDP'} moves ${pc(k.dv*100)} of customers through the door (volume beta ${f1(v.b)}×). Input costs rain down at ${pc(v.i)} on ${v.s}% of revenue; the awning passes ${v.p}% of that rain on to price. CM2 goes from ${f1(k.cm0)} to ${f1(k.cm1)} per 100 of revenue: ${k.cm1>=k.cm0?'the shop comes through':'the shop pays for the weather'}. Diligence prices a few skies like this one instead of forecasting one.`;},
 brk:'weather does not care how the shop responds, but a business can change its mix, its suppliers and its prices mid-storm; and a real recession hits segments unevenly, where this shop has one door.'});

/* ---------- 3. 7.3 durability → erosion clocks: an advantage melting at its half-life ---------- */
const CLK=['technology change','cost convergence','regulation shifts','channel consolidation','multi-homing, substitutes'];
const ero=(v,y)=>(v.c>0&&y>=v.c)?0:v.p0*Math.pow(.5,y/v.h);
F.m2_erosion=root=>F.m2(root,{dur:3600,h:320,
 ctl:F.slider('Advantage today: realised-price premium (bps)','p0',100,1500,10,700)+F.slider('Half-life (years)','h',1,10,0.5,4)+F.slider('Years ahead','y',0,10,0.5,5)+F.slider('Regulation cliff in year (0 = none)','c',0,10,0.5,0),
 fmts:{p0:v=>v+' bps',h:v=>f1(v)+' yr',y:v=>f1(v)+' yr',c:v=>v>0?'year '+f1(v):'none'},
 kpis:v=>{const P=ero(v,v.y);return F.kpis([['Premium left',f0(P)+' bps',P>=v.p0/2?'good':P>0?'':'bad'],['Share of today',f0(P/v.p0*100)+'%'],['Half gone by','year '+f1(v.h)]]);},
 scene:(v,u)=>{const t=E(u,.1,.95),yy=v.y*t,P=ero(v,yy),fr=P/1500;let s='';
  s+=R(0,250,940,70,'#EEF1F6',0)+ln(0,250,940,250,'#C9CED9',2);
  /* the ice block: area ∝ premium, scaled to the 1,500 bps maximum */
  const S0=Math.sqrt(v.p0/1500)*170,S=Math.sqrt(fr)*170,bx=330;
  s+=`<rect x="${bx-S0/2}" y="${250-S0}" width="${S0}" height="${S0}" rx="8" fill="none" stroke="${ICE}" stroke-width="2" stroke-dasharray="5 4"/>`;
  if(S>0)s+=R(bx-S/2,250-S,S,S,ICE,8)+R(bx-S/2+6,250-S+6,Math.max(0,S*.25),Math.max(0,S-12),'#E3F1FA',4);
  const pud=(S0-S)*1.1;s+=`<ellipse cx="${bx}" cy="254" rx="${(S/2+pud/2+6).toFixed(1)}" ry="${(4+pud/16).toFixed(1)}" fill="${WATER}" opacity=".55"/>`;
  s+=lbl(bx,276,P>0?`${f0(P)} bps of premium left`:'premium gone',12.5,P>0?NAVY:RED,900,'middle')+lbl(bx,294,`dashed: today's ${v.p0} bps`,10.5,GREY,700,'middle');
  if(v.c>0&&yy>=v.c)s+=lbl(bx,250-S0-12,`regulation cliff in year ${f1(v.c)}: the block cracks at once`,11.5,RED,900,'middle');
  /* the five clocks: heat lamps around the block */
  CLK.forEach((n,i)=>{const x=40+i*0,y=30+i*44;s+=circ(x+14,y+8,10,'#F2C14E',.4+.6*Math.min(1,yy/Math.max(.5,v.h)))+lbl(x+32,y+13,n,11,NAVY,800);});
  s+=lbl(40,20,'five erosion clocks',12,GOLD,900);
  /* the decay curve with the half-life marked */
  const x0=560,x1=910,cy0=60,cy1=230,X=y=>x0+y/10*(x1-x0),Y=p=>cy1-p/1500*(cy1-cy0);let d='';
  for(let y=0;y<=10.001;y+=.25)d+=(y?'L':'M')+X(y).toFixed(1)+','+Y(ero(v,y)).toFixed(1);
  s+=ln(x0,cy1,x1,cy1,GREY,1.5)+ln(x0,cy0,x0,cy1,GREY,1.5)+pth(d,'#C9D3EA',2.5)+lbl(x0,cy0-10,'premium, bps',10.5,GREY,700);
  [0,2,4,6,8,10].forEach(y=>s+=lbl(X(y),cy1+16,'Y'+y,10,GREY,600,'middle'));
  if(v.h<=10)s+=ln(X(v.h),Y(v.p0/2),X(v.h),cy1,GOLD,1.5,'4 3')+lbl(X(v.h)+4,Y(v.p0/2)-6,'half-life',10.5,GOLD,800);
  s+=circ(X(yy),Y(P),6,P>0?NAVY:RED)+lbl(Math.min(X(yy)+8,x1-60),Y(P)-10,`year ${f1(yy)}`,10.5,NAVY,800);
  return s;},
 cap:v=>{const P=ero(v,v.y);return `The playbook asks for five erosion clocks and a half-life on each advantage. Here the target's ${v.p0} bps price premium is a block of ice: with a ${f1(v.h)}-year half-life, half of it is gone by year ${f1(v.h)}, and after ${f1(v.y)} years ${P>0?`${f0(P)} bps remain (${f0(P/v.p0*100)}% of today)`:'nothing is left'}${v.c>0&&v.y>=v.c?`, because a regulation change in year ${f1(v.c)} removes it at once`:''}. The value model should carry the melting premium, not today's.`;},
 brk:'ice melts smoothly and the half-life is a single number; real advantages can fall off a cliff when a rule or platform changes (try the cliff slider), and can be refrozen by moat-widening plays after close. The half-life here is illustrative: the playbook asks for one per advantage and segment.'});

/* ---------- 4. 6.4 cohorts → a leaky bucket with an expansion tap ---------- */
const coh=v=>{const g=[100],n=[100];let G=100,N=100;for(let m=1;m<=24;m++){G*=1-v.c/100;N*=(1-v.c/100)*(1+v.x/100);if(m===12){G*=1-v.k/100;N*=1-v.k/100;}g.push(G);n.push(N);}return {g,n};};
F.m2_bucket=root=>F.m2(root,{dur:3600,h:320,
 ctl:F.slider('Monthly churn (%)','c',0,3,0.1,0.8)+F.slider('Extra churn at month 12 renewal (%)','k',0,20,0.5,6)+F.slider('Monthly expansion of retained ARR (%)','x',0,3,0.1,1.2),
 fmts:{c:v=>F.fmt(v,1)+'%',k:v=>F.fmt(v,1)+'%',x:v=>F.fmt(v,1)+'%'},
 kpis:v=>{const k=coh(v);return F.kpis([['GRR at M12',f1(k.g[12])+'%',k.g[12]>=85?'good':'bad'],['NRR at M12',f1(k.n[12])+'%',k.n[12]>=100?'good':'bad'],['NRR at M24',f1(k.n[24])+'%',k.n[24]>=100?'good':'bad']]);},
 scene:(v,u)=>{const k=coh(v),m=Math.round(24*E(u,.05,.95)),N=k.n[m],G=k.g[m],top=Math.max(150,...k.n);let s='';
  const bx=250,bw=200,by0=60,by1=280,L=x=>by1-x/top*(by1-by0-10);
  s+=poly([[bx,by0],[bx+bw,by0],[bx+bw-20,by1],[bx+20,by1]],'#F3F5F9',1,`stroke="${SLATE}" stroke-width="3"`);
  const ly=L(N),wl=x=>lerp(bx+3,bx+20,(x-by0)/(by1-by0)),wr=x=>lerp(bx+bw-3,bx+bw-20,(x-by0)/(by1-by0));
  s+=poly([[wl(ly),ly],[wr(ly),ly],[bx+bw-22,by1-2],[bx+22,by1-2]],WATER,.85);
  s+=ln(wl(L(G)),L(G),wr(L(G)),L(G),NAVY,2,'6 4')+lbl(bx+bw+6,L(G)+4,`without the tap ${f1(G)}`,10.5,NAVY,800);
  s+=ln(wl(L(100)),L(100),wr(L(100)),L(100),GREY,1.2,'2 3')+lbl(bx-8,L(100)+4,'start 100',10.5,GREY,700,'end');
  s+=lbl(bx+bw/2,ly-8,`ARR ${f1(N)}`,12.5,NAVY,900,'middle');
  /* small leaks every month; the renewal hole opens at month 12 */
  if(v.c>0)for(let i=0;i<4;i++){const hy=by1-30-i*40;s+=circ(bx+bw-18+i*-3.5,hy,3,NAVY)+(N>0&&L(N)<hy?ln(bx+bw-15,hy,bx+bw+20+((u*40+i*9)%30),hy+18,WATER,2):'');}
  if(v.k>0&&m>=12)s+=circ(bx+24,by1-24,8,NAVY)+ln(bx+18,by1-24,bx-30,by1+12,WATER,4)+lbl(bx-36,by1+14,`renewal hole at M12: −${f1(v.k)}%`,11,RED,900,'end');
  else if(v.k>0)s+=circ(bx+24,by1-24,8,'#D5DAE5')+lbl(bx-36,by1+14,`a hole opens at M12`,11,GREY,800,'end');
  /* the tap: expansion of what is retained */
  s+=R(bx+40,24,90,14,SLATE,4)+R(bx+118,24,14,30,SLATE,3)+lbl(bx+40,16,v.x>0?`expansion tap +${f1(v.x)}% a month`:'tap closed: no expansion',11,v.x>0?GREEN:GREY,800);
  if(v.x>0)s+=ln(bx+125,56,bx+125,ly,WATER,cl(v.x*3,1.5,7));
  /* the month counter */
  s+=lbl(640,80,`month ${m} of 24`,16,NAVY,900)+lbl(640,108,`NRR ${f1(N)}% · GRR ${f1(G)}%`,13,N>=100?GREEN:RED,900);
  s+=lbl(640,140,'water = ARR from the starting cohort',11,GREY,700)+lbl(640,160,'leaks = monthly churn and the renewal cliff',11,GREY,700)+lbl(640,180,'tap = expansion of the customers who stay',11,GREY,700);
  return s;},
 cap:v=>{const k=coh(v);return `A cohort's revenue is water in a bucket. Small holes leak ${f1(v.c)}% a month, and at the month-12 renewal a bigger hole lets out another ${f1(v.k)}%. The tap is expansion: ${f1(v.x)}% a month on what stays. Without the tap the level falls to ${f1(k.g[24])} by month 24 (GRR); with it the bucket holds ${f1(k.n[24])} (NRR), so ${k.n[24]>=100?'the tap outruns the leaks':'the leaks outrun the tap'}. GRR shows the holes; NRR can hide them behind a strong tap, which is why the playbook asks for both.`;},
 brk:'water is all alike, but customers are not: a few large accounts can be most of the tap and most of the leak, so the same level can hide very different concentration. Cut the cohort by segment before trusting one bucket.'});

/* ---------- 5. 10.4 capacity → a coffee counter and its queue ---------- */
F.m2_queue=root=>F.m2(root,{dur:3600,h:300,
 ctl:F.slider('Effective capacity (units a week)','c',300,1500,10,730)+F.slider('Demand (units a week)','d',100,1500,10,600),
 fmts:{c:v=>F.fmt(v),d:v=>F.fmt(v)},
 kpis:v=>{const ut=v.d/v.c,w=ut<1?ut/(1-ut):Infinity;return F.kpis([['Busy',f0(Math.min(ut,9.99)*100)+'%',ut<=.85?'good':'bad'],['Relative wait',isFinite(w)?f1(w)+'×':'never clears',ut<=.85?'':'bad'],['Room to 85%',ut<.85?f0(.85*v.c-v.d)+' units':'none',ut<.85?'good':'bad']]);},
 scene:(v,u)=>{const ut=v.d/v.c,over=ut>=1,w=over?Infinity:ut/(1-ut),n=over?18:Math.min(18,Math.round(w*1.6));let s='';
  s+=R(0,250,940,50,'#EEF1F6',0)+ln(0,250,940,250,'#C9CED9',2);
  /* the counter (the constraint) at the right */
  s+=R(740,150,170,100,'#8A6E4B',6)+R(732,142,186,14,'#5E4B33',4)+person(860,150,GOLD,1.1)+lbl(825,272,'the constraint',11.5,NAVY,900,'middle')+lbl(825,288,`serves ${f0(v.c)} a week`,10.5,GREY,700,'middle');
  /* the queue grows from the counter leftwards */
  const t=E(u,.05,.9),shown=Math.round(n*t);
  for(let i=0;i<shown;i++)s+=person(715-i*38,246,i<4?TEAL:i<10?GOLD:RED,1);
  if(over&&t>.85)s+=arrowR(80,200,10,RED,3)+lbl(20,186,'the line never clears',12,RED,900);
  s+=lbl(40,40,`${f0(v.d)} arrive a week · ${f0(Math.min(ut,9.99)*100)}% busy`,14,NAVY,900);
  /* busy gauge with the 80–85% band */
  const gx=40,gw=560,gy=70,X=p=>gx+cl(p,0,1.2)/1.2*gw;s+=R(gx,gy,gw,16,'#E3E7EF',8)+R(X(.8),gy,X(.85)-X(.8),16,'#E8DCC4',0)+R(gx,gy,X(Math.min(ut,1.2))-gx,16,ut<=.8?TEAL:ut<=.85?GOLD:RED,8);
  [0,.4,.8,1,1.2].forEach(p=>s+=lbl(X(p),gy+32,f0(p*100)+'%',10,GREY,600,'middle'));s+=lbl(X(.825),gy-6,'80–85%',10.5,GOLD,800,'middle');
  s+=lbl(40,140,over?'demand exceeds capacity: the wait grows without limit':`relative wait ${f1(w)}× (each 10 points of busy near the top costs more than the last)`,12,over||ut>.85?RED:NAVY,800);
  return s;},
 cap:v=>{const ut=v.d/v.c;if(ut>=1)return `${f0(v.d)} customers arrive a week at a counter that serves ${f0(v.c)}: the counter is more than full, so the line grows every week and never clears. Capacity has to step up, or demand has to be turned away.`;
  const w=ut/(1-ut);return `The bottleneck is a coffee counter. It is ${f0(ut*100)}% busy, and the queue's relative wait is ${f1(w)}×. Below about 80% the line stays short; past 80–85% every extra customer lengthens it sharply, because there is no slack left to absorb a rush. ${ut<.85?`There is room for about ${f0(.85*v.c-v.d)} more a week before the danger band.`:'The counter is already in the danger band.'}`;},
 brk:'real customers arrive in rushes and some orders take longer, so the true curve depends on how lumpy demand is; batching, a second barista or a shorter menu (capacity rungs) change the shape, which this one counter cannot show.'});

/* ---------- 6. 13.5 cash cycle → the cash merry-go-round ---------- */
F.m2_cashloop=root=>F.m2(root,{dur:3800,h:320,
 ctl:F.slider('Annual revenue ($M)','rev',10,1000,10,200)+F.slider('DSO (days)','dso',0,120,1,48)+F.slider('DIO (days)','dio',0,150,1,62)+F.slider('DPO (days)','dpo',0,120,1,45)+F.slider('DCL, deferred revenue (days)','dcl',0,180,1,0),
 fmts:{rev:v=>'$'+F.fmt(v)+'M',dso:v=>v,dio:v=>v,dpo:v=>v,dcl:v=>v},
 kpis:v=>{const ccc=v.dso+v.dio-v.dpo-v.dcl,cash=v.rev/365*ccc;return F.kpis([['Net CCC',ccc+' days',ccc<0?'good':''],['Cash on the ride',(cash<0?'−$':'$')+F.fmt(Math.abs(cash),1)+'M',cash<0?'good':'']]);},
 scene:(v,u)=>{const ccc=v.dso+v.dio-v.dpo-v.dcl,L=Math.max(v.dio+v.dso,v.dpo+v.dcl,1),cx=250,cy=165,rr=120,A=d=>-Math.PI/2+d/L*2*Math.PI,P=(d,r=rr)=>[cx+r*Math.cos(A(d)),cy+r*Math.sin(A(d))];
  const arc=(a,b,r,c,w)=>{if(b<=a)return '';const [x1,y1]=P(a,r),[x2,y2]=P(Math.min(b,L-.001),r);return pth(`M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${(b-a)/L>.5?1:0} 1 ${x2.toFixed(1)},${y2.toFixed(1)}`,c,w);};
  let s=circ(cx,cy,rr,'none',1,`stroke="#E3E7EF" stroke-width="22"`);
  s+=arc(0,v.dio,rr,GOLD,22)+arc(v.dio,v.dio+v.dso,rr,MID,22)+arc(0,v.dpo,rr-30,TEAL,12)+arc(v.dpo,v.dpo+v.dcl,rr-30,PLUM,12);
  const a=v.dpo+v.dcl,b=v.dio+v.dso;if(a<b)s+=arc(a,b,rr+26,RED,8);else if(b<a)s+=arc(b,a,rr+26,GREEN,8);
  /* stations */
  const st=[[0,'buy the goods'],[v.dio,'sell to the customer'],[v.dio+v.dso,'collect the cash'],[v.dpo,'pay the supplier']];
  st.forEach(([d,l],i)=>{const [x,y]=P(d,rr+46),right=x>=cx;s+=circ(...P(d),6,'#fff',1,`stroke="${NAVY}" stroke-width="2"`)+lbl(x+(right?6:-6),y+4,`${l} (day ${d})`,10.5,NAVY,800,right?'start':'end');});
  /* your coin rides the loop: out of pocket from paying the supplier until collection */
  const t=E(u,.05,.95),d=t*b,[kx,ky]=P(d,rr),outp=d>=a&&d<=b;s+=circ(kx,ky,11,GOLD2,1,`stroke="#7A5A1E" stroke-width="2"`)+lbl(kx,ky+4,'$',11,'#5E4314',900,'middle');
  s+=lbl(cx,cy-6,ccc>0?`${ccc} days`:ccc<0?`${-ccc} days`:'0 days',20,ccc>0?RED:ccc<0?GREEN:NAVY,900,'middle')+lbl(cx,cy+16,ccc>0?'your cash is on the ride':ccc<0?'others fund the ride':'nothing tied up',11,GREY,800,'middle');
  /* legend lane */
  const lx=560;[[GOLD,`goods on the shelf: DIO ${v.dio} d`],[MID,`waiting to be paid: DSO ${v.dso} d`],[TEAL,`supplier credit: DPO ${v.dpo} d`],[PLUM,`customer prepays: DCL ${v.dcl} d`],[ccc>=0?RED:GREEN,ccc>=0?`cash out of pocket: CCC ${ccc} d`:`cash ahead: ${-ccc} d`]].forEach(([c,l],i)=>s+=R(lx,58+i*30,18,12,c,3)+lbl(lx+26,69+i*30,l,11.5,NAVY,800));
  const cash=v.rev/365*ccc;s+=lbl(lx,232,`at ${'$'+F.fmt(v.rev)}M a year, each day on the ride holds $${F.fmt(v.rev/365,2)}M`,11.5,GREY,700)+lbl(lx,256,ccc>=0?`cash tied up: $${f1(cash)}M`:`cash released: $${f1(-cash)}M`,14,ccc>=0?RED:GREEN,900);
  if(outp)s+=lbl(lx,284,'the coin is out of your pocket now',11,RED,800);
  return s;},
 cap:v=>{const ccc=v.dso+v.dio-v.dpo-v.dcl,cash=v.rev/365*ccc;return `Cash rides a merry-go-round. Goods sit on the shelf for ${v.dio} days and invoices wait ${v.dso} days to be paid, so a dollar spent on stock comes home after ${v.dio+v.dso} days. Suppliers carry it for the first ${v.dpo} days${v.dcl?` and customers' prepayments for another ${v.dcl}`:''}. ${ccc>0?`For the remaining ${ccc} days the target's own cash is on the ride: $${f1(cash)}M at this revenue.`:ccc<0?`Others fund the whole ride with ${-ccc} days to spare, releasing $${f1(-cash)}M.`:'The ride is exactly funded by others: no cash tied up.'}`;},
 brk:'a real business has many rides at once with different lengths, and the days are measured on different bases (DSO on sales, DIO and DPO on costs); this loop, like the Try-it, uses revenue for every leg.'});

/* ---------- 7. 9.2 sales velocity → water through a pipe ---------- */
const vel=v=>v.n*v.w/100*v.a/v.l;
F.m2_pipe=root=>F.m2(root,{dur:3400,h:300,
 ctl:F.slider('Open opportunities','n',50,1000,10,400)+F.slider('Win rate (%)','w',5,60,1,22)+F.slider('Average selling price ($k)','a',5,200,1,40)+F.slider('Sales cycle (months)','l',1,18,0.5,6),
 fmts:{n:v=>F.fmt(v),w:v=>v+'%',a:v=>'$'+v+'k',l:v=>F.fmt(v,1)+' mo'},
 kpis:v=>F.kpis([['Velocity','$'+f0(vel(v))+'k a month'],['Deals won a month',f1(v.n*v.w/100/v.l)]]),
 scene:(v,u)=>{const V=vel(v),pw=cl(v.n/1000,0,1)*46+8,plen=cl(v.l/18,0,1)*470+60,x0=110,y=150,x1=x0+plen;let s='';
  /* the tank of open opportunities, the pipe (width = opportunities, length = cycle), the valve (win rate) */
  s+=R(30,y-70,80,140,'#E3EBF6',8)+`<rect x="30" y="${y-70}" width="80" height="140" rx="8" fill="none" stroke="${SLATE}" stroke-width="2"/>`+R(32,y+68-cl(v.n/1000,0,1)*136,76,cl(v.n/1000,0,1)*136,WATER,6,.8)+lbl(70,y+92,`${f0(v.n)} open`,11,NAVY,900,'middle');
  s+=R(x0,y-pw/2,plen,pw,'#D5DAE5',pw/2)+lbl(x0+plen/2,y-pw/2-10,`pipe length: a ${f1(v.l)}-month cycle`,11,NAVY,800,'middle');
  const vx=x1;s+=R(vx-8,y-pw/2-14,16,pw+28,GOLD,4)+lbl(vx,y+pw/2+30,`valve: ${v.w}% won`,11,GOLD,900,'middle');
  s+=pth(`M${vx},${y+pw/2} q30,40 0,80`,GREY,3)+lbl(vx+12,y+pw/2+80,`${100-v.w}% lost`,10.5,GREY,800);
  /* drops: size = ASP, speed = 1 / cycle */
  const ds=cl(Math.sqrt(v.a/200),0.25,1)*12,nd=Math.round(4+pw/6),sp=1/Math.max(1,v.l)*6;
  for(let i=0;i<nd;i++){const f=((u*sp+i/nd)%1),x=lerp(x0+ds,x1-ds,f),yy=y+((i%3)-1)*pw*.25;s+=circ(x,yy,ds*.8,WATER,.9);}
  /* the bank: won value per month */
  s+=R(800,y-50,110,100,'#E6F0E9',8)+`<rect x="800" y="${y-50}" width="110" height="100" rx="8" fill="none" stroke="${GREEN}" stroke-width="2"/>`+lbl(855,y-6,'$'+f0(V)+'k',16,GREEN,900,'middle')+lbl(855,y+14,'a month',11,GREEN,800,'middle');
  s+=arrowR(vx+12,y,796,GREEN,3)+lbl(30,40,`drop size: a $${v.a}k average deal`,11.5,NAVY,800)+lbl(30,60,'velocity = opportunities × win rate × deal size ÷ cycle length',11.5,GREY,700);
  return s;},
 cap:v=>{const V=vel(v);return `Pipeline is water in a pipe. ${f0(v.n)} open opportunities set its width; each drop is a $${v.a}k deal; the valve lets ${v.w}% through; and the ${f1(v.l)}-month cycle is the pipe's length. What reaches the bank is $${f0(V)}k of won revenue a month. A shorter pipe delivers the same water sooner, which is why cutting the cycle 10% adds about 11%: length divides, the others multiply.`;},
 brk:'water flows at one speed, but deals do not: a few large opportunities can stall in the pipe for quarters, and win rates differ by segment, so velocity should be cut by segment and deal size.'});

/* ---------- 8. 12.6 rNPV → an obstacle course with three hurdles ---------- */
F.m2_hurdles=root=>F.m2(root,{dur:3800,h:300,
 ctl:F.slider('Gate 1 probability (%)','p1',10,100,5,80)+F.slider('Gate 2 probability (%)','p2',10,100,5,70)+F.slider('Gate 3 probability (%)','p3',10,100,5,80)+F.slider('Annual cash flow once launched ($M)','cf',0.5,20,0.5,6)+F.slider('Launch year','ly',1,4,1,2)+F.slider('Stage costs ($M)','sc',0,15,0.5,3)+F.slider('Discount rate (%)','r',5,25,1,12),
 fmts:{p1:v=>v+'%',p2:v=>v+'%',p3:v=>v+'%',cf:v=>'$'+F.fmt(v,1)+'M',ly:v=>'year '+v,sc:v=>'$'+F.fmt(v,1)+'M',r:v=>v+'%'},
 kpis:v=>{const P=v.p1*v.p2*v.p3/1e6;let npv=0;for(let t=v.ly;t<=5;t++)npv+=v.cf/Math.pow(1+v.r/100,t);const radj=npv*P-v.sc;return F.kpis([['Finishers',f0(P*100)+' of 100',P>=.7?'good':P>=.3?'':'bad'],['rNPV',(radj<0?'−$':'$')+f1(Math.abs(radj))+'M',radj>=0?'good':'bad']]);},
 scene:(v,u)=>{const ps=[v.p1,v.p2,v.p3].map(x=>x/100),alive=[20];ps.forEach(p=>alive.push(Math.round(alive[alive.length-1]*p)));const P=ps.reduce((a,b)=>a*b,1);
  let npv=0;for(let t=v.ly;t<=5;t++)npv+=v.cf/Math.pow(1+v.r/100,t);const radj=npv*P-v.sc;let s='';
  s+=R(0,236,940,64,'#E9F0E4',0)+ln(40,236,820,236,'#B9C9B0',2);
  const hx=[240,440,640],fin=780,t=E(u,0,.92);
  hx.forEach((x,i)=>{s+=R(x-4,196,8,40,SLATE,2)+R(x-24,194,48,8,RED,2)+lbl(x,184,`gate ${i+1}: ${Math.round(ps[i]*100)}%`,11.5,NAVY,900,'middle')+lbl(x,262,`${f0(100*ps.slice(0,i+1).reduce((a,b)=>a*b,1))} still running`,10.5,GREY,800,'middle');});
  s+=R(fin,150,6,86,NAVY,2)+poly([[fin+6,150],[fin+40,160],[fin+6,170]],GREEN)+lbl(fin+3,140,'base case',11.5,GREEN,900,'middle');
  /* 20 runners (each = 5 initiatives in 100); those that fall stop at the hurdle they hit */
  for(let i=0;i<20;i++){const stopAt=i<alive[3]?3:i<alive[2]?2:i<alive[1]?1:0,endX=stopAt===3?fin-14-(i%5)*8:hx[stopAt]-20-(i%4)*7,x=lerp(60,endX,t),fell=stopAt<3&&t>=(endX-60)/(fin-60)*.999;
   s+=circ(x,226-(i%5)*6,4.5,stopAt===3?TEAL:fell?GREY:MID,fell?.6:1);}
  s+=lbl(40,40,`100 initiatives start; ${f0(P*100)} reach the base case`,14,NAVY,900)+lbl(40,62,'chance of finishing = gate 1 × gate 2 × gate 3',11.5,GREY,700);
  s+=lbl(860,50,`if it finishes: $${f1(npv)}M`,11.5,NAVY,800,'end')+lbl(860,72,`× ${f0(P*100)}% − $${f1(v.sc)}M stage costs`,11.5,NAVY,800,'end')+lbl(860,98,`rNPV ${radj<0?'−$':'$'}${f1(Math.abs(radj))}M`,15,radj>=0?GREEN:RED,900,'end');
  return s;},
 cap:v=>{const P=v.p1*v.p2*v.p3/1e6;let npv=0;for(let t=v.ly;t<=5;t++)npv+=v.cf/Math.pow(1+v.r/100,t);const radj=npv*P-v.sc;
  return `An initiative is a runner on an obstacle course. Of 100 that start, ${v.p1}% clear the first gate, ${v.p2}% of those the second and ${v.p3}% of those the third, so ${f0(P*100)} reach the base case. A finisher is worth $${f1(npv)}M, but the course is run by all of them, and the stage costs are paid regardless: risk-adjusted, the initiative is worth ${radj<0?'−$':'$'}${f1(Math.abs(radj))}M. ${P>=.7?'Odds above 70% earn a place in the base case.':P>=.3?'With odds between 30% and 70% it belongs in the upside, not the base case.':'Below 30% it is not even upside.'}`;},
 brk:'runners fall at random, but initiatives fail for reasons that are often linked (the same team, the same market), so gate odds are not always independent; and a real course can be re-run, where the playbook\'s kill rule ends it after two missed gates.'});

/* ---------- 9. 16.5 portfolio risk → two climbers on one rope ---------- */
F.m2_rope=root=>F.m2(root,{dur:3400,h:310,
 ctl:F.slider('Risk 1 Cash-VaR ($M)','a',0,20,0.5,8)+F.slider('Risk 2 Cash-VaR ($M)','b',0,20,0.5,6)+F.slider('Correlation ρ','r',-1,1,0.05,0.3),
 fmts:{a:v=>'$'+F.fmt(v,1)+'M',b:v=>'$'+F.fmt(v,1)+'M',r:v=>F.fmt(v,2)},
 kpis:v=>{const c=Math.sqrt(Math.max(0,v.a*v.a+v.b*v.b+2*v.r*v.a*v.b)),sum=v.a+v.b;return F.kpis([['Fall together','$'+f1(c)+'M'],['Sum of the two','$'+f1(sum)+'M'],['Saved by the slack','$'+f1(sum-c)+'M',sum-c>0?'good':'']]);},
 scene:(v,u)=>{const c=Math.sqrt(Math.max(0,v.a*v.a+v.b*v.b+2*v.r*v.a*v.b)),sum=v.a+v.b,K=200/40,t=E(u,.1,.85);let s='';
  s+=R(0,0,300,310,'#D8D2C4',0)+lbl(20,24,'the cliff',11,'#6B6152',800);
  const top=60,xA=380,xB=560,dA=v.a*K*t,dB=v.b*K*t;
  /* the rope: tight when ρ is high (they fall together), slack when low, an anchor when negative */
  const sag=(1-v.r)*40;s+=pth(`M${xA},${top+dA-20} Q${(xA+xB)/2},${top+(dA+dB)/2-20+sag} ${xB},${top+dB-20}`,GOLD,3);
  s+=ln(xA,top-30,xA,top+dA-28,GREY,1,'3 3')+ln(xB,top-30,xB,top+dB-28,GREY,1,'3 3');
  s+=person(xA,top+dA,SLATE,1.2)+person(xB,top+dB,TEAL,1.2)+lbl(xA,top+dA+18,`risk 1: $${f1(v.a)}M`,11,SLATE,900,'middle')+lbl(xB,top+dB+18,`risk 2: $${f1(v.b)}M`,11,TEAL,900,'middle');
  /* the drop scale: the team's fall vs the sum of the two falls */
  const x0=700;s+=ln(x0,top-10,x0,top+40*K+6,GREY,1.5)+[0,10,20,30,40].map(m=>lbl(x0-6,top+m*K+4,'$'+m+'M',10,GREY,600,'end')).join('');
  s+=R(x0+12,top,26,sum*K*t,'#C9CED9',4)+lbl(x0+44,top+sum*K*t,`sum of the two falls: $${f1(sum)}M`,10.5,GREY,800);
  s+=R(x0+12,top,26,c*K*t,RED,4,.85)+lbl(x0+44,top+c*K*t-8,`roped together: $${f1(c)}M`,11.5,RED,900);
  s+=lbl(330,290,v.r>=.95?'tight rope: when one falls the other goes too':v.r<=-.95?'counterweight: one falling holds the other up':v.r<0?'they tend to fall on different days':'some slack: they rarely fall on the same day',12,NAVY,800);
  return s;},
 cap:v=>{const c=Math.sqrt(Math.max(0,v.a*v.a+v.b*v.b+2*v.r*v.a*v.b)),sum=v.a+v.b;return `Two risks are two climbers on one rope. Alone, one could fall $${f1(v.a)}M and the other $${f1(v.b)}M. How far the team falls together depends on the rope, the correlation (ρ ${F.fmt(v.r,2)}): ${v.r>=.95?'pulled tight, they fall as one, the full sum':'with slack, a bad day for one is not always a bad day for the other'}. The team's fall is $${f1(c)}M, ${sum>0?f0(c/sum*100):0}% of the $${f1(sum)}M you get by adding the two. That gap is why portfolio risk is never the sum of standalone VaRs.`;},
 brk:'a rope is visible and fixed; correlation is estimated from history and tends to rise in a crisis, exactly when it matters, so stress the portfolio with ρ near 1 as well.'});

/* ---------- 10. 5.1 TAM, SAM, SOM → a lake, the bay you can reach, and your catch (board) ---------- */
F.m2_lake=root=>F.m2(root,{dur:3400,h:315,
 ctl:F.slider('TAM ($B)','t',0.5,10,0.1,3)+F.slider('SAM: share of TAM the product can serve (%)','sh',5,100,1,40)+F.slider('SOM: share of SAM the target can win (%)','so',1,50,1,16),
 fmts:{t:v=>'$'+F.fmt(v,1)+'B',sh:v=>v+'%',so:v=>v+'%'},
 kpis:v=>{const sam=v.t*v.sh/100,som=sam*v.so/100;return F.kpis([['The lake: TAM','$'+F.fmt(v.t,1)+'B'],['The bay: SAM','$'+F.fmt(sam,2)+'B'],['The catch: SOM','$'+f0(som*1000)+'M']]);},
 scene:(v,u)=>{const sam=v.t*v.sh/100,som=sam*v.so/100,A=Math.sqrt(v.t/10),rx=360*A,ry=120*A,cx=420,cy=160;let s='';
  s+=R(0,0,940,310,'#E8EFDF',0);
  s+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#A9CBE8"/>`;
  /* the bay: a part of the lake whose area is SAM's share */
  const k=Math.sqrt(v.sh/100),bx=cx-rx+rx*k,by=cy;s+=`<ellipse cx="${(cx-rx+rx*k).toFixed(1)}" cy="${cy}" rx="${(rx*k).toFixed(1)}" ry="${(ry*k).toFixed(1)}" fill="${WATER}"/>`;
  /* the catch: a net whose area is SOM's share of the bay */
  const t=E(u,.2,.9),kk=Math.sqrt(v.so/100)*k*t;s+=`<ellipse cx="${(cx-rx+rx*k).toFixed(1)}" cy="${cy}" rx="${(rx*kk).toFixed(1)}" ry="${(ry*kk).toFixed(1)}" fill="${GOLD}" opacity=".85"/>`;
  for(let i=0;i<24;i++){const a=i*2.4,r=.25+((i*37)%70)/100,x=cx+Math.cos(a)*rx*r*.92,y=cy+Math.sin(a)*ry*r*.92;s+=poly([[x,y],[x-9,y-4],[x-9,y+4]],'#fff',.75);}
  s+=R(bx-14,by-ry*k-22,28,10,'#7A5A3A',3);
  s+=lbl(cx+rx-6,cy-ry-8,`the lake: TAM $${F.fmt(v.t,1)}B, every buyer with the problem`,11.5,NAVY,800,'end');
  s+=lbl(30,303,`the bay the boat can reach (SAM ${v.sh}%): $${F.fmt(sam,2)}B`,11.5,MID,900)+lbl(500,303,`the catch (SOM ${v.so}% of the bay): $${f0(som*1000)}M`,11.5,GOLD,900);
  s+=lbl(910,30,'area to scale; lake size scales to $10B',10.5,GREY,600,'end');
  return s;},
 cap:v=>{const sam=v.t*v.sh/100,som=sam*v.so/100;return `The market is a lake. TAM is all of it: $${F.fmt(v.t,1)}B of buyers with the problem. SAM is the bay the boat can actually reach with today's product, licences and channels: ${v.sh}%, or $${F.fmt(sam,2)}B. SOM is the catch the crew can realistically land against the other boats: ${v.so}% of the bay, $${f0(som*1000)}M. A plan that needs more than the catch has to explain a bigger net or a wider bay.`;},
 brk:'fish are interchangeable, buyers are not: some segments pay more, churn less or cost more to serve, so a dollar of SOM in one bay is not worth a dollar in another. Size the bay by segment.'});

/* ---------- 11. 6.6 elasticity → a seesaw of price and volume ---------- */
F.m2_seesaw=root=>F.m2(root,{dur:3000,h:300,
 ctl:F.slider('Price increase (%)','p',0,20,0.5,4)+F.slider('Own-price elasticity','e',-3,0,0.05,-0.6),
 fmts:{p:v=>'+'+F.fmt(v,1)+'%',e:v=>F.fmt(v,2)},
 kpis:v=>{const dq=v.e*v.p,dr=((1+v.p/100)*(1+dq/100)-1)*100;return F.kpis([['Volume',pc(dq),dq<0?'bad':''],['Revenue',pc(dr),dr>0?'good':dr<0?'bad':'']]);},
 scene:(v,u)=>{const dq=v.e*v.p,dr=((1+v.p/100)*(1+dq/100)-1)*100,t=E(u,.15,.85),ang=-cl(dr/12,-1,1)*14*t*Math.PI/180;let s='';
  s+=R(0,250,940,50,'#EEF1F6',0)+poly([[470,250],[440,250],[470,190],[500,250]],SLATE);
  /* plank pivots at 470,190; price weight on the left at arm 1, volume weight on the right at arm |e| */
  const L=300,co=Math.cos(ang),si=Math.sin(ang),pt=d=>[470+d*co,190+d*si];
  s+=`<line x1="${pt(-L)[0].toFixed(1)}" y1="${pt(-L)[1].toFixed(1)}" x2="${pt(L)[0].toFixed(1)}" y2="${pt(L)[1].toFixed(1)}" stroke="#8A6E4B" stroke-width="12" stroke-linecap="round"/>`;
  const armP=.8*L/Math.max(1,Math.abs(v.e)),wp=cl(v.p/20,0,1)*50+14,ar=Math.abs(v.e)*armP,wq=cl(Math.abs(dq)/40,0,1)*50+(dq?14:0);
  const [px,py]=pt(-armP);s+=R(px-wp/2,py-wp-6,wp,wp,GOLD,6)+lbl(px,py-wp-14,`price ${pc(v.p)}`,12,GOLD,900,'middle');
  if(dq){const [qx,qy]=pt(Math.max(24,ar));s+=R(qx-wq/2,qy-wq-6,wq,wq,TEAL,6)+lbl(qx,qy-wq-14,`volume ${pc(dq)}`,12,TEAL,900,'middle');}
  s+=lbl(470,280,`elasticity ${F.fmt(v.e,2)}: the volume weight sits ${F.fmt(Math.abs(v.e),2)}× as far from the pivot`,11,GREY,800,'middle');
  s+=lbl(470,40,v.p===0?'no price change: the seesaw rests':Math.abs(dr)<.05?'balanced: revenue flat':dr>0?`price side heavier: revenue ${pc(dr)}`:`volume side heavier: revenue ${pc(dr)}`,15,v.p===0?NAVY:dr>0?GREEN:dr<0?RED:NAVY,900,'middle');
  s+=lbl(470,62,'inelastic (shorter than 1×): the price rise pays · elastic (longer): it loses revenue',11,GREY,700,'middle');
  return s;},
 cap:v=>{const dq=v.e*v.p,dr=((1+v.p/100)*(1+dq/100)-1)*100;if(v.p===0)return 'With no price change nothing moves: set a price increase to load the seesaw.';
  return `Price and volume sit on a seesaw. A ${pc(v.p)} price rise is the weight on one side; elasticity of ${F.fmt(v.e,2)} sets how far out the volume weight sits, so volume moves ${pc(dq)}. ${Math.abs(v.e)<1?'The volume arm is shorter than the price arm, so the price side wins':Math.abs(v.e)>1?'The volume arm is longer than the price arm, so volume wins':'The arms are equal'}: revenue moves ${pc(dr)}.`;},
 brk:'a seesaw has one pivot, but elasticity is not one number: it differs by segment, by how big the rise is and by whether rivals follow, and short-run elasticity understates the churn that arrives at renewal.'});

/* ---------- 12. 15.3 run-rate vs cash → a pit, and a tap that opens slowly ---------- */
F.m2_tap=root=>F.m2(root,{dur:3800,h:310,
 ctl:F.slider('Run-rate saving ($M a month)','rr',0.2,5,0.1,2)+F.slider('Half-way month','h',2,18,1,9)+F.slider('One-time cost ($M)','ot',0,40,1,12)+F.slider('Dis-synergy haircut (%)','dh',0,40,1,10),
 fmts:{rr:v=>'$'+F.fmt(v,1)+'M',h:v=>'M'+v,ot:v=>'$'+F.fmt(v)+'M',dh:v=>v+'%'},
 kpis:v=>{const S=m=>v.rr*(1-v.dh/100)/(1+Math.exp(-(m-v.h)*0.55));let cum=-v.ot,pay=null;for(let m=1;m<=24;m++){cum+=S(m);if(pay===null&&cum>=0)pay=m;}return F.kpis([['Cash payback',pay?'M'+pay:'beyond M24',pay?'good':'bad'],['Net in 24 months',(cum<0?'−$':'$')+f1(Math.abs(cum))+'M',cum>=0?'good':'bad']]);},
 scene:(v,u)=>{const S=m=>v.rr*(1-v.dh/100)/(1+Math.exp(-(m-v.h)*0.55));const cum=[-v.ot];for(let m=1;m<=24;m++)cum.push(cum[m-1]+S(m));
  const lo=-40,hi=125,g=200,K=Math.min(140/hi,100/-lo),Yv=x=>g-x*K,m=Math.round(24*E(u,.05,.95)),lvl=cum[m];let s='';
  s+=R(0,0,940,g,'#EAF1F8',0)+R(0,g,940,110,'#C8B79B',0)+ln(0,g,940,g,'#8A7A5E',2)+lbl(20,g-8,'ground level: no net cash yet',10.5,'#6B5E48',800);
  /* the tank: below ground is the pit dug by the one-time cost; water rises as savings pour in */
  const tx=340,tw=160;s+=`<rect x="${tx}" y="${Yv(hi)}" width="${tw}" height="${Yv(lo)-Yv(hi)}" fill="none" stroke="${SLATE}" stroke-width="2"/>`;
  s+=R(tx+2,Yv(0),tw-4,Yv(-v.ot)-Yv(0),'#9C8A6A',0,.9)+lbl(tx-8,Yv(-v.ot)+4,`pit dug by the one-time cost: −$${v.ot}M`,11,RED,900,'end');
  const top=Math.min(Yv(-v.ot),Yv(lvl)),bot=Yv(-v.ot);if(lvl>-v.ot)s+=R(tx+2,top,tw-4,bot-top,WATER,0,.85);
  s+=ln(tx-6,Yv(lvl),tx+tw+6,Yv(lvl),NAVY,2)+lbl(tx+tw+10,Yv(lvl)+4,`month ${m}: ${lvl<0?'−$':'$'}${f1(Math.abs(lvl))}M`,12,lvl>=0?GREEN:NAVY,900);
  /* the tap opens along an S-curve; a side spout is the dis-synergy haircut */
  const open=S(Math.max(1,m))/Math.max(.01,v.rr);s+=R(tx+40,20,120,14,SLATE,4)+R(tx+146,20,14,26,SLATE,3)+ln(tx+153,48,tx+153,Math.max(48,top),WATER,cl(open*10,1,10));
  s+=lbl(tx+40,14,`the tap: $${f1(S(Math.max(1,m)))}M a month now, $${f1(v.rr*(1-v.dh/100))}M at full run-rate`,11,TEAL,800);
  if(v.dh>0)s+=pth(`M${tx+40},28 q-30,10 -40,40`,RED,3)+lbl(tx+20,82,`haircut ${v.dh}%`,10.5,RED,800,'end');
  const pay=cum.findIndex(x=>x>=0);s+=lbl(640,110,pay>0?`cash payback in month ${pay}`:'no cash payback inside 24 months',15,pay>0?GREEN:RED,900)+lbl(640,134,'run-rate: how fast the tap runs',11,GREY,700)+lbl(640,152,'cash: how full the tank is',11,GREY,700);
  return s;},
 cap:v=>{const S=m=>v.rr*(1-v.dh/100)/(1+Math.exp(-(m-v.h)*0.55));let cum=-v.ot,pay=null;for(let m=1;m<=24;m++){cum+=S(m);if(pay===null&&cum>=0)pay=m;}
  return `A synergy's run-rate is how fast a tap runs once fully open: $${f1(v.rr)}M a month, less a ${v.dh}% haircut for dis-synergies. But the tap opens slowly (half-way by month ${v.h}), and first there is a $${v.ot}M pit to fill: the one-time costs. ${pay?`The water reaches ground level in month ${pay}`:'The water does not reach ground level inside two years'}, and after 24 months the tank holds ${cum<0?'−$':'$'}${f1(Math.abs(cum))}M. Deal models that book the run-rate from day one are counting a full tap that is not yet open.`;},
 brk:'a tap opens smoothly; real savings arrive in steps tied to gates (contracts signed, systems cut over), and some leak back later as prices are renegotiated, which this tank does not drain.'});

/* hook the Try-its to their metaphors: Try it | Metaphor, carrying every slider across */
[['ty_unit','m2_dash'],['ty_macro','m2_weather'],['ty_cohort','m2_bucket'],['ty_queue','m2_queue'],['ty_ccc','m2_cashloop'],['ty_velocity','m2_pipe'],['ty_rnpv','m2_hurdles'],['ty_portvar','m2_rope'],['ty_elastic','m2_seesaw'],['ty_synergy','m2_tap']]
 .forEach(([a,b])=>{const A=F[a],B=F[b];if(A&&B){if(F.tabs)F.tabs(a,[['Try it',A,''],['Metaphor',B,'m']]);else F[a]=root=>F.duo2(root,A,B,'Try it');}});
})();

/* CDD Playbook: 3D surfaces, only where one result depends on two inputs together (visual-guide standard, section 3).
   Each surface uses its Try-it's own formulas and slider ids, marks the Try-it's case with a red dot, and draws the decision
   threshold as a plane (or a tilted plane) with the contour where the surface crosses it: the "cliff" the playbook asks to solve for. */
(function(){
const F=window.FINW;if(!F||!F.surf3d)return;const U=F.usd;
const RED='#A33A2B',GREEN='#2E6B4A',GOLD='#8A6622';
const lerpc=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t))).getHexString();
const col=(y,lv,span)=>{const t=Math.max(0,Math.min(1,.5+(y-lv)/(2*span)));return '#'+new THREE.Color(RED).lerp(new THREE.Color(GREEN),t).getHexString();};
/* the line where f(x,z) = level, found by scanning z and bisecting: [[x,z,level]...] */
const cont=(f,xr,zr,v,level,n=48)=>{const out=[];for(let i=0;i<=n;i++){const x=xr[0]+i/n*(xr[1]-xr[0]);let zp=zr[0],gp=f(x,zp,v)-level;
  for(let j=1;j<=96;j++){const z=zr[0]+j/96*(zr[1]-zr[0]),g=f(x,z,v)-level;if(isFinite(g)&&isFinite(gp)&&gp*g<=0&&gp!==g){let a=zp,b=z,fa=gp;for(let k=0;k<30;k++){const m=(a+b)/2,fm=f(x,m,v)-level;if(fa*fm<=0)b=m;else{a=m;fa=fm;}}out.push([x,(a+b)/2,level]);break;}zp=z;gp=g;}}return out;};
const pct=a=>(a>0?'+':a<0?'−':'')+F.fmt(Math.abs(a),1)+'%';

/* 1. 14.3 sensitivity: CM2 % over realised price × input cost, with the floor the deal must hold */
const cm2=(p,c,v)=>{const rev=1+p/1e4,cost=v.cs/100*(1+c/100),other=1-v.cs/100-v.m0/100;return (rev-cost-other)/rev*100;};
F.cm2_3d=root=>F.surf3d(root,{
 ctl:F.slider('Base CM2 (%)','m0',10,40,1,25)+F.slider('Input-cost share of revenue (%)','cs',30,70,1,55)+F.slider('CM2 floor the deal needs (%)','fl',10,35,0.5,22)+F.slider('Realised price move (bps)','p',-300,300,10,0)+F.slider('Input-cost move (%)','c',-15,15,0.5,5),
 fmts:{m0:v=>v+'%',cs:v=>v+'%',fl:v=>F.fmt(v,1)+'%',p:v=>(v>0?'+':'')+v+' bps',c:v=>(v>0?'+':'')+F.fmt(v,1)+'%'},
 x:[-300,300,'realised price',a=>(a>0?'+':'')+a+' bps'],z:[-15,15,'input cost',a=>(a>0?'+':'')+a+'%'],y:(v,lo,hi)=>[Math.min(lo,v.fl-2),Math.max(hi,v.fl+2)],yfmt:a=>a.toFixed(1)+'%',ylab:'CM2',nx:25,nz:25,
 f:(p,c,v)=>cm2(p,c,v),color:(p,c,y,v)=>y<v.fl?lerpc('#8C7A55','#D8C690',(y-v.fl+12)/12):lerpc('#7FB069','#2E6B4A',(y-v.fl)/12),
 plane:v=>v.fl,planeColor:'#3D7CC9',planeOp:.5,contourColor:'#0E1D45',cam:{r:24,theta:-.55,phi:.78,target:[0,1.6,0]},planeLabel:v=>'sea level: the '+F.fmt(v.fl,1)+'% floor',planeNote:'The CM2 the deal needs (a covenant, a return hurdle). Land above the sea passes; anything under water fails.',
 contour:v=>cont((p,c)=>cm2(p,c,v),[-300,300],[-15,15],v,v.fl),
 mark:v=>[v.p,v.c],sname:'CM2',markLabel:y=>'CM2 '+y.toFixed(1)+'%',
 hov:(p,c,y,v)=>`Price ${p>0?'+':''}${p} bps with inputs ${pct(c)} leaves CM2 at ${y.toFixed(1)}%.`,
 kpis:(v,s,my)=>{const need=(()=>{let lo=-2000,hi=4000;for(let k=0;k<50;k++){const m=(lo+hi)/2;if(cm2(m,v.c,v)<v.fl)lo=m;else hi=m;}return hi;})();
  return F.kpis([['CM2 at your case',my.toFixed(1)+'%',my>=v.fl?'good':'bad'],['Price move to hold the floor at inputs '+pct(v.c),(need>0?'+':'')+F.fmt(need)+' bps',need<=v.p?'good':'bad'],['Floor',F.fmt(v.fl,1)+'%']])+
  F.note('The two-way grid on the board, drawn as an island: every mix of price and input cost is ground, and the sea is the CM2 floor. The coastline is the cliff: the combinations that land exactly on the floor. Price has to climb faster than inputs to stay above it, and the cliff tilts more steeply the larger the cost share.');}});

/* 2. 8.3 unit economics: LTV / CAC over CAC × churn, against the 3× bar */
const ltvcac=(cac,c,v)=>{const cm=v.a*v.g/100-v.s;return cm>0?cm/(c/100)/cac:0;};
F.ltv_3d=root=>F.bars3d(root,{
 ctl:F.slider('ARPU a month ($)','a',100,3000,10,1000)+F.slider('Gross margin (%)','g',40,95,1,78)+F.slider('Cost to serve a month ($)','s',0,800,10,230)+F.slider('CAC ($)','cac',1000,40000,100,12000)+F.slider('Monthly churn (%)','c',0.3,5,0.1,1.5),
 fmts:{a:v=>U(v),g:v=>v+'%',s:v=>U(v),cac:v=>U(v),c:v=>F.fmt(v,1)+'%'},
 xs:[4000,8000,12000,16000,24000,32000,40000],zs:[0.5,1,1.5,2,3,4,5],xlab:'CAC',zlab:'monthly churn',xfmt:a=>U(a/1000,0)+'k',zfmt:a=>F.fmt(a,1)+'%',
 f:(cac,c,v)=>Math.min(12,ltvcac(cac,c,v)),y:()=>[0,12],yfmt:a=>a.toFixed(0)+'×',ylab:'LTV / CAC',cam:{r:25,theta:-.78,phi:.98,target:[0,2.4,0]},
 color:(y)=>y>=3?lerpc('#7FA7D6','#24386E',(y-3)/9):lerpc('#E8A598','#A33A2B',(3-y)/3),plane:()=>3,planeLabel:()=>'the 3× bar',planeColor:'#B8913A',planeOp:.28,
 mark:v=>[v.cac,v.c],markLabel:y=>'your case '+y.toFixed(1)+'×',
 hov:(cac,c,y)=>`${U(cac)} CAC at ${F.fmt(c,1)}% churn a month: LTV / CAC ${y.toFixed(1)}× (towers capped at 12×).`,
 kpis:(v,s,my)=>{const cm=v.a*v.g/100-v.s,maxCac=cm>0?cm/(v.c/100)/3:0;return F.kpis([['LTV / CAC',my.toFixed(1)+'×',my>=3?'good':'bad'],['Most CAC that still clears 3×',cm>0?U(maxCac):'none'],['CM2 a month',U(cm),cm>0?'':'bad']])+
  F.note('A city of towers, one for each mix of CAC and churn: blue towers rise through the gold 3× ceiling, red ones stop short. The skyline falls away fast towards high churn, because halving churn doubles lifetime value. The red square marks the tower nearest your case.');}});

/* 3. 6.4 elasticity: revenue change over price increase × elasticity, against zero */
const rch=(p,e)=>((1+p/100)*(1+e*p/100)-1)*100;
F.elast_3d=root=>F.surf3d(root,{
 ctl:F.slider('Price increase (%)','p',0,20,0.5,4)+F.slider('Own-price elasticity','e',-3,0,0.05,-0.6),
 fmts:{p:v=>'+'+F.fmt(v,1)+'%',e:v=>F.fmt(v,2)},
 x:[0,20,'price increase',a=>'+'+a+'%'],z:[-3,0,'elasticity',a=>F.fmt(a,1)],y:[-45,22],yfmt:a=>a.toFixed(0)+'%',ylab:'revenue change',nx:21,nz:25,
 f:(p,e)=>rch(p,e),color:(p,e,y)=>y>=0?lerpc('#5FA8A8','#1F5F63',y/20):lerpc('#E9B27A','#B8561E',-y/40),wire:true,surfOp:1,cam:{r:23,theta:.28,phi:1.22,target:[0,1.6,0]},planeColor:'#9AA3B5',planeOp:.15,contourColor:'#0E1D45',plane:()=>0,planeLabel:()=>'revenue flat',planeNote:'Above the plane the price rise pays; below it, lost volume costs more than the price brings in.',
 contour:v=>cont((p,e)=>rch(p,e),[0.5,20],[-3,0],v,0),
 mark:v=>[v.p,v.e],sname:'revenue change',markLabel:y=>'revenue '+pct(y),
 hov:(p,e,y)=>`A +${p}% price rise at elasticity ${F.fmt(e,2)} moves revenue ${pct(y)}.`,
 kpis:(v,s,my)=>F.kpis([['Revenue change',pct(my),my>=0?'good':'bad'],['Volume change',pct(v.e*v.p)],['Break-even elasticity at this rise',F.fmt(-1/(1+v.p/100),2)]])+
  F.note('Drawn as a net of threads, seen side-on, so the fold is visible: teal threads above the flat-revenue sheet, orange below. The ridge runs along inelastic demand (elasticity near 0), where bigger rises pay more. The red contour is break-even: roughly elasticity −1, drifting slightly past it as the rise gets bigger, because the price gain compounds on the volume that stays.')});

/* 4. 11.3 macro: CM2 change over GDP shock × pass-through, against zero */
const mac=(g,p,v)=>{const dv=v.b*g/100,dp=p/100*v.i/100*v.s/100,R1=100*(1+dv)*(1+dp),cost0=100*(1-v.m/100),infl=100*v.s/100*v.i/100*(1+dv),cm0=100-cost0,cm1=R1-cost0*(1+dv)-infl;return (cm1/cm0-1)*100;};
F.macro_3d=root=>F.surf3d(root,{
 ctl:F.slider('GDP shock (%)','g',-6,2,0.1,-2.5)+F.slider('Volume beta to GDP','b',0,4,0.1,1.8)+F.slider('Input-cost inflation (%)','i',0,15,0.5,6)+F.slider('Cost share of revenue (%)','s',20,80,1,50)+F.slider('Pass-through to price (%)','p',0,100,5,40)+F.slider('Starting CM2 margin (%)','m',5,50,1,25),
 fmts:{g:v=>F.fmt(v,1)+'%',b:v=>F.fmt(v,1)+'×',i:v=>F.fmt(v,1)+'%',s:v=>v+'%',p:v=>v+'%',m:v=>v+'%'},
 x:[-6,2,'GDP shock',a=>pct(a)],z:[0,100,'pass-through',a=>a+'%'],y:(v,lo,hi)=>[Math.min(lo,-2),Math.max(hi,2)],yfmt:a=>pct(a),ylab:'CM2 change',nx:25,nz:21,
 f:(g,p,v)=>mac(g,p,v),color:(g,p,y)=>y<0?lerpc('#9A8CC4','#4A3A7A',-y/30):lerpc('#F2D38A','#C9962A',y/15),cam:{r:24,theta:.78,phi:1.02,target:[0,2.2,0]},planeColor:'#FFFFFF',planeOp:.45,contourColor:'#C9962A',plane:()=>0,planeLabel:()=>'CM2 unchanged',planeNote:'Above the plane the target comes through the weather with CM2 intact or better.',
 contour:v=>cont((g,p)=>mac(g,p,v),[-6,2],[0,100],v,0),
 mark:v=>[v.g,v.p],sname:'CM2 change',markLabel:y=>'CM2 '+pct(y),
 hov:(g,p,y)=>`GDP ${pct(g)} with ${p}% pass-through: CM2 ${pct(y)}.`,
 kpis:(v,s,my)=>{let need=null;for(let p=0;p<=100;p+=1){if(mac(v.g,p,v)>=0){need=p;break;}}return F.kpis([['CM2 change',pct(my),my>=0?'good':'bad'],['Pass-through to hold CM2 at this shock',need===null?'not reachable':need+'%',need!==null&&need<=v.p?'good':'bad']])+
  F.note('Storm colours where CM2 falls, sun colours where it holds or rises. Two climates meet here: the depth of the recession (left is worse) and how much of the cost rain the target can pass on (back is more). The red contour is where CM2 holds exactly: a scenario lands on one side of it, and the gap is what pricing power has to cover.');}});

/* 5. 16.4 portfolio risk: combined Cash-VaR over correlation × risk 2, under the tilted plane of the simple sum */
const pv=(r,b,v)=>Math.sqrt(Math.max(0,v.a*v.a+b*b+2*r*v.a*b));
F.portvar_3d=root=>F.surf3d(root,{
 ctl:F.slider('Risk 1 Cash-VaR ($M)','a',0,20,0.5,8)+F.slider('Risk 2 Cash-VaR ($M)','b',0,20,0.5,6)+F.slider('Correlation ρ','r',-1,1,0.05,0.3),
 fmts:{a:v=>'$'+F.fmt(v,1)+'M',b:v=>'$'+F.fmt(v,1)+'M',r:v=>F.fmt(v,2)},
 x:[-1,1,'correlation ρ',a=>F.fmt(a,1)],z:[0,20,'risk 2 Cash-VaR',a=>'$'+a+'M'],y:(v)=>[0,v.a+20],yfmt:a=>'$'+a.toFixed(0)+'M',ylab:'combined Cash-VaR',nx:21,nz:21,
 f:(r,b,v)=>pv(r,b,v),color:(r,b,y,v)=>lerpc('#C9B8DD','#4B2E83',(v.a+b-y)/(v.a/1.5+1)),tilt:(r,b,v)=>v.a+b,tiltColor:'#7FC4E8',tiltOp:.32,cam:{r:25,theta:-1.12,phi:1.08,target:[0,2.4,0]},tiltLabel:'glass roof: the simple sum',tiltNote:'Adding standalone VaRs. The surface never rises above this plane: it touches it only at ρ = 1.',
 mark:v=>[v.r,v.b],sname:'combined Cash-VaR',markLabel:y=>'combined $'+y.toFixed(1)+'M',
 hov:(r,b,y,v)=>`At ρ ${F.fmt(r,2)} with risk 2 at $${b}M: combined $${y.toFixed(1)}M vs $${(v.a+b).toFixed(1)}M added up.`,
 kpis:(v,s,my)=>F.kpis([['Combined',`$${my.toFixed(1)}M`],['Sum of the two',`$${(v.a+v.b).toFixed(1)}M`],['Diversification',`$${(v.a+v.b-my).toFixed(1)}M`,v.a+v.b-my>0?'good':'']])+
  F.note('The glass roof is what you get by adding the two VaRs; the surface is the true combined risk. They meet only along the back edge, where correlation is 1. Everywhere else the surface sags below the plane, and the sag is the diversification benefit, deepest when the two risks are similar in size and move against each other.')});

/* 6. 12.4 rNPV: risk-adjusted value over the chance of finishing × annual cash flow, against zero */
const npvf=v=>{let n=0;for(let t=v.ly;t<=5;t++)n+=1/Math.pow(1+v.r/100,t);return n;};
F.rnpv_3d=root=>F.bars3d(root,{shape:'coin',
 ctl:F.slider('Gate 1 probability (%)','p1',10,100,5,80)+F.slider('Gate 2 probability (%)','p2',10,100,5,70)+F.slider('Gate 3 probability (%)','p3',10,100,5,80)+F.slider('Annual cash flow once launched ($M)','cf',0.5,20,0.5,6)+F.slider('Launch year','ly',1,4,1,2)+F.slider('Stage costs ($M)','sc',0,15,0.5,3)+F.slider('Discount rate (%)','r',5,25,1,12),
 fmts:{p1:v=>v+'%',p2:v=>v+'%',p3:v=>v+'%',cf:v=>'$'+F.fmt(v,1)+'M',ly:v=>'year '+v,sc:v=>'$'+F.fmt(v,1)+'M',r:v=>v+'%'},
 xs:[10,20,30,45,60,75,90],zs:[2,4,6,9,12,16,20],xlab:'chance of finishing',zlab:'annual cash flow',xfmt:a=>a+'%',zfmt:a=>'$'+a+'M',
 f:(P,cf,v)=>cf*npvf(v)*P/100-v.sc,yfmt:a=>(a<0?'−$':'$')+Math.abs(a).toFixed(0)+'M',ylab:'rNPV',cam:{r:25,theta:-.5,phi:1.04,target:[0,1.8,0]},
 color:(y)=>y>=0?lerpc('#E9C46A','#9C7A1E',y/40):lerpc('#E8A598','#A33A2B',-y/10),
 mark:v=>[v.p1*v.p2*v.p3/1e4,v.cf],markLabel:y=>'your case '+(y<0?'−$':'$')+Math.abs(y).toFixed(1)+'M',
 hov:(P,cf,y)=>`${P}% odds of finishing and $${cf}M a year: rNPV ${(y<0?'−$':'$')+Math.abs(y).toFixed(1)}M.`,
 kpis:(v,s,my)=>{const P=v.p1*v.p2*v.p3/1e4,need=v.sc/(v.cf*npvf(v))*100;return F.kpis([['Chance of finishing',P.toFixed(0)+'%',P>=70?'good':P>=30?'':'bad'],['rNPV',(my<0?'−$':'$')+Math.abs(my).toFixed(1)+'M',my>=0?'good':'bad'],['Odds needed at this cash flow',need<=100?need.toFixed(0)+'%':'above 100%']])+
  F.note('Stacks of coins, one for each mix of odds and prize: gold stacks stand on the floor where the initiative is worth its stage costs; red ones hang below it where it is not. The stage costs are paid either way, so the long-shot, small-prize corner is always under water. The red square marks the stack nearest your case.');}});
})();

/* CDD Playbook 13.3 working capital, in full: one Try-it per illustration, three 3D views, six metaphors.
   Numbers the playbook gives are used as given; everything else is marked illustrative in the widget's note. */
(function(){
const F=window.FINW,C=F.C,U=F.usd;
const Md=x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),2)+'M',f1=x=>F.fmt(x,1),M=x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),1)+'M',D=x=>F.fmt(x)+' d';
const chk=(id,label,on)=>`<label class="wl wchk"><span>${label}</span><div><input type="checkbox" id="${id}"${on?' checked':''}></div></label>`;
const rad=(name,label,opts,sel)=>`<label class="wl wrad"><span>${label}</span><div class="wradios">${opts.map(([v,l])=>`<label><input type="radio" name="${name}" value="${v}"${v===sel?' checked':''}> ${l}</label>`).join('')}</div></label>`;
const on=(root,id)=>{const x=root.querySelector('#'+id);return !!(x&&x.checked);};
const rv=(root,name,d)=>{const x=root.querySelector(`input[name=${name}]:checked`);return x?x.value:d;};
const bar=(x,y,w,h,c,v)=>F.r(x,y,w,h,c,3,1,v);
const hb=(rows,W,lw,fmt,mx)=>{mx=mx||Math.max(1e-9,...rows.map(r=>Math.abs(r[1])));let s='';rows.forEach(([l,v,c],i)=>{const y=8+i*34,w=Math.abs(v)/mx*W;s+=F.t(lw-8,y+18,l,11,C.NAVY,800,'end')+bar(lw,y+3,Math.max(w,1),22,c)+F.t(lw+w+6,y+19,fmt(v),11,C.NAVY,800);});return s;};
const mount=(root,ctl,fmts,draw)=>{const ui=F.mount(root,ctl,fmts,v=>draw(v,root));return ui;};

/* ---------- 1. oNWC perimeter: what is in, what is out ---------- */
F.w33_onwc=root=>mount(root,F.slider('Trade receivables ($M)','ar',0,150,1,48)+F.slider('Inventory ($M)','inv',0,150,1,34)+F.slider('Other operating assets ($M)','oa',0,40,1,6)+F.slider('Trade payables ($M)','ap',0,150,1,25)+F.slider('Other operating liabilities ($M)','ol',0,40,1,9)
 +F.slider('Cash on hand ($M)','cash',0,60,1,20)+F.slider('Short-term debt ($M)','debt',0,60,1,15)+F.slider('Current tax payable ($M)','tax',0,20,1,4)+F.slider('One-off receivable, e.g. an insurance claim ($M)','one',0,30,1,6)
 +chk('icash','Wrongly include cash',false)+chk('idebt','Wrongly include short-term debt',false)+chk('itax','Wrongly include current tax',false)+chk('ione','Wrongly include the one-off',false),
 {ar:U0,inv:U0,oa:U0,ap:U0,ol:U0,cash:U0,debt:U0,tax:U0,one:U0},(v,root)=>{
 const right=v.ar+v.inv+v.oa-v.ap-v.ol;let wrong=right;const adds=[];
 if(on(root,'icash')){wrong+=v.cash;adds.push(['+ cash',v.cash]);}if(on(root,'idebt')){wrong-=v.debt;adds.push(['− debt',-v.debt]);}if(on(root,'itax')){wrong-=v.tax;adds.push(['− tax',-v.tax]);}if(on(root,'ione')){wrong+=v.one;adds.push(['+ one-off',v.one]);}
 const mx=Math.max(v.ar+v.inv+v.oa+v.cash+v.one,v.ap+v.ol+v.debt+v.tax,1),S=220/mx;let s='';
 const stack=(x,parts,lab)=>{let y=236;parts.forEach(([l,a,c,out])=>{const h=a*S;if(h<=0)return;y-=h;s+=`<rect x="${x}" y="${y}" width="120" height="${h}" fill="${c}" ${out?'opacity=".35" stroke="#6E7380" stroke-dasharray="4 3"':''} rx="2"/>`+(h>13?F.t(x+60,y+h/2+4,l+' '+F.fmt(a),10,out?C.NAVY:'#fff',800,'middle'):'');});s+=F.t(x+60,254,lab,11,C.NAVY,800,'middle');};
 stack(40,[['receivables',v.ar,C.MID],['inventory',v.inv,C.GOLD],['other',v.oa,C.TEAL],['cash',on(root,'icash')?v.cash:0,'#9AA3B5',1],['one-off',on(root,'ione')?v.one:0,'#9AA3B5',1]],'operating assets');
 stack(200,[['payables',v.ap,C.NAVY],['other',v.ol,C.PLUM],['debt',on(root,'idebt')?v.debt:0,'#9AA3B5',1],['tax',on(root,'itax')?v.tax:0,'#9AA3B5',1]],'operating liabilities');
 s+=`<rect x="30" y="10" width="300" height="236" fill="none" stroke="${C.GOLD}" stroke-dasharray="6 4" rx="8"/>`+F.t(180,26,'the oNWC perimeter',10.5,C.GOLD,800,'middle');
 s+=F.t(360,90,'oNWC, done right',11,C.GREEN,800)+F.t(360,116,M(right),20,C.GREEN,900)+F.t(360,160,adds.length?'as wrongly computed':'nothing wrongly included',11,adds.length?C.RED:C.GREY,800)+(adds.length?F.t(360,186,M(wrong),20,C.RED,900)+F.t(360,208,(wrong>right?'overstated by ':'understated by ')+M(Math.abs(wrong-right)),11,C.RED,800):'');
 return F.kpis([['oNWC',M(right)],['Error from items outside the perimeter',adds.length?M(wrong-right):'none',adds.length?'bad':'good']])+F.svg(660,262,s)+F.note('Illustrative balances. Inside the dashed perimeter: trade receivables, inventory and other operating assets, less trade payables and other operating liabilities. Cash, short-term debt, current tax and one-offs stay outside: tick one to see the number it corrupts.');});
const U0=v=>'$'+F.fmt(v)+'M';

/* ---------- 2. data pack routing: one request, many steps ---------- */
const DP=['Trial balance','AR aging','AP aging','Inventory','Revenue / COGS','Contracts','SaaS billing','Project WIP','FX and tax','Seasonality'];
const ST=['Reconcile','Bridge','Receivables','Inventory','Payables','SaaS / usage','Projects','FX and tax','13-week cash','Model and terms'];
const USE=[[0,8],[0,4,1,2,3],[1,5],[3,4,9],[2,5,4],[6,5],[7,5],[8],[1,2,3,6,7,8,9],[0,1,2,3,4,8,9]];   /* our reading of which data each step uses */
F.w33_datapack=root=>mount(root,rad('dpm','Show',[['s','one step'],['f','one folder']],'s')+F.slider('Which (1–10)','dpi',1,10,1,3),{dpi:v=>v},(v,root)=>{
 const mode=rv(root,'dpm','s'),k=v.dpi-1;let s='';const fy=i=>20+i*26,sy=i=>20+i*26;
 const lit=(fi,si)=>mode==='s'?si===k&&USE[si].includes(fi):fi===k&&USE[si].includes(fi);
 USE.forEach((fs,si)=>fs.forEach(fi=>{const L=lit(fi,si);s+=`<path d="M180 ${fy(fi)+8} C300 ${fy(fi)+8} 340 ${sy(si)+8} 460 ${sy(si)+8}" fill="none" stroke="${L?C.GOLD:'#E3E6EE'}" stroke-width="${L?3:1.2}"/>`;}));
 DP.forEach((d,i)=>{const L=mode==='f'?i===k:USE[k].includes(i)&&mode==='s';s+=F.r(20,fy(i),160,18,L?C.GOLD:'#F4EEDF',4)+F.t(28,fy(i)+13,d,10.5,L?'#fff':C.NAVY,800);});
 ST.forEach((d,i)=>{const L=mode==='s'?i===k:USE[i].includes(k);s+=F.r(460,sy(i),170,18,L?C.MID:'#E6EBF6',4)+F.t(468,sy(i)+13,(i+1)+'. '+d,10.5,L?'#fff':C.NAVY,800);});
 const n=mode==='s'?USE[k].length:USE.filter(u=>u.includes(k)).length;
 return F.kpis([[mode==='s'?'Folders step '+(k+1)+' draws on':'Steps folder "'+DP[k]+'" feeds',String(n)]])+F.svg(660,290,s)+F.note('Left, the ten folders of the data pack; right, the ten steps. The links are our reading of which data each step uses. A folder that feeds many steps is why the playbook says: request once, reuse everywhere.');});

/* ---------- 3. days from balances, and the purchases vs COGS trap ---------- */
F.w33_days=root=>mount(root,F.slider('Credit sales ($M a year)','cs',50,1000,10,400)+F.slider('Average trade AR ($M)','ar',0,200,1,48)+F.slider('COGS ($M a year)','cogs',20,800,10,240)+F.slider('Average inventory ($M)','inv',0,200,1,34)+F.slider('Average trade AP ($M)','ap',0,200,1,25)+F.slider('Inventory build in the year ($M)','bld',-40,80,1,30)+F.slider('Deferred revenue ($M)','dr',0,200,1,0)
 +rad('dpb','DPO measured on',[['p','purchases (the playbook)'],['c','COGS']],'p'),{cs:U0,ar:U0,cogs:U0,inv:U0,ap:U0,bld:v=>(v<0?'−$':'+$')+Math.abs(v)+'M',dr:U0},(v,root)=>{
 const pur=v.cogs+v.bld,dso=v.ar/v.cs*365,dio=v.inv/v.cogs*365,dpoP=pur>0?v.ap/pur*365:0,dpoC=v.ap/v.cogs*365,dpo=rv(root,'dpb','p')==='p'?dpoP:dpoC,dcl=v.dr/v.cs*365,ccc=dso+dio-dpo;
 const rows=[['DSO',dso,C.MID],['DIO',dio,C.GOLD],['DPO',dpo,C.TEAL],['DCL',dcl,C.PLUM],['Net CCC',ccc-dcl,ccc-dcl>0?C.RED:C.GREEN]];
 const s=hb(rows,380,90,x=>F.fmt(x,1)+' days',Math.max(180,...rows.map(r=>Math.abs(r[1]))));
 const gap=dpoC-dpoP;
 return F.kpis([['Purchases',U0(Math.round(pur))],['DPO on purchases',f1(dpoP)+' d'],['DPO on COGS',f1(dpoC)+' d',Math.abs(gap)>3?'bad':'']])+F.svg(660,180,s)+F.note(`Purchases = COGS + the inventory build. With a ${v.bld>=0?'build':'drawdown'} of $${Math.abs(v.bld)}M, DPO on COGS reads ${F.fmt(Math.abs(gap),1)} days ${gap>0?'longer':'shorter'} than DPO on purchases: that gap is the "absorption noise" the playbook avoids by using purchases. Illustrative balances.`);});

/* ---------- 4. early-pay discounts: take it or not ---------- */
const aprP=(d,ds)=>ds>0?d/(ds/365):0;                     /* the playbook's form: discount % ÷ (days saved / 365) */
const aprX=(d,ds)=>ds>0?d/(100-d)*365/ds*100:0;          /* exact: the discount is earned on the net amount paid */
F.w33_earlypay=root=>mount(root,F.slider('Discount offered (%)','d',0.25,4,0.25,2)+F.slider('Pay within (days) to earn it','dd',0,30,1,10)+F.slider('Otherwise due in (days)','nd',15,120,1,30)+F.slider('Your cost of capital (%)','k',2,30,0.5,12)+F.slider('Annual purchases from this supplier ($M)','pu',1,200,1,40),
 {d:v=>F.fmt(v,2)+'%',dd:v=>v+' d',nd:v=>v+' d',k:v=>F.fmt(v,1)+'%',pu:U0},v=>{
 const ds=Math.max(0,v.nd-v.dd),a=aprP(v.d,ds),ax=aprX(v.d,ds),take=a>v.k,save=v.pu*v.d/100,cash=v.pu/365*ds;
 /* the decision map: discount (y) × days saved (x), shaded where the APR beats the cost of capital */
 const ax_=F.axes(60,10,520,210,5,90,0.25,4,{xl:'days saved by paying early',yl:'discount %',xticks:6,yticks:5,xfmt:x=>F.fmt(x),yfmt:x=>F.fmt(x,1)+'%'});let s='';
 for(let i=0;i<34;i++)for(let j=0;j<30;j++){const x=5+i*85/34,y=.25+j*3.75/30,ok=aprP(y+3.75/60,x+85/68)>v.k;s+=`<rect x="${ax_.X(x).toFixed(1)}" y="${ax_.Y(y+3.75/30).toFixed(1)}" width="${(520/34+.6).toFixed(1)}" height="${(210/30+.6).toFixed(1)}" fill="${ok?'#DDEFE3':'#F8E4E0'}"/>`;}
 const bnd=[];for(let x=5;x<=90;x+=1){const y=v.k*x/365;if(y>=.25&&y<=4)bnd.push([ax_.X(x),ax_.Y(y)]);}
 s+=ax_.body+(bnd.length>1?F.line(bnd,C.NAVY,2.5,'6 4'):'')+F.t(ax_.X(70),ax_.Y(Math.min(3.7,v.k*70/365))-8,'APR = '+F.fmt(v.k,1)+'%',10.5,C.NAVY,800,'middle');
 if(ds>=5&&ds<=90)s+=F.r(ax_.X(ds)-6,ax_.Y(v.d)-6,12,12,take?C.GREEN:C.RED,6)+F.t(ax_.X(ds)+10,ax_.Y(v.d)-8,'this offer',10.5,take?C.GREEN:C.RED,800);
 s+=F.t(ax_.X(20),ax_.Y(3.6),'take it: the discount pays more than your money costs',10.5,C.GREEN,800)+F.t(ax_.X(48),ax_.Y(.5),'skip it: keep the cash',10.5,C.RED,800);
 return F.kpis([['Early-pay APR',ds?F.fmt(a,1)+'%':'no days saved',take?'good':'bad'],['Exact APR (on net paid)',ds?F.fmt(ax,1)+'%':'—'],['Decision',ds?(take?'take the discount':'pay on the due date'):'no trade-off',take?'good':'bad'],['Saved a year',U(save*1e6/1e6,1)+'M'],['Cash paid earlier',M(cash)]])
  +F.svg(600,250,s)+F.note('The playbook\'s rule: early-pay APR ≈ discount % ÷ (days saved ÷ 365). The exact figure divides by the amount actually paid, (100 − discount)%, so it is slightly higher. Shaded green where the APR beats your cost of capital.');});

/* ---------- 5. growth × cash cycle: the cash growth needs ---------- */
const need=(rev,g,ccc)=>rev*g/100*ccc/365;
F.w33_wcgrowth=root=>mount(root,F.slider('Revenue today ($M)','rev',20,2000,10,400)+F.slider('Revenue growth next year (%)','g',0,60,1,20)+F.slider('Net cash conversion cycle (days)','ccc',-60,150,1,65)+F.slider('Liquidity available: cash + undrawn ABL ($M)','liq',0,200,1,12),
 {rev:U0,g:v=>v+'%',ccc:v=>v+' d',liq:U0},v=>{
 const n=need(v.rev,v.g,v.ccc),hd=v.liq-n;
 const ax=F.axes(60,10,520,200,0,60,Math.min(0,need(v.rev,60,-60)),Math.max(v.liq*1.2,need(v.rev,60,150)*.6,1),{xl:'revenue growth (%)',yl:'cash growth needs ($M)',xticks:6,yticks:4,xfmt:x=>x+'%',yfmt:x=>'$'+F.fmt(x)+'M'});
 let s=ax.body;[[30,'#9FB3D9'],[60,'#7F93BD'],[90,'#4A5674'],[v.ccc,C.RED]].forEach(([c,col],i)=>{const pts=[];for(let g=0;g<=60;g+=2)pts.push([ax.X(g),ax.Y(need(v.rev,g,c))]);s+=F.line(pts,col,i===3?3:1.6,i===3?'':'4 3')+F.t(ax.X(60)+4,ax.Y(need(v.rev,60,c))+4,i===3?'your CCC '+c+' d':c+' d',10,col,800);});
 s+=`<line x1="${ax.X(0)}" y1="${ax.Y(v.liq)}" x2="${ax.X(60)}" y2="${ax.Y(v.liq)}" stroke="${C.GOLD}" stroke-width="2.5"/>`+F.t(ax.X(1),ax.Y(v.liq)-6,'liquidity $'+F.fmt(v.liq)+'M',10.5,C.GOLD,800);
 s+=F.r(ax.X(v.g)-5,ax.Y(n)-5,10,10,hd>=0?C.GREEN:C.RED,5);
 const gmax=v.ccc>0?v.liq/(v.rev*v.ccc/365)*100:Infinity;
 return F.kpis([['Cash this growth ties up',M(n),n>v.liq?'bad':''],['Headroom',M(hd),hd>=0?'good':'bad'],['Fastest growth liquidity can fund',isFinite(gmax)?F.fmt(gmax,1)+'%':'any: customers fund it',isFinite(gmax)&&gmax<v.g?'bad':'good']])+F.svg(660,240,s)
  +F.note('Each extra dollar of revenue ties up CCC ÷ 365 of a dollar in working capital, so growth costs cash: revenue × growth × CCC ÷ 365. A negative cycle (prepaid customers) turns growth into a source of cash. Our arithmetic on the playbook\'s point that working capital decides how fast growth can be funded without outside capital; numbers illustrative.');});

/* ---------- 6. receivables: from invoice to bank ---------- */
const arCalc=v=>{const inv=v.sales,ded=inv*v.ded/100,rec=ded*v.rcv/100,res=inv*v.res/100,bd=inv*v.bd/100,fc=inv*v.fs/100*v.fc/100;return {inv,ded,rec,res,bd,fc,col:inv-ded+rec-res-bd-fc,slip:inv/365*v.slip};};
F.w33_ar=root=>mount(root,F.slider('Invoiced sales ($M a year)','sales',10,1000,10,400)+F.slider('Deductions taken by customers (% of sales)','ded',0,10,0.1,3)+F.slider('Deductions won back on dispute (%)','rcv',0,100,5,40)+F.slider('Processor reserve held (% of sales)','res',0,5,0.1,1.5)+F.slider('Bad debt (% of sales)','bd',0,5,0.1,0.5)+F.slider('Share of receivables factored (%)','fs',0,100,5,20)+F.slider('Factoring cost (% of amount)','fc',0,5,0.1,1.5)+F.slider('Paid-days slip past terms (days)','slip',0,30,1,7),
 {sales:U0,ded:v=>F.fmt(v,1)+'%',rcv:v=>v+'%',res:v=>F.fmt(v,1)+'%',bd:v=>F.fmt(v,1)+'%',fs:v=>v+'%',fc:v=>F.fmt(v,1)+'%',slip:v=>v+' d'},v=>{
 const a=arCalc(v);const items=[{l:'Invoiced',v:a.inv,total:true,c:C.MID},{l:'deductions',v:-a.ded,c:C.RED},{l:'won back',v:a.rec,c:C.GREEN},{l:'reserve held',v:-a.res,c:C.GOLD},{l:'bad debt',v:-a.bd,c:C.RED},{l:'factoring cost',v:-a.fc,c:C.PLUM},{l:'Collected',total:true,c:C.NAVY}];
 return F.kpis([['Collected of invoiced',F.fmt(a.col/a.inv*100,1)+'%'],['Leaked a year',M(a.inv-a.col)],['Cash tied up by the slip',M(a.slip),v.slip>0?'bad':'good']])+F.svg(660,250,F.bridge(10,10,640,230,items,{fmt:M}))
  +F.note('From invoice to bank, in dollars a year: deductions customers take (less what disputes win back), processor reserves held back, bad debt and the cost of factoring. The slip is separate: paying 7 days late leaks nothing but parks a week of sales in receivables. Illustrative rates.');});

/* ---------- 7. inventory: age, reserves, weeks of supply ---------- */
const AGE=['0–90 d','90–180 d','180–360 d','360 d +'];
const invCalc=v=>{const tot=v.stock,sh=[100-v.s90-v.s180-v.s360,v.s90,v.s180,v.s360].map(x=>Math.max(0,x)/100),amt=sh.map(x=>x*tot),rp=[0,v.r90,v.r180,v.r360].map(x=>x/100),res=amt.reduce((q,a,i)=>q+a*rp[i],0);return {amt,res,slow:(sh[1]+sh[2]+sh[3])*100,wos:v.demand>0?tot/v.demand:0};};
F.w33_inv=root=>mount(root,F.slider('Inventory at cost ($M)','stock',1,300,1,34)+F.slider('Cost of goods used a week ($M)','demand',0.1,20,0.1,4.6)+F.slider('Share aged 90–180 days (%)','s90',0,60,1,14)+F.slider('Share aged 180–360 days (%)','s180',0,40,1,7)+F.slider('Share older than 360 days (%)','s360',0,30,1,4)
 +F.slider('Reserve on 90–180 days (%)','r90',0,50,5,10)+F.slider('Reserve on 180–360 days (%)','r180',0,100,5,50)+F.slider('Reserve on 360 days + (%)','r360',0,100,5,100),
 {stock:U0,demand:v=>'$'+F.fmt(v,1)+'M',s90:v=>v+'%',s180:v=>v+'%',s360:v=>v+'%',r90:v=>v+'%',r180:v=>v+'%',r360:v=>v+'%'},v=>{
 const a=invCalc(v),mx=Math.max(...a.amt,1);let s='';const cols=['#A8C8B4','#E9D49A','#E2B4AA','#A33A2B'];
 a.amt.forEach((x,i)=>{const h=x/mx*150,X=60+i*140;s+=F.r(X,180-h,90,h,cols[i],4)+F.t(X+45,174-h,'$'+F.fmt(x,1)+'M',11,C.NAVY,800,'middle')+F.t(X+45,198,AGE[i],10.5,C.NAVY,800,'middle');
  const rp=[0,v.r90,v.r180,v.r360][i];if(rp>0){const rh=h*rp/100;s+=`<rect x="${X}" y="${180-h}" width="90" height="${rh}" fill="none" stroke="${C.RED}" stroke-width="2" stroke-dasharray="4 3"/>`+F.t(X+45,214,rp+'% reserved',9.5,C.RED,700,'middle');}});
 return F.kpis([['Weeks of supply',F.fmt(a.wos,1)],['Slow-moving share (over 90 days)',F.fmt(a.slow,0)+'%',a.slow>25?'bad':''],['E&O reserve the ladder needs',M(a.res)]])+F.svg(660,224,s)
  +F.note('The slow-moving ladder: stock by age, with the reserve each rung needs drawn dashed inside it. The playbook asks for slow-moving shares at 90, 180 and 360 days and a reserve policy tested against reality; the shares and reserve rates here are illustrative.');});

/* ---------- 8. payables: paid-days against terms ---------- */
F.w33_ap=root=>mount(root,F.slider('Purchases ($M a year)','pu',10,1000,10,270)+F.slider('Contracted terms (days)','ct',0,120,1,45)+F.slider('Actually paid after (days)','pd',0,150,1,52)+F.slider('Share paid early for a discount (%)','ep',0,100,5,10)+F.slider('Early-pay discount (%)','dk',0,4,0.25,2)+F.slider('Days early when taking it','de',0,60,1,20),
 {pu:U0,ct:v=>v+' d',pd:v=>v+' d',ep:v=>v+'%',dk:v=>F.fmt(v,2)+'%',de:v=>v+' d'},v=>{
 const dpo=(1-v.ep/100)*v.pd+v.ep/100*Math.max(0,v.pd-v.de),cash=v.pu/365*dpo,stretch=v.pd-v.ct,disc=v.pu*v.ep/100*v.dk/100;
 let s='';const X=d=>80+d/150*520;[['contract',v.ct,C.NAVY],['paid',v.pd,stretch>0?C.RED:C.GREEN]].forEach(([l,d,c],i)=>{});
 s+=`<line x1="${X(0)}" y1="60" x2="${X(150)}" y2="60" stroke="#E3E6EE" stroke-width="10" stroke-linecap="round"/>`+`<line x1="${X(Math.min(v.ct,v.pd))}" y1="60" x2="${X(Math.max(v.ct,v.pd))}" y2="60" stroke="${stretch>0?C.RED:C.GREEN}" stroke-width="10"/>`
  +F.r(X(v.ct)-7,53,14,14,C.NAVY,7)+F.t(X(v.ct),44,'contract '+v.ct+' d',10.5,C.NAVY,800,'middle')+F.r(X(v.pd)-7,53,14,14,stretch>0?C.RED:C.GREEN,7)+F.t(X(v.pd),92,'paid '+v.pd+' d',10.5,stretch>0?C.RED:C.GREEN,800,'middle');
 for(let d=0;d<=150;d+=30)s+=F.t(X(d),118,'day '+d,9.5,C.GREY,600,'middle');
 return F.kpis([['DPO',F.fmt(dpo,1)+' d'],['Cash the suppliers carry',M(cash)],['Paying '+F.sgn(stretch,'late','early','on time'),stretch?Math.abs(stretch)+' d':'—',stretch>0?'bad':'good'],['Discounts earned a year',M(disc)]])+F.svg(660,130,s)
  +F.note(stretch>0?`Paying ${stretch} days past terms holds ${M(v.pu/365*stretch)} more cash, but it is borrowed goodwill: the playbook flags paid-days slippage with top vendors as a red flag (penalties, allocation risk). Illustrative.`:'Paying within terms: the cash suppliers carry is the credit they agreed to give. Illustrative.');});

/* ---------- 9. the cycle by business model ---------- */
const MODELS={retail:['Retail / CPG','Deductions held in dispute (days)',[70,40,50,0],(v,x)=>[70,40+x,50,0],12],mkt:['Marketplace / DTC','Processor reserve holdback (days)',[35,5,40,0],(v,x)=>[35,5+x,40,0],14],
 saas:['SaaS / usage','Share of customers prepaying annually (%)',[0,30,30,0],(v,x)=>[0,30,30,x/100*180],60],hw:['Hardware + service','Weeks of spares and field stock',[60,50,45,0],(v,x)=>[60+x*7,50,45,0],8],
 proj:['Construction / projects','Retention held to completion (% of billings)',[15,60,40,0],(v,x)=>[15,60+x/100*365*.5,40,0],5],hc:['Healthcare','Claims denied first time (%)',[20,45,35,0],(v,x)=>[20,45+x*1.5,35,0],10]};
F.w33_models=root=>mount(root,rad('bm','Business model',Object.entries(MODELS).map(([k,m])=>[k,m[0]]),'retail')+F.slider('The model\'s own lever (see label above the chart)','lx',0,100,1,30)+F.slider('Revenue ($M)','rev',10,2000,10,400),{lx:v=>v,rev:U0},(v,root)=>{
 const k=rv(root,'bm','retail'),m=MODELS[k],[dio,dso,dpo,dcl]=m[3](v,v.lx),ccc=dio+dso-dpo-dcl,mx=Math.max(200,dio+dso,dpo+dcl)*1.05,X=t=>90+t/mx*540;let s='';
 const seg=(a,b,y,c,l)=>b>a?F.r(X(a),y,X(b)-X(a),20,c,4)+(X(b)-X(a)>56?F.t((X(a)+X(b))/2,y+14,l,10,'#fff',800,'middle'):''):'';
 s+=F.t(80,24,'goods',10.5,C.NAVY,700,'end')+F.t(80,54,'funding',10.5,C.NAVY,700,'end')+seg(0,dio,10,C.GOLD,'DIO '+F.fmt(dio))+seg(dio,dio+dso,10,C.MID,'DSO '+F.fmt(dso))+seg(0,dpo,40,C.TEAL,'DPO '+dpo)+seg(dpo,dpo+dcl,40,C.PLUM,'DCL '+F.fmt(dcl));
 const a=dpo+dcl,b=dio+dso;s+=a<b?seg(a,b,70,C.RED,'CCC '+F.fmt(ccc)+' d'):seg(b,a,70,C.GREEN,'customers fund '+F.fmt(-ccc)+' d');
 return F.kpis([['Model',m[0]],['Lever',m[1]+': '+v.lx],['Net CCC',F.fmt(ccc)+' days',ccc<0?'good':''],['Cash tied up',M(v.rev/365*ccc),ccc<0?'good':'']])+F.svg(660,104,s)
  +F.note('Each model\'s cycle with the leg the playbook says dominates it moved by the slider: retail deductions, marketplace reserves, SaaS prepayment (contract liabilities), hardware spares, project retentions, healthcare denials. Starting days are illustrative.');});

/* ---------- 10. the iceberg: the small lines below the waterline ---------- */
F.w33_iceberg=root=>mount(root,F.slider('Trade receivables ($M)','ar',0,150,1,48)+F.slider('Inventory ($M)','inv',0,150,1,34)+F.slider('Trade payables ($M)','ap',0,150,1,25)+F.slider('VAT / GST receivable ($M)','vat',0,30,0.5,4)+F.slider('Processor and warranty reserves ($M)','res',0,30,0.5,5)+F.slider('Project retentions ($M)','ret',0,30,0.5,3)+F.slider('Trade-spend accruals ($M, a liability)','ts',0,30,0.5,6)+F.slider('Deferred revenue ($M, a liability)','dr',0,80,1,10),
 {ar:U0,inv:U0,ap:U0,vat:U0,res:U0,ret:U0,ts:U0,dr:U0},v=>{
 const top=v.ar+v.inv-v.ap,below=v.vat+v.res+v.ret-v.ts-v.dr,tot=top+below;let s='';
 const W=x=>Math.sqrt(Math.max(0,Math.abs(x)))*22+40;
 s+=`<rect x="0" y="120" width="660" height="140" fill="#D9E8F5"/>`+F.t(650,114,'waterline: what the headline days show',10,C.MID,700,'end');
 s+=`<path d="M${330-W(top)/2} 120 L${330-W(top)/3} ${120-Math.min(100,20+top)} L${330+W(top)/4} ${120-Math.min(90,10+top*.8)} L${330+W(top)/2} 120 Z" fill="#fff" stroke="#9AB0D6"/>`+F.t(330,108,'AR + inventory − AP = '+M(top),11,C.NAVY,800,'middle');
 const bl=[['VAT',v.vat],['reserves',v.res],['retentions',v.ret],['trade spend',-v.ts],['deferred rev.',-v.dr]];let x=110;
 bl.forEach(([l,a])=>{const w=Math.max(30,Math.abs(a)*7);s+=F.r(x,140,w,Math.max(14,Math.abs(a)*5),a>=0?'#EDF2F8':'#F8E4E0',4)+F.t(x+w/2,140+Math.max(14,Math.abs(a)*5)+14,l+' '+M(a),9.5,a>=0?C.NAVY:C.RED,800,'middle');x+=w+14;});
 return F.kpis([['Above the waterline',M(top)],['Below it',M(below),Math.abs(below)>.15*Math.abs(top)?'bad':''],['oNWC',M(tot)],['Share hidden below',F.fmt(Math.abs(below)/Math.max(1,Math.abs(tot))*100,0)+'%']])+F.svg(660,260,s)
  +F.note('The headline days only see the tip. VAT and customs receivables, reserves and retentions add to working capital; trade-spend accruals and deferred revenue are liabilities that subtract. The playbook lists each as an "other operating current item" to test. Illustrative balances.');});

/* ---------- 11. triangulations: two lines, one hidden story ---------- */
const TRI={dso:['Cohort DSO (tail)','Headline DSO','deductions are masking slippage'],res:['Processor reserve %','Chargeback rate','a policy change, not behaviour'],dio:['Inventory','Backorders','a location or accuracy problem, not the level'],
 dpo:['Input-cost index','DPO','supplier power is shifting'],ret:['Return rate','Cost to serve','fix returns before chasing AR']};
F.w33_triang=root=>mount(root,rad('tr','Pair',Object.entries(TRI).map(([k,t])=>[k,t[0]+' vs '+t[1]]),'dso')+F.slider('Strength of the hidden trend','hs',0,10,0.5,6),{hs:v=>F.fmt(v,1)},(v,root)=>{
 const k=rv(root,'tr','dso'),t=TRI[k],n=12,ax=F.axes(60,10,540,180,0,n-1,0,100,{xl:'month',yl:'index',xticks:6,yticks:4,xfmt:x=>'M'+(x+1),yfmt:x=>F.fmt(x)});
 const A=[],B=[];for(let i=0;i<n;i++){const h=v.hs*i/(n-1)*6;let a=50,b=50;if(k==='dso'){a=50+h;b=50+Math.sin(i)*1.5;}else if(k==='res'){a=40+h;b=45+Math.sin(i*1.3)*1.5;}else if(k==='dio'){a=45+h;b=40+h*.9;}else if(k==='dpo'){a=40+h;b=60-h*.7;}else{a=35+h;b=45+h*.8;}A.push([ax.X(i),ax.Y(Math.min(99,a))]);B.push([ax.X(i),ax.Y(Math.max(1,b))]);}
 const s=ax.body+F.line(A,C.RED,3)+F.line(B,C.MID,3,'6 4')+F.t(A[n-1][0]+4,A[n-1][1],t[0],10.5,C.RED,800)+F.t(B[n-1][0]+4,B[n-1][1]+12,t[1],10.5,C.MID,800);
 const seen=v.hs>=2;
 return F.kpis([['Gap at month 12',F.fmt(Math.abs((A[n-1][1]-B[n-1][1])/180*100),0)+' pts'],['Reading',seen?t[2]:'no divergence yet',seen?'bad':'good']])+F.svg(660,220,s)+F.note('One number alone can look fine; side by side, their divergence is the finding. Shapes illustrative; the readings are the playbook\'s.');});

/* ---------- 12. early warnings: when does the lamp light? ---------- */
const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
F.w33_ews=root=>mount(root,F.slider('Starting level (e.g. % AR over 60 days)','l0',0,30,0.5,8)+F.slider('Drift a week','dr',-0.5,2,0.05,0.4)+F.slider('Week-to-week noise','nz',0,4,0.1,1)+F.slider('Alarm threshold','th',5,40,0.5,14),
 {l0:v=>F.fmt(v,1),dr:v=>F.fmt(v,2),nz:v=>F.fmt(v,1),th:v=>F.fmt(v,1)},v=>{
 const r=rng(7),n=26,pts=[];let x=v.l0,hit=null,falses=0;for(let w=0;w<n;w++){const y=v.l0+v.dr*w+(r()-.5)*2*v.nz;pts.push(y);if(y>=v.th&&hit===null){hit=w;if(v.dr*w+v.l0<v.th)falses=1;}}
 const mx=Math.max(v.th*1.2,...pts),ax=F.axes(60,10,540,180,0,n-1,0,mx,{xl:'week',yl:'indicator',xticks:6,yticks:4,xfmt:x=>'W'+(x+1),yfmt:x=>F.fmt(x)});
 let s=ax.body+`<line x1="${ax.X(0)}" y1="${ax.Y(v.th)}" x2="${ax.X(n-1)}" y2="${ax.Y(v.th)}" stroke="${C.RED}" stroke-dasharray="6 4" stroke-width="2"/>`+F.t(ax.X(0)+4,ax.Y(v.th)-6,'threshold',10.5,C.RED,800)+F.line(pts.map((y,i)=>[ax.X(i),ax.Y(Math.max(0,y))]),C.MID,2.5);
 if(hit!==null)s+=`<circle cx="${ax.X(hit)}" cy="${ax.Y(pts[hit])}" r="9" fill="${C.RED}" stroke="#fff" stroke-width="2"/>`;
 return F.kpis([['Lamp lights',hit===null?'not in 26 weeks':'week '+(hit+1),hit===null?'':'bad'],['Kind of alarm',hit===null?'—':falses?'noise tripped it early':'the trend crossed it']])+F.svg(660,220,s)
  +F.note('A lower threshold warns earlier but trips on noise; a higher one is quieter but later. The playbook lists the indicators to watch weekly or monthly; the levels here are illustrative.');});

/* ---------- 13. red flags: the cost of waiting ---------- */
const RF={ded:['Retail deductions explode',(s,R)=>R*s/100,'deductions as % of revenue'],res:['Processor reserves jump',(s,R)=>R*s/100,'reserve as % of GMV'],
 acc:['Inventory accuracy below 97%',(s,R)=>R*.08*(97-s)/97*3,'count accuracy (%)'],pay:['Paid-days slip with top vendors',(s,R)=>R*.6/365*s*.5,'days of slippage'],ret:['Retentions and WIP swell',(s,R)=>R*.3*s/100,'retention % of project billings']};
F.w33_redflag=root=>mount(root,rad('rf','Red flag',Object.entries(RF).map(([k,r])=>[k,r[0]]),'ded')+F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('Severity (the flag\'s own measure)','sv',0,20,0.5,6)+F.slider('Weeks before the response starts','wk',0,26,1,8)+F.slider('Share of the hit the response stops (%)','eff',0,100,5,70),
 {R:U0,sv:v=>F.fmt(v,1),wk:v=>v+' w',eff:v=>v+'%'},(v,root)=>{
 const k=rv(root,'rf','ded'),r=RF[k],sev=k==='acc'?97-v.sv*.5:v.sv,hit=r[1](sev,v.R),stop=hit*v.eff/100,wait=hit*Math.min(1,v.wk/26),net=hit-stop*(1-Math.min(1,v.wk/26));
 const rows=[['cash at risk, no response',hit,C.RED],['with the response at week '+v.wk,net,net<hit*.5?C.GREEN:C.GOLD]];
 return F.kpis([['Flag',r[0]],['Measure',r[2]+': '+F.fmt(sev,1)],['Saved by responding',M(hit-net),'good']])+F.svg(660,90,hb(rows,330,220,M,Math.max(1,hit)))
  +F.note('The playbook pairs each flag with an immediate response (deductions war room, wider cash ranges, SKU freeze and integrity sprint, SCF or early-pay, tighter milestones). Waiting erodes what the response can save. Our illustrative sizing, not the playbook\'s.');});

/* ---------- 14. levers: what each day is worth ---------- */
F.w33_levers=root=>mount(root,F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('COGS ($M)','cg',5,1500,5,240)+F.slider('Purchases ($M)','pu',5,1500,5,270)+F.slider('DSO cut (days)','a',0,30,1,5)+F.slider('DIO cut (days)','b',0,60,1,10)+F.slider('DPO extension, within terms (days)','c',0,30,1,5)+F.slider('Prepay share raised (points, SaaS)','p',0,50,1,0)+F.slider('Retentions released ($M)','rr',0,40,1,0),
 {R:U0,cg:U0,pu:U0,a:v=>v+' d',b:v=>v+' d',c:v=>v+' d',p:v=>v+' pts',rr:U0},v=>{
 const rows=[['AR and collections',v.R/365*v.a,C.MID],['Inventory',v.cg/365*v.b,C.GOLD],['Payables',v.pu/365*v.c,C.TEAL],['SaaS prepay',v.R*v.p/100*.5,C.PLUM],['Projects: retentions',v.rr,C.GREEN]],tot=rows.reduce((q,r)=>q+r[1],0);
 return F.kpis([['Cash released',M(tot),tot>0?'good':''],['A day of DSO is worth',M(v.R/365)],['A day of DIO is worth',M(v.cg/365)]])+F.svg(660,190,hb(rows,300,170,M,Math.max(1,...rows.map(r=>r[1]))))
  +F.note('Each lever turns days into dollars: revenue ÷ 365 per day of DSO, COGS ÷ 365 per day of DIO, purchases ÷ 365 per day of DPO. Prepay assumes half a year of revenue collected up front per point of share moved. Illustrative.');});

/* ---------- 15. the 13-week cash view ---------- */
F.w33_13wk=root=>mount(root,F.slider('Opening cash ($M)','oc',0,100,1,25)+F.slider('Receipts a week ($M)','rc',1,50,0.5,8)+F.slider('Payments a week ($M)','py',1,50,0.5,8.2)+F.slider('Week a big customer pays late','lw',1,13,1,6)+F.slider('Amount held back that week ($M)','lh',0,30,1,10)+F.slider('Weeks until it arrives','la',1,8,1,3)+F.slider('Minimum cash buffer ($M)','mb',0,40,1,10),
 {oc:U0,rc:v=>'$'+F.fmt(v,1)+'M',py:v=>'$'+F.fmt(v,1)+'M',lw:v=>'week '+v,lh:U0,la:v=>v+' w',mb:U0},v=>{
 let c=v.oc,pts=[[0,c]],low=c,lowW=0,brk=null;for(let w=1;w<=13;w++){let r=v.rc;if(w===v.lw)r-=v.lh;if(w===v.lw+v.la)r+=v.lh;c+=r-v.py;pts.push([w,c]);if(c<low){low=c;lowW=w;}if(c<v.mb&&brk===null)brk=w;}
 const ax=F.axes(60,10,540,190,0,13,Math.min(0,low*1.1),Math.max(v.oc,...pts.map(p=>p[1]))*1.15,{xl:'week',yl:'cash ($M)',xticks:13,yticks:4,xfmt:x=>'W'+x,yfmt:x=>'$'+F.fmt(x)+'M'});
 let s=ax.body+`<line x1="${ax.X(0)}" y1="${ax.Y(v.mb)}" x2="${ax.X(13)}" y2="${ax.Y(v.mb)}" stroke="${C.RED}" stroke-dasharray="6 4" stroke-width="2"/>`+F.t(ax.X(13),ax.Y(v.mb)-6,'buffer',10.5,C.RED,800,'end')+F.line(pts.map(([w,y])=>[ax.X(w),ax.Y(y)]),C.NAVY,3);
 pts.forEach(([w,y])=>{s+=`<circle cx="${ax.X(w)}" cy="${ax.Y(y)}" r="${w&&w%1===0?3.5:0}" fill="${y<v.mb?C.RED:C.NAVY}"/>`;});
 return F.kpis([['Lowest point',M(low)+' in week '+lowW,low<v.mb?'bad':'good'],['Buffer breached',brk?'week '+brk:'never',brk?'bad':'good']])+F.svg(660,230,s)
  +F.note('The weekly stand-up reads exactly this line: receipts against plan, payouts, critical payments and the variance to the 13-week forecast. A late customer shows up weeks before month-end does. Illustrative.');});

/* ---------- 16. the Working Capital Canvas, filled ---------- */
F.w33_canvas=root=>mount(root,F.slider('Segment revenue ($M)','R',10,1000,10,180)+F.slider('DSO','dso',0,120,1,52)+F.slider('DIO','dio',0,150,1,48)+F.slider('DPO','dpo',0,120,1,41)+F.slider('DCL','dcl',0,180,1,0)+F.slider('Top-5 customers\' share of AR (%)','tc',0,100,1,38)+F.slider('Confidence','cf',1,3,1,2),
 {R:U0,dso:D,dio:D,dpo:D,dcl:D,tc:v=>v+'%',cf:v=>['','low','medium','high'][v]},v=>{
 const ccc=v.dso+v.dio-v.dpo-v.dcl,onwc=v.R/365*ccc;let s=F.r(10,6,640,300,'#fff',8)+`<rect x="10" y="6" width="640" height="300" rx="8" fill="none" stroke="#C9CED9"/>`+F.r(10,6,640,34,C.NAVY,8)+F.t(26,28,'WORKING CAPITAL CANVAS · one segment',12,'#fff',900);
 const box=(x,y,w,h,t,b)=>F.r(x,y,w,h,'#F7F8FB',6)+F.t(x+10,y+18,t,10,C.GOLD,900)+b;
 s+=box(24,52,300,80,'oNWC AND TURNS',F.t(34,92,M(onwc),20,C.NAVY,900)+F.t(34,116,'turns '+(ccc>0?F.fmt(365/ccc,1):'—')+' a year',11,C.NAVY,700));
 s+=box(336,52,300,80,'DAYS',F.t(346,92,`DSO ${v.dso} · DIO ${v.dio} · DPO ${v.dpo}${v.dcl?' · DCL '+v.dcl:''}`,11.5,C.NAVY,800)+F.t(346,116,'CCC '+ccc+' days',13,ccc>0?C.RED:C.GREEN,900));
 s+=box(24,144,300,80,'TOP EXPOSURES',F.r(34,184,280*v.tc/100,14,C.RED,3)+F.r(34+280*v.tc/100,184,280*(1-v.tc/100),14,'#E3E6EE',3)+F.t(34,214,'top-5 customers hold '+v.tc+'% of AR',11,C.NAVY,700));
 s+=box(336,144,300,80,'LEVERS & 90-DAY ACTIONS',F.t(346,180,'−5 DSO frees '+M(v.R/365*5),11,C.NAVY,700)+F.t(346,200,'owner · date · cash impact',10.5,C.GREY,600));
 s+=box(24,236,612,56,'CONFIDENCE · GL TIE-OUT',[1,2,3].map(i=>F.r(34+(i-1)*70,262,60,18,i<=v.cf?[C.RED,C.GOLD,C.GREEN][v.cf-1]:'#E3E6EE',9)).join('')+F.t(260,276,'confidence '+['','low','medium','high'][v.cf]+'; tied to the GL',11,C.NAVY,700));
 return F.svg(660,312,s)+F.note('The playbook\'s Working Capital Canvas, one per segment or channel, filled live: scope, oNWC dollars and turns, days and CCC, top exposures, levers with owners and a confidence label. Values illustrative.');});

/* ---------- 17. acceptance: is the review decision-grade? ---------- */
const ACC=['Definitions and perimeter on the page; GL tie-out','Days and CCC by segment, channel, region; tails','Bridge with plain-English drivers; seasonality','Deductions, reserves, inventory health, AP terms','13-week cash view; model toggles within 24 hours','Confidence labels; verifier sign-off; clean team'];
F.w33_ready=root=>mount(root,ACC.map((a,i)=>chk('ac'+i,a,i<3)).join(''),{},(v,root)=>{
 const n=ACC.filter((_,i)=>on(root,'ac'+i)).length;let s='';for(let i=0;i<6;i++)s+=F.r(20+i*104,30,96,26,i<n?C.GREEN:'#E3E6EE',6);
 s+=F.t(330,90,n===6?'Decision-grade: ready for the investment committee':n+' of 6 criteria met: not yet decision-grade',13,n===6?C.GREEN:C.RED,900,'middle');
 const miss=ACC.filter((_,i)=>!on(root,'ac'+i));
 return F.svg(660,110,s)+F.note(miss.length?'Still missing: '+miss.join('; ')+'.':'Every acceptance criterion the playbook sets is met.');});

/* ================= 3D ================= */
if(F.surf3d){
const lerpc=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t))).getHexString();
F.w33_apr3d=root=>F.surf3d(root,{
 ctl:F.slider('Your cost of capital (%)','k',2,30,0.5,12)+F.slider('Discount offered (%)','d',0.25,4,0.25,2)+F.slider('Days saved by paying early','ds',5,60,1,20),
 fmts:{k:v=>F.fmt(v,1)+'%',d:v=>F.fmt(v,2)+'%',ds:v=>v+' d'},
 x:[5,60,'days saved',a=>Math.round(a)+' d'],z:[0.25,4,'discount',a=>(+a).toFixed(2)+'%'],y:(v,lo,hi)=>[0,Math.max(v.k*1.5,Math.min(150,hi))],yfmt:a=>a.toFixed(0)+'%',ylab:'early-pay APR',nx:28,nz:24,
 f:(ds,d)=>Math.min(150,aprP(d,ds)),color:(x,z,y,v)=>y>=v.k?lerpc('#7FB069','#2E6B4A',(y-v.k)/60):lerpc('#E8A598','#A33A2B',(v.k-y)/v.k),
 plane:v=>v.k,planeLabel:v=>'your cost of capital, '+F.fmt(v.k,1)+'%',planeColor:'#B8913A',planeOp:.35,planeNote:'Above the plane the discount earns more than your money costs: take it. Below it, keep the cash.',
 mark:v=>[v.ds,v.d],sname:'early-pay APR',markLabel:y=>'this offer '+y.toFixed(0)+'%',
 hov:(ds,d,y,v)=>`${F.fmt(d,2)}% for paying ${Math.round(ds)} days early: an APR of ${y.toFixed(0)}% (capped at 150%), ${y>=v.k?'above':'below'} your ${F.fmt(v.k,1)}%.`,
 kpis:(v,s,my)=>F.kpis([['APR of this offer',my.toFixed(1)+'%',my>=v.k?'good':'bad'],['Decision',my>=v.k?'take it':'skip it',my>=v.k?'good':'bad'],['Fewest days saved that still clears',F.fmt(v.d*365/v.k,0)+' d']])+F.note('The early-pay APR (discount % ÷ days saved × 365) over every mix of discount and days saved, with your cost of capital as a gold sheet. Small discounts for few days saved soar above it; the same discount spread over many days sinks below. Illustrative.')});
F.w33_growth3d=root=>F.surf3d(root,{
 ctl:F.slider('Revenue today ($M)','rev',20,2000,10,400)+F.slider('Liquidity available ($M)','liq',0,200,1,12)+F.slider('Revenue growth (%)','g',0,60,1,20)+F.slider('Net CCC (days)','ccc',-60,150,1,65),
 fmts:{rev:U0,liq:U0,g:v=>v+'%',ccc:v=>v+' d'},
 x:[0,60,'revenue growth',a=>Math.round(a)+'%'],z:[-60,150,'net cash cycle',a=>Math.round(a)+' d'],y:(v,lo,hi)=>[Math.min(lo,0),Math.max(hi,v.liq*1.2)],yfmt:a=>(a<0?'−$':'$')+Math.abs(a).toFixed(0)+'M',ylab:'cash growth needs',nx:25,nz:25,
 f:(g,c,v)=>need(v.rev,g,c),color:(g,c,y,v)=>y<=v.liq?lerpc('#BFD6EC','#24386E',y/(v.liq||1)):lerpc('#E8A598','#A33A2B',(y-v.liq)/(v.liq+20)),
 plane:v=>v.liq,planeLabel:v=>'liquidity $'+F.fmt(v.liq)+'M',planeColor:'#B8913A',planeOp:.35,planeNote:'Below the sheet, today\'s liquidity funds the growth; where the surface breaks through it, growth needs outside capital.',
 mark:v=>[v.g,v.ccc],sname:'cash growth needs',markLabel:y=>'your plan '+M(y),
 hov:(g,c,y,v)=>`${Math.round(g)}% growth with a ${Math.round(c)}-day cycle ties up ${M(y)}.`,
 kpis:(v,s,my)=>F.kpis([['Cash the plan needs',M(my),my>v.liq?'bad':'good'],['Headroom',M(v.liq-my),v.liq>=my?'good':'bad']])+F.note('Cash growth needs = revenue × growth × CCC ÷ 365, over every mix of growth and cash cycle. The surface folds below zero where customers prepay (negative cycle): there growth releases cash. Our arithmetic; illustrative.')});
}
if(F.bars3d){
F.w33_inv3d=root=>F.bars3d(root,{
 ctl:F.slider('Inventory at cost ($M)','stock',5,300,1,34)+F.slider('Share older than 90 days (%)','old',0,80,1,25)+F.slider('How unevenly it sits across SKU families','sk',0,10,0.5,5),
 fmts:{stock:U0,old:v=>v+'%',sk:v=>F.fmt(v,1)},
 xs:[1,2,3,4,5,6],zs:[1,2,3,4],xlab:'SKU family',zlab:'age bucket',xfmt:a=>'family '+'ABCDEF'[a-1],zfmt:a=>AGE[a-1],
 f:(x,z,v)=>{const wf=1+v.sk/10*(x-3.5)/2.5,fam=v.stock/6*Math.max(.1,wf),young=1-v.old/100,sh=z===1?young:v.old/100*[0,0,.55,.3,.15][z];return fam*sh;},
 y:(v,lo,hi)=>[0,Math.max(hi,1)],yfmt:a=>'$'+a.toFixed(1)+'M',ylab:'stock on the shelf',color:(y,v,x,z)=>['#7FB069','#E9C46A','#E29C7E','#A33A2B'][z-1],
 mark:v=>[6,4],markLabel:y=>'oldest shelf $'+y.toFixed(1)+'M',
 kpis:(v,s,my)=>F.kpis([['Older than 90 days',M(v.stock*v.old/100),v.old>25?'bad':''],['On the oldest shelves (360 d +)',M(v.stock*v.old/100*.15)]])+F.note('The warehouse as shelves: one stack per SKU family and age bucket, coloured from fresh green to red past 360 days. Tall red stacks are cash that will not come back without a write-down. Illustrative mix.')});
}

/* ================= metaphors ================= */
if(F.m2){
const S=(x,y,w,h,c,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`,T=(x,y,s,sz,c,w,a)=>F.t(x,y,s,sz||12,c||C.NAVY,w||700,a||'start');
/* receivables as a toll road */
F.w33_m_road=root=>F.m2(root,{dur:3600,h:300,
 ctl:F.slider('Invoiced sales ($M a year)','sales',10,1000,10,400)+F.slider('Deductions taken by customers (% of sales)','ded',0,10,0.1,3)+F.slider('Deductions won back on dispute (%)','rcv',0,100,5,40)+F.slider('Processor reserve held (% of sales)','res',0,5,0.1,1.5)+F.slider('Bad debt (% of sales)','bd',0,5,0.1,0.5)+F.slider('Share of receivables factored (%)','fs',0,100,5,20)+F.slider('Factoring cost (% of amount)','fc',0,5,0.1,1.5)+F.slider('Paid-days slip past terms (days)','slip',0,30,1,7),
 fmts:{sales:U0,ded:v=>F.fmt(v,1)+'%',rcv:v=>v+'%',res:v=>F.fmt(v,1)+'%',bd:v=>F.fmt(v,1)+'%',fs:v=>v+'%',fc:v=>F.fmt(v,1)+'%',slip:v=>v+' d'},
 scene:(v,u)=>{const a=arCalc(v);let s=S(0,170,940,60,'#B9C0CC')+`<line x1="0" y1="200" x2="940" y2="200" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/>`;
  s+=S(20,110,90,60,'#C9D8EC')+T(65,100,'customer',12,C.NAVY,800,'middle')+S(830,100,90,70,'#E9ECF3','stroke="#9AA2B4"')+T(875,92,'your bank',12,C.NAVY,800,'middle');
  s+=S(300,120,70,50,C.RED)+T(335,112,'toll booth: deductions',11,C.RED,800,'middle')+S(520,124,60,46,C.GOLD)+T(550,116,'deposit box: reserve',11,C.GOLD,800,'middle');
  const slipW=Math.min(200,v.slip*7);s+=S(620,232,slipW,14,'#E8A598')+T(620,262,'slow lane: '+v.slip+' days late',11,C.RED,800);
  const x=110+u*700,load=(1-(x>335?a.ded/a.inv:0)+(x>335?a.rec/a.inv:0)-(x>550?a.res/a.inv:0)-(x>700?a.bd/a.inv:0));
  s+=S(x-30,176,60,22,C.MID,'rx="4"')+S(x-20,166,Math.max(4,40*load),12,C.GOLD,'rx="3"')+T(x,150,'$'+F.fmt(a.inv*Math.max(0,load),0)+'M',11,C.NAVY,800,'middle');
  if(u>=1)s+=T(470,60,`Of $${F.fmt(a.inv)}M invoiced, $${F.fmt(a.col,1)}M reaches the bank`,14,C.NAVY,900,'middle');return s;},
 cap:v=>{const a=arCalc(v);return `Picture a year of invoices, ${M(a.inv)}, as one convoy driving from the customer to your bank. At the toll booth customers take ${f1(v.ded)}% as deductions, ${M(a.ded)}; disputes win back ${v.rcv}% of it (${M(a.rec)}), so ${M(a.ded-a.rec)} never arrives. At the deposit box the processor keeps ${M(a.res)} as a reserve, and bad debt and factoring take another ${M(a.bd+a.fc)}. <b>${M(a.col)}</b> reaches the bank, ${F.fmt(a.col/a.inv*100,1)}% of what was billed. ${v.slip?`Separately, the slow lane: customers paying ${v.slip} days late lose nothing on the way but keep <b>${M(a.slip)}</b> on the road at any moment, cash that belongs in the bank and that a buyer will expect back in the peg.`:'Nobody takes the slow lane: customers pay on terms.'} The gap between billed and banked is why the playbook reconciles revenue to cash instead of trusting DSO. <b>Try:</b> raise the deductions.`;},
 brk:'A toll is fixed; deductions are negotiable, and a good dispute process takes part of the toll back.'});
/* inventory as a pantry */
F.w33_m_pantry=root=>F.m2(root,{dur:3200,h:300,
 ctl:F.slider('Inventory at cost ($M)','stock',1,300,1,34)+F.slider('Cost of goods used a week ($M)','demand',0.1,20,0.1,4.6)+F.slider('Share aged 90–180 days (%)','s90',0,60,1,14)+F.slider('Share aged 180–360 days (%)','s180',0,40,1,7)+F.slider('Share older than 360 days (%)','s360',0,30,1,4)+F.slider('Reserve on 90–180 days (%)','r90',0,50,5,10)+F.slider('Reserve on 180–360 days (%)','r180',0,100,5,50)+F.slider('Reserve on 360 days + (%)','r360',0,100,5,100),
 fmts:{stock:U0,demand:v=>'$'+F.fmt(v,1)+'M',s90:v=>v+'%',s180:v=>v+'%',s360:v=>v+'%',r90:v=>v+'%',r180:v=>v+'%',r360:v=>v+'%'},
 scene:(v,u)=>{const a=invCalc(v),tot=a.amt.reduce((p,q)=>p+q,0)||1;let s='';const cols=['#A8C8B4','#E9D49A','#E2B4AA','#A33A2B'];
  for(let sh=0;sh<4;sh++){const y=60+sh*58;s+=S(60,y+40,620,8,'#B08A5A')+T(700,y+38,AGE[sh],12,C.NAVY,800);const n=Math.round(a.amt[sh]/tot*40);for(let j=0;j<n;j++){const x=70+j*15;s+=S(x,y+14,12,26,cols[sh],'rx="3"')+S(x+2,y+10,8,5,'#6E7380','rx="1"');}}
  const thrown=Math.round(a.res/tot*40*Math.min(1,u*1.2));s+=S(780,180,90,90,'#9AA2B4','rx="6"')+T(825,172,'bin: E&O write-down',11,C.RED,800,'middle');for(let j=0;j<Math.min(thrown,30);j++)s+=S(790+(j%6)*13,250-Math.floor(j/6)*16,10,14,'#A33A2B','rx="2"');
  return s;},
 cap:v=>{const a=invCalc(v),old=a.amt[1]+a.amt[2]+a.amt[3];return `The pantry holds ${M(v.stock)} of stock and the business uses ${M(v.demand)} a week, so it lasts <b>${F.fmt(a.wos,1)} weeks</b>. The jars are shelved by age: ${M(a.amt[0])} is fresh, but ${M(old)}, ${F.fmt(a.slow,0)}% of the pantry, has sat 90 days or more, and ${M(a.amt[3])} is past a year. The reserve ladder (${v.r90}%, ${v.r180}% and ${v.r360}% of the older shelves) moves <b>${M(a.res)}</b> into the bin: stock that will not sell at cost. A buyer compares that with the reserve actually booked; any shortfall comes off earnings and off the inventory the price assumes. ${a.slow>25?'With this much ageing, the shelves need clearing before DIO can fall.':'Most jars are fresh, so the weeks of supply are a fair read.'} <b>Try:</b> push the oldest share up.`;},
 brk:'Old stock is not always waste: some sells through a refurb or resale channel, which the playbook lists as a lever.'});
/* payables: the supplier as a silent lender */
F.w33_m_lender=root=>F.m2(root,{dur:3000,h:280,
 ctl:F.slider('Purchases ($M a year)','pu',10,1000,10,270)+F.slider('Contracted terms (days)','ct',0,120,1,45)+F.slider('Actually paid after (days)','pd',0,150,1,52)+F.slider('Share paid early for a discount (%)','ep',0,100,5,10)+F.slider('Early-pay discount (%)','dk',0,4,0.25,2)+F.slider('Days early when taking it','de',0,60,1,20),
 fmts:{pu:U0,ct:v=>v+' d',pd:v=>v+' d',ep:v=>v+'%',dk:v=>F.fmt(v,2)+'%',de:v=>v+' d'},
 scene:(v,u)=>{const loan=v.pu/365*v.ct,used=v.pu/365*v.pd,stretch=v.pd-v.ct;let s=`<path d="M60 110 L180 60 L300 110 Z" fill="#C6CCD8"/>`+S(76,110,208,120,'#E9ECF3','stroke="#9AA2B4"')+S(160,170,40,60,C.MID,'rx="3"')+S(96,128,44,30,'#D9E4F2','stroke="#9AA2B4"')+S(220,128,44,30,'#D9E4F2','stroke="#9AA2B4"')+S(120,86,120,18,C.NAVY,'rx="3"')+T(180,99,'SUPPLIER',10.5,'#fff',900,'middle')+T(180,50,'the supplier, lending quietly',12,C.NAVY,800,'middle');
  for(let j=0;j<Math.min(8,Math.round(v.ct/8));j++)s+=`<ellipse cx="320" cy="${226-j*7}" rx="16" ry="5" fill="${C.GOLD}" stroke="#8A6622"/>`;s+=T(320,170-Math.min(8,Math.round(v.ct/8))*7+50,'interest-free',10,C.GOLD,800,'middle');
  const mx=Math.max(loan,used,1),H=150;s+=S(370,230-H*loan/mx,90,H*loan/mx,'#9FB3D9','rx="4"')+T(415,250,'agreed credit '+M(loan),11,C.MID,800,'middle')+S(500,230-H*used/mx*u,90,H*used/mx*u,stretch>0?C.RED:C.GREEN,'rx="4"')+T(545,250,'credit used '+M(used),11,stretch>0?C.RED:C.GREEN,800,'middle');
  const strain=Math.max(0,Math.min(1,stretch/30));s+=S(660,80,30,150,'#E3E6EE','rx="15"')+S(660,230-150*strain*u,30,150*strain*u,C.RED,'rx="15"')+T(675,70,'goodwill strain',11,C.RED,800,'middle');return s;},
 cap:v=>{const stretch=v.pd-v.ct,dpo=(1-v.ep/100)*v.pd+v.ep/100*Math.max(0,v.pd-v.de);return `Every supplier is a quiet lender: it hands over goods and waits to be paid, charging no interest within terms. At ${M(v.pu)} of purchases a year, each day of credit is worth ${M(v.pu/365)}, so ${v.ct}-day terms are a loan of ${M(v.pu/365*v.ct)}. ${stretch>0?`Paying on day ${v.pd} borrows ${stretch} more days, <b>${M(v.pu/365*stretch)}</b>, without asking. It looks free, but the supplier prices it later: penalties, credit holds, short allocations when supply is tight. The playbook flags paid-days slippage with top vendors as a red flag, and a buyer should not set the peg on borrowed goodwill.`:stretch<0?`Paying on day ${v.pd} repays ${-stretch} days early and gives back ${M(v.pu/365*-stretch)} of free credit.`:`Paying on day ${v.pd} keeps the loan exactly where it was agreed.`} Blended with the ${v.ep}% paid early for a discount, the loan runs <b>${F.fmt(dpo,1)} days</b>, ${M(v.pu/365*dpo)}. <b>Try:</b> bring the paid day back to the terms.`;},
 brk:'A bank prices risk openly; a supplier prices it later, through allocation, terms at renewal and penalties.'});
/* early warnings: a smoke detector */
F.w33_m_smoke=root=>F.m2(root,{dur:3400,h:280,
 ctl:F.slider('Starting level (e.g. % AR over 60 days)','l0',0,30,0.5,8)+F.slider('Drift a week','dr',-0.5,2,0.05,0.4)+F.slider('Week-to-week noise','nz',0,4,0.1,1)+F.slider('Alarm threshold','th',5,40,0.5,14),
 fmts:{l0:v=>F.fmt(v,1),dr:v=>F.fmt(v,2),nz:v=>F.fmt(v,1),th:v=>F.fmt(v,1)},
 scene:(v,u)=>{const r=rng(7),w=Math.floor(u*25);let lvl=v.l0,hit=null;for(let i=0;i<=w;i++){lvl=v.l0+v.dr*i+(r()-.5)*2*v.nz;if(lvl>=v.th&&hit===null)hit=i;}
  const sm=Math.max(0,Math.min(1,lvl/(v.th*1.4)));let s=S(0,0,940,280,'#F7F8FB')+S(380,40,180,16,'#E3E6EE','rx="8"')+`<circle cx="470" cy="70" r="22" fill="${hit!==null?C.RED:'#fff'}" stroke="#9AA2B4" stroke-width="2"/>`+T(470,30,'detector, set at '+F.fmt(v.th,1),12,C.NAVY,800,'middle');
  for(let i=0;i<14;i++)s+=`<circle cx="${300+i*25}" cy="${250-sm*160+Math.sin(i)*12}" r="${18+sm*14}" fill="#9AA2B4" opacity="${.08+sm*.25}"/>`;
  s+=T(470,268,'week '+(w+1)+' · level '+F.fmt(lvl,1),12,C.NAVY,800,'middle')+(hit!==null?T(470,120,'ALARM in week '+(hit+1),14,C.RED,900,'middle'):'');return s;},
 cap:v=>{const r=rng(7);let hit=null,fal=0;for(let w=0;w<26;w++){const y=v.l0+v.dr*w+(r()-.5)*2*v.nz;if(y>=v.th&&hit===null){hit=w;if(v.dr*w+v.l0<v.th)fal=1;}}return `An early-warning indicator is a smoke detector: its job is to sound while the fire is still small. Here the smoke starts at ${F.fmt(v.l0,1)} and rises ${F.fmt(v.dr,2)} a week, with puffs of noise up to ${F.fmt(v.nz,1)}; the detector is mounted at ${F.fmt(v.th,1)}. ${hit===null?'It stays silent for all 26 weeks, which only reassures if it is mounted low enough to matter.':fal?`It sounds in <b>week ${hit+1}</b>, but a puff of noise set it off: the trend is still below the detector. Useful if someone checks; too many of these and people stop listening.`:`It sounds in <b>week ${hit+1}</b>, because the trend itself carried the smoke up: a real fire, caught while there is still time to respond.`} Mount it lower and it sounds sooner but more falsely; higher and it only confirms a fire you can already see. The playbook asks the team to set that trade deliberately for each indicator it watches. <b>Try:</b> raise the noise.`;},
 brk:'A detector only senses; the response (the red-flag playbook) has to be agreed before it sounds.'});
/* red flags: a fire drill */
F.w33_m_drill=root=>F.m2(root,{dur:3600,h:280,
 ctl:rad('rf','Red flag',Object.entries(RF).map(([k,r])=>[k,r[0]]),'ded')+F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('Severity (the flag\'s own measure)','sv',0,20,0.5,6)+F.slider('Weeks before the response starts','wk',0,26,1,8)+F.slider('Share of the hit the response stops (%)','eff',0,100,5,70),
 fmts:{R:U0,sv:v=>F.fmt(v,1),wk:v=>v+' w',eff:v=>v+'%'},
 scene:(v,u,root)=>{const k=rv(root,'rf','ded'),r=RF[k];let s=S(0,0,940,280,'#FBF7F2');const drilled=v.wk<=2;s+=T(470,28,r[0],14,C.RED,900,'middle');
  const st=['war room','cash ranges','owners','model haircut','customer terms'];st.forEach((n,i)=>{const x=120+i*170;s+=S(x-50,190,100,50,'#E9ECF3','rx="6"')+T(x,256,n,11,C.NAVY,800,'middle');
   const p=Math.min(1,u/(.25+.75*v.wk/26)),px=470+(x-470)*p,py=90+(180-90)*p;s+=`<circle cx="${px}" cy="${py}" r="10" fill="${C.MID}"/>`+(p>=1?`<circle cx="${x}" cy="180" r="14" fill="none" stroke="${C.GREEN}" stroke-width="2.5"/>`:'');});
  const wkTxt=v.wk===0?'at once':v.wk===1?'after 1 week':'after '+v.wk+' weeks';s+=T(470,120,u>=1?'everyone at their station '+wkTxt:'',12,C.GREEN,800,'middle');
  s+=`<circle cx="470" cy="80" r="16" fill="${C.RED}"/>`+T(470,60,'alarm',11,C.RED,800,'middle');return s;},
 cap:(v,root)=>{const k=rv(root,'rf','ded'),r=RF[k],sev=k==='acc'?97-v.sv*.5:v.sv,hit=r[1](sev,v.R),net=hit-hit*v.eff/100*(1-Math.min(1,v.wk/26));return `A fire drill works because everyone knows their station before the alarm. The flag here is ${r[0].toLowerCase()} (${r[2]} ${F.fmt(sev,1)}), which puts <b>${M(hit)}</b> of cash at risk over six months. The response stops ${v.eff}% of the damage, but only from the day it starts: starting ${v.wk} weeks after the flag, it saves <b>${M(hit-net)}</b> and ${M(net)} is still lost. Each week spent deciding who does what is a week the fire spreads, so the playbook pairs every red flag with its response in advance: a deductions war room, wider cash ranges, a SKU freeze and count-integrity sprint, supply-chain finance or early pay, tighter milestones. The sizes are our illustration. <b>Try:</b> set the weeks to 0.`;},
 brk:'Fires are obvious when they start; red flags often are not, which is why the warnings on the board come first.'});
/* levers as taps into a tank */
F.w33_m_taps=root=>F.m2(root,{dur:3000,h:280,
 ctl:F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('COGS ($M)','cg',5,1500,5,240)+F.slider('Purchases ($M)','pu',5,1500,5,270)+F.slider('DSO cut (days)','a',0,30,1,5)+F.slider('DIO cut (days)','b',0,60,1,10)+F.slider('DPO extension, within terms (days)','c',0,30,1,5)+F.slider('Prepay share raised (points, SaaS)','p',0,50,1,0)+F.slider('Retentions released ($M)','rr',0,40,1,0),
 fmts:{R:U0,cg:U0,pu:U0,a:v=>v+' d',b:v=>v+' d',c:v=>v+' d',p:v=>v+' pts',rr:U0},
 scene:(v,u)=>{const fl=[v.R/365*v.a,v.cg/365*v.b,v.pu/365*v.c,v.R*v.p/100*.5,v.rr],nm=['AR','inventory','payables','prepay','retentions'],tot=fl.reduce((p,q)=>p+q,0),mx=Math.max(60,tot);let s='';
  fl.forEach((f,i)=>{const x=110+i*150;s+=S(x-30,30,60,16,'#8E97AA','rx="4"')+S(x-6,46,12,20,'#8E97AA')+T(x,22,nm[i],11,C.NAVY,800,'middle')+(f>0?`<rect x="${x-Math.min(10,1+f/4)/2}" y="66" width="${Math.min(10,1+f/4)}" height="${90*u}" fill="#7FB4E0" opacity=".85"/>`:'')+T(x,76+90*u+12,M(f),10.5,C.MID,800,'middle');});
  const h=150*tot/mx*u;s+=S(80,170,640,100,'#fff','stroke="#9AA2B4" rx="6"')+S(82,268-h*100/150,636,h*100/150,'#7FB4E0','rx="4"')+T(400,160,'cash released: '+M(tot*u),13,C.NAVY,900,'middle');return s;},
 cap:v=>{const rows=[['DSO',v.R/365*v.a],['DIO',v.cg/365*v.b],['DPO',v.pu/365*v.c],['prepay',v.R*v.p/100*.5],['retentions',v.rr]].filter(r=>r[1]>0),tot=rows.reduce((q,r)=>q+r[1],0);return `Each lever is a tap on the same tank of working capital, and each tap's pipe is as wide as a day of its flow: a day of DSO is worth ${Md(v.R/365)}, a day of DIO ${Md(v.cg/365)}, a day of DPO ${Md(v.pu/365)}. ${rows.length?`These settings open ${rows.map(r=>`${r[0]} (${M(r[1])})`).join(', ')}, releasing <b>${M(tot)}</b>.`:'No tap is open, so nothing flows.'} Watch what the tank does: it drops once and the taps close. That is the discipline behind turning days into dollars: a lever releases cash once from a lower balance, it is not a saving that repeats every year, so it belongs in the cash bridge, not in EBITDA. <b>Try:</b> open only the DIO tap and compare.`;},
 brk:'Taps open once; most levers release cash once (a lower balance), not every year.'});
}
/* ================= second set: six more metaphors and the early-warning 3D ================= */
if(F.m2){
const S=(x,y,w,h,c,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${o}/>`,T=(x,y,s,sz,c,w,a)=>F.t(x,y,s,sz||12,c||C.NAVY,w||700,a||'start');
const car=(x,y,c,o='')=>`<g ${o}>${S(x,y+6,34,12,c,'rx="4"')}${S(x+6,y,22,9,c,'rx="3"')}<circle cx="${x+8}" cy="${y+19}" r="3.5" fill="#333"/><circle cx="${x+26}" cy="${y+19}" r="3.5" fill="#333"/></g>`;

/* oNWC as a parking garage: what is parked inside is working capital; the street outside is not */
const ONWC_CTL=F.slider('Trade receivables ($M)','ar',0,150,1,48)+F.slider('Inventory ($M)','inv',0,150,1,34)+F.slider('Other operating assets ($M)','oa',0,40,1,6)+F.slider('Trade payables ($M)','ap',0,150,1,25)+F.slider('Other operating liabilities ($M)','ol',0,40,1,9)
 +F.slider('Cash on hand ($M)','cash',0,60,1,20)+F.slider('Short-term debt ($M)','debt',0,60,1,15)+F.slider('Current tax payable ($M)','tax',0,20,1,4)+F.slider('One-off receivable, e.g. an insurance claim ($M)','one',0,30,1,6)
 +chk('icash','Wrongly include cash',false)+chk('idebt','Wrongly include short-term debt',false)+chk('itax','Wrongly include current tax',false)+chk('ione','Wrongly include the one-off',false);
F.w33_m_garage=root=>F.m2(root,{dur:3200,h:330,ctl:ONWC_CTL,fmts:{ar:U0,inv:U0,oa:U0,ap:U0,ol:U0,cash:U0,debt:U0,tax:U0,one:U0},
 scene:(v,u,root)=>{const per=4,n=a=>Math.round(a/per);let s=`<path d="M60 70 L330 30 L600 70 Z" fill="#C6CCD8"/>`+S(70,70,520,240,'#E9ECF3','stroke="#9AA2B4"')+T(330,58,'THE GARAGE: operating working capital',12,C.NAVY,900,'middle');
  const floor=(y,lab,cnt,c,rented)=>{let o=S(80,y+34,500,4,'#9AA2B4')+T(86,y+14,lab,11,C.NAVY,800);for(let j=0;j<Math.min(cnt,13);j++)o+=car(90+j*37,y+14,rented?'none':c,rented?`stroke="${c}" stroke-width="1.5" stroke-dasharray="3 2"`:'');if(cnt>13)o+=T(574,y+30,'+'+(cnt-13),10,C.NAVY,800,'end');return o;};
  s+=floor(80,'receivables: cash parked with customers',n(v.ar),C.MID)+floor(130,'inventory: cash parked on shelves',n(v.inv),C.GOLD)+floor(180,'other operating assets',n(v.oa),C.TEAL)+floor(230,'bays rented from suppliers (payables, other liabilities): not your cash',n(v.ap+v.ol),C.NAVY,1);
  s+=S(600,290,330,26,'#B9C0CC')+T(765,284,'THE STREET: outside the perimeter',11,C.GREY,900,'middle');
  [['icash','cash',v.cash,C.GREEN],['idebt','debt',v.debt,C.RED],['itax','tax',v.tax,C.PLUM],['ione','one-off',v.one,C.GOLD]].forEach(([id,l,a,c],i)=>{const inn=on(root,id),x0=620+i*78,x=inn?x0-(x0-470+i*30)*u:x0,y=inn?292-(292-262)*u:292;
   s+=car(x,y,c)+T(x+17,inn?y-6:y+42,l+' $'+F.fmt(a)+'M',9.5,inn?C.RED:C.NAVY,800,'middle');});
  const right=v.ar+v.inv+v.oa-v.ap-v.ol;s+=T(760,110,'net parked: '+M(right),14,C.GREEN,900,'middle')+T(760,132,'each car = $'+per+'M',10.5,C.GREY,700,'middle');return s;},
 cap:(v,root)=>{const ins=[['icash','cash',v.cash,1],['idebt','short-term debt',v.debt,-1],['itax','current tax',v.tax,-1],['ione','the one-off',v.one,1]].filter(x=>on(root,x[0]));const right=v.ar+v.inv+v.oa-v.ap-v.ol,err=ins.reduce((q,x)=>q+x[2]*x[3],0);
  return `Working capital is cash parked in the business's moving parts: with customers (${M(v.ar)}), on the shelves (${M(v.inv)}) and in other operating assets (${M(v.oa)}). Some of the bays are rented from suppliers and other operating creditors (${M(v.ap+v.ol)}), because the business has their goods and has not paid yet. What the business funds itself is the difference: <b>${M(right)}</b> of oNWC. ${ins.length?`You have driven ${ins.map(x=>x[1]).join(' and ')} in from the street, so the count reads ${M(right+err)}, ${err>0?'over':'under'} by <b>${M(Math.abs(err))}</b>. They belong outside: cash is what the garage produces, debt and tax are how it is financed or taxed, and a one-off will not come back. Every days ratio and the peg inherit the error.`:'Cash, debt, tax and one-offs wait on the street: they are not parked in operations, so they stay out of the count.'} <b>Try:</b> tick "wrongly include cash".`;},
 brk:'Cars sit still; working capital turns over every few weeks. The count is a snapshot of a moving queue.'});

/* days as bathtubs: level ÷ flow = how long a dollar stays */
const DAYS_CTL=F.slider('Credit sales ($M a year)','cs',50,1000,10,400)+F.slider('Average trade AR ($M)','ar',0,200,1,48)+F.slider('COGS ($M a year)','cogs',20,800,10,240)+F.slider('Average inventory ($M)','inv',0,200,1,34)+F.slider('Average trade AP ($M)','ap',0,200,1,25)+F.slider('Inventory build in the year ($M)','bld',-40,80,1,30)+F.slider('Deferred revenue ($M)','dr',0,200,1,0)
 +rad('dpb','DPO measured on',[['p','purchases (the playbook)'],['c','COGS']],'p');
F.w33_m_tub=root=>F.m2(root,{dur:4200,h:320,ctl:DAYS_CTL,fmts:{cs:U0,ar:U0,cogs:U0,inv:U0,ap:U0,bld:v=>(v<0?'−$':'+$')+Math.abs(v)+'M',dr:U0},
 scene:(v,u,root)=>{const pur=v.cogs+v.bld,dso=v.ar/v.cs*365,dio=v.inv/v.cogs*365,dpo=rv(root,'dpb','p')==='p'?(pur>0?v.ap/pur*365:0):v.ap/v.cogs*365;
  const tubs=[['inventory',v.inv,v.cogs/365,dio,C.GOLD,'COGS'],['receivables',v.ar,v.cs/365,dso,C.MID,'credit sales'],['payables (suppliers\' tub)',v.ap,Math.max(.01,(rv(root,'dpb','p')==='p'?pur:v.cogs))/365,dpo,C.TEAL,'purchases']],mxB=Math.max(60,...tubs.map(t=>t[1])),mxF=Math.max(...tubs.map(t=>t[2]));let s='';
  tubs.forEach(([l,bal,flow,days,c,fl],i)=>{const x=60+i*300,lv=bal/mxB*150;s+=S(x,100,200,170,'#fff','stroke="#9AA2B4" stroke-width="2" rx="12"')+S(x+3,268-lv,194,lv,c,'opacity=".55" rx="8"');
   const tw=2+flow/mxF*12;s+=S(x+20,40,40,14,'#8E97AA','rx="4"')+S(x+34,54,12,18,'#8E97AA')+`<rect x="${x+40-tw/2}" y="72" width="${tw}" height="${196-lv}" fill="${c}" opacity=".7"/>`;
   s+=S(x+150,262,14,26,'#8E97AA','rx="3"')+`<rect x="${x+157-tw/2}" y="288" width="${tw}" height="20" fill="${c}" opacity=".7"/>`;
   const dropY=72+(196)*Math.min(1,u*1.1);s+=`<circle cx="${x+40+(u>.45?Math.min(1,(u-.45)/.55)*117:0)}" cy="${u<.45?72+(268-lv/2-72)*(u/.45):268-lv/2+(u>.85?(u-.85)/.15*30:0)}" r="6" fill="${C.RED}" stroke="#fff" stroke-width="2"/>`;
   s+=T(x+100,30,l,12.5,C.NAVY,900,'middle')+T(x+190,92,'level $'+F.fmt(bal)+'M',10.5,C.NAVY,800,'end')+T(x+100,316,'tap: '+fl+' $'+F.fmt(flow,2)+'M a day',10,C.GREY,700,'middle');
   s+=T(x+100,188,F.fmt(days,1)+' days',18,C.NAVY,900,'middle')+T(x+100,206,'a dollar stays',10.5,C.NAVY,700,'middle');});
  return s;},
 cap:(v,root)=>{const pur=v.cogs+v.bld,dso=v.ar/v.cs*365,dio=v.inv/v.cogs*365,dpo=pur>0?v.ap/pur*365:0,dpoC=v.ap/v.cogs*365,gap=dpoC-dpo;return `Each balance is a bathtub: the water level is the balance and the tap is the daily flow through it. Level ÷ flow is how long a dollar stays in the tub. Receivables: ${M(v.ar)} ÷ ${M(v.cs/365)} of credit sales a day = <b>${F.fmt(dso,1)} days</b> with customers. Inventory: ${M(v.inv)} ÷ ${M(v.cogs/365)} of COGS a day = <b>${F.fmt(dio,1)} days</b> on the shelf. Payables are the suppliers' tub, filled by purchases: ${M(v.ap)} ÷ ${M(pur/365)} a day = <b>${F.fmt(dpo,1)} days</b>. ${Math.abs(gap)>.5?`If you measured the payables tub against COGS instead of purchases, its tap would look ${gap>0?'slower':'faster'} and the days would read ${F.fmt(Math.abs(gap),1)} ${gap>0?'longer':'shorter'}, only because inventory is ${v.bld>=0?'building':'running down'}: the playbook's reason to use purchases.`:'With no inventory build, purchases equal COGS, so both ways of measuring payables agree.'} <b>Try:</b> raise the inventory build.`;},
 brk:'A real tub mixes its water; receivables are first-in, first-out by invoice, so the average hides a tail of old invoices.'});

/* growth as pipeline line fill */
const GR_CTL=F.slider('Revenue today ($M)','rev',20,2000,10,400)+F.slider('Revenue growth next year (%)','g',0,60,1,20)+F.slider('Net cash conversion cycle (days)','ccc',-60,150,1,65)+F.slider('Liquidity available: cash + undrawn ABL ($M)','liq',0,200,1,12);
F.w33_m_linefill=root=>F.m2(root,{dur:3800,h:300,ctl:GR_CTL,fmts:{rev:U0,g:v=>v+'%',ccc:v=>v+' d',liq:U0},
 scene:(v,u)=>{const n=need(v.rev,v.g,v.ccc),L=Math.max(40,Math.min(600,Math.abs(v.ccc)*4)),x0=230,y=150,w1=8+Math.min(30,v.rev/40),w2=w1*(1+v.g/100);let s='';
  s+=S(40,90,120,150,'#fff','stroke="#9AA2B4" rx="8"')+T(100,82,'liquidity tank',11,C.NAVY,800,'middle');const left=Math.max(0,v.liq-n*u),lh=Math.min(146,left/Math.max(v.liq,n,1)*146);s+=S(42,238-lh,116,lh,left>0?'#7FB4E0':C.RED,'rx="6"')+T(100,258,M(left)+' left',11,left>0?C.NAVY:C.RED,800,'middle');
  if(v.ccc>=0){s+=S(x0,y-w2/2,L,w2,'#E9ECF3','stroke="#9AA2B4"')+S(x0,y-w1/2,L,w1,'#9FB3D9')+S(x0,y-w2/2,L*u,(w2-w1)/2,C.GOLD,'opacity=".9"')+S(x0,y+w1/2,L*u,(w2-w1)/2,C.GOLD,'opacity=".9"');
   s+=S(160,y-3,x0-160,6,'#9AA2B4')+T(x0+L/2,y-w2/2-10,'pipe length = '+v.ccc+'-day cash cycle',11,C.NAVY,800,'middle')+T(x0+L/2,y+w2/2+20,'gold: the extra line fill growth of '+v.g+'% needs, '+M(n),11,C.GOLD,800,'middle');
   s+=T(x0+L+10,y+4,'revenue out →',11,C.NAVY,800);}
  else{s+=S(x0,y-w2/2,L,w2,'#DDEFE3','stroke="#2E6B4A"')+T(x0+L/2,y-w2/2-10,'customers prepay: the pipe runs backwards',11,C.GREEN,800,'middle')+T(x0+L/2,y+w2/2+20,'growth releases '+M(-n),11,C.GREEN,800,'middle');}
  return s+(u>=1&&n>v.liq?T(470,280,'the tank runs dry: growth needs outside capital',13,C.RED,900,'middle'):'');},
 cap:v=>{const n=need(v.rev,v.g,v.ccc);return v.ccc>0?`Before oil comes out of the far end of a pipeline, the whole pipe has to be filled. Here the pipe is the ${v.ccc}-day cash cycle and ${M(v.rev/365)} of revenue flows in a day, so ${M(v.rev/365*v.ccc)} is always sitting inside. Growing ${v.g}% widens the flow, and the wider flow needs more fill before any extra cash comes out: revenue × growth × cycle ÷ 365 = <b>${M(n)}</b>. The liquidity tank holds ${M(v.liq)}: ${n>v.liq?`it runs dry, and the last <b>${M(n-v.liq)}</b> has to come from outside capital or a shorter pipe.`:`enough, with ${M(v.liq-n)} left over.`} That is the playbook's point that working capital sets how fast a business can grow on its own money. <b>Try:</b> shorten the cycle.`:`With a ${v.ccc}-day cycle, customers pay before suppliers are paid, so the pipe runs backwards: it holds customers' money rather than the business's. Growing ${v.g}% widens that backwards flow and ${v.ccc<0?`pushes <b>${M(-n)}</b> into the tank`:'ties up nothing'}. This is how prepaid models fund their own growth, and why diligence checks that the prepayments are real and renew. <b>Try:</b> drag the cycle above zero.`;},
 brk:'Line fill comes back when a pipeline is drained; working capital comes back only if the business shrinks or the cycle shortens.'});

/* triangulations as two witnesses */
const TRI_CTL=rad('tr','Pair',Object.entries(TRI).map(([k,t])=>[k,t[0]+' vs '+t[1]]),'dso')+F.slider('Strength of the hidden trend','hs',0,10,0.5,6);
F.w33_m_witness=root=>F.m2(root,{dur:3000,h:300,ctl:TRI_CTL,fmts:{hs:v=>F.fmt(v,1)},
 scene:(v,u,root)=>{const k=rv(root,'tr','dso'),t=TRI[k],d=v.hs*u,div=d>=2;let s=S(0,240,940,60,'#EFE6D8');
  const wit=(x,col,name,say)=>`<circle cx="${x}" cy="150" r="18" fill="#E8C9A8"/>`+S(x-22,168,44,60,col,'rx="8"')+S(x-60,226,120,14,'#B08A5A','rx="3"')+T(x,264,name,11.5,col,900,'middle')
   +S(x-130,40,260,62,'#fff','stroke="#C9CED9" rx="10"')+F.t(x,66,say[0],11,C.NAVY,800,'middle')+F.t(x,86,say[1],11,C.NAVY,600,'middle');
  const say=lvl=>lvl<2?['"Nothing unusual."','steady month to month']:lvl<6?['"Mine is creeping up."','a little each month']:['"Mine has climbed a lot."','month after month'];
  s+=wit(250,C.RED,t[0],say(d))+wit(690,C.MID,t[1],k==='dso'||k==='res'?say(0):k==='dpo'?['"Mine is falling."','we pay faster']:say(d*.9));
  s+=`<path d="M470 120 L470 200" stroke="${div?C.RED:C.GREEN}" stroke-width="3"/>`+S(380,200,180,30,div?'#F8E4E0':'#DDEFE3','rx="15"')+T(470,220,div?'stories diverge':'stories agree',12,div?C.RED:C.GREEN,900,'middle');
  return s+(div&&u>=1?T(470,140,'→ '+t[2],13,C.RED,900,'middle'):'');},
 cap:(v,root)=>{const k=rv(root,'tr','dso'),t=TRI[k],L={dso:'deductions take slow payers\' invoices off the books early, so the headline stays calm while the oldest invoices age',res:'the reserve rose without more chargebacks, so the processor changed its policy, not the customers their behaviour',dio:'stock and backorders rise together: there is inventory, just not the right items in the right places',dpo:'input costs climb while DPO falls: suppliers are taking terms back as their power grows',ret:'returns and cost to serve climb together, so returns have to be fixed before receivables work will help'}[k];
  return `A detective questions two witnesses separately: if their stories fit, fine; if they do not, the gap is the lead. The first witness is ${t[0]}, the second ${t[1]}. ${v.hs>=2?`With a hidden trend of strength ${F.fmt(v.hs,1)}, their accounts no longer fit, and the playbook's reading of the gap is <b>${t[2]}</b>: ${L}. Either metric alone would have looked explainable.`:`The hidden trend is weak (${F.fmt(v.hs,1)}), so their stories still agree and nothing is being hidden yet.`} That is why the playbook pairs metrics rather than trending one at a time. <b>Try:</b> switch pairs.`;},
 brk:'Witnesses can both be wrong the same way; two metrics fed by the same bad data agree and still mislead.'});

/* business models as a relay race: who carries the baton for how long */
const MOD_CTL=rad('bm','Business model',Object.entries(MODELS).map(([k,m])=>[k,m[0]]),'retail')+F.slider('The model\'s own lever (see label above the chart)','lx',0,100,1,30)+F.slider('Revenue ($M)','rev',10,2000,10,400);
F.w33_m_relay=root=>F.m2(root,{dur:4200,h:300,ctl:MOD_CTL,fmts:{lx:v=>v,rev:U0},
 scene:(v,u,root)=>{const k=rv(root,'bm','retail'),m=MODELS[k],[dio,dso,dpo,dcl]=m[3](v,v.lx),tot=Math.max(1,dio+dso),X=d=>80+d/Math.max(tot,dpo+dcl,1)*760;let s='';
  s+=S(60,150,800,40,'#C96F4A','rx="20"')+`<line x1="70" y1="170" x2="850" y2="170" stroke="#fff" stroke-dasharray="10 8" stroke-width="2"/>`;
  s+=S(X(0),120,X(dio)-X(0),24,C.GOLD,'rx="4"')+T((X(0)+X(dio))/2,136,'on the shelf '+F.fmt(dio)+' d',10,'#fff',800,'middle')+S(X(dio),120,X(dio+dso)-X(dio),24,C.MID,'rx="4"')+T((X(dio)+X(dio+dso))/2,136,'with customers '+F.fmt(dso)+' d',10,'#fff',800,'middle');
  s+=S(X(0),196,X(dpo)-X(0),24,C.TEAL,'rx="4"')+T((X(0)+X(dpo))/2,212,'suppliers carry it '+dpo+' d',10,'#fff',800,'middle')+(dcl?S(X(dpo),196,X(dpo+dcl)-X(dpo),24,C.PLUM,'rx="4"')+T((X(dpo)+X(dpo+dcl))/2,212,'customers\' prepay '+F.fmt(dcl)+' d',10,'#fff',800,'middle'):'');
  const pos=u*tot,own=pos>dpo+dcl;s+=`<circle cx="${X(pos)}" cy="170" r="11" fill="${own?C.RED:C.GREEN}" stroke="#fff" stroke-width="3"/>`+T(X(pos),100,own?'your own cash carries the baton':'others carry the baton',11,own?C.RED:C.GREEN,900,'middle');
  return s+T(460,260,m[0]+': the slow leg is '+(k==='saas'?'none: prepay runs ahead':k==='hw'?'the shelf (spares)':'collection'),12,C.NAVY,900,'middle');},
 cap:(v,root)=>{const k=rv(root,'bm','retail'),m=MODELS[k],[dio,dso,dpo,dcl]=m[3](v,v.lx),ccc=dio+dso-dpo-dcl;return `Cash is a relay baton. For a ${m[0].toLowerCase()} business it runs ${F.fmt(dio)} days on the shelf and then ${F.fmt(dso)} days with customers before it comes home. Others carry it for part of the way: suppliers for ${F.fmt(dpo)} days${dcl?`, prepaying customers for ${F.fmt(dcl)} more`:''}. ${ccc>0?`For the last <b>${F.fmt(ccc)} days</b> nobody else is running, so the business carries it on its own cash: <b>${M(v.rev/365*ccc)}</b> at ${M(v.rev)} of revenue.`:`Others carry it the whole way with ${F.fmt(-ccc)} days to spare, so the business holds <b>${M(-v.rev/365*ccc)}</b> of other people's money.`} Each model has one leg that dominates its race, here set by ${m[1].toLowerCase()} (${v.lx}), and that is where the review starts. <b>Try:</b> switch models.`;},
 brk:'A relay has one baton; a business runs thousands of overlapping ones, so the legs are averages.'});

/* the canvas as a patient chart */
const CAN_CTL=F.slider('Segment revenue ($M)','R',10,1000,10,180)+F.slider('DSO','dso',0,120,1,52)+F.slider('DIO','dio',0,150,1,48)+F.slider('DPO','dpo',0,120,1,41)+F.slider('DCL','dcl',0,180,1,0)+F.slider('Top-5 customers\' share of AR (%)','tc',0,100,1,38)+F.slider('Confidence','cf',1,3,1,2);
F.w33_m_chart=root=>F.m2(root,{dur:2600,h:330,ctl:CAN_CTL,fmts:{R:U0,dso:D,dio:D,dpo:D,dcl:D,tc:v=>v+'%',cf:v=>['','low','medium','high'][v]},
 scene:(v,u)=>{const ccc=v.dso+v.dio-v.dpo-v.dcl,onwc=v.R/365*ccc,fever=ccc>60,k=Math.min(1,u*1.3);let s='';
  s+=S(40,190,300,70,'#E9ECF3','rx="10"')+S(40,170,80,30,'#fff','stroke="#9AA2B4" rx="8"')+S(40,258,8,40,'#9AA2B4')+S(332,258,8,40,'#9AA2B4')+T(190,286,'the business, in bed',11,C.GREY,700,'middle');
  s+=S(420,20,440,300,'#B08A5A','rx="10"')+S(434,40,412,270,'#fff','rx="4"')+S(600,12,80,22,'#8E97AA','rx="6"')+T(450,64,'PATIENT CHART · one segment',12,C.NAVY,900);
  const row=(y,l,val,c)=>T(450,y,l,10.5,C.GREY,800)+T(840,y,val,12,c||C.NAVY,900,'end');
  s+=row(96,'Vitals: oNWC',M(onwc*k))+row(120,'Temperature: cash cycle',F.fmt(ccc*k)+' days',fever?C.RED:C.GREEN)+row(144,'Pulse: DSO / DIO / DPO',`${v.dso} / ${v.dio} / ${v.dpo}`)+row(168,'Risk: top-5 hold of AR',v.tc+'%',v.tc>40?C.RED:C.NAVY)
   +row(196,'History','bridge with causes')+row(220,'Treatment plan','levers, owners, dates')+row(244,'−5 days of DSO frees',M(v.R/365*5),C.GREEN)+row(276,'Doctor\'s confidence',['','low','medium','high'][v.cf],[C.RED,C.RED,C.GOLD,C.GREEN][v.cf]);
  if(fever)s+=T(190,150,'running a fever: '+ccc+'-day cycle',12,C.RED,900,'middle');return s;},
 cap:v=>{const ccc=v.dso+v.dio-v.dpo-v.dcl;return `The Canvas is the chart at the foot of a hospital bed: one page anyone can read the same way. The vitals are the segment's working capital, <b>${M(v.R/365*ccc)}</b> of oNWC; the temperature is its <b>${ccc}-day</b> cycle (DSO ${v.dso} + DIO ${v.dio} − DPO ${v.dpo}${v.dcl?` − DCL ${v.dcl}`:''})${ccc>60?', running a fever':''}. The history is the bridge that explains how it got here, the risks are the five customers holding ${v.tc}% of receivables, and the treatment plan lists each lever with an owner, a date and its cash impact. The last line is how sure the doctor is: ${['','low','medium','high'][v.cf]} confidence${v.cf<3?', so nobody should prescribe a price or a peg from it yet':''}. <b>Try:</b> lower the confidence.`;},
 brk:'A patient chart records what happened; the canvas also prices what to do next.'});
}
if(F.surf3d){
const lerpc2=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t))).getHexString();
/* early warnings: weeks of warning between the alarm and the damage, over threshold × drift */
F.w33_ews3d=root=>F.surf3d(root,{
 ctl:F.slider('Level where the damage is done (e.g. % AR over 60 days)','dmg',10,40,0.5,24)+F.slider('Weeks the response needs to work','need',1,16,1,6)+F.slider('Your alarm threshold','th',5,35,0.5,14)+F.slider('Drift a week','dr',0.1,3,0.05,0.8),
 fmts:{dmg:v=>F.fmt(v,1),need:v=>v+' w',th:v=>F.fmt(v,1),dr:v=>F.fmt(v,2)},
 x:[5,35,'alarm threshold',a=>F.fmt(+a,1)],z:[0.1,3,'drift a week',a=>(+a).toFixed(2)],y:[0,30],yfmt:a=>a.toFixed(0)+' w',ylab:'weeks of warning',nx:30,nz:26,
 f:(th,dr,v)=>lead(th,dr,v),color:(x,z,y,v)=>y>=v.need?lerpc2('#9FC5A8','#2E6B4A',(y-v.need)/20):lerpc2('#E8A598','#A33A2B',(v.need-y)/v.need),
 plane:v=>v.need,planeLabel:v=>v.need+' weeks the response needs',planeColor:'#B8913A',planeOp:.35,planeNote:'Above the sheet the alarm sounds early enough for the response to work before the damage level; below it, it sounds too late.',
 mark:v=>[v.th,v.dr],sname:'weeks of warning',markLabel:y=>'your setting '+y.toFixed(1)+' w',
 hov:(th,dr,y,v)=>`Threshold ${F.fmt(th,1)} with drift ${(+dr).toFixed(2)} a week: ${y.toFixed(1)} weeks between the alarm and the damage level ${F.fmt(v.dmg,1)}.`,
 kpis:(v,s,my)=>F.kpis([['Weeks of warning',my.toFixed(1),my>=v.need?'good':'bad'],['Highest threshold that still leaves '+v.need+' weeks',F.fmt(v.dmg-v.need*v.dr,1)]])+F.note('Weeks of warning = (damage level − threshold) ÷ drift. The surface climbs steeply where drift is slow: a slightly lower threshold buys many more weeks. Where drift is fast, no threshold buys much time: that is when the red-flag response must already be agreed. Illustrative.')});
}

const lead=(th,dr,v)=>dr>0?Math.min(30,Math.max(0,(v.dmg-th)/dr)):30;
/* ================= live "What is happening" captions, one per Try-it and 3D view (rewritten 2026-12-04 to the FIN 625 depth) ================= */
const f0=x=>F.fmt(x,0),f2=x=>F.fmt(x,2),pct=(a,b)=>b?F.fmt(a/b*100,1)+'%':'—';
const LEAD_TRI={dso:'deductions take slow payers\' invoices off the books early, so headline DSO stays calm while the oldest invoices age',res:'the reserve percentage climbs while chargebacks do not, so the processor changed its policy; customers did not change their behaviour',dio:'inventory and backorders rise together: there is stock, but not the right items in the right places',dpo:'input costs climb while DPO falls: suppliers are taking terms back as their bargaining power grows',ret:'returns and the cost to serve climb together, so margin will not recover from receivables work until returns are fixed'};
const LEG={retail:'deductions held in dispute stretch the collection leg',mkt:'the processor holdback stretches the collection leg',saas:'annual prepayment adds days that customers fund',hw:'spares and field stock stretch the shelf leg',proj:'retentions held to completion stretch the collection leg',hc:'claims denied the first time stretch the collection leg'};
const ewsRun=v=>{const r=rng(7);let hit=null,fal=0;for(let w=0;w<26;w++){const y=v.l0+v.dr*w+(r()-.5)*2*v.nz;if(y>=v.th&&hit===null){hit=w;if(v.dr*w+v.l0<v.th)fal=1;}}return {hit,fal};};
const rfCalc=(v,root)=>{const k=rv(root,'rf','ded'),r=RF[k],sev=k==='acc'?97-v.sv*.5:v.sv,hit=r[1](sev,v.R),net=hit-hit*v.eff/100*(1-Math.min(1,v.wk/26));return {k,r,sev,hit,net};};
const wkRun=v=>{let c=v.oc,low=c,lw=0,brk=null;for(let w=1;w<=13;w++){let r=v.rc;if(w===v.lw)r-=v.lh;if(w===v.lw+v.la)r+=v.lh;c+=r-v.py;if(c<low){low=c;lw=w;}if(c<v.mb&&brk===null)brk=w;}return {low,lw,brk,end:c};};
F.WCAP=F.WCAP||{};F.MCAP=F.MCAP||{};
Object.assign(F.WCAP,{
 w33_onwc:(v,root)=>{const right=v.ar+v.inv+v.oa-v.ap-v.ol,ins=[['icash','cash',v.cash,1],['idebt','short-term debt',v.debt,-1],['itax','current tax',v.tax,-1],['ione','the one-off receivable',v.one,1]].filter(x=>on(root,x[0])),err=ins.reduce((q,x)=>q+x[2]*x[3],0);
  return `The left stack is what the business has put into its operations: receivables ${M(v.ar)}, inventory ${M(v.inv)} and other operating assets ${M(v.oa)}, ${M(v.ar+v.inv+v.oa)} in all. The right stack is what suppliers and other operating creditors are funding for it: payables ${M(v.ap)} and other operating liabilities ${M(v.ol)}. The difference, inside the gold perimeter, is <b>oNWC of ${M(right)}</b>: the cash the business itself has tied up to run. `+
  (ins.length?`You have let ${ins.map(x=>x[1]).join(' and ')} inside the perimeter (the hatched grey blocks), so the figure reads ${M(right+err)}, ${err>0?'overstated':'understated'} by <b>${M(Math.abs(err))}</b>. ${ins.some(x=>x[1]==='cash')?'Cash is the output of working capital, not part of it; counting it would make a cash-rich target look capital-hungry. ':''}${ins.some(x=>x[1]==='short-term debt')?'Short-term debt is financing; netting it would hide borrowing inside operations. ':''}Every days ratio, the normalised level and the peg are built on this number, so one wrong account corrupts all of them.`:`Cash, short-term debt, current tax and the one-off stay outside: they are financing, government timing or non-recurring items, not the cost of running the business. <b>Try:</b> tick one of the "wrongly include" boxes and watch the number it corrupts.`);},
 w33_datapack:(v,root)=>{const k=v.dpi-1,share=DP.map((_,i)=>USE.filter(u=>u.includes(i)).length);
  if(rv(root,'dpm','s')==='s')return `Step ${k+1}, <b>${ST[k]}</b>, is lit on the right, and the gold links show the folders it draws on: ${USE[k].map(i=>DP[i]).join(', ')} (${USE[k].length} of the ten). ${USE[k].length>=5?'A step this hungry cannot start until most of the data pack has arrived and been tied to the trial balance, so it sets the critical path.':USE[k].length>=3?'It needs several folders to agree with each other before it can start.':'It needs little, but what it needs must already agree with the trial balance.'} Look at the left column too: the trial balance feeds ${share[0]} steps and the AR aging ${share[1]}. That fan-out is the playbook's reason for one data request on day one, in one format, reused by every step, instead of each workstream asking the target for its own cut. <b>Try:</b> switch to "one folder".`;
  const st=USE.map((u,i)=>u.includes(k)?ST[i]:null).filter(Boolean);return `The <b>${DP[k]}</b> folder is lit on the left, and its links run to ${st.length} step${st.length>1?'s':''}: ${st.join(', ')}. ${st.length>=4?'A folder this widely used is where version drift hurts most: if two steps work from different cuts, their numbers will not tie and the team spends days reconciling copies instead of the business.':st.length>=2?'Two or three steps reading it means it must arrive once, in one format.':'Only one step reads it, but that step cannot start without it.'} Request once, reuse everywhere: the links are our reading of which data each step uses, not a list the playbook prints. <b>Try:</b> step through folders 1 to 10.`;},
 w33_days:(v,root)=>{const pur=v.cogs+v.bld,pb=rv(root,'dpb','p'),dso=v.ar/v.cs*365,dio=v.inv/v.cogs*365,dpoP=pur>0?v.ap/pur*365:0,dpoC=v.ap/v.cogs*365,dpo=pb==='p'?dpoP:dpoC,dcl=v.dr/v.cs*365,ccc=dso+dio-dpo-dcl,gap=dpoC-dpoP;
  return `Each bar turns a balance into days by dividing it by a day of the flow that passes through it. Receivables: ${M(v.ar)} ÷ ${Md(v.cs/365)} of credit sales a day = <b>${f1(dso)} days</b>. Inventory: ${M(v.inv)} ÷ ${Md(v.cogs/365)} of COGS a day = <b>${f1(dio)} days</b>. Payables: ${M(v.ap)} ÷ ${Md((pb==='p'?pur:v.cogs)/365)} of ${pb==='p'?'purchases':'COGS'} a day = <b>${f1(dpo)} days</b>${dcl?`; deferred revenue is ${f1(dcl)} days of sales customers have prepaid`:''}. The net cycle is ${f1(dso)} + ${f1(dio)} − ${f1(dpo)}${dcl?` − ${f1(dcl)}`:''} = <b>${f1(ccc)} days</b>: how long each dollar of sales is funded by the business itself. `+
  (Math.abs(gap)>.5?`The trap is the payables base. Purchases are COGS ${v.bld>=0?'plus':'less'} the ${M(Math.abs(v.bld))} inventory ${v.bld>=0?'build':'drawdown'}, ${M(pur)}, so DPO on COGS reads ${f1(Math.abs(gap))} days ${gap>0?'longer':'shorter'} than on purchases. That difference is not supplier behaviour, just inventory moving, and it is why the playbook measures DPO on purchases. `:'With no inventory build, purchases equal COGS, so both payables bases agree. ')+`<b>Try:</b> raise the inventory build and flip the radio.`;},
 w33_earlypay:v=>{const ds=Math.max(0,v.nd-v.dd),a=aprP(v.d,ds),ax=aprX(v.d,ds),take=a>v.k;if(!ds)return `The discount must be earned by paying before the normal due date, but here the window (${v.dd} days) is not earlier than the due date (${v.nd} days), so there is nothing to trade off. Move "pay within" below "otherwise due in".`;
  return `Paying on day ${v.dd} instead of day ${v.nd} means handing the supplier your cash <b>${ds} days</b> early, and the ${f2(v.d)}% discount is what you earn for it. Annualised the playbook's way, ${f2(v.d)}% ÷ (${ds} ÷ 365) = <b>${f1(a)}% a year</b>; dividing by the ${f1(100-v.d)}% actually paid gives the exact ${f1(ax)}%. The square marks this offer on the map: the dashed line is where the return equals your ${f1(v.k)}% cost of capital, green above it, red below. `+
  (take?`This offer sits in the green: the discount pays more than the money costs, so take it. On ${M(v.pu)} of purchases from this supplier it saves ${M(v.pu*v.d/100)} a year for ${M(v.pu/365*ds)} paid earlier, and DPO falls by ${ds} days on those invoices, which a buyer should see as a choice, not deterioration.`:`This offer sits in the red: your cash earns more elsewhere, so pay on the due date and keep ${M(v.pu/365*ds)} in the business.`)+` The map's shape is the lesson: a small discount for a few days is worth a lot, because it can be earned many times a year. <b>Try:</b> move the due date out and watch the square fall.`;},
 w33_wcgrowth:v=>{const n=need(v.rev,v.g,v.ccc),gmax=v.ccc>0?v.liq/(v.rev*v.ccc/365)*100:Infinity;
  if(v.ccc<=0)return `With a ${v.ccc}-day cycle, customers pay before the business pays its suppliers, so every extra dollar of revenue arrives as cash before it is needed. The red line slopes ${v.ccc<0?'down':'flat'}: growing ${v.g}% ${v.ccc<0?`<b>releases ${M(-n)}</b>`:'ties up nothing'}, and the liquidity line is never tested. That is why prepaid and marketplace models can grow on their own customers' money, and why a diligence team checks that the prepayments are real and renew. <b>Try:</b> drag the cycle above zero.`;
  return `Each extra dollar of revenue has to be funded for the length of the cycle before it comes back as cash, so the cash growth ties up is revenue × growth × cycle ÷ 365: ${M(v.rev)} × ${v.g}% × ${v.ccc} ÷ 365 = <b>${M(n)}</b>. The dashed lines show the same arithmetic at 30, 60 and 90 days, and the red one is your ${v.ccc}-day cycle; the dot is this plan. The gold line is liquidity, cash plus undrawn ABL, ${M(v.liq)}. `+
  (n>v.liq?`The dot sits above it: the plan needs <b>${M(n-v.liq)}</b> more than the business can reach, so the growth has to be funded with outside capital or a shorter cycle. At this cycle the fastest growth liquidity can fund is ${f1(gmax)}%.`:`The dot sits below it, with ${M(v.liq-n)} of headroom; liquidity could fund growth up to ${f1(gmax)}%.`)+` This is the playbook's point that working capital decides how fast a business can grow without new money. <b>Try:</b> cut the cycle by 20 days and watch the line flatten.`;},
 w33_ar:v=>{const a=arCalc(v);return `The bridge walks a year of invoices, ${M(a.inv)}, to the cash that actually reaches the bank. Customers deduct ${f1(v.ded)}% of sales, ${M(a.ded)}, for promotions, damages or penalties; disputes win ${v.rcv}% of that back (${M(a.rec)}). The processor holds ${M(a.res)} in reserve, bad debt costs ${M(a.bd)}, and factoring ${v.fs}% of the book at ${f1(v.fc)}% costs ${M(a.fc)}. <b>${M(a.col)}</b> is collected, ${pct(a.col,a.inv)} of billings, so ${M(a.inv-a.col)} leaks a year. `+
  (v.slip?`The slip is a different kind of cost: paying ${v.slip} days past terms loses nothing, but keeps <b>${M(a.slip)}</b> of cash sitting in receivables, which shows up in DSO and in the working capital a buyer will ask to be delivered at close.`:'Customers pay on terms, so no extra cash is parked in receivables.')+` The leaks and the slip together are why the playbook reconciles revenue to cash rather than reading DSO alone. <b>Try:</b> raise the share won back on dispute.`;},
 w33_inv:v=>{const a=invCalc(v),old=a.amt[1]+a.amt[2]+a.amt[3];return `The ladder sorts ${M(v.stock)} of stock by age. ${M(a.amt[0])} is under 90 days and turning normally; ${M(old)} (${f0(a.slow)}%) has sat longer: ${M(a.amt[1])} at 90–180 days, ${M(a.amt[2])} at 180–360 and ${M(a.amt[3])} past a year. The dashed red boxes inside each rung are the reserve the ladder calls for, ${v.r90}%, ${v.r180}% and ${v.r360}%, <b>${M(a.res)}</b> in all. At ${M(v.demand)} of use a week the stock lasts <b>${f1(a.wos)} weeks</b>. `+
  `Compare the ladder's reserve with the one the company has booked: a shortfall is a quality-of-earnings adjustment and a cut to the inventory a buyer should pay for. ${a.slow>25?'With over a quarter of the stock ageing, a low DIO target is only reachable after a write-down or a clearance sale.':'Most stock is fresh, so DIO is a fair read of how fast it turns.'} <b>Try:</b> push the 360-day share up.`;},
 w33_ap:v=>{const dpo=(1-v.ep/100)*v.pd+v.ep/100*Math.max(0,v.pd-v.de),stretch=v.pd-v.ct,disc=v.pu*v.ep/100*v.dk/100;
  return `The line runs from day 0, when goods arrive, to day 150. The navy dot is the contracted terms, ${v.ct} days; the other dot is when invoices are actually paid, day ${v.pd}. Blending in the ${v.ep}% of purchases paid ${v.de} days early for a discount, DPO is <b>${f1(dpo)} days</b>, so suppliers are funding <b>${M(v.pu/365*dpo)}</b> of the business at ${M(v.pu)} of purchases a year. `+
  (stretch>0?`The red stretch is ${stretch} days past terms, worth ${M(v.pu/365*stretch)} of cash the business holds only because suppliers have not pushed back yet. The playbook flags paid-days slippage with top vendors: it ends in penalties, credit holds or short allocations, and a buyer should not set the peg on it.`:stretch<0?`Paying ${-stretch} days before terms gives away ${M(v.pu/365*-stretch)} of free credit${v.ep?'':' for nothing in return'}.`:'Invoices are paid exactly on terms.')+(v.ep?` The early payments earn ${M(disc)} a year in discounts.`:'')+` <b>Try:</b> bring "actually paid after" back to the terms.`;},
 w33_models:(v,root)=>{const k=rv(root,'bm','retail'),m=MODELS[k],[dio,dso,dpo,dcl]=m[3](v,v.lx),ccc=dio+dso-dpo-dcl;
  return `The top bar is how long cash is out for a ${m[0].toLowerCase()} business: ${f0(dio)} days as stock, then ${f0(dso)} days as receivables. The middle bar is how long others fund it: suppliers for ${f0(dpo)} days${dcl?`, prepaying customers for ${f0(dcl)} more`:''}. The bottom bar is the gap. In this model ${LEG[k]}, set to ${v.lx}. `+
  (ccc>0?`Cash is out longer than others fund it, so the cycle is <b>${f0(ccc)} days</b> and ${M(v.rev)} of revenue ties up <b>${M(v.rev/365*ccc)}</b>.`:`Others fund it longer than it is out, so the cycle is negative, ${f0(ccc)} days, and the business holds <b>${M(-v.rev/365*ccc)}</b> of customers' and suppliers' money.`)+` The playbook's point is that each model has one leg that dominates its cycle, so that is where the review starts. <b>Try:</b> switch models and move the lever.`;},
 w33_iceberg:v=>{const top=v.ar+v.inv-v.ap,below=v.vat+v.res+v.ret-v.ts-v.dr,tot=top+below;return `Above the waterline are the three balances every summary shows: receivables ${M(v.ar)} + inventory ${M(v.inv)} − payables ${M(v.ap)} = <b>${M(top)}</b>. Below it are the smaller operating lines the headline days never see. VAT or GST to recover (${M(v.vat)}), reserves held by processors or for warranties (${M(v.res)}) and project retentions (${M(v.ret)}) add to working capital; trade-spend owed to retailers (${M(v.ts)}) and deferred revenue (${M(v.dr)}) are liabilities that subtract. They net to <b>${M(below)}</b>, so oNWC is ${M(tot)}. `+
  (Math.abs(below)>.15*Math.abs(top)?`That is ${f0(Math.abs(below)/Math.max(1,Math.abs(tot))*100)}% of the total: big enough to move the peg and the purchase-price adjustment. These lines also swing on their own timetables (a VAT refund, a trade-spend settlement, a renewal season), so a month-end snapshot can flatter or punish the seller.`:`Here the hidden part is small, but each line swings with timing and still needs testing before the peg is set.`)+` <b>Try:</b> raise deferred revenue.`;},
 w33_triang:(v,root)=>{const k=rv(root,'tr','dso'),t=TRI[k];return `Two lines, one hidden story. The red line is ${t[0]}, the dashed navy line ${t[1]}; both start in step. `+
  (v.hs>=2?`With a hidden trend of strength ${f1(v.hs)} they separate over the twelve months, and by month 12 the gap is wide. Each line alone could be explained away; side by side they cannot. The playbook's reading is that <b>${t[2]}</b>: ${LEAD_TRI[k]}. That is why it pairs metrics instead of trending one at a time.`:`The hidden trend is weak (${f1(v.hs)}), so the two lines still move together and nothing is being masked yet.`)+` The shapes are illustrative; the readings are the playbook's. <b>Try:</b> switch pairs.`;},
 w33_ews:v=>{const e=ewsRun(v),tw=v.dr>0?Math.ceil((v.th-v.l0)/v.dr):null;return `The line is an early-warning indicator watched weekly, for example the share of receivables over 60 days. It starts at ${f1(v.l0)}, drifts ${f2(v.dr)} a week and jumps up and down by up to ${f1(v.nz)} with noise. The red dashed line is the alarm threshold, ${f1(v.th)}. `+
  (e.hit===null?`It is never crossed in 26 weeks${tw!==null&&tw>0?`; the trend alone would take ${tw} weeks`:''}, so the lamp stays dark. A quiet indicator is only reassuring if the threshold is low enough to matter.`:`The lamp lights in <b>week ${e.hit+1}</b>. ${e.fal?`It was noise that tripped it: the trend underneath is still at ${f1(v.l0+v.dr*e.hit)}${tw!==null&&tw>=0?` and would only cross in week ${tw+1}`:''}. An early false alarm is cheap if someone checks it; too many and the team stops listening.`:'The trend itself carried it over, so it is a real signal, and every week it arrives before month-end is a week of response time.'}`)+` Setting the threshold is a trade: lower means earlier and noisier. <b>Try:</b> raise the noise.`;},
 w33_redflag:(v,root)=>{const q=rfCalc(v,root);return `The flag is <b>${q.r[0].toLowerCase()}</b>, at ${q.r[2]} ${f1(q.sev)}. On ${M(v.R)} of revenue it puts <b>${M(q.hit)}</b> of cash at risk over the next six months if nobody acts (the red bar). The response the playbook pairs with it stops ${v.eff}% of the damage, but only from the day it starts: starting after ${v.wk} weeks, ${f0(Math.min(1,v.wk/26)*100)}% of the window has already gone, so the loss falls only to ${M(q.net)} and the response saves <b>${M(q.hit-q.net)}</b>. `+
  `The lesson is in the shape: every week of waiting converts saveable cash into lost cash, which is why each red flag should have its response (a deductions war room, wider cash ranges, a SKU freeze and count-integrity sprint, supply-chain finance or early pay, tighter milestones) agreed before it fires. The sizing is our illustration, not the playbook's. <b>Try:</b> set the weeks to 0.`;},
 w33_levers:v=>{const rows=[['AR and collections',v.R/365*v.a,`${v.a} days × ${Md(v.R/365)} of revenue a day`],['inventory',v.cg/365*v.b,`${v.b} days × ${Md(v.cg/365)} of COGS a day`],['payables',v.pu/365*v.c,`${v.c} days × ${Md(v.pu/365)} of purchases a day`],['SaaS prepay',v.R*v.p/100*.5,`${v.p} points of customers moved to annual prepay`],['retentions',v.rr,'released at milestones']].filter(r=>r[1]>0),tot=rows.reduce((q,r)=>q+r[1],0);
  return `Each lever turns days into dollars at its own rate: a day of DSO is worth revenue ÷ 365 (${Md(v.R/365)}), a day of DIO COGS ÷ 365 (${Md(v.cg/365)}), a day of DPO purchases ÷ 365 (${Md(v.pu/365)}). `+(rows.length?`Here ${rows.map(r=>`${r[0]} releases ${M(r[1])} (${r[2]})`).join('; ')}, <b>${M(tot)}</b> in all.`:'No lever is moved, so nothing is released.')+
  ` That cash comes out <b>once</b>: the balance steps down and stays there, so it belongs in the cash bridge and the peg discussion, not in EBITDA or a yearly savings line. Each lever also has a cost the bars do not show: tighter terms can lose customers, less stock can cost service levels, slower payment can cost supplier goodwill. <b>Try:</b> compare 10 days of DIO with 10 days of DSO.`;},
 w33_13wk:v=>{const r=wkRun(v),net=v.rc-v.py;return `The line is cash at the end of each of the next 13 weeks. It opens at ${M(v.oc)}; ${M(v.rc)} comes in and ${M(v.py)} goes out every week, a net ${net>=0?'gain':'drain'} of ${M(Math.abs(net))}. In week ${v.lw} a large customer holds back ${M(v.lh)}, which arrives ${v.la} weeks later, so the line dips and recovers. The low point is <b>${M(r.low)} in week ${r.lw}</b>. `+
  (r.brk?`From week ${r.brk} cash is below the ${M(v.mb)} buffer (red dots): payroll, rent or a critical supplier is at risk. The weekly stand-up sees this ${r.brk} weeks ahead, in time to chase the customer, draw the revolver or hold a discretionary payment, which a month-end view would not.`:`Cash never falls below the ${M(v.mb)} buffer, so the late payment is an inconvenience the weekly stand-up tracks against the forecast, not a crisis.`)+` <b>Try:</b> make the late payment bigger and slower.`;},
 w33_canvas:v=>{const ccc=v.dso+v.dio-v.dpo-v.dcl,onwc=v.R/365*ccc;return `The Canvas is the playbook's one-page summary for a segment or channel, filled live. With DSO ${v.dso}, DIO ${v.dio} and DPO ${v.dpo}${v.dcl?`, less ${v.dcl} days of deferred revenue`:''}, the cycle is <b>${ccc} days</b>, so ${M(v.R)} of revenue ties up <b>${M(onwc)}</b>${ccc>0?`, turning ${f1(365/ccc)} times a year`:''}. The exposure box shows the five largest customers holding ${v.tc}% of receivables${v.tc>40?': one of them paying late would move the whole segment':''}. The lever box prices a five-day DSO cut at ${M(v.R/365*5)}, the kind of action that needs an owner, a date and a cash impact. `+
  `The confidence strip says how far to trust it (${['','low','medium','high'][v.cf]}): ${v.cf<3?'not yet tied to the general ledger or verified, so nobody should set a price or a peg on it':'tied to the general ledger and verified'}. <b>Try:</b> raise the top-5 share and lower the confidence.`;},
 w33_ready:(v,root)=>{const ok=ACC.map((_,i)=>on(root,'ac'+i)),n=ok.filter(Boolean).length,miss=ACC.filter((_,i)=>!ok[i]);return `Each tick box is one of the six acceptance criteria the playbook sets before a working-capital review is decision-grade, and each green block is one that is met: <b>${n} of 6</b>. `+
  (miss.length?`Still missing: ${miss.map(m=>m.toLowerCase()).join('; ')}. Each gap is a question the investment committee will ask and the team cannot yet answer with evidence, which is how a peg or a price ends up argued from opinion. The review is not decision-grade until they are done.`:`All six are met: definitions and the perimeter tied to the GL, days and the cycle by segment with their tails, a bridge with plain-English drivers, the detailed tests, a 13-week view with model toggles, and confidence labels with sign-off. That is what lets the committee rely on the working-capital conclusions.`);}
});
Object.assign(F.MCAP,{
 w33_apr3d:v=>{const a=aprP(v.d,v.ds),be=v.d*365/v.k;return `The surface is the early-pay return for every mix of discount (depth) and days saved (across), on the playbook's formula: discount ÷ (days saved ÷ 365). The gold sheet is your ${f1(v.k)}% cost of capital. Where the surface rises above the sheet (green), paying early earns more than the money costs; where it sinks below (red), keep the cash. This offer, ${f2(v.d)}% for paying ${v.ds} days early, sits at <b>${f1(a)}%</b>, ${a>=v.k?'above':'below'} the sheet. The surface rockets up at the left because a discount earned on only a few days can be earned many times a year; at ${f2(v.d)}% it clears your cost of capital as long as no more than <b>${f0(be)} days</b> are saved. <b>Try:</b> raise the cost of capital and watch the sheet swallow the right side.`;},
 w33_growth3d:v=>{const n=need(v.rev,v.g,v.ccc);return `The surface is the cash growth ties up, revenue × growth × cycle ÷ 365, for every mix of growth (across) and cash cycle (depth), at ${M(v.rev)} of revenue. The gold sheet is liquidity, ${M(v.liq)}. Where the surface breaks through the sheet (red), the growth needs outside capital; below it, today's liquidity can fund it. Your plan, ${v.g}% growth on a ${v.ccc}-day cycle, needs <b>${M(n)}</b>, ${n>v.liq?`${M(n-v.liq)} more than is available`:`leaving ${M(v.liq-n)} of headroom`}. Notice the fold: at a negative cycle the surface drops below zero, because there growth releases cash. Moving along the cycle axis shows how much a shorter cycle would free for the same growth. <b>Try:</b> rotate to look along the growth axis.`;},
 w33_inv3d:v=>{const old=v.stock*v.old/100;return `Each stack is stock on the shelf for one SKU family (across) and one age bucket (depth), coloured from fresh green to red past 360 days, for ${M(v.stock)} of inventory. ${f0(v.old)}% of it, <b>${M(old)}</b>, is older than 90 days, and ${M(old*.15)} sits on the oldest shelves. The unevenness slider (${f1(v.sk)}) piles more of it into a few families: ${v.sk>3?'the tall red stacks at the right are where a write-down or clearance plan should start':'spread evenly, no single family stands out, so the review has to look SKU by SKU'}. In diligence, those red stacks are cash that will not come back without a write-down, and they are the first place to test the company's reserve. <b>Try:</b> push unevenness to 10.`;},
 w33_ews3d:v=>{const l=lead(v.th,v.dr,v),top=v.dmg-v.need*v.dr;return `The surface is the weeks of warning an alarm gives before the damage level (${f1(v.dmg)}) is reached: (damage level − threshold) ÷ drift, for every threshold (across) and weekly drift (depth). The gold sheet is the ${v.need} weeks the response needs to work. Your setting, a threshold of ${f1(v.th)} with a drift of ${f2(v.dr)} a week, gives <b>${f1(l)} weeks</b>, ${l>=v.need?'enough':'not enough'}. To leave ${v.need} weeks at this drift the threshold must be no higher than <b>${f1(top)}</b>. The surface climbs steeply where drift is slow, so a slightly lower threshold buys many more weeks; where drift is fast it flattens near zero and no threshold helps, which is when the response must already be agreed before the flag fires. <b>Try:</b> drag the drift up.`;}
});

/* shared with widgets_w3d.js (the 3D metaphors and the view switch): data, maths and each Try-it's own controls */
F._w33={M,U0,D,f1,on,rv,chk,rad,DP,ST,USE,aprP,aprX,need,arCalc,AGE,invCalc,MODELS,TRI,RF,ACC,rng,lead,
 CTL:{
  onwc:()=>[F.slider('Trade receivables ($M)','ar',0,150,1,48)+F.slider('Inventory ($M)','inv',0,150,1,34)+F.slider('Other operating assets ($M)','oa',0,40,1,6)+F.slider('Trade payables ($M)','ap',0,150,1,25)+F.slider('Other operating liabilities ($M)','ol',0,40,1,9)
 +F.slider('Cash on hand ($M)','cash',0,60,1,20)+F.slider('Short-term debt ($M)','debt',0,60,1,15)+F.slider('Current tax payable ($M)','tax',0,20,1,4)+F.slider('One-off receivable, e.g. an insurance claim ($M)','one',0,30,1,6)
 +chk('icash','Wrongly include cash',false)+chk('idebt','Wrongly include short-term debt',false)+chk('itax','Wrongly include current tax',false)+chk('ione','Wrongly include the one-off',false),
   {ar:U0,inv:U0,oa:U0,ap:U0,ol:U0,cash:U0,debt:U0,tax:U0,one:U0}],
  datapack:()=>[rad('dpm','Show',[['s','one step'],['f','one folder']],'s')+F.slider('Which (1–10)','dpi',1,10,1,3),
   {dpi:v=>v}],
  days:()=>[F.slider('Credit sales ($M a year)','cs',50,1000,10,400)+F.slider('Average trade AR ($M)','ar',0,200,1,48)+F.slider('COGS ($M a year)','cogs',20,800,10,240)+F.slider('Average inventory ($M)','inv',0,200,1,34)+F.slider('Average trade AP ($M)','ap',0,200,1,25)+F.slider('Inventory build in the year ($M)','bld',-40,80,1,30)+F.slider('Deferred revenue ($M)','dr',0,200,1,0)
 +rad('dpb','DPO measured on',[['p','purchases (the playbook)'],['c','COGS']],'p'),
   {cs:U0,ar:U0,cogs:U0,inv:U0,ap:U0,bld:v=>(v<0?'−$':'+$')+Math.abs(v)+'M',dr:U0}],
  earlypay:()=>[F.slider('Discount offered (%)','d',0.25,4,0.25,2)+F.slider('Pay within (days) to earn it','dd',0,30,1,10)+F.slider('Otherwise due in (days)','nd',15,120,1,30)+F.slider('Your cost of capital (%)','k',2,30,0.5,12)+F.slider('Annual purchases from this supplier ($M)','pu',1,200,1,40),
   {d:v=>F.fmt(v,2)+'%',dd:v=>v+' d',nd:v=>v+' d',k:v=>F.fmt(v,1)+'%',pu:U0}],
  wcgrowth:()=>[F.slider('Revenue today ($M)','rev',20,2000,10,400)+F.slider('Revenue growth next year (%)','g',0,60,1,20)+F.slider('Net cash conversion cycle (days)','ccc',-60,150,1,65)+F.slider('Liquidity available: cash + undrawn ABL ($M)','liq',0,200,1,12),
   {rev:U0,g:v=>v+'%',ccc:v=>v+' d',liq:U0}],
  ar:()=>[F.slider('Invoiced sales ($M a year)','sales',10,1000,10,400)+F.slider('Deductions taken by customers (% of sales)','ded',0,10,0.1,3)+F.slider('Deductions won back on dispute (%)','rcv',0,100,5,40)+F.slider('Processor reserve held (% of sales)','res',0,5,0.1,1.5)+F.slider('Bad debt (% of sales)','bd',0,5,0.1,0.5)+F.slider('Share of receivables factored (%)','fs',0,100,5,20)+F.slider('Factoring cost (% of amount)','fc',0,5,0.1,1.5)+F.slider('Paid-days slip past terms (days)','slip',0,30,1,7),
   {sales:U0,ded:v=>F.fmt(v,1)+'%',rcv:v=>v+'%',res:v=>F.fmt(v,1)+'%',bd:v=>F.fmt(v,1)+'%',fs:v=>v+'%',fc:v=>F.fmt(v,1)+'%',slip:v=>v+' d'}],
  inv:()=>[F.slider('Inventory at cost ($M)','stock',1,300,1,34)+F.slider('Cost of goods used a week ($M)','demand',0.1,20,0.1,4.6)+F.slider('Share aged 90–180 days (%)','s90',0,60,1,14)+F.slider('Share aged 180–360 days (%)','s180',0,40,1,7)+F.slider('Share older than 360 days (%)','s360',0,30,1,4)
 +F.slider('Reserve on 90–180 days (%)','r90',0,50,5,10)+F.slider('Reserve on 180–360 days (%)','r180',0,100,5,50)+F.slider('Reserve on 360 days + (%)','r360',0,100,5,100),
   {stock:U0,demand:v=>'$'+F.fmt(v,1)+'M',s90:v=>v+'%',s180:v=>v+'%',s360:v=>v+'%',r90:v=>v+'%',r180:v=>v+'%',r360:v=>v+'%'}],
  ap:()=>[F.slider('Purchases ($M a year)','pu',10,1000,10,270)+F.slider('Contracted terms (days)','ct',0,120,1,45)+F.slider('Actually paid after (days)','pd',0,150,1,52)+F.slider('Share paid early for a discount (%)','ep',0,100,5,10)+F.slider('Early-pay discount (%)','dk',0,4,0.25,2)+F.slider('Days early when taking it','de',0,60,1,20),
   {pu:U0,ct:v=>v+' d',pd:v=>v+' d',ep:v=>v+'%',dk:v=>F.fmt(v,2)+'%',de:v=>v+' d'}],
  models:()=>[rad('bm','Business model',Object.entries(MODELS).map(([k,m])=>[k,m[0]]),'retail')+F.slider('The model\'s own lever (see label above the chart)','lx',0,100,1,30)+F.slider('Revenue ($M)','rev',10,2000,10,400),
   {lx:v=>v,rev:U0}],
  iceberg:()=>[F.slider('Trade receivables ($M)','ar',0,150,1,48)+F.slider('Inventory ($M)','inv',0,150,1,34)+F.slider('Trade payables ($M)','ap',0,150,1,25)+F.slider('VAT / GST receivable ($M)','vat',0,30,0.5,4)+F.slider('Processor and warranty reserves ($M)','res',0,30,0.5,5)+F.slider('Project retentions ($M)','ret',0,30,0.5,3)+F.slider('Trade-spend accruals ($M, a liability)','ts',0,30,0.5,6)+F.slider('Deferred revenue ($M, a liability)','dr',0,80,1,10),
   {ar:U0,inv:U0,ap:U0,vat:U0,res:U0,ret:U0,ts:U0,dr:U0}],
  triang:()=>[rad('tr','Pair',Object.entries(TRI).map(([k,t])=>[k,t[0]+' vs '+t[1]]),'dso')+F.slider('Strength of the hidden trend','hs',0,10,0.5,6),
   {hs:v=>F.fmt(v,1)}],
  ews:()=>[F.slider('Starting level (e.g. % AR over 60 days)','l0',0,30,0.5,8)+F.slider('Drift a week','dr',-0.5,2,0.05,0.4)+F.slider('Week-to-week noise','nz',0,4,0.1,1)+F.slider('Alarm threshold','th',5,40,0.5,14),
   {l0:v=>F.fmt(v,1),dr:v=>F.fmt(v,2),nz:v=>F.fmt(v,1),th:v=>F.fmt(v,1)}],
  redflag:()=>[rad('rf','Red flag',Object.entries(RF).map(([k,r])=>[k,r[0]]),'ded')+F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('Severity (the flag\'s own measure)','sv',0,20,0.5,6)+F.slider('Weeks before the response starts','wk',0,26,1,8)+F.slider('Share of the hit the response stops (%)','eff',0,100,5,70),
   {R:U0,sv:v=>F.fmt(v,1),wk:v=>v+' w',eff:v=>v+'%'}],
  levers:()=>[F.slider('Revenue ($M)','R',10,2000,10,400)+F.slider('COGS ($M)','cg',5,1500,5,240)+F.slider('Purchases ($M)','pu',5,1500,5,270)+F.slider('DSO cut (days)','a',0,30,1,5)+F.slider('DIO cut (days)','b',0,60,1,10)+F.slider('DPO extension, within terms (days)','c',0,30,1,5)+F.slider('Prepay share raised (points, SaaS)','p',0,50,1,0)+F.slider('Retentions released ($M)','rr',0,40,1,0),
   {R:U0,cg:U0,pu:U0,a:v=>v+' d',b:v=>v+' d',c:v=>v+' d',p:v=>v+' pts',rr:U0}],
  'w13':()=>[F.slider('Opening cash ($M)','oc',0,100,1,25)+F.slider('Receipts a week ($M)','rc',1,50,0.5,8)+F.slider('Payments a week ($M)','py',1,50,0.5,8.2)+F.slider('Week a big customer pays late','lw',1,13,1,6)+F.slider('Amount held back that week ($M)','lh',0,30,1,10)+F.slider('Weeks until it arrives','la',1,8,1,3)+F.slider('Minimum cash buffer ($M)','mb',0,40,1,10),
   {oc:U0,rc:v=>'$'+F.fmt(v,1)+'M',py:v=>'$'+F.fmt(v,1)+'M',lw:v=>'week '+v,lh:U0,la:v=>v+' w',mb:U0}],
  canvas:()=>[F.slider('Segment revenue ($M)','R',10,1000,10,180)+F.slider('DSO','dso',0,120,1,52)+F.slider('DIO','dio',0,150,1,48)+F.slider('DPO','dpo',0,120,1,41)+F.slider('DCL','dcl',0,180,1,0)+F.slider('Top-5 customers\' share of AR (%)','tc',0,100,1,38)+F.slider('Confidence','cf',1,3,1,2),
   {R:U0,dso:D,dio:D,dpo:D,dcl:D,tc:v=>v+'%',cf:v=>['','low','medium','high'][v]}],
  ready:()=>[ACC.map((a,i)=>chk('ac'+i,a,i<3)).join(''),
   {}]}};
})();

/* CDD Playbook 13.3: a 3D metaphor for every Try-it (2026-12-04).
   Each scene is a third view on its Try-it (Try it | Metaphor | 3D metaphor), driven by the Try-it's own controls and maths
   (F._w33, exported by widgets_w.js). The story plays when the tab opens and on ▶ Replay; moving a control shows the end state.
   Every scene has hovers on its parts, a "What is happening" caption written for the current values, and a
   "Where the metaphor breaks" note. Where depth carries meaning it is honest: tank volume = daily flow × days, pipe volume = oNWC. */
(function(){
const F=window.FINW;if(!F||!F.s3||!F._w33||!window.THREE)return;const W=F._w33,THR=window.THREE;
const {M,on,rv}=W;
const RED='#A33A2B',GREEN='#2E6B4A',NAVY='#0E1D45',GOLD='#8A6622',GOLD2='#B8913A',MID='#24386E',TEAL='#2F6F73',SLATE='#4A5674',GREY='#9AA3B5',PLUM='#6B4FA0',WATER='#4F86C6',PALE='#E9ECF3',ICE='#EAF2FA';
const Md=x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),2)+'M',f0=x=>F.fmt(x,0),f1=x=>F.fmt(x,1),f2=x=>F.fmt(x,2),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),seg=(u,a,b)=>cl((u-a)/(b-a),0,1);
const cap=(t,brk)=>`<div class="mcap"><b>What is happening.</b> ${t}</div><div class="mbreak"><b>Where the metaphor breaks:</b> ${brk}</div>`;
F.W3CAP=F.W3CAP||{};
/* M3: mount a 3D metaphor on a Try-it's controls. o: {of, cam, h, dur, build(x,s), calc(v,root,s)->d, frame(x,d,u,s,v), kpis(d,v,root), cap(d,v,root), brk} */
const M3=(name,o)=>{F.W3CAP[name]=o.cap;F[name]=root=>{const [ctl,fmts]=W.CTL[o.of]();return F.s3(root,{height:o.h||480,cam:o.cam,ctl,fmts,replay:(x,v,s)=>{s.t0=-1;},
 build(x,s){o.build(x,s);s.t0=-1;},
 update(x,v,s){s.d=o.calc(v,x.root,s);s.v=v;const fr=u=>{try{o.frame(x,s.d,u,s,v);}catch(e){console.error(name,e);}};
  if(s.t0===-1)fr(0);else{s.t0=null;fr(1);}
  x.loop=now=>{if(s.t0===-1)s.t0=now;if(s.t0==null)return false;const u=Math.min(1,(now-s.t0)/(o.dur||3600));fr(F.ease(u));if(u>=1){s.t0=null;return false;}return true;};
  return (o.kpis?o.kpis(s.d,v,x.root):'')+cap(o.cap(s.d,v,x.root),o.brk);}});};};
const col=(m,c)=>{(m.isMesh?[m]:[]).concat(m.children||[]).forEach(q=>{if(q.material&&q.material.color&&q.isMesh)q.material.color.set(c);});};
const opa=(m,a)=>{(m.isMesh?[m]:[]).concat(m.children||[]).forEach(q=>{if(q.material&&q.isMesh){q.material.transparent=a<1;q.material.opacity=a;q.material.depthWrite=a>=.6;}});};
const car=(x,c,s=1)=>{const g=new THR.Group();x.box(.56*s,.3*s,1.05*s,c,0,.08*s,0,{parent:g});x.box(.46*s,.24*s,.55*s,c,0,.38*s,-.06*s,{parent:g,eo:.2});
 [[-.22,.36],[.22,.36],[-.22,-.36],[.22,-.36]].forEach(([a,b])=>{const w=new THR.Mesh(new THR.CylinderGeometry(.1*s,.1*s,.08*s,10),x.mat('#2B2F38'));w.rotation.z=Math.PI/2;w.position.set(a*s*1.2,.1*s,b*s);g.add(w);});
 x.scene.add(g);return g;};
const tube=(x,pts,r,c,op=1)=>{const cv=new THR.CatmullRomCurve3(pts.map(p=>new THR.Vector3(...p)));const m=new THR.Mesh(new THR.TubeGeometry(cv,24,r,8,false),x.mat(c,op));x.scene.add(m);return m;};
const cylX=(x,r,len,c,cx,cy,cz,op=1)=>{const m=x.cyl(r,len,c,0,0,0,{op,seg:28});m.rotation.z=Math.PI/2;m.position.set(cx,cy,cz);return m;};

/* =========================== 1. oNWC: a parking garage =========================== */
const PER=4;   /* $M per parked car */
M3('w33_m3_garage',{of:'onwc',cam:{r:26,theta:-.42,phi:1.36,target:[0,3,1.5]},h:500,dur:4200,
 build(x,s){x.ground(30,22,'#E4E7EE');
  /* the perimeter: a gold kerb around the garage footprint */
  [[0,-3.6,17,.18],[0,3.6,17,.18],[-8.5,0,.18,7.2],[8.5,0,.18,7.2]].forEach(([a,b,w,d])=>x.box(w,.16,d,GOLD2,a,0,b,{edge:false}));
  s.lvl=[0,2.7,5.4];s.slab=s.lvl.map((y,i)=>x.box(16.4,.14,6.8,i?'#D3D8E2':'#C9CED9',0,y,0,{eo:.15,op:i?.78:1}));
  [[-8,-3.2],[8,-3.2],[-8,3.2],[8,3.2]].forEach(([a,b])=>x.box(.28,7.8,.28,'#B9C0CE',a,0,b,{eo:.15}));
  s.cars=[0,1,2].map(f=>Array.from({length:38},(_,i)=>{const g=car(x,[MID,GOLD2,TEAL][f]);g.position.set(-7.25+(i%19)*.8,s.lvl[f]+.16,i<19?-1.7:1.7);return g;}));
  /* suppliers' bays: a teal roof plate over each car the suppliers fund */
  s.plates=Array.from({length:50},()=>x.box(.7,.06,1.2,PLUM,0,0,0,{op:.75,edge:false}));
  s.street=[['cash',GREY],['debt',GREY],['tax',GREY],['one-off',GREY]].map(([n],i)=>{const g=car(x,GREY,1.15);g.position.set(-6+i*4,0,8.4);return g;});
  s.lab=[0,1,2].map(f=>x.label('',-9.6,s.lvl[f]+.9,0));s.lSup=x.label('',9.4,5.4,0,'');s.lNet=x.label('',0,7.6,0,'green');
  s.lSt=s.street.map((g,i)=>x.label('',-6+i*4,1.5,8.4));x.label('<b>the street</b> · outside the perimeter',0,.2,11.2,'ax');x.label('<b>the gold kerb</b> · the oNWC perimeter',-8.6,.3,4.6,'gold');
  const d=()=>s.d||{};
  ['receivables','inventory','other operating assets'].forEach((n,f)=>s.cars[f].forEach(g=>x.tip(g,()=>({k:'A parked car · '+n,t:`${PER} $M of ${n}`,v:`this floor holds ${M([d().v.ar,d().v.inv,d().v.oa][f])}`,n:'Anything parked inside the kerb is cash the business has had to put into its operations: sold but not yet collected, or bought and not yet sold.'}))));
  s.plates.forEach(p=>x.tip(p,()=>({k:'A supplier\'s bay',t:'Paid for by suppliers and other operating creditors',v:`payables ${M(d().v.ap)} + other ${M(d().v.ol)}`,n:'Payables and accruals are space someone else is funding. Subtract them and what is left is the space the business funds itself: oNWC.'})));
  const SN=['Cash','Short-term debt','Current tax','The one-off'],WH=['a financing item: it is what working capital produces','financing, not operations','a government timing item','not recurring, so it would flatter every future year'];
  s.street.forEach((g,i)=>x.tip(g,()=>({k:'On the street',t:SN[i]+(d().ins&&d().ins[i]?' · driven in by mistake':''),v:M([d().v.cash,d().v.debt,d().v.tax,d().v.one][i]),n:WH[i]+'. It never belongs inside the perimeter.'})));},
 calc(v,root){const right=v.ar+v.inv+v.oa-v.ap-v.ol,ins=['icash','idebt','itax','ione'].map(k=>on(root,k)),sg=[1,-1,-1,1],amt=[v.cash,v.debt,v.tax,v.one];
  const err=ins.reduce((q,b,i)=>q+(b?sg[i]*amt[i]:0),0);return {v,right,ins,err,wrong:right+err,n:[v.ar,v.inv,v.oa].map(a=>Math.round(a/PER)),np:Math.round((v.ap+v.ol)/PER)};},
 frame(x,d,u,s){const n=d.n,tot=n[0]+n[1]+n[2];let shown=Math.round(seg(u,0,.55)*tot);
  s.cars.forEach((fl,f)=>fl.forEach((g,i)=>{const vis=i<n[f]&&i<38;const k=(f?n[0]:0)+(f>1?n[1]:0)+i;g.visible=vis&&k<shown;}));
  /* plates fall onto the last cars, top floor first */
  const slots=[];for(let f=2;f>=0;f--)for(let i=Math.min(n[f],38)-1;i>=0;i--)slots.push([f,i]);
  const pu=seg(u,.6,.8);s.plates.forEach((p,j)=>{const sl=slots[j];if(!sl||j>=d.np){p.visible=false;return;}const g=s.cars[sl[0]][sl[1]];p.visible=pu>0;p.position.set(g.position.x,g.position.y+.75+(1-pu)*3,g.position.z);});
  const iu=seg(u,.82,1),spot=[[-6.6,-0],[-5.6,0],[-4.6,0],[-3.6,0]];
  s.street.forEach((g,i)=>{const inn=d.ins[i];const t=inn?iu:0;g.position.set(-6+i*4+(spot[i][0]-(-6+i*4))*t,0,8.4+(.1-8.4)*t);col(g,inn&&t>.5?RED:GREY);
   s.lSt[i].set(`<b>${['cash','debt','tax','one-off'][i]}</b> ${M([d.v.cash,d.v.debt,d.v.tax,d.v.one][i])}${inn?' · <span style="color:#A33A2B">counted</span>':''}`,g.position.x,1.5,g.position.z);});
  ['receivables','inventory','other'].forEach((nm,f)=>s.lab[f].set(`<b>${nm}</b> ${M([d.v.ar,d.v.inv,d.v.oa][f])}`,-9.8,s.lvl[f]+.9,0));
  s.lSup.set(pu>0?`<b>suppliers' bays</b> (purple) − ${M(d.v.ap+d.v.ol)}`:'',9.6,6.6,0,pu>0);
  s.lNet.set(u>.8?`<b>oNWC ${M(d.right)}</b>${d.err?` · counted ${M(d.wrong)}`:''}`:'',0,8.8,0,u>.8);},
 kpis:d=>F.kpis([['Cars parked inside',`${d.n[0]+d.n[1]+d.n[2]} (${M(d.v.ar+d.v.inv+d.v.oa)})`],['Suppliers\' bays',`${d.np} (−${M(d.v.ap+d.v.ol)})`],['oNWC',M(d.right),'good'],['Error from cars on the street',d.err?M(d.err):'none',d.err?'bad':'good']]),
 cap:(d)=>{const v=d.v,names=['cash','short-term debt','current tax','the one-off'],inn=names.filter((_,i)=>d.ins[i]);
  return `Each car is ${PER} $M the business has parked in its operations. The receivables floor holds ${M(v.ar)} (sold, not yet collected), the inventory floor ${M(v.inv)} (bought, not yet sold) and the top floor ${M(v.oa)} of other operating assets: ${M(v.ar+v.inv+v.oa)} in all. The purple plates mark the bays suppliers and other operating creditors are paying for, ${M(v.ap+v.ol)}, because the business has their goods and services but has not paid yet. What the business funds itself is the difference: <b>oNWC of ${M(d.right)}</b>. `+
   (inn.length?`You have driven ${inn.join(' and ')} in from the street, so the garage now counts ${M(d.wrong)}, ${d.err>0?'overstating':'understating'} the operating cash tied up by ${M(Math.abs(d.err))}. Every days ratio, every peg and every normalisation built on that number inherits the error, which is why the playbook prints the perimeter on every exhibit.`:`Nothing on the street is counted: cash is what the garage produces, debt and tax are how it is financed or taxed, and a one-off will not recur. <b>Try:</b> tick "wrongly include cash" and watch a grey car drive in and turn red.`);},
 brk:'cars are lumps of $4M, so small balances round to whole cars; and a real perimeter is a list of general-ledger accounts, decided once and applied to every period, not a line on the ground.'});

/* =========================== 2. Data pack: a mail room with pneumatic tubes =========================== */
M3('w33_m3_mailroom',{of:'datapack',cam:{r:25,theta:-.18,phi:1.12,target:[-.5,2.4,0]},h:470,dur:2600,
 build(x,s){x.ground(28,16,'#E7E3DA');
  x.box(4.2,7,1.4,'#C9B894',-8.2,0,0,{eo:.2});   /* the pigeonhole wall */
  s.fold=W.DP.map((n,i)=>{const r=i%5,c=Math.floor(i/5);return x.box(1.7,1.05,1.1,'#F4EEDF',-9.2+c*2,.4+r*1.3,.3,{eo:.35});});
  s.desk=W.ST.map((n,i)=>{const X=-.5+(i%5)*2.9,Z=i<5?-1.6:2.8;const g=new THR.Group();x.box(1.6,.9,1,'#E6EBF6',0,0,0,{parent:g});x.box(1.8,.12,1.2,'#B9C3DA',0,.9,0,{parent:g});g.position.set(X,0,Z);x.scene.add(g);g.userData.p=[X,1.1,Z];return g;});
  s.tubes=[];W.USE.forEach((fs,si)=>fs.forEach(fi=>{const r=fi%5,c=Math.floor(fi/5),a=[-9.2+c*2+.9,.9+r*1.3,.9],b=s.desk[si].userData.p;
   const m=tube(x,[a,[a[0]+3,a[1]+2.4,a[2]+1],[(a[0]+b[0])/2,5.2,(a[2]+b[2])/2],[b[0],b[1]+1.4,b[2]],b],.05,'#D9DDE6',.5);m.userData.fi=fi;m.userData.si=si;s.tubes.push(m);}));
  s.lf=W.DP.map((n,i)=>{const r=i%5,c=Math.floor(i/5);return x.label(n,-9.2+c*2-.4,.95+r*1.3,2.3,'gold');});
  s.ld=W.ST.map((n,i)=>x.label(`${i+1}. ${n}`,s.desk[i].userData.p[0],1.9,s.desk[i].userData.p[2]));s.lT=x.label('',-8.2,7.8,0,'gold');
  const d=()=>s.d||{};
  s.fold.forEach((m,i)=>x.tip(m,()=>({k:'A data-pack folder',t:W.DP[i],v:`feeds ${W.USE.filter(u=>u.includes(i)).length} of the ten steps`,n:'Requested once, in one format, then piped to every step that needs it.'})));
  s.desk.forEach((g,i)=>x.tip(g,()=>({k:'A step of the method',t:`${i+1}. ${W.ST[i]}`,v:`draws on ${W.USE[i].length} folder${W.USE[i].length>1?'s':''}`,n:W.USE[i].map(j=>W.DP[j]).join(' · ')})));
  s.tubes.forEach(m=>x.tip(m,()=>({k:'A tube · our reading',t:`${W.DP[m.userData.fi]} → ${W.ST[m.userData.si]}`,n:'Which data each step uses is our reading of the method, not a list the playbook prints.'})));},
 calc(v,root){const mode=rv(root,'dpm','s'),k=v.dpi-1;return {mode,k,n:mode==='s'?W.USE[k].length:W.USE.filter(u=>u.includes(k)).length};},
 frame(x,d,u,s){const lit=(fi,si)=>d.mode==='s'?si===d.k&&W.USE[si].includes(fi):fi===d.k&&W.USE[si].includes(fi);const pu=seg(u,.15,.8);
  s.tubes.forEach(m=>{const L=lit(m.userData.fi,m.userData.si);col(m,L?GOLD2:'#D9DDE6');opa(m,L?.35+.65*pu:.35);m.scale.set(1,1,1);});
  s.fold.forEach((m,i)=>{const L=d.mode==='f'?i===d.k:W.USE[d.k].includes(i)&&d.mode==='s';col(m,L?GOLD2:'#F4EEDF');const r=i%5,c=Math.floor(i/5);m.position.z=.3+.55+(L?pu*1.1:0);m.position.x=-9.2+c*2;s.lf[i].set(null,-9.2+c*2-.4,.95+r*1.3,2.3,L&&pu>.3);});
  s.desk.forEach((g,i)=>{const L=d.mode==='s'?i===d.k:W.USE[i].includes(d.k);col(g.children[0],L&&pu>.6?MID:'#E6EBF6');});
  s.lT.set(d.mode==='s'?`<b>step ${d.k+1}</b> pulls ${d.n} folder${d.n>1?'s':''}`:`<b>${W.DP[d.k]}</b> feeds ${d.n} steps`,-8.2,7.8,0);},
 kpis:d=>F.kpis([[d.mode==='s'?`Folders step ${d.k+1} pulls`:`Steps "${W.DP[d.k]}" feeds`,String(d.n)],['Tubes in the room',String(W.USE.flat().length)],['Most-shared folder',W.DP[[...W.DP.keys()].sort((a,b)=>W.USE.filter(u=>u.includes(b)).length-W.USE.filter(u=>u.includes(a)).length)[0]]]]),
 cap:d=>{if(d.mode==='s'){const fs=W.USE[d.k].map(i=>W.DP[i]);return `The ten pigeonholes on the left are the data-pack folders; the ten desks are the steps of the method. You are at desk ${d.k+1}, <b>${W.ST[d.k]}</b>, and the gold tubes show what it pulls: ${fs.join(', ')}. ${fs.length>2?'One step leans on several folders, so a late or inconsistent folder stalls it.':'It needs little, but what it needs must already agree with the trial balance.'} Notice that most folders have tubes running to several desks: the trial balance alone feeds four steps. That is the mail room the playbook wants built on day one: each folder requested once, in one format, and piped to every desk, instead of each workstream asking the target for its own version. <b>Try:</b> switch to "one folder" and pick 1 or 2.`;}
  const st=W.USE.map((u,i)=>u.includes(d.k)?W.ST[i]:null).filter(Boolean);return `You picked the <b>${W.DP[d.k]}</b> folder, and its tubes run to ${st.length} desk${st.length>1?'s':''}: ${st.join(', ')}. ${st.length>=4?'A folder this widely used is where version drift costs most: if two desks receive different cuts of it, their numbers will not tie, and the review loses a day reconciling the copies instead of the business.':'It feeds few steps, but those steps cannot start without it, so it still belongs in the first request.'} The tubes are why the playbook says request once, reuse everywhere: the cost of the data pack is paid once, and every step downstream reads the same numbers.`;},
 brk:'real data does not travel once: folders are refreshed and re-cut through the review, and which step uses which folder is our reading of the method, not a map the playbook prints.'});

/* =========================== 3. Days: tanks whose base is the daily flow, so the height is the days =========================== */
const TK=2.5,HD=.085;   /* side = TK·√(flow $M/day); height = days × HD, so volume ∝ flow × days = balance */
M3('w33_m3_tanks',{of:'days',cam:{r:27,theta:-.32,phi:1.2,target:[2.5,3.2,0]},h:500,dur:3400,
 build(x,s){x.ground(30,16,'#E4E7EE');
  s.T=[['receivables',MID],['inventory',GOLD2],['payables',TEAL],['deferred revenue',PLUM]].map(([n,c],i)=>{const X=-8+i*5;
   return {X,c,n,glass:x.box(1,1,1,'#DCE6F5',X,0,0,{op:.16,eo:.55,ec:'#8FA6C8'}),water:x.box(1,1,1,c,X,0,0,{op:.72,eo:.2,ec:c}),lab:x.label('',X,0,1.8),lb:x.label('',X,-.2,2.6,'ax')};});
  s.pole=x.box(.5,1,.5,RED,13,0,0,{op:.9});s.pl=x.label('',13,0,1,'red');x.label('net cycle',13,-.4,1.2,'ax');
  const d=()=>s.d||{};
  s.T.forEach((t,i)=>{x.tip([t.water,t.glass],()=>{const q=d().q[i];return {k:'A tank · '+t.n,t:`${M(q.bal)} sitting in it`,v:`flows through at ${Md(q.flow)} a day · ${f1(q.days)} days deep`,n:'The base is the daily flow and the water is the balance, so the depth is the number of days a dollar waits: balance ÷ (annual flow ÷ 365).'};});});
  x.tip(s.pole,()=>({k:'The measuring pole',t:`Net cycle ${f1(d().ccc)} days`,n:'Receivables depth + inventory depth − payables depth − deferred-revenue depth: how long the business funds each dollar of sales itself.'}));},
 calc(v,root){const pb=rv(root,'dpb','p'),pur=v.cogs+v.bld,base=pb==='p'?pur:v.cogs;const q=[[v.ar,v.cs],[v.inv,v.cogs],[v.ap,base],[v.dr,v.cs]].map(([bal,yr])=>({bal,flow:yr/365,days:yr>0?bal/yr*365:0}));
  return {v,pb,pur,q,ccc:q[0].days+q[1].days-q[2].days-q[3].days,dpoP:pur>0?v.ap/pur*365:0,dpoC:v.ap/v.cogs*365};},
 frame(x,d,u,s){d.q.forEach((q,i)=>{const t=s.T[i],sd=TK*Math.sqrt(Math.max(q.flow,.001)),h=Math.min(q.days,240)*HD,fu=seg(u,i*.15,.45+i*.15);
   x.setBox(t.glass,sd+.12,Math.max(h*1.08,.4),sd+.12,t.X,0,0);x.setBox(t.water,sd,Math.max(h*fu,.001),sd,t.X,0,0);
   t.lab.set(q.bal>0?`<b>${t.n}</b> ${f1(q.days*fu)} days`:`<b>${t.n}</b>: none`,t.X,h*fu+.5,sd/2+.4);t.lb.set(`base ${Md(q.flow)} a day`,t.X,0,sd/2+1.1,q.bal>0);});
  const pu=seg(u,.75,1),ph=Math.max(Math.abs(d.ccc)*HD*pu,.001);x.setBox(s.pole,.5,ph,.5,13,0,0);col(s.pole,d.ccc>=0?RED:GREEN);s.pl.set(`<b>${f1(d.ccc*pu)} days</b>`,13,ph+.5,0,pu>0);},
 kpis:d=>F.kpis([['DSO',f1(d.q[0].days)+' d'],['DIO',f1(d.q[1].days)+' d'],['DPO on '+(d.pb==='p'?'purchases':'COGS'),f1(d.q[2].days)+' d'],['Net cycle',f1(d.ccc)+' d',d.ccc>0?'':'good']]),
 cap:d=>{const v=d.v,[a,b,c,e]=d.q,gap=d.dpoC-d.dpoP;return `Each tank's footprint is how much flows through it a day and its water is the balance sitting in it, so its depth is the days a dollar waits. Receivables: ${M(v.ar)} over a ${Md(a.flow)}-a-day base of credit sales stands <b>${f1(a.days)} days</b> deep. Inventory: ${M(v.inv)} over ${Md(b.flow)} a day of COGS, <b>${f1(b.days)} days</b>. Payables sit on a base of ${d.pb==='p'?'purchases':'COGS'}, ${Md(c.flow)} a day, so ${M(v.ap)} is <b>${f1(c.days)} days</b>${e.bal?`; deferred revenue adds ${f1(e.days)} days customers have prepaid`:''}. The red pole reads the cycle: ${f1(a.days)} + ${f1(b.days)} − ${f1(c.days)}${e.bal?` − ${f1(e.days)}`:''} = <b>${f1(d.ccc)} days</b>. `+
  (Math.abs(gap)>.5?`Purchases are COGS ${v.bld>=0?'plus':'less'} the ${M(Math.abs(v.bld))} inventory ${v.bld>=0?'build':'drawdown'}, so switching the payables base to COGS ${gap>0?'shrinks':'widens'} its footprint and the same water stands ${f1(Math.abs(gap))} days ${gap>0?'deeper':'shallower'}: that is the absorption noise the playbook avoids by measuring DPO on purchases. `:'With no inventory build, purchases equal COGS and the payables base does not change. ')+`<b>Try:</b> raise the inventory build and flip the radio.`;},
 brk:'real balances are averages over the period and the flows are not steady; the depth is only a days figure because the base is drawn as the right flow, which is the whole trap the purchases-versus-COGS choice is about.'});

/* =========================== 4. Early pay: lending to your supplier, stacked into a year =========================== */
const CS=.13;   /* height per 1% */
M3('w33_m3_coins',{of:'earlypay',cam:{r:29,theta:-.28,phi:1.15,target:[0,3,0]},h:500,dur:4200,
 build(x,s){x.ground(32,14,'#E4E7EE');x.box(22,.08,1.6,'#D3D8E2',-1.5,0,0,{eo:.2});
  for(let m=0;m<=12;m++)x.label(m<12?['J','F','M','A','M','J','J','A','S','O','N','D'][m]:'',-12.5+m*22/12+.9,.1,1.4,'ax');
  s.segs=Array.from({length:120},()=>x.box(1,.06,1.2,GOLD2,0,.09,0,{op:.85,eo:.25}));s.chips=Array.from({length:120},()=>x.cyl(.28,1,GOLD2,0,0,0,{seg:18}));
  s.marks=Array.from({length:120},()=>x.cyl(.26,.05,GOLD2,0,0,0,{seg:16,op:.45}));s.tw=x.cyl(.95,1,'#F4E6C2',11.2,0,-1.2,{seg:28,op:.28});s.kt=x.cyl(.9,1,'#9AA3B5',11.2,0,1.6,{seg:28,op:.9});s.cap=x.box(2.2,.12,2.2,RED,11.2,0,-1.2,{edge:false});
  s.lT=x.label('',11.2,0,-1.2,'gold');s.lK=x.label('',11.2,0,1.6,'');s.lS=x.label('',-12,1.8,0,'');s.lY=x.label('one year',-1.5,.1,-1.6,'ax');
  const d=()=>s.d||{};
  s.segs.forEach(m=>x.tip(m,()=>({k:'One short loan to the supplier',t:`${d().ds} days of cash, paid early`,v:`earns ${f2(d().v.d)}% each time`,n:'Paying early lends the supplier your money for the days saved; the discount is the interest on that loan.'})));
  s.chips.forEach(m=>x.tip(m,()=>({k:'The discount earned',t:`${f2(d().v.d)}% for ${d().ds} days`,n:'Stack one of these for every time the loan fits into a year and you get the annual return.'})));
  x.tip(s.tw,()=>({k:'The early-pay tower',t:`${f1(d().apr)}% a year`,v:`${f2(d().v.d)}% × ${f1(d().rep)} loans a year`,n:'The playbook\'s rule: discount ÷ (days saved ÷ 365). The exact figure, on the net amount paid, is '+f1(d().ax)+'%.'}));
  x.tip(s.kt,()=>({k:'Your cost of capital',t:`${f1(d().v.k)}% a year`,n:'What the cash costs you elsewhere. If the gold tower is taller, paying early is the cheaper use of the money.'}));},
 calc(v){const ds=Math.max(0,v.nd-v.dd),rep=ds>0?365/ds:0,apr=W.aprP(v.d,ds),ax=W.aprX(v.d,ds);return {v,ds,rep,apr,ax,take:apr>v.k,save:v.pu*v.d/100,cash:v.pu/365*ds};},
 frame(x,d,u,s){const L=22,n=Math.min(120,Math.floor(d.rep)),w=d.ds/365*L,su=seg(u,0,.5),gu=seg(u,.55,.9),shown=Math.floor(su*n);
  s.segs.forEach((m,i)=>{const vis=i<n&&i<shown&&d.ds>0;m.visible=vis;if(vis)x.setBox(m,Math.max(w-.04,.03),.06,1.2,-12.5+w*(i+.5),.09,0);});
  const ch=d.v.d*CS,twH=Math.min(d.apr*CS,15.5);
  s.chips.forEach((m,i)=>{const vis=i<n&&i<shown&&d.ds>0;m.visible=vis;if(!vis)return;const X0=-12.5+w*(i+.5),Y0=.15,X1=11.2,Y1=i*ch*Math.min(1,twH/Math.max(d.apr*CS,1e-6)),t=F.ease(gu);
   const sc=1+2.15*t;m.scale.set(sc,Math.max(ch*.92,.01),sc);m.position.set(X0+(X1-X0)*t,Y0+(Y1-Y0)*t+Math.sin(t*Math.PI)*2+ch/2,-1.2*t);});
  s.marks.forEach((m,i)=>{const vis=i<n&&i<shown&&d.ds>0;m.visible=vis;if(vis)m.position.set(-12.5+w*(i+.5),.13,0);});
  const th=twH*gu;s.tw.scale.set(1,Math.max(th,.001),1);s.tw.position.y=th/2;
  const kh=d.v.k*CS;s.kt.scale.set(1,kh,1);s.kt.position.y=kh/2;
  s.cap.visible=d.apr*CS>15.5&&gu>.95;s.cap.position.y=th;
  s.lT.set(`<b>early pay ${d.ds?f1(d.apr*gu)+'%':'—'}</b>`,11.2,th+.6,-1.2,gu>0);s.lK.set(`<b>cost of capital ${f1(d.v.k)}%</b>`,11.2,kh+.6,1.6);
  s.lS.set(d.ds?`<b>${f1(d.rep)}</b> loans of ${d.ds} days fit in a year`:'no days saved',-12,1.8,0);},
 kpis:d=>F.kpis([['Days saved',d.ds+' d'],['Loans that fit in a year',d.ds?f1(d.rep):'—'],['Early-pay APR',d.ds?f1(d.apr)+'%':'—',d.take?'good':'bad'],['Decision',d.ds?(d.take?'take the discount':'pay on the due date'):'no trade-off',d.take?'good':'bad']]),
 cap:d=>{const v=d.v;if(!d.ds)return `The discount window (${v.dd} days) is not earlier than the due date (${v.nd} days), so paying early lends the supplier nothing and there is no rate to compare. Move "pay within" below "otherwise due in".`;
  return `Paying on day ${v.dd} instead of day ${v.nd} lends the supplier your cash for <b>${d.ds} days</b>, and the ${f2(v.d)}% discount is the interest on that loan. Each gold strip on the year track is one such loan; ${f1(d.rep)} of them fit into 365 days, and each drops a ${f2(v.d)}% coin. Stacked, the coins make the annual return: ${f2(v.d)}% × ${f1(d.rep)} = <b>${f1(d.apr)}% a year</b> (the exact figure, which divides by the ${f1(100-v.d)}% actually paid, is ${f1(d.ax)}%). The grey tower is what the cash costs you, ${f1(v.k)}%. `+
  (d.take?`The gold tower is taller, so the discount pays more than the money costs: take it. On ${M(v.pu)} of purchases it saves ${M(d.save)} a year for ${M(d.cash)} paid out earlier.`:`The grey tower is taller, so the cash is worth more to you than the discount: pay on the due date and keep ${M(d.cash)} in the business.`)+` Short windows make tall towers because the loan repeats more often: <b>Try:</b> narrow the gap between the two dates and watch the strips shorten and the tower climb.`;},
 brk:'the "loans" only repeat if you take the discount on every invoice all year; and the tower assumes the cash would otherwise earn or save your cost of capital, which is true only if you would really use it.'});

/* =========================== 5. Growth: a pipe whose volume is the working capital =========================== */
const PR=1.05,PL=.11,VS=Math.PI*PR*PR*PL,TR=1.3,PX=-6;   /* pipe: r = PR·√(flow $M/day), L = |ccc|·PL, so volume = VS·$M; the tank holds liquidity at the same scale */
M3('w33_m3_pipe',{of:'wcgrowth',cam:{r:23,theta:-.3,phi:1.15,target:[-2,2.4,0]},h:480,dur:4200,
 build(x,s){x.ground(34,14,'#E4E7EE');
  s.glass=cylX(x,1,1,'#DCE6F5',0,2.6,0,.22);s.old=cylX(x,1,1,NAVY,0,2.6,0,.92);s.grow=cylX(x,1,1,GOLD2,0,2.6,0,.5);s.short=cylX(x,1,1,RED,0,2.6,0,.5);
  s.posts=[0,1].map(()=>x.box(.3,1,.3,'#B9C0CE',0,0,0,{eo:.15}));
  s.tank=x.cyl(TR+.08,1,'#DCE6F5',-10,0,0,{op:.2,seg:30});s.liq=x.cyl(TR,1,GOLD2,-10,0,0,{op:.85,seg:30});
  s.feed=tube(x,[[-10,.3,0],[-10,5.2,0],[-8,5.2,0],[PX-.6,2.6,0],[PX,2.6,0]],.13,GOLD2,.9);
  s.arrow=new THR.Mesh(new THR.ConeGeometry(.45,1,18),x.mat(NAVY));x.scene.add(s.arrow);
  s.lP=x.label('',0,0,0,'');s.lG=x.label('',0,0,0,'gold');s.lT=x.label('',-10,0,0,'gold');s.lS=x.label('',0,0,0,'red');x.label('liquidity: cash + undrawn ABL',-10,-.3,2.2,'ax');
  s.lIn=x.label('sales go in',PX-.4,4.4,0,'ax');s.lOut=x.label('',0,0,0,'ax');
  const d=()=>s.d||{};
  x.tip(s.old,()=>({k:'Today\'s line fill',t:`${M(d().fill0)} tied up in the cycle`,v:`${Md(d().v.rev/365)} a day × ${d().v.ccc} days`,n:'The pipe\'s width is a day of revenue and its length is the cash cycle, so what sits inside is operating working capital.'}));
  x.tip(s.grow,()=>({k:'Extra fill the tank supplies',t:M(Math.min(Math.abs(d().n),d().v.liq)),v:`${d().v.g}% wider flow × the same ${d().v.ccc}-day length`,n:'A wider flow through a pipe of the same length holds more. That extra has to be poured in before the extra sales come out the far end as cash.'}));
  x.tip([s.tank,s.liq],()=>({k:'The liquidity tank',t:`${M(d().v.liq)} available`,n:'Cash plus undrawn ABL: the only water the business can pour in without raising outside capital.'}));
  x.tip(s.short,()=>({k:'The shortfall',t:M(d().short),n:'Extra fill the tank cannot supply. It has to come from equity, new debt or a shorter cycle.'}));
  x.tip(s.glass,()=>({k:'The pipe',t:`${Math.abs(d().v.ccc)} days long`,n:'Its length is the net cash conversion cycle: how long a dollar of sales takes to come back as cash.'}));},
 calc(v){const f0=v.rev/365,f1_=v.rev*(1+v.g/100)/365,n=W.need(v.rev,v.g,v.ccc);return {v,f0,f1:f1_,n,fill0:f0*v.ccc,short:Math.max(0,n-v.liq)};},
 frame(x,d,u,s){const v=d.v,L=Math.max(Math.abs(v.ccc)*PL,.05),r0=PR*Math.sqrt(d.f0),r1=PR*Math.sqrt(d.f1),gu=seg(u,.25,.85),neg=v.ccc<0,cx=PX+L/2;
  s.glass.scale.set(r1+.12,L,r1+.12);s.glass.position.set(cx,2.6,0);s.old.scale.set(r0,L+.01,r0);s.old.position.set(cx,2.6,0);col(s.old,neg?GREEN:NAVY);
  /* the extra fill is an outer ring; the share the tank cannot supply is the red length at the far end (volume ∝ length) */
  const fr=d.n>0?cl(d.short/d.n,0,1):0,ri=r0+(r1-r0)*gu,Lg=L*(1-fr),Ls=L*fr,has=gu>0&&v.g>0&&v.ccc!==0;
  s.grow.visible=has&&Lg>.01;s.grow.scale.set(ri,Lg,ri);s.grow.position.set(PX+Lg/2,2.6,0);
  s.short.visible=has&&Ls>.01;s.short.scale.set(ri,Ls,ri);s.short.position.set(PX+Lg+Ls/2,2.6,0);
  s.posts.forEach((p,i)=>x.setBox(p,.3,2.6-r1,.3,PX+L*(i?.8:.2),0,0));
  const k=VS/(Math.PI*TR*TR),used=neg?0:Math.min(v.liq,Math.max(0,d.n))*gu,left=v.liq-used+(neg?-d.n*gu:0),cap_=Math.max(v.liq,left,1)*k*1.08;
  s.tank.scale.set(1,Math.max(cap_,.4),1);s.tank.position.y=s.tank.scale.y/2;const hh=Math.max(left*k,.001);s.liq.scale.set(1,hh,1);s.liq.position.y=hh/2;
  s.arrow.position.set(neg?PX-.8:PX+L+.7,2.6,0);s.arrow.rotation.z=neg?Math.PI/2:-Math.PI/2;
  s.lOut.set(neg?'cash comes back first':'cash comes out',neg?PX-.6:PX+L+.9,4.2,0);s.lIn.set(neg?'customers prepay here':'sales go in',PX-.4,4.6,0);
  s.lP.set(`<b>${v.ccc} days</b> long · ${Md(d.f0)} a day wide · holds ${M(Math.abs(d.fill0))}`,cx,2.6+r1+1.1,0);
  s.lG.set(v.g&&v.ccc?`<b>${neg?'released':'extra fill'} ${M(Math.abs(d.n)*gu)}</b>`:'',PX+Lg/2,2.6-r1-.7,r1+.6,gu>0);
  s.lT.set(left>.05?`<b>tank ${M(left)}</b>`:'<b>tank empty</b>',-10,hh+.7,0);s.lS.set(fr>0&&gu>.98?`<b>shortfall ${M(d.short)}</b>`:'',PX+Lg+Ls/2,2.6+r1+.1,r1,fr>0&&gu>.98);},
 kpis:d=>F.kpis([['Fill today',M(d.fill0)],['Extra fill this growth needs',M(d.n),d.n>d.v.liq?'bad':''],['Liquidity in the tank',M(d.v.liq)],['Shortfall',M(d.short),d.short>0?'bad':'good']]),
 cap:d=>{const v=d.v;if(v.ccc===0)return `With a zero-day cycle the pipe has no length: sales are collected as fast as they are paid for, so growth needs no extra fill at all. Move the cycle away from zero.`;
  if(v.ccc<0)return `The cycle is negative, ${v.ccc} days: customers pay before the business pays its suppliers, so the pipe runs backwards and holds customers' money, ${M(-d.fill0)} today. Growing ${v.g}% widens that backwards flow, so the pipe pushes <b>${M(-d.n)}</b> out into the tank instead of drawing from it, and the tank rises. This is why prepaid models can grow on their own customers' cash, and why a diligence team checks that the prepayments are real and will renew. <b>Try:</b> drag the cycle above zero and watch the flow reverse.`;
  return `The pipe is the cash cycle: ${Md(d.f0)} of revenue a day goes in at one end and takes ${v.ccc} days to come out as cash at the other, so <b>${M(d.fill0)}</b> is always sitting inside (the navy core). Growth of ${v.g}% widens the flow to ${Md(d.f1)} a day, but the pipe stays ${v.ccc} days long, so it has to hold more: the outer ring is the extra fill, (${Md(d.f1)} − ${Md(d.f0)}) a day × ${v.ccc} days = <b>${M(d.n)}</b>. It has to be poured in before the extra sales turn into cash, so it comes out of the tank first. `+
  (d.short>0?`The tank holds only ${M(v.liq)}, so it runs dry; the red length of the ring, <b>${M(d.short)}</b>, has to come from outside capital or a shorter cycle. The fastest growth this tank can fund at a ${v.ccc}-day cycle is ${f1(v.liq/(v.rev*v.ccc/365)*100)}%.`:`The tank holds ${M(v.liq)}, enough, with ${M(v.liq-d.n)} left over.`)+` <b>Try:</b> shorten the cycle: a shorter pipe needs less fill for the same growth.`;},
 brk:'the pipe fills at once here, but in reality the extra fill builds up through the year as sales grow; and the cycle rarely stays fixed while a business grows, especially if growth comes from slower-paying customers.'});


const beam=(m,a,b,r)=>{const A=new THR.Vector3(...a),B=new THR.Vector3(...b),dv=B.clone().sub(A),L=dv.length();m.scale.set(r,Math.max(L,.001),r);m.position.copy(A.clone().add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THR.Vector3(0,1,0),dv.normalize());};
const truck=(x,c,k=1)=>{const g=new THR.Group();x.box(1*k,.9*k,1.3*k,c,0,.2*k,0,{parent:g});x.box(2.6*k,.18*k,1.3*k,'#5C6475',-1.85*k,.2*k,0,{parent:g});
 [[-.1,.62],[-.1,-.62],[-2.4,.62],[-2.4,-.62]].forEach(([a,b])=>{const w=new THR.Mesh(new THR.CylinderGeometry(.22*k,.22*k,.14*k,12),x.mat('#2B2F38'));w.rotation.x=Math.PI/2;w.position.set(a*k,.22*k,b*k);g.add(w);});x.scene.add(g);return g;};

/* =========================== 6. Receivables: a toll road from invoice to bank =========================== */
const BOOTH=[['deductions',-6.5,RED,'ded',-1],['won back on dispute',-3.2,GREEN,'rec',1],['reserve held',.2,GOLD2,'res',-1],['bad debt',3.6,RED,'bd',-1],['factoring cost',7,PLUM,'fc',-1]],PILE=8;
M3('w33_m3_tollroad',{of:'ar',cam:{r:27,theta:-.32,phi:1.12,target:[0,2,1]},h:500,dur:5200,
 build(x,s){x.ground(34,18,'#DDE5D6');x.box(26,.05,2.6,'#6E7380',0,0,0,{edge:false,eo:0});x.box(26,.06,.08,'#FFFFFF',0,0,0,{edge:false});
  x.box(2.4,2.6,2.6,'#E6EBF6',-13,0,0);x.label('<b>invoices</b>',-13,3.2,0);s.vault=x.box(2.6,3,3,'#C9CED9',13,0,0);x.box(2.8,.5,3.2,NAVY,13,3,0);x.label('<b>the bank</b>',13,4,0,'navy');
  s.booth=BOOTH.map(([n,X,c])=>{x.box(.9,2.4,.9,'#F3F4F7',X,0,-2,{eo:.3});x.box(1.4,.2,1.4,c,X,2.4,-2,{edge:false});return {pile:x.box(1.2,1,1.2,c,X,0,-3.6,{op:.85}),lab:x.label('',X,0,-3.6)};});
  s.tr=truck(x,MID,1.15);s.cargo=x.box(2.6,1,1.3,GOLD2,0,0,0,{op:.95});
  s.park=Array.from({length:30},(_,i)=>{const g=truck(x,'#9AA3B5',.42);g.position.set(-9+(i%15)*1.2,0,3.6+Math.floor(i/15)*1.3);g.rotation.y=Math.PI;return g;});
  s.lC=x.label('',0,0,0,'gold');s.lP=x.label('',-.5,1.4,5.6,'');s.lB=x.label('',13,5,0,'navy');x.label('leak piles drawn ×8 to be visible',0,.1,-5.6,'ax');
  const d=()=>s.d||{};
  s.booth.forEach((b,i)=>x.tip(b.pile,()=>({k:'Toll booth · '+BOOTH[i][0],t:M(d().a[BOOTH[i][3]]),v:BOOTH[i][4]>0?'handed back to the truck':'taken off the load before the bank',n:['Customers short-pay invoices for promotions, damages or penalties.','Disputes win some of the deductions back, later and at a cost.','A card processor or marketplace holds part of the money back as a reserve.','Customers who never pay.','The fee for selling receivables early to a factor.'][i]})));
  x.tip([s.cargo,s.tr],()=>({k:'The load',t:`${M(d().now||0)} still on the truck`,n:'What leaves the depot as invoices is not what arrives at the bank. Each booth takes a slice.'}));
  s.park.forEach(g=>x.tip(g,()=>({k:'A truck in the lay-by',t:`one day of sales, ${M(d().v.sales/365)}`,n:'Paying late loses nothing, but every day of slip parks another day of sales in receivables instead of the bank.'})));},
 calc(v){const a=W.arCalc(v);return {v,a};},
 frame(x,d,u,s){const a=d.a,HS=2.2/a.inv,tu=seg(u,0,.78),X=-11.5+23*tu;let load=a.inv;
  BOOTH.forEach(([n,bx,c,k,sg],i)=>{const passed=X>bx;if(passed)load+=sg*a[k];const ph=Math.max(a[k]*HS*PILE*(passed?1:0),.001);x.setBox(s.booth[i].pile,1.2,Math.min(ph,6),1.2,bx,0,-3.6);s.booth[i].lab.set(passed?`<b>${n}</b> ${sg>0?'+':'−'}${M(a[k])}`:'',bx,Math.min(ph,6)+.6,-3.6,passed);});
  d.now=load;s.tr.position.set(X+1.3,0,0);x.setBox(s.cargo,2.7,Math.max(load*HS,.01),1.4,X+1.3-1.85*1.15,.44,0);
  s.lC.set(tu<1?`<b>${M(load)}</b> on board`:'',X,load*HS+1.1,0,tu<1);s.lB.set(tu>=1?`<b>collected ${M(a.col)}</b> · ${f1(a.col/a.inv*100)}%`:'',13,5,0,tu>=1);
  const pk=Math.min(30,Math.round(d.v.slip)),pu=seg(u,.8,1);s.park.forEach((g,i)=>g.visible=i<pk&&i<pu*pk+.01&&pu>0);
  s.lP.set(d.v.slip&&pu>0?`<b>lay-by:</b> ${d.v.slip} days of sales parked, ${M(a.slip)}`:'',-.5,1.4,5.8,d.v.slip>0&&pu>0);},
 kpis:d=>F.kpis([['Invoiced',M(d.a.inv)],['Reaches the bank',M(d.a.col),'good'],['Leaked on the way',M(d.a.inv-d.a.col),'bad'],['Parked by the slip',M(d.a.slip),d.v.slip?'bad':'good']]),
 cap:d=>{const a=d.a,v=d.v;return `The truck leaves the depot carrying a year of invoices, ${M(a.inv)}, and each toll booth takes its slice before the bank. Customers deduct ${M(a.ded)} (${f1(v.ded)}% of sales); disputes win ${v.rcv}% of that back, ${M(a.rec)}, so ${M(a.ded-a.rec)} is lost for good. The processor holds ${M(a.res)} in reserve, bad debt takes ${M(a.bd)}, and factoring ${v.fs}% of the book costs ${M(a.fc)}. <b>${M(a.col)}</b> arrives, ${f1(a.col/a.inv*100)}% of what was billed: ${M(a.inv-a.col)} leaks a year, which is why the playbook reconciles revenue to cash rather than trusting DSO. `+
  (v.slip?`Separately, customers pay ${v.slip} days past terms. That loses nothing, but parks ${v.slip} trucks in the lay-by: ${M(a.slip)} of cash sitting in receivables instead of the bank, a working-capital cost a buyer will want back in the peg.`:'Customers pay on terms, so the lay-by is empty.')+` <b>Try:</b> raise the deductions and the share won back to see why deduction management is a cash lever, not an accounting detail.`;},
 brk:'leaks happen invoice by invoice through the year, not at five booths on one trip; a reserve comes back later, so it is a delay rather than a loss; and the piles are drawn eight times taller than the load so they can be seen.'});

/* =========================== 7. Inventory: a warehouse aged aisle by aisle =========================== */
const AC=['#A8C8B4','#E9D49A','#E2B4AA','#A33A2B'],NB=60;
M3('w33_m3_warehouse',{of:'inv',cam:{r:30,theta:-.95,phi:1.08,target:[0,1.8,3]},h:500,dur:4400,
 build(x,s){x.ground(32,26,'#E4E7EE');x.box(26,.04,4,'#D3D8E2',0,0,9.5,{edge:false});
  s.rk=[0,1,2,3].map(r=>{const X=-7.5+r*5;[-.75,.75].forEach(dx=>[-5.3,0,5.3].forEach(z=>x.box(.1,5.4,.1,'#9AA3B5',X+dx,0,z,{eo:.2})));for(let l=0;l<=5;l++)x.box(1.6,.06,10.6,'#B9C0CE',X,l*1.05,0,{edge:false});
   return {X,box:Array.from({length:NB},(_,i)=>x.box(1.2,.8,.78,AC[r],X,0,0,{eo:.3})),tag:Array.from({length:NB},()=>x.box(1.26,.08,.84,RED,X,0,0,{edge:false,op:.95})),lab:x.label('',X,6.2,0),lr:x.label('',X,-.2,6.4,'red')};});
  s.pal=Array.from({length:26},(_,i)=>x.box(.8,.5,.8,'#C9B894',-12+i*.95,0,9.5,{eo:.35}));s.lW=x.label('',0,1.4,9.5,'');x.label('the loading dock: one pallet = one week of use',0,.1,11.6,'ax');
  const d=()=>s.d||{};
  s.rk.forEach((rk,r)=>{x.tip(rk.box,()=>({k:'Aisle · '+W.AGE[r],t:`${M(d().a.amt[r])} of stock`,v:`${d().nb[r]} boxes of ${M(d().per)}`,n:['Fresh stock, turning normally.','Slow: has sat for a quarter or more.','Aged: half a year to a year on the shelf.','Older than a year: often unsellable at cost.'][r]}));
   x.tip(rk.tag,()=>({k:'Red lid · the reserve',t:`${[0,d().v.r90,d().v.r180,d().v.r360][r]}% of this aisle written down`,v:M(d().a.amt[r]*[0,d().v.r90,d().v.r180,d().v.r360][r]/100),n:'The ladder reserve: the older the stock, the larger the share expected never to be sold at cost.'}));});
  s.pal.forEach(m=>x.tip(m,()=>({k:'A week of use',t:`${M(d().v.demand)} of cost of goods`,n:`Stock ÷ weekly use = ${f1(d().a.wos)} weeks of supply.`})));},
 calc(v){const a=W.invCalc(v),per=Math.max(v.stock/NB,.01),nb=a.amt.map(x=>Math.round(x/per));return {v,a,per,nb,rp:[0,v.r90,v.r180,v.r360]};},
 frame(x,d,u,s){s.rk.forEach((rk,r)=>{const n=Math.min(d.nb[r],NB),bu=seg(u,r*.12,.3+r*.12),shown=Math.round(n*bu),nres=Math.round(n*d.rp[r]/100),tu=seg(u,.55,.75);
   rk.box.forEach((m,i)=>{m.visible=i<shown;const l=Math.floor(i/12),c=i%12;m.position.set(rk.X,l*1.05+.06+.4,-4.6+c*.84);});
   rk.tag.forEach((m,i)=>{const j=n-1-i;m.visible=i<nres&&j>=0&&j<shown&&tu>0;if(m.visible){const l=Math.floor(j/12),c=j%12;m.position.set(rk.X,l*1.05+.06+.84+(1-tu)*2,-4.6+c*.84);}});
   rk.lab.set(`<b>${W.AGE[r]}</b> ${M(d.a.amt[r])}`,rk.X,6.2,0);rk.lr.set(nres&&tu>0?`reserve ${d.rp[r]}% · ${M(d.a.amt[r]*d.rp[r]/100)}`:'',rk.X,-.2,6.4,nres>0&&tu>0);});
  const pu=seg(u,.78,1),np=Math.min(26,Math.ceil(d.a.wos));s.pal.forEach((m,i)=>{m.visible=i<np*pu;const fr=i===np-1?d.a.wos-(np-1):1;m.scale.x=.8*Math.max(fr,.15);});
  s.lW.set(pu>0?`<b>${f1(d.a.wos)} weeks</b> of supply${d.a.wos>26?' (26 drawn)':''}`:'',0,1.4,9.5,pu>0);},
 kpis:d=>F.kpis([['Weeks of supply',f1(d.a.wos)],['Older than 90 days',f0(d.a.slow)+'%',d.a.slow>25?'bad':''],['Reserve the ladder needs',M(d.a.res)],['One box',M(d.per)]]),
 cap:d=>{const a=d.a,v=d.v,old=a.amt[1]+a.amt[2]+a.amt[3];return `The warehouse holds ${M(v.stock)} at cost, sorted into four aisles by age, each box worth ${M(d.per)}. The green aisle, ${M(a.amt[0])}, is stock under 90 days old and turning normally. The other three hold <b>${M(old)}</b>, ${f0(a.slow)}% of the total, that has sat on the shelf a quarter or longer: ${M(a.amt[1])} at 90–180 days, ${M(a.amt[2])} at 180–360 and ${M(a.amt[3])} past a year. The red lids are the reserve ladder: ${v.r90}%, ${v.r180}% and ${v.r360}% of each older aisle, <b>${M(a.res)}</b> in all, the part a buyer should not pay for at cost. Compare that with the reserve the company has actually booked: a gap is a quality-of-earnings adjustment. On the dock, each pallet is a week of use, ${M(v.demand)}, so the stock lasts <b>${f1(a.wos)} weeks</b>. ${a.slow>25?'With this much stock ageing, a lower DIO from clearing it is cash a buyer can count on only after a write-down.':'Most stock is fresh, so the days figure is a fair read of how fast it turns.'} <b>Try:</b> push the share older than 360 days and watch the red lids spread.`;},
 brk:'real stock ages box by box and mixes inside a SKU, and a reserve is a judgement about sale value, not a physical lid; old stock can still sell, and new stock can be obsolete if the product is.'});

/* =========================== 8. Payables: a bridge the suppliers build =========================== */
const DX=.2;
M3('w33_m3_bridge',{of:'ap',cam:{r:21,theta:-.25,phi:1.02,target:[-1.5,1,0]},h:480,dur:4200,
 build(x,s){x.ground(34,16,'#DDE5D6');x.box(36,.05,4.2,WATER,3,-.02,0,{op:.6,edge:false});
  s.main=Array.from({length:150},(_,i)=>x.box(DX*.92,.16,1,TEAL,-10.5+i*DX,1,0,{eo:.15}));s.early=Array.from({length:150},()=>x.box(DX*.92,.16,1,GOLD2,0,1,0,{eo:.15}));
  s.pier=x.box(.35,1,.35,NAVY,0,0,0);s.flag=x.box(.08,2.4,.08,SLATE,0,0,0);s.fl=x.box(.8,.5,.04,RED,0,0,0,{edge:false});
  for(let dd=0;dd<=150;dd+=30)x.label('day '+dd,-10.5+dd*DX,.1,2.6,'ax');
  s.lC=x.label('',0,0,0,'navy');s.lP=x.label('',0,0,0,'');s.lE=x.label('',0,0,0,'gold');s.lS=x.label('',0,0,0,'red');s.lCash=x.label('',0,4.4,0,'');
  const d=()=>s.d||{};
  s.main.forEach((m,i)=>x.tip(m,()=>{const v=d().v;return {k:'A plank · one day of credit',t:`day ${i+1}`,v:i<v.ct?'inside the agreed terms':'past the agreed terms',n:i<v.ct?'Suppliers agreed to fund this day: free credit the business is entitled to.':'A day the supplier never agreed to fund. It holds cash, but it is borrowed goodwill: penalties, credit holds and allocation risk follow.'};}));
  s.early.forEach(m=>x.tip(m,()=>({k:'The early-exit lane',t:`${d().v.ep}% of purchases paid on day ${Math.max(0,d().v.pd-d().v.de)}`,v:`earns a ${f2(d().v.dk)}% discount`,n:'Leaving the bridge early gives back days of free credit in exchange for the discount.'})));
  x.tip(s.pier,()=>({k:'The contract pier',t:`terms: ${d().v.ct} days`,n:'What the supplier agreed to. Paying beyond it is stretching; paying before it, without a discount, is giving credit away.'}));},
 calc(v){const dpo=(1-v.ep/100)*v.pd+v.ep/100*Math.max(0,v.pd-v.de),stretch=v.pd-v.ct;return {v,dpo,stretch,cash:v.pu/365*dpo,disc:v.pu*v.ep/100*v.dk/100};},
 frame(x,d,u,s){const v=d.v,e=v.ep/100,wM=3*(1-e),wE=3*e,pe=Math.max(0,v.pd-v.de),lay=seg(u,0,.8)*Math.max(v.pd,v.ct);
  s.main.forEach((m,i)=>{const inT=i<v.ct,paid=i<v.pd,vis=i<lay&&(paid||inT)&&wM>.01;m.visible=vis;if(!vis)return;x.setBox(m,DX*.92,.16,wM,-10.5+i*DX+DX/2,1,-wE/2);col(m,paid?(inT?TEAL:RED):'#C9CED9');opa(m,paid?1:.45);});
  s.early.forEach((m,i)=>{const vis=i<lay&&i<pe&&wE>.01;m.visible=vis;if(vis)x.setBox(m,DX*.92,.16,wE,-10.5+i*DX+DX/2,1,wM/2);});
  const cx=-10.5+v.ct*DX,px=-10.5+v.pd*DX;x.setBox(s.pier,.35,1,.35,cx,0,0);s.flag.position.set(px,2.3,-1.7);s.fl.position.set(px+.4,3.3,-1.7);col(s.fl,d.stretch>0?RED:GREEN);
  s.lC.set(`<b>terms ${v.ct} d</b>`,cx,-.2,-2.2);s.lP.set(`<b>paid day ${v.pd}</b>`,px,3.9,-1.7);
  s.lE.set(e>0&&u>.8?`<b>${v.ep}% exit early</b>, day ${pe} · earns ${f2(v.dk)}%`:'',-10.5+pe*DX,1.6,2.6,e>0&&u>.8);
  s.lS.set(d.stretch>0&&u>.8?`<b>stretched ${d.stretch} days</b> · ${M(v.pu/365*d.stretch)}`:d.stretch<0&&u>.8?`<b>${-d.stretch} days of terms unused</b>`:'',(cx+px)/2,1.8,-2.6,d.stretch!==0&&u>.8);
  s.lCash.set(u>.9?`suppliers carry <b>${M(d.cash)}</b> · DPO ${f1(d.dpo)} days`:'',-2,4.4,0,u>.9);},
 kpis:d=>F.kpis([['DPO (blended)',f1(d.dpo)+' d'],['Cash the suppliers carry',M(d.cash)],['Past terms',d.stretch>0?d.stretch+' d':'none',d.stretch>0?'bad':'good'],['Discounts earned a year',M(d.disc)]]),
 cap:d=>{const v=d.v,e=v.ep;return `Every plank is a day between receiving the goods and paying for them, and the suppliers build the bridge: each day they wait, they fund ${M(v.pu/365)} of your purchases. The teal planks are the ${v.ct} days of terms they agreed to. ${d.stretch>0?`Most invoices are paid on day ${v.pd}, so ${d.stretch} red planks hang past the contract pier: <b>${M(v.pu/365*d.stretch)}</b> of extra cash the business holds only because suppliers have not yet pushed back. The playbook treats paid-days slippage with top vendors as a red flag: it is cheap funding until penalties, credit holds or short allocations arrive, and a buyer should not peg working capital on it.`:d.stretch<0?`Invoices are paid on day ${v.pd}, so ${-d.stretch} agreed days go unused: ${M(v.pu/365*-d.stretch)} of free credit left on the table.`:`Invoices are paid exactly on terms, so the bridge ends at the pier.`} `+
  (e?`${e}% of purchases take the gold lane off the bridge ${v.de} days early, on day ${Math.max(0,v.pd-v.de)}, to earn a ${f2(v.dk)}% discount, ${M(d.disc)} a year. `:'')+`Blended, the bridge is <b>${f1(d.dpo)} days</b> long and suppliers carry <b>${M(d.cash)}</b>. <b>Try:</b> pull "actually paid after" back to the terms and see how much cash depended on the stretch.`;},
 brk:'a supplier is a lender who charges no interest and asks for no covenants, so the real cost of stretching is in the relationship, not on the bridge; and invoices are paid on many days, not on one.'});

/* =========================== 9. Business models: a relay race for the cash baton =========================== */
M3('w33_m3_relay',{of:'models',cam:{r:29,theta:-.2,phi:1.0,target:[1,0,0]},h:470,dur:4600,
 build(x,s){x.ground(34,14,'#DDE5D6');
  s.lane=[-2.4,0,2.4].map((z,i)=>{x.box(26,.04,2,'#C96A4E',0,0,z,{eo:.1,op:i===2?.55:1});return z;});
  s.seg=[GOLD2,MID,TEAL,PLUM,RED].map((c)=>x.box(1,.12,1.6,c,0,.05,0,{op:.9,edge:false}));
  const run=(c)=>{const g=new THR.Group();const b=new THR.Mesh(new THR.CylinderGeometry(.3,.36,1.2,14),x.mat(c));b.position.y=.9;const h=new THR.Mesh(new THR.SphereGeometry(.28,16,12),x.mat('#E8C7A8'));h.position.y=1.78;g.add(b,h);x.scene.add(g);return g;};
  s.rA=run(NAVY);s.rB=run(TEAL);s.bA=x.cyl(.09,.6,GOLD2,0,0,0,{seg:10});s.bA.rotation.z=Math.PI/2;
  s.lab=['shelf (DIO)','customer (DSO)','supplier (DPO)','prepaying customer (DCL)',''].map(()=>x.label('',0,0,0));
  x.label('<b>cash is out</b>',13.6,.3,-2.4,'ax');x.label('<b>others carry it</b>',13.6,.3,0,'ax');x.label('<b>your own cash</b>',13.6,.3,2.4,'ax');s.lT=x.label('',0,3.4,0,'');
  const d=()=>s.d||{};const nm=['The shelf leg','The collection leg','The supplier leg','The prepay leg','The gap'];
  s.seg.forEach((m,i)=>x.tip(m,()=>({k:nm[i],t:`${f0(d().legs[i])} days`,n:['Cash spent on stock waits on the shelf until it sells.','Then it waits with the customer until the invoice is paid.','Suppliers carry the baton for as long as they wait to be paid.','Customers who pay up front carry it too.','Whatever neither suppliers nor customers carry, the business carries with its own cash: the net cycle.'][i]})));},
 calc(v,root){const k=rv(root,'bm','retail'),m=W.MODELS[k],[dio,dso,dpo,dcl]=m[3](v,v.lx),ccc=dio+dso-dpo-dcl;return {v,k,m,dio,dso,dpo,dcl,ccc,legs:[dio,dso,dpo,dcl,Math.abs(ccc)]};},
 frame(x,d,u,s){const mx=Math.max(160,d.dio+d.dso,d.dpo+d.dcl)*1.04,X=t=>-11.5+t/mx*24,ru=seg(u,0,.85),out=d.dio+d.dso,fund=d.dpo+d.dcl;
  const put=(i,a,b,z)=>{const m=s.seg[i];const w=X(b)-X(a);m.visible=w>.02;if(m.visible)x.setBox(m,w,.12,1.6,(X(a)+X(b))/2,.05,z);};
  const ta=out*ru,tb=fund*ru;put(0,0,Math.min(ta,d.dio),-2.4);put(1,d.dio,Math.max(d.dio,ta),-2.4);put(2,0,Math.min(tb,d.dpo),0);put(3,d.dpo,Math.max(d.dpo,tb),0);
  const gu=seg(u,.85,1);if(d.ccc>0)put(4,fund,fund+(out-fund)*gu,2.4);else put(4,out,out+(fund-out)*gu,2.4);col(s.seg[4],d.ccc>0?RED:GREEN);
  s.rA.position.set(X(ta),0,-2.4);s.rB.position.set(X(tb),0,0);s.bA.position.set(X(ta)+.35,1.1,-2.4);
  const L=[[d.dio/2,-2.4,d.dio],[d.dio+d.dso/2,-2.4,d.dso],[d.dpo/2,0,d.dpo],[d.dpo+d.dcl/2,0,d.dcl]];
  ['shelf','customer','supplier','prepay'].forEach((n,i)=>s.lab[i].set(L[i][2]>0&&u>.85?`<b>${n}</b> ${f0(L[i][2])} d`:'',X(L[i][0]),.4,L[i][1]+1.25,L[i][2]>0&&u>.85));
  s.lab[4].set(gu>0?(d.ccc>0?`<b>${f0(d.ccc)} days</b> on your own cash`:`customers fund <b>${f0(-d.ccc)} days</b>`):'',X((out+fund)/2),.4,3.7,gu>0);
  s.lT.set(`<b>${d.m[0]}</b> · ${d.m[1].toLowerCase()} ${d.v.lx}`,0,3.4,-4);},
 kpis:d=>F.kpis([['Cash out (DIO + DSO)',f0(d.dio+d.dso)+' d'],['Carried by others (DPO + DCL)',f0(d.dpo+d.dcl)+' d'],['Net cycle',f0(d.ccc)+' d',d.ccc<0?'good':''],['Cash tied up',M(d.v.rev/365*d.ccc),d.ccc<0?'good':'']]),
 cap:d=>{const v=d.v,LEG={retail:'deductions held in dispute stretch the collection leg',mkt:'the processor holdback stretches the collection leg',saas:'annual prepayment adds a prepay runner who carries the baton before the service is delivered',hw:'spares and field stock stretch the shelf leg',proj:'retentions held to completion stretch the collection leg',hc:'claims denied first time stretch the collection leg'}[d.k];
  return `The baton is a dollar of cash. In the top lane it is out of the business: ${f0(d.dio)} days on the shelf as stock, then ${f0(d.dso)} days with the customer as a receivable, ${f0(d.dio+d.dso)} days in all. In the middle lane others carry it for the business: suppliers for ${f0(d.dpo)} days${d.dcl?`, and prepaying customers for ${f0(d.dcl)} more`:''}. For ${d.m[0].toLowerCase()}, ${LEG}, set here to ${v.lx}. `+
  (d.ccc>0?`The top lane is longer, so for the last <b>${f0(d.ccc)} days</b> nobody else is running: the business carries the baton on its own cash, which at ${M(v.rev)} of revenue ties up <b>${M(v.rev/365*d.ccc)}</b>.`:`The middle lane is longer, so customers and suppliers carry the baton ${f0(-d.ccc)} days beyond the point the business needs it: the business holds <b>${M(-v.rev/365*d.ccc)}</b> of other people's money, the structure that lets prepaid models grow on customers' cash.`)+` The playbook's point is that each model has one leg that dominates its cycle, and that is where the review digs first. <b>Try:</b> switch models and move the lever.`;},
 brk:'a real cycle is the average of thousands of overlapping races, not one baton; and days carried by suppliers or customers are not free if they come with higher prices or the risk of being withdrawn.'});

/* =========================== 10. The iceberg: the small lines below the waterline =========================== */
const IV=.5;   /* units³ per $M */
M3('w33_m3_iceberg',{of:'iceberg',cam:{r:24,theta:-.35,phi:1.38,target:[0,-1.2,0]},h:520,dur:4200,
 build(x,s){s.sea=x.box(30,7,16,'#7FB4E0',0,-7,0,{op:.9,edge:false});s.surf=x.box(30,.03,16,'#CFE3F3',0,0,0,{op:.5,edge:false});
  s.tip=new THR.Mesh(new THR.ConeGeometry(1,1,7),x.mat('#F7FAFD'));x.scene.add(s.tip);s.tipe=new THR.LineSegments(new THR.EdgesGeometry(new THR.ConeGeometry(1,1,7)),new THR.LineBasicMaterial({color:0x9AB0D6}));s.tip.add(s.tipe);
  s.bl=['VAT / GST receivable','reserves','retentions','trade-spend accruals','deferred revenue'].map((n,i)=>({n,m:x.box(1,1,1,i<3?ICE:'#E9A99E',0,0,0,{op:1,ec:i<3?'#9AB0D6':RED,eo:.6}),l:x.label('',0,0,0,i<3?'':'red')}));
  s.lT=x.label('',0,0,0,'');s.lB=x.label('',0,0,0,'');x.label('the waterline: what the headline days show',11,.3,7.5,'ax');
  const d=()=>s.d||{};
  x.tip(s.tip,()=>({k:'The tip',t:`AR + inventory − AP = ${M(d().top)}`,n:'The part every working-capital summary shows: the three headline balances and their days.'}));
  s.bl.forEach((b,i)=>x.tip(b.m,()=>({k:'Below the waterline',t:`${b.n}: ${M(Math.abs(d().bv[i]))}`,v:i<3?'adds to working capital':'a liability: subtracts',n:['Tax the business has paid and will recover; it swings with purchasing and filing timing.','Cash held back by processors or set aside for warranties.','Project billings held back until completion.','Promotions owed to retailers, often settled late and in lumps.','Cash customers have paid for service not yet delivered.'][i]})));},
 calc(v){const top=v.ar+v.inv-v.ap,bv=[v.vat,v.res,v.ret,-v.ts,-v.dr],below=bv.reduce((a,b)=>a+b,0);return {v,top,bv,below,tot:top+below};},
 frame(x,d,u,s){const ru=seg(u,.15,.7),Vt=Math.max(d.top,.5)*IV,r=Math.cbrt(3*Vt/(1.5*Math.PI)),h=1.5*r;
  s.tip.scale.set(r,h,r);s.tip.position.set(0,h/2-.15,0);s.sea.material.opacity=.92-.7*ru;s.sea.material.depthWrite=false;
  let X=-8;s.bl.forEach((b,i)=>{const a=Math.abs(d.bv[i]),sd=Math.cbrt(Math.max(a,.01)*IV);b.m.visible=a>0;const cx=X+sd/2;X+=Math.max(sd,1)+1.6;x.setBox(b.m,sd,sd,sd,cx,-1.4-sd-(1-ru)*1.5,0);
   b.l.set(a>0&&ru>.5?`<b>${b.n}</b> ${i<3?'+':'−'}${M(a)}`:'',cx,-1.4-sd-.8,sd/2+.8,a>0&&ru>.5);});
  s.lT.set(`<b>tip ${M(d.top)}</b>`,0,h+.6,0);s.lB.set(ru>.9?`<b>below the waterline ${M(d.below)}</b> · oNWC ${M(d.tot)}`:'',0,-5.8,0,ru>.9);},
 kpis:d=>F.kpis([['Above the waterline',M(d.top)],['Below it',M(d.below),Math.abs(d.below)>.15*Math.abs(d.top)?'bad':''],['oNWC',M(d.tot)],['Share hidden below',f0(Math.abs(d.below)/Math.max(1,Math.abs(d.tot))*100)+'%']]),
 cap:d=>{const v=d.v,big=Math.abs(d.below)>.15*Math.abs(d.top);return `Above the water is what every working-capital summary shows: receivables ${M(v.ar)} plus inventory ${M(v.inv)} less payables ${M(v.ap)}, a tip of <b>${M(d.top)}</b>. As the sea clears you see the rest. White blocks add to working capital: VAT or GST to recover ${M(v.vat)}, reserves held by processors or for warranties ${M(v.res)}, retentions on projects ${M(v.ret)}. Red blocks are liabilities that subtract: trade-spend owed to retailers ${M(v.ts)} and deferred revenue ${M(v.dr)}. Below the waterline nets to <b>${M(d.below)}</b>, so oNWC is ${M(d.tot)}, not ${M(d.top)}. `+
  (big?`That hidden part is ${f0(Math.abs(d.below)/Math.max(1,Math.abs(d.tot))*100)}% of the total, large enough to move the peg, the purchase price adjustment and covenant headroom, and each of these lines swings with timing (a VAT refund, a trade-spend settlement, a renewal season), so the playbook tests every one as an "other operating current item".`:`Here the hidden part is small, but each line still swings with timing and needs testing before the peg is set.`)+` <b>Try:</b> raise deferred revenue and watch a red block pull oNWC down.`;},
 brk:'block sizes are volumes, so a block twice as wide holds eight times the dollars; and these items do not float in fixed proportions: each one moves on its own timetable.'});

/* =========================== 11. Triangulation: two searchlights on one fog bank =========================== */
const TRV=(k,hs,i)=>{const h=hs*i/11*6;let a=50,b=50;if(k==='dso'){a=50+h;b=50+Math.sin(i)*1.5;}else if(k==='res'){a=40+h;b=45+Math.sin(i*1.3)*1.5;}else if(k==='dio'){a=45+h;b=40+h*.9;}else if(k==='dpo'){a=40+h;b=60-h*.7;}else{a=35+h;b=45+h*.8;}return [Math.min(99,a),Math.max(1,b)];};
M3('w33_m3_survey',{of:'triang',cam:{r:26,theta:-.05,phi:1.02,target:[0,0,1]},h:500,dur:4200,
 build(x,s){x.box(30,.05,16,'#8FB7DB',0,-.05,-1,{op:.9,edge:false});x.box(30,.4,3,'#D9CBA6',0,-.2,8,{edge:false});
  s.fog=[0,1,2].map(i=>x.box(26,1.4,3,'#FFFFFF',0,.1,-7+i*3.2,{op:.18,edge:false}));
  s.tw=[[-7,RED],[7,MID]].map(([X,c])=>{x.box(1.2,5,1.2,'#E3E6EE',X,0,8);x.box(1.5,.6,1.5,c,X,5,8);return X;});
  s.dots=[0,1].map(j=>Array.from({length:12},()=>x.cyl(.28,.12,j?MID:RED,0,0,0,{seg:14})));
  s.beam=[0,1].map(j=>{const m=new THR.Mesh(new THR.CylinderGeometry(1,1,1,14,1,true),x.mat(j?MID:RED,.22));x.scene.add(m);return m;});
  s.buoy=x.cyl(.5,1.4,GOLD2,0,0,0,{seg:16});s.gap=x.box(1,.08,.3,GOLD2,0,.1,0,{edge:false});
  s.lA=x.label('',-7,6.3,8,'red');s.lB=x.label('',7,6.3,8,'');s.lR=x.label('',0,2.4,0,'gold');x.label('month 1 (shore) → month 12 (out at sea)',0,.1,10.5,'ax');
  const d=()=>s.d||{};
  s.dots.forEach((ds,j)=>ds.forEach((m,i)=>x.tip(m,()=>({k:j?'Second witness':'First witness',t:`${d().t[j]}, month ${i+1}`,v:`index ${f0(d().pts[i][j])}`,n:'Each light reports where it sees the target. One light alone cannot tell a drift from a calm sea.'}))));
  x.tip(s.buoy,()=>({k:'The reading',t:d().seen?d().t[2]:'no divergence yet',n:'When the two lights stop agreeing, the gap between them is the finding.'}));},
 calc(v,root){const k=rv(root,'tr','dso'),t=W.TRI[k],pts=Array.from({length:12},(_,i)=>TRV(k,v.hs,i));return {v,k,t,pts,gap:Math.abs(pts[11][0]-pts[11][1]),seen:v.hs>=2};},
 frame(x,d,u,s){const n=Math.ceil(seg(u,0,.85)*12),Xv=a=>-11+a/100*22,Z=i=>6-i*1.15;
  s.dots.forEach((ds,j)=>ds.forEach((m,i)=>{m.visible=i<n;m.position.set(Xv(d.pts[i][j]),.06,Z(i));}));
  const k=Math.max(0,n-1);s.beam.forEach((m,j)=>{beam(m,[s.tw[j],5.3,8],[Xv(d.pts[k][j]),.1,Z(k)],.35);m.visible=n>0;});
  const gu=seg(u,.85,1),xa=Xv(d.pts[11][0]),xb=Xv(d.pts[11][1]);s.buoy.visible=gu>0&&d.seen;s.buoy.position.set((xa+xb)/2,0,Z(11)-1.2);
  s.gap.visible=gu>0;x.setBox(s.gap,Math.max(Math.abs(xa-xb),.05),.08,.3,(xa+xb)/2,.08,Z(11));
  s.lA.set(`<b>${d.t[0]}</b>`,-7,6.3,8);s.lB.set(`<b>${d.t[1]}</b>`,7,6.3,8);s.lR.set(gu>0?(d.seen?`<b>${d.t[2]}</b>`:'lights agree: no hidden trend'):'',(xa+xb)/2,2.4,Z(11)-1.2,gu>0);},
 kpis:d=>F.kpis([['Gap at month 12',f0(d.gap)+' pts'],['Reading',d.seen?d.t[2]:'no divergence yet',d.seen?'bad':'good']]),
 cap:d=>{const v=d.v;const lead={dso:'Headline DSO stays calm because deductions take the slow payers\' invoices off the books early, while the cohort tail shows the oldest invoices getting older',res:'the reserve percentage climbs while chargebacks do not, so it is the processor\'s policy that changed, not customer behaviour',dio:'inventory rises and backorders rise with it: there is stock, but not where or what customers need',dpo:'input costs climb while DPO falls: suppliers are taking back terms, a sign their bargaining power is growing',ret:'returns and the cost to serve climb together, so receivables work will not fix margin until returns do'}[d.k];
  return `Two searchlights on the shore are two metrics watching the same fog: the red one is ${d.t[0]}, the blue one ${d.t[1]}. Each month (moving out to sea) both report where they see the target, and the dots trace their two series. `+
  (d.seen?`With a hidden-trend strength of ${f1(v.hs)}, the lights drift apart: by month 12 they are <b>${f0(d.gap)} points</b> apart. Either one alone would look explainable; together, the gap is the finding: ${lead}. That is the playbook's reading, <b>${d.t[2]}</b>, and it is why it pairs metrics instead of trending one at a time.`:`The hidden trend is weak (${f1(v.hs)}), so both lights land in the same place and tell the same story: nothing is being masked yet.`)+` <b>Try:</b> raise the hidden trend, then switch pairs.`;},
 brk:'the series shapes are illustrative, not data; and a gap between two metrics is a prompt to investigate, not proof: the playbook\'s readings are the most common explanations, to be confirmed with the underlying detail.'});

/* =========================== 12. Early warnings: a smoke detector on the wall =========================== */
M3('w33_m3_smoke',{of:'ews',cam:{r:27,theta:-.28,phi:1.22,target:[0,3.2,0]},h:500,dur:5200,
 build(x,s){x.ground(26,14,'#E4E7EE');x.box(26,9,.2,'#F1F2F6',0,0,-3,{eo:.15});
  s.cols=Array.from({length:26},(_,i)=>x.box(.82,1,1.4,'#9AA3B5',-12.4+i*.96+.48,0,-.5,{op:.75,eo:.2}));
  s.det=x.box(1.2,.35,.5,'#F7F8FB',0,0,-2.75,{ec:RED,eo:.8});s.lamp=x.cyl(.22,.18,'#E3B6AE',0,0,0,{seg:16});s.beam=x.box(25,.04,4.2,RED,0,0,-.5,{op:.18,edge:false});
  s.trend=x.box(.86,.08,1.5,NAVY,0,0,0,{edge:false});
  s.lD=x.label('',0,0,-2.6,'red');s.lA=x.label('',0,0,0,'red');s.lW=x.label('',0,0,0,'ax');x.label('one column = one week of the indicator',0,-.2,2.6,'ax');
  const d=()=>s.d||{};
  s.cols.forEach((m,i)=>x.tip(m,()=>({k:'Smoke in week '+(i+1),t:`indicator ${f1(d().pts[i])}`,v:`trend ${f1(d().v.l0+d().v.dr*i)} · noise ${f1(d().pts[i]-d().v.l0-d().v.dr*i)}`,n:'The smoke is the indicator you watch weekly, e.g. the share of receivables over 60 days. It rises with the trend and puffs up and down with noise.'})));
  x.tip([s.det,s.lamp,s.beam],()=>({k:'The detector',t:`threshold ${f1(d().v.th)}`,n:'Mounted lower, it sounds sooner but steam from the kitchen sets it off; mounted higher, it stays quiet longer and sounds later.'}));},
 calc(v){const r=W.rng(7),pts=[];let hit=null,fal=0;for(let w=0;w<26;w++){const y=v.l0+v.dr*w+(r()-.5)*2*v.nz;pts.push(y);if(y>=v.th&&hit===null){hit=w;if(v.dr*w+v.l0<v.th)fal=1;}}
  const tw=v.dr>0?Math.ceil((v.th-v.l0)/v.dr):null;return {v,pts,hit,fal,tw:tw!==null&&tw>=0&&tw<26?tw:null};},
 frame(x,d,u,s){const mx=Math.max(d.v.th*1.25,...d.pts,1),Y=y=>Math.max(y,0)/mx*7.6,n=Math.ceil(seg(u,0,.9)*26);
  s.cols.forEach((m,i)=>{const vis=i<n;m.visible=vis;if(!vis)return;const h=Math.max(Y(d.pts[i]),.02);x.setBox(m,.82,h,1.4,-12.4+i*.96+.48,0,-.5);const al=d.hit!==null&&i>=d.hit;col(m,al?'#B58B84':'#9AA3B5');});
  const ty=Y(d.v.th);s.det.position.y=ty+.17;s.beam.position.y=ty;s.lamp.position.set(0,ty+.4,-2.4);const on_=d.hit!==null&&n>d.hit;col(s.lamp,on_?RED:'#E3B6AE');
  const hw=d.hit!==null?d.hit:0;s.trend.visible=on_;if(on_)s.trend.position.set(-12.4+hw*.96+.48,Y(d.v.l0+d.v.dr*hw),-.5);
  s.lD.set(`<b>detector</b> at ${f1(d.v.th)}`,0,ty+.9,-2.6);
  s.lA.set(on_?`<b>alarm, week ${d.hit+1}</b>${d.fal?' · a puff of noise, not the trend':' · the trend crossed'}`:'',-12.4+hw*.96+.48,Y(d.pts[hw])+1.2,1.2,on_);
  s.lW.set(d.hit===null&&u>.9?'<b>no alarm in 26 weeks</b>':'',0,1.2,2,d.hit===null&&u>.9);},
 kpis:d=>F.kpis([['Alarm',d.hit===null?'not in 26 weeks':'week '+(d.hit+1),d.hit===null?'':'bad'],['What set it off',d.hit===null?'—':d.fal?'noise, ahead of the trend':'the trend'],['Trend alone crosses',d.tw===null?'not in 26 weeks':'week '+(d.tw+1)]]),
 cap:d=>{const v=d.v;return `Each column is one week of the indicator, rising like smoke: it starts at ${f1(v.l0)}, drifts ${f2(v.dr)} a week and puffs up and down by up to ${f1(v.nz)} with noise. The detector is mounted at the threshold, ${f1(v.th)}. `+
  (d.hit===null?`The smoke never reaches it in 26 weeks, so the alarm stays silent${v.dr>0?`; at this drift the trend alone would take ${f0((v.th-v.l0)/v.dr)} weeks to get there`:''}. A silent detector is only reassuring if it is mounted low enough to matter.`:
   `It sounds in <b>week ${d.hit+1}</b>. ${d.fal?`That was a puff of noise: the trend itself is still at ${f1(v.l0+v.dr*d.hit)}, below the detector${d.tw!==null?`, and would only cross in week ${d.tw+1}`:''}. An early alarm is useful only if the team checks it before acting; too many of these and people stop listening.`:`The trend itself carried the smoke up, so this is a real signal, and every week it gives you before month-end is a week to start the response.`}`)+
  ` That is the trade the playbook asks a team to set deliberately for each indicator it watches weekly: lower the detector and you hear sooner but more falsely; raise it and you hear later. <b>Try:</b> raise the noise and lower the threshold.`;},
 brk:'smoke only rises, but indicators fall back as well; and a real early-warning system watches several indicators together, so one false puff rarely triggers the whole response.'});

/* =========================== 13. Red flags: a fire that spreads while you wait =========================== */
const FL=10;
M3('w33_m3_fire',{of:'redflag',cam:{r:29,theta:-.5,phi:1.2,target:[-1,4.2,1]},h:520,dur:5200,
 build(x,s){x.ground(26,16,'#E4E7EE');s.fl=Array.from({length:FL},(_,i)=>x.box(5,.92,4,'#E6EBF6',0,i*1,0,{eo:.3}));x.box(5.4,.2,4.4,SLATE,0,FL,0);
  s.flame=Array.from({length:FL},(_,i)=>new THR.Mesh(new THR.ConeGeometry(.5,1.1,10),x.mat('#E07A3E',.9)));s.flame.forEach(m=>x.scene.add(m));
  s.truck=truck(x,RED,1.2);s.truck.rotation.y=Math.PI/2;s.sign=x.box(5.2,.7,.1,NAVY,0,FL+.4,2.3,{edge:false});
  s.lS=x.label('',0,FL+1.4,2.3,'');s.lB=x.label('',-4.6,0,2.4,'red');s.lG=x.label('',-4.6,0,2.4,'green');s.lT=x.label('',6,2.6,4,'');x.label('one floor = 2.6 weeks of the flag running',3.2,-.3,3.6,'ax');
  const d=()=>s.d||{};
  s.fl.forEach((m,i)=>x.tip(m,()=>{const q=d();return {k:'Floor '+(i+1),t:M(q.hit/FL)+' of cash at risk',v:i<q.burnt?'burnt before the response started':i<q.burnt+q.saveF?'saved by the response':'lost even with the response',n:'Each floor is a tenth of the cash the flag puts at risk over 26 weeks.'};}));
  x.tip(s.truck,()=>({k:'The response',t:`arrives in week ${d().v.wk}`,v:`stops ${d().v.eff}% of what is still at risk`,n:'The playbook pairs each flag with an immediate response, agreed before it is needed.'}));},
 calc(v,root){const k=rv(root,'rf','ded'),r=W.RF[k],sev=k==='acc'?97-v.sv*.5:v.sv,hit=r[1](sev,v.R),wf=Math.min(1,v.wk/26),net=hit-hit*v.eff/100*(1-wf);
  return {v,k,r,sev,hit,net,saved:hit-net,burnt:Math.round(wf*FL),saveF:Math.round((1-wf)*FL*v.eff/100)};},
 frame(x,d,u,s){const fu=seg(u,0,.6),ru=seg(u,.6,.75),gu=seg(u,.75,1),lit=Math.round(fu*d.burnt+(d.burnt<FL?0:0));
  s.fl.forEach((m,i)=>{let c='#E6EBF6';if(i<lit)c='#7A3A2E';else if(gu>0&&i<d.burnt+d.saveF)c=GREEN;else if(gu>.6&&i>=d.burnt+d.saveF)c='#C96A4E';col(m,c);});
  s.flame.forEach((m,i)=>{const on_=(i<lit)||(gu>.6&&i>=d.burnt+d.saveF);m.visible=on_;m.position.set(-1.2+(i%3)*1.2,i+1.25,2.05);});
  s.truck.position.set(-9+5*ru,0,4);s.truck.visible=ru>0||u>=1;
  s.lS.set(`<b>${d.r[0]}</b> · ${d.r[2]} ${f1(d.sev)}`,0,FL+1.4,2.3);
  s.lB.set(d.burnt?`<b>lost while waiting</b> ${M(d.hit*d.burnt/FL)}`:'',-4.6,d.burnt/2,2.4,d.burnt>0&&fu>0);
  s.lG.set(gu>0?`<b>saved</b> ${M(d.saved)}`:'',-4.6,d.burnt+d.saveF/2,2.4,gu>0&&d.saveF>0);
  s.lT.set(ru>0?`response, week ${d.v.wk}`:'',6,2.6,4,ru>0);},
 kpis:d=>F.kpis([['Cash at risk, no response',M(d.hit),'bad'],['Lost with the response',M(d.net)],['Saved by responding',M(d.saved),'good'],['Floors burnt before it started',d.burnt+' of '+FL]]),
 cap:d=>{const v=d.v;return `The building is the cash this flag puts at risk over the next six months: ${d.r[0].toLowerCase()} at ${d.r[2]} ${f1(d.sev)} on ${M(v.R)} of revenue is <b>${M(d.hit)}</b>, ten floors of ${M(d.hit/FL)}. The fire climbs a floor every 2.6 weeks. The response arrives in week ${v.wk}, by which time ${d.burnt} floor${d.burnt===1?'':'s'} ${d.burnt===1?'has':'have'} burnt: that ${M(d.hit*d.burnt/FL)} is lost whatever happens next. Of what is left, the response stops ${v.eff}%, so ${d.saveF} floors are saved, <b>${M(d.saved)}</b>, and the rest still burns. `+
  `The lesson is in the shape, not the sizes: every week of waiting turns a saveable floor into a lost one, which is why the playbook pairs each red flag with a response agreed in advance (a deductions war room, wider cash ranges, a SKU freeze and count-integrity sprint, supply-chain finance or early pay, tighter milestones). <b>Try:</b> drag the weeks before the response to 0, then to 20.`;},
 brk:'the sizes are our illustration, not the playbook\'s; real damage does not spread at an even pace, and some flags, like inventory accuracy, cost money through bad decisions rather than lost cash.'});

/* =========================== 14. Levers: valves on a reservoir that drain once =========================== */
const LV=[['AR and collections','a',MID],['Inventory','b',GOLD2],['Payables','c',TEAL],['SaaS prepay','p',PLUM],['Project retentions','rr',GREEN]];
M3('w33_m3_reservoir',{of:'levers',cam:{r:28,theta:-.35,phi:1.05,target:[1,2.4,0]},h:500,dur:4400,
 build(x,s){x.ground(30,18,'#E4E7EE');s.res=x.box(18,1,4,'#DCE6F5',-1,0,-3,{op:.25,eo:.5,ec:'#8FA6C8'});s.wat=x.box(17.8,1,3.8,WATER,-1,0,-3,{op:.6,edge:false});
  s.vl=LV.map(([n,k,c],i)=>{const X=-8.5+i*3.6;const p=x.box(.5,.5,1.2,c,X,.6,-.6);const wheel=x.cyl(.45,.12,c,X,1.2,-.6,{seg:20});return {X,p,wheel,col:x.box(1.8,1,1.6,c,X,0,1.6,{op:.85}),lab:x.label('',X,0,1.6),lw:x.label('',X,-.3,3,'ax')};});
  s.tank=x.box(3.4,1,3.4,'#DCE6F5',12.5,0,1.6,{op:.2,eo:.5,ec:'#8FA6C8'});s.cash=x.box(3.2,1,3.2,GREEN,12.5,0,1.6,{op:.85});
  s.lR=x.label('',-1,0,-3,'');s.lC=x.label('',12.5,0,1.6,'green');x.label('working capital tied up (not to scale)',-1,-.3,-5.4,'ax');
  const d=()=>s.d||{};
  s.vl.forEach((q,i)=>x.tip([q.p,q.wheel,q.col],()=>({k:'Valve · '+LV[i][0],t:M(d().rel[i])+' released',v:d().per[i],n:['A day of DSO is worth revenue ÷ 365.','A day of DIO is worth COGS ÷ 365.','A day of DPO, within terms, is worth purchases ÷ 365.','Each point of customers moved to annual prepay brings in about half a year of their revenue up front.','Retentions released when milestones are met.'][i]})));
  x.tip([s.cash,s.tank],()=>({k:'The cash tank',t:M(d().tot)+' released, once',n:'The reservoir drops a step and stays there. Next year the balance is lower, but it does not release the same amount again.'}));},
 calc(v){const rel=[v.R/365*v.a,v.cg/365*v.b,v.pu/365*v.c,v.R*v.p/100*.5,v.rr],per=[`${v.a} days × ${Md(v.R/365)} a day`,`${v.b} days × ${Md(v.cg/365)} a day`,`${v.c} days × ${Md(v.pu/365)} a day`,`${v.p} points × half a year of revenue`,`${M(v.rr)} released`];return {v,rel,per,tot:rel.reduce((a,b)=>a+b,0)};},
 frame(x,d,u,s){const mx=Math.max(...d.rel,1),k=5/Math.max(mx,d.tot*.6,1),fu=seg(u,0,.75),cu=seg(u,.2,.95);
  const H0=4.2;x.setBox(s.res,18,H0+.4,4,-1,0,-3);const dh=Math.min(d.tot*k*.35,H0-.4);x.setBox(s.wat,17.8,H0-dh*cu,3.8,-1,0,-3);
  s.vl.forEach((q,i)=>{const h=Math.max(d.rel[i]*k*fu,.001);x.setBox(q.col,1.8,h,1.6,q.X,0,1.6);q.wheel.rotation.y=fu*6*(d.rel[i]>0?1:0);q.lab.set(d.rel[i]>0?`<b>${M(d.rel[i]*fu)}</b>`:'',q.X,h+.5,1.6,d.rel[i]>0);q.lw.set(LV[i][0],q.X,-.3,3);});
  const ch=Math.max(d.tot*k*.6*cu,.001);x.setBox(s.tank,3.4,Math.max(d.tot*k*.6*1.1,1),3.4,12.5,0,1.6);x.setBox(s.cash,3.2,ch,3.2,12.5,0,1.6);
  s.lR.set(cu>0?`level drops once: <b>− ${M(d.tot*cu)}</b>`:'the reservoir',-1,H0+.9,-3);s.lC.set(`<b>cash ${M(d.tot*cu)}</b>`,12.5,Math.max(d.tot*k*.6*1.1,1)+.6,1.6);},
 kpis:d=>F.kpis([['Cash released, once',M(d.tot),d.tot>0?'good':''],['A day of DSO is worth',Md(d.v.R/365)],['A day of DIO is worth',Md(d.v.cg/365)],['A day of DPO is worth',Md(d.v.pu/365)]]),
 cap:d=>{const v=d.v,r=d.rel,parts=LV.map((l,i)=>[l[0],r[i],d.per[i]]).filter(p=>p[1]>0),big=parts.slice().sort((a,b)=>b[1]-a[1])[0];
  return `Working capital is water held in the reservoir, and each lever is a valve whose pipe is as wide as a day of its flow: ${Md(v.R/365)} for a day of DSO, ${Md(v.cg/365)} for a day of DIO, ${Md(v.pu/365)} for a day of DPO. Opening a valve by a number of days lets that many days of flow out. `+
  (parts.length?`Here ${parts.map(p=>`${p[0].replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())} releases ${M(p[1])} (${p[2]})`).join('; ')}. Together they fill the cash tank with <b>${M(d.tot)}</b>${big?`, most of it from ${big[0].replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())}`:''}. `:'No valve is open, so nothing is released. ')+
  `Watch the reservoir: its level drops <b>once</b> and stays down. That is the playbook's discipline in turning days into dollars: a lever is a one-time release of cash from a lower balance, not a yearly saving, so it belongs in the cash bridge and the peg discussion, not in EBITDA. <b>Try:</b> compare 10 days of DIO with 10 days of DSO.`;},
 brk:'valves do not open for free: shorter DSO can cost customers, lower DIO can cost service levels, longer DPO can cost supplier goodwill; and the release only lasts if the new days are held.'});

/* =========================== 15. 13-week cash: a canal of thirteen locks =========================== */
M3('w33_m3_canal',{of:'w13',cam:{r:27,theta:-.3,phi:1.1,target:[0,2.4,0]},h:500,dur:5200,
 build(x,s){x.ground(32,14,'#DDE5D6');
  s.ch=Array.from({length:14},(_,w)=>{const X=-12.6+w*1.95;x.box(1.8,6.3,.12,'#C9CED9',X,0,-1.4,{eo:.2});x.box(.1,6.3,2.8,'#8F98AC',X+.93,0,0,{op:.5,eo:.25});
   return {X,w:x.box(1.7,1,2.7,WATER,X,0,0,{op:.75,edge:false}),l:x.label('W'+w,X,-.25,2.2,'ax')};});
  s.bar=x.box(27.5,.05,3,RED,0,0,0,{op:.35,edge:false});s.boat=new THR.Group();x.box(1.4,.45,1.1,GOLD2,0,0,0,{parent:s.boat});x.box(.6,.5,.6,'#F7F8FB',0,.45,0,{parent:s.boat});x.scene.add(s.boat);
  s.side=x.box(1.6,1,1.6,PLUM,0,0,3.4,{op:.8});s.lB=x.label('',0,0,0,'red');s.lL=x.label('',0,0,0,'');s.lS=x.label('',0,0,0,'');s.lLow=x.label('',0,0,0,'');
  const d=()=>s.d||{};
  s.ch.forEach((c,w)=>x.tip(c.w,()=>({k:'Lock · week '+w,t:`cash ${M(d().c[w])}`,v:w?`receipts ${M(d().r[w])} − payments ${M(d().v.py)}`:'opening cash',n:'Each lock holds the cash at the end of that week. The boat is the business: it needs water above the red bar to keep moving.'})));
  x.tip(s.bar,()=>({k:'The red bar · minimum buffer',t:M(d().v.mb),n:'Below this the business is scraping the bottom: payroll, rent and critical suppliers are at risk.'}));
  x.tip(s.side,()=>({k:'The side basin · a late payer',t:`${M(d().v.lh)} held back in week ${d().v.lw}`,v:`arrives ${d().v.la} weeks later`,n:'The money is not lost, but it is not in the canal when the boat needs it.'}));},
 calc(v){let c=v.oc;const cs=[c],rs=[0];let low=c,lw=0,brk=null;for(let w=1;w<=13;w++){let r=v.rc;if(w===v.lw)r-=v.lh;if(w===v.lw+v.la)r+=v.lh;c+=r-v.py;cs.push(c);rs.push(r);if(c<low){low=c;lw=w;}if(c<v.mb&&brk===null)brk=w;}return {v,c:cs,r:rs,low,lw,brk};},
 frame(x,d,u,s){const mx=Math.max(d.v.oc,...d.c,d.v.mb,1)*1.1,Y=c=>Math.max(c,0)/mx*6,bu=seg(u,0,.9)*13;
  s.ch.forEach((c,w)=>{const h=Math.max(Y(d.c[w])*(w<=bu+1?1:0),.001);x.setBox(c.w,1.7,h,2.7,c.X,0,0);col(c.w,d.c[w]<d.v.mb?'#C96A4E':WATER);});
  s.bar.position.y=Y(d.v.mb);const w=Math.min(13,Math.floor(bu)),fr=bu-w,w2=Math.min(13,w+1),cy=Y(d.c[w])+(Y(d.c[w2])-Y(d.c[w]))*fr;s.boat.position.set(-12.6+bu*1.95,cy+.02,0);
  const lwX=-12.6+d.v.lw*1.95,held=bu>=d.v.lw&&bu<d.v.lw+d.v.la;s.side.visible=d.v.lh>0&&held;x.setBox(s.side,1.6,Math.max(Y(d.v.lh),.05),1.6,lwX,0,3.4);
  s.lB.set(`<b>buffer ${M(d.v.mb)}</b>`,13.4,Y(d.v.mb)+.4,0);s.lS.set(d.v.lh>0&&held?`${M(d.v.lh)} held by a late customer`:'',lwX,Y(d.v.lh)+.6,3.4,d.v.lh>0&&held);
  s.lL.set(u>.9?(d.brk?`<b>below the buffer from week ${d.brk}</b>`:'<b>never below the buffer</b>'):'',-12.6+(d.brk||d.lw)*1.95,Y(d.c[d.brk||d.lw])+1.6,-1.6,u>.9);
  s.lLow.set(u>.9?`low point ${M(d.low)}, week ${d.lw}`:'',-12.6+d.lw*1.95,Y(d.low)+.6,1.8,u>.9);},
 kpis:d=>F.kpis([['Lowest point',M(d.low)+' in week '+d.lw,d.low<d.v.mb?'bad':'good'],['Below the buffer',d.brk?'from week '+d.brk:'never',d.brk?'bad':'good'],['Weekly net flow',M(d.v.rc-d.v.py),d.v.rc<d.v.py?'bad':'good']]),
 cap:d=>{const v=d.v,net=v.rc-v.py;return `The canal is the next thirteen weeks and each lock holds the cash at the end of a week. The boat starts with ${M(v.oc)}; every week ${M(v.rc)} of receipts flow in and ${M(v.py)} of payments flow out, a net ${net>=0?'gain':'drain'} of ${M(Math.abs(net))}. In week ${v.lw} a big customer holds back ${M(v.lh)}: it sits in the purple side basin for ${v.la} weeks before it reaches the canal, so the level dips and then recovers. `+
  `The lowest lock is week ${d.lw}, at <b>${M(d.low)}</b>. `+(d.brk?`From week ${d.brk} the water is below the red bar, the ${M(v.mb)} minimum buffer, and the boat scrapes the bottom: payroll, rent or a critical supplier is at risk. The point of the playbook's weekly stand-up is that this shows up ${d.brk} weeks ahead, while there is still time to chase the customer, draw the revolver or delay a discretionary payment.`:`The water never falls below the ${M(v.mb)} buffer, so the late payment is an inconvenience, not a crisis; the weekly stand-up still tracks it against the forecast.`)+` <b>Try:</b> make the late payment bigger and slower.`;},
 brk:'cash does not move in weekly steps, and one late customer is rarely the only surprise: the real forecast carries a range, and the stand-up compares each week\'s actuals with it.'});

/* =========================== 16. The Canvas: a cargo ship for one segment =========================== */
M3('w33_m3_ship',{of:'canvas',cam:{r:27,theta:-.55,phi:1.15,target:[0,1.6,0]},h:500,dur:4200,
 build(x,s){s.sea=x.box(40,.05,24,'#8FB7DB',0,-.05,0,{op:.95,edge:false});
  s.ship=new THR.Group();x.scene.add(s.ship);x.box(12,1.4,4.4,NAVY,0,-.5,0,{parent:s.ship});x.box(1.8,2.2,3.6,'#F7F8FB',-5,.9,0,{parent:s.ship});
  s.ct=Array.from({length:48},(_,i)=>x.box(1.15,.8,.95,TEAL,0,0,0,{parent:s.ship,eo:.35}));
  s.route=x.box(1,.04,.3,GOLD2,0,0,-7,{edge:false});s.port=[0,1].map(i=>x.box(1.6,1.6,1.6,'#C9CED9',0,0,-7));
  s.fog=[0,1,2,3].map(i=>x.box(30,2.6,4,'#FFFFFF',0,0,-6+i*4,{op:.1,edge:false}));
  s.lC=x.label('',0,4.2,0,'');s.lR=x.label('',0,.4,8.4,'gold');s.lT=x.label('',0,0,0,'red');s.lF=x.label('',9,3.6,4,'');
  const d=()=>s.d||{};
  s.ct.forEach((m,i)=>x.tip(m,()=>({k:'A container',t:M(d().per)+' of working capital',v:m.userData.top?'held by the top-5 customers':'spread across the rest',n:'The cargo is the segment\'s oNWC: what the business has paid for and not yet got back.'})));
  x.tip(s.route,()=>({k:'The voyage',t:`${d().ccc} days`,n:'From paying for inputs to collecting from customers: the cash conversion cycle.'}));},
 calc(v){const ccc=v.dso+v.dio-v.dpo-v.dcl,onwc=v.R/365*ccc,n=Math.max(0,Math.min(48,Math.round(Math.abs(onwc)/Math.max(Math.abs(onwc)/24,.5)))),per=n?Math.abs(onwc)/n:0;return {v,ccc,onwc,n,per};},
 frame(x,d,u,s){const lu=seg(u,0,.5),tu=seg(u,.5,.75),fu=seg(u,.6,1),n=d.ccc>0?d.n:0,nt=Math.round(n*d.v.tc/100),shown=Math.round(n*lu);
  /* the top-5 share is stacked on the right side (starboard, +z): the heavier that side, the more she lists */
  let iR=0,iL=0;s.ct.forEach((m,i)=>{const vis=i<shown;m.visible=vis;if(!vis)return;const top=i<nt;m.userData.top=top;let k,side;if(top){k=iR++;side=1;}else{k=iL++;side=-1;}
   const c=k%6,l=Math.floor(k/6);m.position.set(-2.8+c*1.25,.2+l*.85+.4,side*1.05);col(m,top?RED:TEAL);});
  const list=(d.v.tc-50)/50*.16*tu;s.ship.rotation.x=-list;s.ship.position.y=.3;
  const L=Math.min(Math.abs(d.ccc)*.12,26);x.setBox(s.route,Math.max(L,.05),.04,.3,-13+L/2,0,-7);s.port[0].position.x=-13;s.port[1].position.x=-13+L;
  const fog=[.5,.28,.1][d.v.cf-1]*fu;s.fog.forEach(f=>{f.material.opacity=fog;f.visible=fog>.01;});
  s.lC.set(d.ccc>0?`<b>cargo ${M(d.onwc)}</b> · ${n} containers`:`<b>empty hold</b> · customers fund the voyage`,0,4.4,0);
  s.lR.set(`<b>voyage ${d.ccc} days</b> · turns ${d.ccc>0?f1(365/d.ccc)+' a year':'—'}`,-13+L/2,2.2,-7);
  s.lT.set(tu>0&&nt?`<b>top-5 customers</b> ${d.v.tc}% of AR`:'',2.5,3.4,2.2,tu>0&&nt>0);s.lF.set(fu>0?`confidence <b>${['','low','medium','high'][d.v.cf]}</b>${d.v.cf<3?' · fog':' · clear'}`:'',9,3.6,4,fu>0);},
 kpis:d=>F.kpis([['oNWC (the cargo)',M(d.onwc)],['Cycle (the voyage)',d.ccc+' d'],['Top-5 share of AR',d.v.tc+'%',d.v.tc>40?'bad':''],['Confidence',['','low','medium','high'][d.v.cf]]]),
 cap:d=>{const v=d.v;return `The Canvas is one page per segment, and here it is a ship. The cargo is the segment's working capital: ${M(v.R)} of revenue with DSO ${v.dso}, DIO ${v.dio}, DPO ${v.dpo}${v.dcl?` and DCL ${v.dcl}`:''} gives a <b>${d.ccc}-day</b> voyage, so the hold carries <b>${M(d.onwc)}</b>${d.ccc>0?`, turning ${f1(365/d.ccc)} times a year`:''}. `+
  (d.ccc>0?`The red containers are what the five largest customers owe, ${v.tc}% of receivables, all loaded on one side: ${v.tc>50?'she lists towards them, because one customer paying late or disputing moves the whole segment':v.tc>30?'a visible list: a late payment from one of them would show in the segment\'s cash within weeks':'the load is spread, so no single customer can tip the segment'}. `:'With a negative cycle the hold is empty: customers fund the voyage, and the risk to watch is that the prepayments stop. ')+
  `The fog is the team's confidence in the numbers (${['','low','medium','high'][v.cf]}): ${v.cf<3?'the playbook asks for that label on the page so nobody steers by a figure that has not been tied to the general ledger':'tied to the GL and verified, so the reader can steer by it'}. <b>Try:</b> raise the top-5 share and lower the confidence.`;},
 brk:'a ship either floats or sinks, but a segment usually just ties up more or less cash; and concentration matters because of who those customers are and how they pay, not only how much they owe.'});

/* =========================== 17. Acceptance: a platform on six pillars =========================== */
M3('w33_m3_pillars',{of:'ready',cam:{r:23,theta:-.45,phi:1.34,target:[0,2.2,0]},h:480,dur:3200,
 build(x,s){x.ground(24,16,'#E4E7EE');const P=[[-4,-2],[0,-2],[4,-2],[-4,2],[0,2],[4,2]];s.P=P;
  s.pil=P.map(([a,b])=>x.box(.9,1,.9,GREEN,a,0,b));s.lab=W.ACC.map((t,i)=>x.label('',P[i][0],0,P[i][1]+(P[i][1]>0?1.2:-1.2)));
  s.deck=new THR.Group();x.scene.add(s.deck);x.box(10.4,.35,5.6,'#E6EBF6',0,0,0,{parent:s.deck});s.ic=x.box(3,1.2,2,NAVY,0,.35,0,{parent:s.deck});s.lD=x.label('',0,0,0,'');
  const d=()=>s.d||{};
  s.pil.forEach((m,i)=>x.tip(m,()=>({k:'Pillar '+(i+1),t:W.ACC[i],v:d().ok&&d().ok[i]?'met':'not yet met',n:'One of the six acceptance criteria the playbook sets before the review is decision-grade.'})));
  x.tip(s.deck,()=>({k:'The decision',t:d().n===6?'ready for the investment committee':'not yet safe to load',n:'The committee puts its weight on the working-capital conclusions only when every pillar stands.'}));},
 calc(v,root){const ok=W.ACC.map((_,i)=>on(root,'ac'+i));return {ok,n:ok.filter(Boolean).length};},
 frame(x,d,u,s){const pu=seg(u,0,.55),H=3.2;let tx=0,tz=0;
  s.pil.forEach((m,i)=>{const h=d.ok[i]?H*pu+.3*(1-pu):.35;x.setBox(m,.9,Math.max(h,.05),.9,s.P[i][0],0,s.P[i][1]);col(m,d.ok[i]?GREEN:'#C9CED9');
   s.lab[i].set(`${d.ok[i]?'✓':'✗'} ${W.ACC[i].split(';')[0]}`,s.P[i][0],d.ok[i]?H+.2:.6,s.P[i][1]+(s.P[i][1]>0?1.3:-1.3));if(!d.ok[i]){tx+=s.P[i][0];tz+=s.P[i][1];}});
  const miss=6-d.n,du=seg(u,.55,1);
  if(miss===0){s.deck.rotation.set(0,0,0);s.deck.position.set(0,H+.02,0);}
  else{const ax=tx/miss,az=tz/miss;s.deck.position.set(0,H+.02-.12*miss*du,0);s.deck.rotation.set(az*.07*du,0,-ax*.05*du);}
  s.ic.visible=du>.5;col(s.ic,miss?RED:NAVY);s.ic.position.y=.35+(1-du)*3;
  s.lD.set(du>.4?(miss?`<b>${d.n} of 6</b> pillars: not decision-grade`:'<b>decision-grade</b>: ready for the committee'):'',0,H+2.6,0,du>.4);},
 kpis:d=>F.kpis([['Pillars standing',d.n+' of 6',d.n===6?'good':'bad'],['Verdict',d.n===6?'decision-grade':'not yet',d.n===6?'good':'bad']]),
 cap:d=>{const miss=W.ACC.filter((_,i)=>!d.ok[i]);return `The platform is the investment decision and each pillar is one of the playbook's six acceptance criteria. ${d.n} stand${d.n===1?'s':''}. `+
  (miss.length?`The missing ${miss.length===1?'one is':miss.length+' are'} ${miss.map(m=>m.split(';')[0].toLowerCase()).join('; ')}, so the deck tilts towards the gap and the committee's weight (the red block) cannot be set down safely. Each missing pillar is a question the committee will ask and the team cannot yet answer with evidence, which is exactly when a price or a peg gets argued from opinion. <b>Try:</b> tick the rest and watch the deck level.`:`All six stand, so the deck is level and the committee can put its weight on it: definitions and the perimeter tied to the GL, days and cycle by segment with their tails, a bridge with plain-English drivers, the detailed tests, the 13-week view with model toggles, and confidence labels with sign-off. That is what the playbook calls decision-grade.`);},
 brk:'criteria are not equally heavy, and a real review is rarely all-or-nothing: some decisions proceed with a pillar flagged as a known gap and priced in.'});

/* ========== each Try-it gets Try it | Metaphor | 3D metaphor, carrying every control across ========== */
const M2={ar:'road',inv:'pantry',ap:'lender',ews:'smoke',redflag:'drill',levers:'taps',onwc:'garage',days:'tub',wcgrowth:'linefill',triang:'witness',models:'relay',canvas:'chart'};
const M3D={onwc:'garage',datapack:'mailroom',days:'tanks',earlypay:'coins',wcgrowth:'pipe',ar:'tollroad',inv:'warehouse',ap:'bridge',models:'relay',iceberg:'iceberg',triang:'survey',ews:'smoke',redflag:'fire',levers:'reservoir','13wk':'canal',canvas:'ship',ready:'pillars'};
Object.keys(M3D).forEach(k=>{const A=F['w33_'+k],B=M2[k]&&F['w33_m_'+M2[k]],C=F['w33_m3_'+M3D[k]];if(!A||!C||!F.views)return;
 const L=[['Try it',A,''],...(B?[['Metaphor',B,'m']]:[]),['3D metaphor',C,'3']];if(F.tabs)F.tabs('w33_'+k,L);else F['w33_'+k]=root=>F.views(root,L);});
})();

/* CDD Playbook: every Try-it gets both a 2D and a 3D metaphor (2026-12-04).
   Built with the engine's F.cols2 / F.cols3 and F.tabs / F.addTabs; each uses the Try-it's own controls (same ids, so
   values carry across tabs) and its own arithmetic.
   - 2D + 3D: ty_moe, ty_back, ty_sam, ty_growth, ty_scurve, ty_score, ty_cac, ty_tts, ty_pps, ty_outage, ty_pvm, ty_tornado, ty_move
   - 3D: ty_cohort, ty_elastic, ty_unit, ty_velocity, ty_queue, ty_macro, ty_rnpv, ty_ccc, ty_synergy, ty_portvar
   - 2D: the 13.3 Try-its w33_datapack, w33_earlypay, w33_iceberg, w33_13wk, w33_ready
   Numbers the playbook does not give stay labelled illustrative, as in the Try-its themselves. */
(function(){
const F=window.FINW;if(!F||!F.cols2||!F.tabs)return;
const RED='#A33A2B',GREEN='#2E6B4A',NAVY='#0E1D45',GOLD='#8A6622',GOLD2='#B8913A',MID='#24386E',TEAL='#2F6F73',SLATE='#4A5674',PLUM='#6B4FA0',GREY='#9AA3B5';
const S=F.slider,f=(x,d=1)=>F.fmt(x,d),U=x=>F.usd(x),M=x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),1)+'M',K=x=>(x<0?'−$':'$')+F.fmt(Math.abs(x),0)+'k',P=(x,d=1)=>F.fmt(x,d)+'%';
const both=(name,o2,o3)=>{const A=F[name];if(!A||A._list)return;F.tabs(name,[['Try it',A,''],['Metaphor',F.cols2(o2),'m'],['3D metaphor',F.cols3(o3),'3']]);};
const add3=(name,o)=>F.addTabs(name,{c3:F.cols3(o)});
const add2=(name,o)=>F.addTabs(name,{m2:F.cols2(o)});
/* the 2D and 3D share controls, maths and columns; x positions for 3D come from the column index */
const pair=(name,o)=>{const lay=(cc)=>cc.map((c,i)=>Object.assign({x:(i-(cc.length-1)/2)*(cc.length>3?3.3:4.2)},c));
 both(name,Object.assign({},o,o.d2||{},{cap:o.cap2||o.cap}),Object.assign({},o,{n:o.n||4,cols:(v,d)=>lay(o.cols(v,d)),cap:o.cap3||o.cap,kpis:o.kpis}));};

/* ---------- 3.x survey precision: tasting soup ---------- */
pair('ty_moe',{ctl:()=>S('Survey completes (n)','n',30,800,10,150),fmts:{n:v=>F.fmt(v)},n:3,fmt:x=>'±'+f(x)+' pts',
 calc:v=>{const m=n=>196*Math.sqrt(.25/n);return {q:m(Math.max(1,v.n/4)),m:m(v.n),x4:m(v.n*4)};},
 d2:{kind:'jar',title:()=>'Tasting soup: a bigger spoon narrows the doubt, but each halving costs four times the spoonfuls'},
 cols:(v,d)=>[{lab:`${F.fmt(Math.round(v.n/4))} completes`,tag:'±'+f(d.q),segs:[[d.q,SLATE,'margin of error']]},{lab:`${F.fmt(v.n)} completes`,tag:'±'+f(d.m),segs:[[d.m,GOLD,'margin of error']]},{lab:`${F.fmt(v.n*4)} completes`,tag:'±'+f(d.x4),segs:[[d.x4,GREEN,'margin of error']]}],
 kpis:d=>F.kpis([['Margin at your n','±'+f(d.m)+' pts'],['For half the margin',F.fmt(d.v.n*4)+' completes']]),
 cap:d=>{const v=d.v;return `A survey is a spoonful of soup: you judge the pot from a sample, and the jar's level is how far your reading could be off (the margin of error at 95%, worst case, a 50/50 answer). With ${F.fmt(v.n)} completes the doubt is ±${f(d.m)} points. A quarter of the spoonfuls leaves ±${f(d.q)}; four times as many brings it to ±${f(d.x4)}. Precision grows with the square root of the sample, so halving the error always costs four times the interviews. The playbook's rule of thumb: 100–150 completes for ±8–10, 300–400 for ±5–6. A spoon tastes only what is in it, so a biased sample stays biased however large. <b>Try:</b> set 400 completes.`;},
 brk:'more spoonfuls cannot fix a spoon dipped only at the top: the margin of error covers chance, not who answered.'});

/* ---------- 5.1 back-solve: the pond the plan needs ---------- */
pair('ty_back',{ctl:()=>S('Plan revenue in the segment, year 3 ($M)','r',5,100,1,30)+S('Share the plan assumes (%)','s',2,40,.5,16)+S('SAM the sizing found ($M)','m',50,600,5,240),fmts:{r:v=>'$'+F.fmt(v)+'M',s:v=>f(v)+'%',m:v=>'$'+F.fmt(v)+'M'},n:3,fmt:M,
 calc:v=>({need:v.r/(v.s/100),ok:v.m>=v.r/(v.s/100),sh:v.r/v.m*100}),
 d2:{kind:'tank',title:()=>'To land the catch the plan promises at the share it assumes, how big must the pond be?'},
 cols:(v,d)=>[{lab:'the catch: plan revenue',tag:M(v.r),segs:[[v.r,GOLD,'plan revenue, year 3']]},{lab:'pond the plan needs',tag:M(d.need),segs:[[d.need,MID,'plan ÷ share']]},{lab:'pond the sizing found',tag:M(v.m),segs:[[v.m,d.ok?GREEN:RED,'SAM found']]}],
 kpis:d=>F.kpis([['Implied minimum SAM',M(d.need)],['Share the found SAM needs',P(d.sh),d.ok?'good':'bad']]),
 cap:d=>{const v=d.v;return `Turn the plan around. It promises ${M(v.r)} of segment revenue in year 3 at a ${f(v.s)}% share; a fisherman landing that catch with that share of the fish needs a pond of at least ${M(v.r)} ÷ ${f(v.s)}% = ${M(d.need)} (middle tank). The sizing work found a pond of ${M(v.m)}. ${d.ok?`It is big enough: the plan needs only ${P(d.sh)} of it.`:`It is too small: hitting the plan would take ${P(d.sh)} of it, more than the plan assumes, so either the share or the revenue is too high.`} Back-solving is the quickest test of a management case before any bottom-up model. <b>Try:</b> lower the share to 8%.`;},
 brk:'a pond is fixed; a SAM grows or shrinks over the plan period, so the test should use the year-3 SAM, not today\'s.'});

/* ---------- 5.2 SaaS SAM: seats in a stadium ---------- */
pair('ty_sam',{ctl:()=>S('Firms in segment','f',4000,12000,100,8000)+S('Adoption (%)','a',30,60,1,45)+S('Seats per customer','s',60,200,5,120)+S('ARPU per seat-month ($)','p',12,24,.5,18),fmts:{f:v=>F.fmt(v),a:v=>v+'%',s:v=>F.fmt(v),p:v=>'$'+F.fmt(v,2)},n:3,fmt:M,
 calc:v=>({sam:v.f*v.a/100*v.s*v.p*12/1e6,lo:v.f*.40*v.s*16*12/1e6,hi:v.f*.50*v.s*20*12/1e6}),
 d2:{kind:'tower',title:()=>'A stadium of buyers: rows of firms, the share who come, the seats each fills, the ticket price'},
 cols:(v,d)=>[{lab:'low bound',sub:'adoption 40%, $16',tag:M(d.lo),segs:[[d.lo,SLATE,'SAM']]},{lab:'your inputs',tag:M(d.sam),segs:[[d.sam,GOLD,'SAM']]},{lab:'high bound',sub:'adoption 50%, $20',tag:M(d.hi),segs:[[d.hi,SLATE,'SAM']]}],
 kpis:d=>F.kpis([['SAM',M(d.sam)],['Range',M(d.lo)+' – '+M(d.hi)]]),
 cap:d=>{const v=d.v;return `Fill a stadium. There are ${F.fmt(v.f)} firms in the segment; ${v.a}% of them adopt; each fills ${v.s} seats; each seat pays $${F.fmt(v.p,2)} a month. Multiply: ${F.fmt(v.f)} × ${v.a}% × ${v.s} × $${F.fmt(v.p*12,0)} a year = ${M(d.sam)} (gold tower). The two grey towers hold the firm and seat counts and swing the two softest inputs across the playbook's suggested ranges, adoption 40–50% and $16–20: ${M(d.lo)} to ${M(d.hi)}. ${d.sam<d.lo||d.sam>d.hi?'Your inputs fall outside that range: explain why in the memo.':'Your inputs sit inside it.'} The playbook's worked example: 8,000 × 0.45 × 120 × $216 ≈ $93.3M. <b>Try:</b> push adoption to 60%.`;},
 brk:'a stadium has one ticket price; real SaaS pricing tiers by seat volume, so ARPU usually falls as seats per customer rise.'});

/* ---------- 5.4 growth decomposition: the tide, the oars, the fare and the cabins ---------- */
pair('ty_growth',{ctl:()=>S('Category growth (%)','g',-5,15,.1,6)+S('Share gain, relative (%)','s',-5,10,.1,2.8)+S('Realised price (%)','p',-5,8,.1,1.8)+S('Mix shift (%)','m',-3,5,.1,.9),fmts:{g:v=>f(v)+'%',s:v=>f(v)+'%',p:v=>f(v)+'%',m:v=>f(v)+'%'},n:2,fmt:x=>f(x),
 calc:v=>{const a=100*(1+v.g/100),b=a*(1+v.s/100),c=b*(1+v.p/100),e=c*(1+v.m/100);return {a,b,c,e,dc:a-100,ds:b-a,dp:c-b,dm:e-c};},
 d2:{kind:'bar',title:()=>'A year of growth taken apart: the tide, your oars, the fare and the better cabins'},
 cols:(v,d)=>[{lab:'revenue last year',tag:'100',segs:[[100,SLATE,'last year']]},{lab:'revenue this year',tag:f(d.e),segs:[[100,SLATE,'last year'],[d.dc,TEAL,'category: the tide'],[d.ds,MID,'share: your oars'],[d.dp,GOLD,'price: the fare'],[d.dm,PLUM,'mix: better cabins']]}],
 max:(v,d)=>Math.max(d.e,100)*1.05,
 kpis:d=>F.kpis([['Growth',(d.e>=100?'+':'')+f(d.e-100)+'%'],['Market vs target',f(d.dc)+' vs '+f(d.e-d.a)]]),
 cap:d=>{const v=d.v;return `Index last year's revenue at 100 and rebuild this year's in sequence. The tide lifts every boat: the category grew ${f(v.g)}%, worth ${f(d.dc)} points (teal). Your oars: gaining ${f(v.s)}% share relative to the market adds ${f(d.ds)} (navy). The fare: realised price ${f(v.p)}% adds ${f(d.dp)} (gold). Better cabins: mix shift adds ${f(d.dm)} (plum). Total ${f(d.e)}, growth of ${f(d.e-100)}%. Negative pieces hang below the line, hatched. The question diligence asks: how much of the growth is the tide, which every competitor also gets, and how much is the target's own doing? Here the market gave ${f(d.dc)} and the company ${f(d.e-d.a)}. <b>Try:</b> set category growth to −3%.`;},
 brk:'taking the effects in a fixed order assigns the cross-terms to the later steps; a different order gives slightly different pieces, though the total is the same.'});

/* ---------- 7.4 disruptor S-curve: a wave building ---------- */
pair('ty_scurve',{ctl:()=>S('Disruptor\'s ceiling share (%)','m',5,50,1,22)+S('Fastest-adoption quarter','q',2,16,.5,6)+S('Steepness','k',.3,2,.05,.9)+S('Gross price compression (bps)','g',0,800,10,500)+S('Clawed back by the counter (%)','c',0,80,1,45),fmts:{m:v=>v+'%',q:v=>'Q'+f(v),k:v=>F.fmt(v,2),g:v=>v+' bps',c:v=>v+'%'},n:5,fmt:x=>P(x),
 calc:v=>{const Sx=t=>v.m/(1+Math.exp(-(t-v.q)*v.k));return {s:[4,8,12,16,20].map(Sx),net:v.g*(1-v.c/100)};},
 d2:{kind:'tank',title:()=>'A wave building: the disruptor\'s share quarter by quarter, slow, then sudden, then levelling at its ceiling'},
 cols:(v,d)=>[4,8,12,16,20].map((q,i)=>({lab:'Q'+q,tag:P(d.s[i]),segs:[[d.s[i],d.s[i]>=10?RED:GOLD,'disruptor share']]})),max:v=>v.m,
 kpis:d=>F.kpis([['Share by Q12',P(d.s[2])],['Net price compression',F.fmt(d.net,0)+' bps',d.net>300?'bad':'']]),
 cap:d=>{const v=d.v;return `Watch a wave build in five tanks, one every four quarters. A disruptor's share follows an S-curve: slow at first (${P(d.s[0])} by Q4), fastest around Q${f(v.q)}, then levelling toward its ${v.m}% ceiling (${P(d.s[4])} by Q20). Tanks turn red once the share passes 10%, the point where incumbents usually feel it in price. Steepness decides how sudden the middle is. The price side: ${v.g} bps of gross compression, of which the incumbent's counter-moves claw back ${v.c}%, leaves ${F.fmt(d.net,0)} bps of net damage. Diligence should date the wave, not just size it. <b>Try:</b> raise the steepness to 2.`;},
 brk:'a real wave can stall: regulation, a failed product or an incumbent\'s counter can stop adoption well below the ceiling.'});

/* ---------- 8.4 differentiation scorecard: a judges' panel ---------- */
const SEGS=[['Enterprise, regulated',[25,30,30,15]],['Mid-market B2B',[30,35,20,15]],['SMB / self-serve, consumer',[35,30,15,20]],['Marketplaces / platforms',[25,30,30,15]]],BK=['Customer resonance','Economic yield','Durability','Operational readiness'],BC=[MID,GOLD,TEAL,PLUM];
pair('ty_score',{ctl:()=>S('Segment (1–4)','seg',1,4,1,2)+S('Customer resonance (0–5)','r',0,5,1,4)+S('Economic yield (0–5)','y',0,5,1,3)+S('Durability (0–5)','d',0,5,1,2)+S('Operational readiness (0–5)','o',0,5,1,3),fmts:{seg:v=>SEGS[v-1][0],r:v=>v,y:v=>v,d:v=>v,o:v=>v},n:2,fmt:x=>F.fmt(x,2),
 calc:v=>{const w=SEGS[v.seg-1][1],sc=[v.r,v.y,v.d,v.o];return {w,sc,parts:sc.map((s,i)=>s*w[i]/100),tot:sc.reduce((a,s,i)=>a+s*w[i]/100,0)};},
 d2:{kind:'tower',title:(v)=>'A judges\' panel scores the target for '+SEGS[v.seg-1][0]+': each judge\'s vote counts by its weight'},
 cols:(v,d)=>[{lab:'the target',tag:F.fmt(d.tot,2)+' / 5',segs:d.parts.map((p,i)=>[p,BC[i],BK[i]+' ('+d.w[i]+'%)'])},{lab:'a rival at 3 everywhere',tag:'3.00 / 5',segs:d.w.map((w,i)=>[3*w/100,BC[i],BK[i]+' ('+w+'%)',.4])}],max:()=>5,
 kpis:d=>F.kpis([['Weighted score',F.fmt(d.tot,2)+' / 5',d.tot>=3?'good':'bad'],['Gap to rival',(d.tot>=3?'+':'')+F.fmt(d.tot-3,2)]]),
 cap:d=>{const v=d.v;return `Four judges score the target from 0 to 5, and the segment decides how much each vote counts. For ${SEGS[v.seg-1][0]} the weights are ${d.w.map((w,i)=>BK[i].toLowerCase()+' '+w+'%').join(', ')}. The target's tower stacks each score times its weight: ${d.parts.map((p,i)=>F.fmt(p,2)).join(' + ')} = ${F.fmt(d.tot,2)}. The faded tower is a rival scoring 3 on everything, 3.00. ${d.tot>=3?'The target out-scores it':'The target trails it'} by ${F.fmt(Math.abs(d.tot-3),2)}. Change the segment and the same scores can win or lose, because what buyers value differs. <b>Try:</b> switch to segment 3 (SMB).`;},
 brk:'judges here score independently; in reality resonance and yield move together (customers who love a product pay more), so the weights double-count a little.'});

/* ---------- 9.4 CAC and payback: buying a customer and being repaid ---------- */
pair('ty_cac',{ctl:()=>S('Cycle-aligned S&M cash a quarter ($M)','sp',1,15,.1,6)+S('New paying logos','lg',100,2000,10,750)+S('CM2 per customer a month ($)','cm',200,4000,50,1200)+S('Months of CM2 collected up front (annual prepay = 12)','pp',0,12,1,12),fmts:{sp:v=>'$'+f(v)+'M',lg:v=>F.fmt(v),cm:v=>U(v),pp:v=>v+' mo'},n:3,fmt:U,
 calc:v=>{const cac=v.sp*1e6/v.lg,up=Math.min(cac,v.pp*v.cm);return {cac,up,rest:cac-up,pay:cac/v.cm,cash:Math.max(0,(cac-v.pp*v.cm)/v.cm)};},
 d2:{kind:'coins',title:()=>'Buying a customer: what you pay to win one, what comes back at signing, and what is still owed to you'},
 cols:(v,d)=>[{lab:'cost to win one customer',tag:U(d.cac),segs:[[d.cac,RED,'CAC']]},{lab:'repaid so far',tag:U(d.up)+' at signing',segs:[[d.up,GREEN,'prepaid CM2'],[d.rest,GREY,'still to recover',.35]]},{lab:'one month of CM2',tag:U(v.cm),segs:[[v.cm,GOLD,'CM2 a month']]}],
 kpis:d=>F.kpis([['CAC',U(d.cac)],['P&L payback',f(d.pay)+' mo',d.pay<=18?'good':'bad'],['Cash payback',d.cash<=0?'immediate':f(d.cash)+' mo']]),
 cap:d=>{const v=d.v;return `Treat each new customer as something you buy. ${M(v.sp)} of sales and marketing cash in a quarter wins ${F.fmt(v.lg)} paying logos, so each costs ${U(d.cac)} (red coins). The customer then repays you ${U(v.cm)} of contribution margin a month (gold). On the P&L that takes ${f(d.pay)} months. But ${v.pp} months are collected up front on annual prepay, ${U(d.up)} at signing (green), so the cash still to recover is ${U(d.rest)}: a cash payback of ${d.cash<=0?'zero, the customer funds its own acquisition':f(d.cash)+' months'}. Diligence should insist the spend is aligned to the sales cycle, or CAC is flattered. <b>Try:</b> set the prepay to 0 months.`;},
 brk:'customers who churn stop repaying; a simple payback assumes each one stays long enough, which the cohort curves test.'});

/* ---------- 10.1 time to survive vs time to recover: the fuel tank ---------- */
pair('ty_tts',{ctl:()=>S('Days of inventory + in-transit cover','s',0,90,1,25)+S('Days to recover supply to ≥ 90%','r',5,120,1,62)+S('Monthly revenue of the SKU family ($M)','m',.5,20,.5,4),fmts:{s:v=>v+' d',r:v=>v+' d',m:v=>'$'+f(v)+'M'},n:2,fmt:x=>F.fmt(x,0)+' days',
 calc:v=>{const gap=Math.max(0,v.r-v.s);return {gap,rar:v.m*gap/30};},
 d2:{kind:'tank',title:()=>'Fuel in the tank against the distance to the next station: the difference is where you run dry'},
 cols:(v,d)=>[{lab:'fuel: days you can survive',tag:v.s+' d',segs:[[v.s,GOLD,'inventory and in-transit cover']]},{lab:'distance: days to recover',tag:v.r+' d',segs:[[Math.min(v.s,v.r),GOLD,'covered'],[d.gap,RED,'uncovered: no product']]}],
 kpis:d=>F.kpis([['Gap',d.gap+' days',d.gap?'bad':'good'],['Revenue at risk',M(d.rar),d.gap?'bad':'good']]),
 cap:d=>{const v=d.v;return `A supplier fails. The left tank is your fuel: ${v.s} days of inventory and goods in transit, the time to survive. The right is the distance to the next station: ${v.r} days until supply is back to at least 90%, the time to recover. ${d.gap?`The red top of the right tank is the ${d.gap} days you run dry. At ${M(v.m)} a month of revenue for this SKU family, that is about ${M(d.rar)} of revenue at risk.`:'The fuel lasts the whole way: no gap.'} The fix is either more fuel (buffer stock, a second source) or a shorter road (a qualified alternate). <b>Try:</b> cut the recovery to 30 days.`;},
 brk:'a car runs dry all at once; a supply gap usually bites gradually as substitutes and allocation stretch the cover.'});

/* ---------- 11.4 policy priority: triage on a ward ---------- */
const ITEMS=[128,90,70,63,60,50];
pair('ty_pps',{ctl:()=>S('Impact (I)','i',1,5,1,4)+S('Likelihood (L)','l',1,5,1,3)+S('Immediacy (M, sooner = higher)','m',1,5,1,3)+S('Controllability (C, less = higher)','c',1,5,1,4),fmts:{i:v=>v,l:v=>v,m:v=>v,c:v=>v},n:3,fmt:x=>F.fmt(x,0),
 calc:v=>{const p=v.i*v.l*(v.m+v.c),rank=[...ITEMS,p].sort((a,b)=>b-a).indexOf(p)+1;return {p,rank};},
 d2:{kind:'tower',title:()=>'Triage: how bad × how likely × (how soon + how little you can do about it)'},
 cols:(v,d)=>[{lab:'most urgent on the list',sub:'take-rate +150 bps',tag:'128',segs:[[128,SLATE,'PPS']]},{lab:'this item',tag:String(d.p),segs:[[d.p,d.rank<=3?RED:GOLD,'PPS']]},{lab:'least urgent on the list',sub:'EPR packaging fee',tag:'50',segs:[[50,SLATE,'PPS']]}],max:()=>250,
 kpis:d=>F.kpis([['PPS',d.p+' / 250'],['Rank among 7',String(d.rank),d.rank<=3?'bad':'']]),
 cap:d=>{const v=d.v;return `A triage nurse ranks patients by how bad and how likely, then by how soon and how little can be done. The policy priority score works the same way: impact ${v.i} × likelihood ${v.l} × (immediacy ${v.m} + controllability ${v.c}) = ${d.p} out of 250. Its tower stands between the most urgent item on the playbook's list (a marketplace take-rate rise, 128) and the least (an EPR packaging fee, 50), ranking ${d.rank} of 7. ${d.rank<=3?'It belongs in the first wave of the regulatory workstream.':'It can wait behind the top items.'} Multiplying impact by likelihood means a sure small hit and an unlikely big one can tie. <b>Try:</b> set controllability to 1.`;},
 brk:'a nurse sees the patient; a score is only as good as the 1–5 judgements in it, which is why the playbook asks for the evidence behind each.'});

/* ---------- 12.3 outage: a flooded shop ---------- */
pair('ty_outage',{ctl:()=>S('Daily revenue in affected segments ($k)','r',50,2000,10,600)+S('Share unable to transact (%)','u',10,100,5,70)+S('Days down','d',.5,14,.5,3)+S('SLA credits + expedites + overtime a day ($k)','c',0,500,10,120)+S('Insurance retention ($k)','ret',0,2000,50,500)+S('Insurance limit ($k)','lim',0,10000,250,3000),fmts:{r:v=>'$'+F.fmt(v)+'k',u:v=>v+'%',d:v=>f(v),c:v=>'$'+F.fmt(v)+'k',ret:v=>'$'+F.fmt(v)+'k',lim:v=>'$'+F.fmt(v)+'k'},n:3,fmt:K,
 calc:v=>{const rar=v.r*v.u/100*v.d,mar=v.c*v.d,loss=rar+mar,rec=Math.min(v.lim,Math.max(0,loss-v.ret));return {rar,mar,loss,rec,net:loss-rec};},
 d2:{kind:'bar',title:()=>'A flooded shop: lost sales and clean-up costs, then what the insurer pays above the deductible'},
 cols:(v,d)=>[{lab:'what the flood costs',tag:K(d.loss),segs:[[d.rar,RED,'revenue at risk'],[d.mar,PLUM,'credits, expedites, overtime']]},{lab:'insurer pays',tag:K(d.rec),segs:[[d.rec,GREEN,'recovery']]},{lab:'you keep',tag:K(d.net),segs:[[Math.min(d.net,v.ret),GOLD,'retention (deductible)'],[Math.max(0,d.net-v.ret),RED,'above the limit']]}],
 kpis:d=>F.kpis([['Gross loss',K(d.loss)],['Insurance',K(d.rec),'good'],['Net',K(d.net),'bad']]),
 cap:d=>{const v=d.v;return `A system outage is a flooded shop. For ${f(v.d)} days, ${v.u}% of ${K(v.r)} a day of sales cannot go through: ${K(d.rar)} of revenue at risk (red). Clean-up costs, SLA credits, expedites and overtime, add ${K(d.mar)} (plum). The insurer pays nothing of the first ${K(v.ret)} (the retention) and at most ${K(v.lim)} (the limit): ${K(d.rec)} here. You keep ${K(d.net)}${d.net>v.ret?', including the part above the limit':''}. Revenue at risk is a top-line number: the profit actually lost depends on the CM2 of those sales, and some sales come back after the outage. <b>Try:</b> set the days down to 10.`;},
 brk:'a flood ruins stock; lost transactions are partly deferred rather than lost, so the red block overstates the damage for sticky customers.'});

/* ---------- 13.x price-volume bridge: a market stall ---------- */
pair('ty_pvm',{ctl:()=>S('Price, period 0 ($)','p0',10,200,1,100)+S('Units, period 0 (k)','q0',100,2000,10,1000)+S('Price, period 1 ($)','p1',10,200,1,104)+S('Units, period 1 (k)','q1',100,2000,10,1050),fmts:{p0:v=>U(v),q0:v=>F.fmt(v)+'k',p1:v=>U(v),q1:v=>F.fmt(v)+'k'},n:2,fmt:M,
 calc:v=>{const R0=v.p0*v.q0/1000,R1=v.p1*v.q1/1000;return {R0,R1,pe:(v.p1-v.p0)*(v.q0+v.q1)/2/1000,ve:(v.q1-v.q0)*(v.p0+v.p1)/2/1000};},
 d2:{kind:'coins',title:()=>'A market stall: this year\'s takings are last year\'s, plus the dearer price, plus the extra apples sold'},
 cols:(v,d)=>[{lab:'takings, period 0',tag:M(d.R0),segs:[[d.R0,SLATE,'revenue 0']]},{lab:'takings, period 1',tag:M(d.R1),segs:[[Math.min(d.R0,d.R1),SLATE,'revenue 0'],[d.pe,GOLD,'price effect'],[d.ve,TEAL,'volume effect']]}],
 kpis:d=>F.kpis([['Change',M(d.R1-d.R0)],['Price',M(d.pe)],['Volume',M(d.ve)]]),
 cap:d=>{const v=d.v;return `A stall sold ${F.fmt(v.q0)}k apples at $${v.p0} (${M(d.R0)}), then ${F.fmt(v.q1)}k at $${v.p1} (${M(d.R1)}). Split the change: the price effect is the price change times the average units, ${M(d.pe)} (gold); the volume effect is the unit change times the average price, ${M(d.ve)} (teal). Using mid-points means the two add exactly to the ${M(d.R1-d.R0)} change, with no unexplained "mix" residue; negative effects hang below the line. Diligence uses this to check whether growth came from charging more or selling more, which have very different staying power. <b>Try:</b> raise the price to $130 and cut units to 800k.`;},
 brk:'one apple, one price; with many products a separate mix effect appears, and its size depends on how products are grouped.'});

/* ---------- 15.x tornado: four taps on a tank ---------- */
pair('ty_tornado',{ctl:()=>S('Realised price range (± bps)','p',0,300,10,100)+S('Volume range (± %)','q',0,15,.5,5)+S('Input-cost range (± %)','c',0,25,1,10)+S('Take-rate range (± bps)','t',0,150,10,50),fmts:{p:v=>'±'+v,q:v=>'±'+v+'%',c:v=>'±'+v+'%',t:v=>'±'+v},n:4,fmt:M,
 calc:v=>{const rev=192,base=48,sw=[['realised price',2*rev*v.p/1e4],['volume',2*base*v.q/100],['input costs',2*rev*.55*v.c/100*.4],['take rate',2*rev*v.t/1e4*1.45]].sort((a,b)=>b[1]-a[1]);return {sw};},
 d2:{kind:'tank',title:()=>'Four taps on one tank of CM2: how far can each move the level? Widest first'},
 cols:(v,d)=>d.sw.map((s,i)=>({lab:s[0],tag:'±'+M(s[1]/2),segs:[[s[1],i?SLATE:RED,'swing in year-2 CM2']]})),
 kpis:d=>F.kpis([['Base CM2','$48M'],['Widest lever',d.sw[0][0],'bad']]),
 cap:d=>{const v=d.v;return `Year-2 CM2 is a tank holding $48M (illustrative model: $192M of revenue, 55% cost share, 40% of it exposed to input prices). Four taps can raise or drain it, and each tank here is the full swing between a tap's low and high setting. Ranked: ${d.sw.map(s=>s[0]+' '+M(s[1])).join(', ')}. The widest, ${d.sw[0][0]} (red), is where diligence should spend its hours, because a small error there moves value most. This is the tornado chart turned into tanks. <b>Try:</b> widen the input-cost range to ±25%.`;},
 brk:'taps here are independent; in a real downturn price, volume and costs move together, so the swings can compound.'});

/* ---------- 17.1 MOVE: does the claim clear the bar for the main story? ---------- */
pair('ty_move',{ctl:()=>S('Materiality (M)','m',1,5,1,4)+S('Operability (O)','o',1,5,1,3)+S('Velocity (V)','vv',1,5,1,3)+S('Evidence (E)','e',1,5,1,3),fmts:{m:v=>v,o:v=>v,vv:v=>v,e:v=>v},n:2,fmt:x=>F.fmt(x,2),
 calc:v=>{const parts=[.4*v.m,.15*v.o,.2*v.vv,.25*v.e],sc=parts.reduce((a,b)=>a+b,0),rank=[4.4,3.95,3.55,3.9,2.95,3.05,sc].sort((a,b)=>b-a).indexOf(sc)+1;return {parts,sc,rank};},
 d2:{kind:'tower',title:()=>'Building the case for the main story: does this claim stand taller than the fourth-best?'},
 cols:(v,d)=>[{lab:'this claim',tag:F.fmt(d.sc,2)+' / 5',segs:[[d.parts[0],NAVY,'materiality × 40%'],[d.parts[1],TEAL,'operability × 15%'],[d.parts[2],GOLD,'velocity × 20%'],[d.parts[3],PLUM,'evidence × 25%']]},{lab:'the bar: 4th place now',tag:'3.55',segs:[[3.55,SLATE,'cut-off for the main story',.5]]}],max:()=>5,
 kpis:d=>F.kpis([['MOVE',F.fmt(d.sc,2)+' / 5'],['Rank of 7',String(d.rank)],['Verdict',d.rank<=4?'main story':'backup',d.rank<=4?'good':'bad']]),
 cap:d=>{const v=d.v;return `Only four claims make the main story of the report. Each is scored on MOVE: materiality ${v.m} (weighted 40%), operability ${v.o} (15%), velocity ${v.vv} (20%) and evidence ${v.e} (25%). Stacked, this claim stands ${F.fmt(d.sc,2)} tall. The grey tower is the bar: the fourth-best claim on the playbook's list, cloud reserved-instance coverage at 3.55. ${d.rank<=4?`This claim clears it and ranks ${d.rank} of 7: lead with it.`:`It falls short, ranking ${d.rank} of 7: it goes to the backup pages.`} Materiality carries the most weight, but a claim with weak evidence rarely survives the committee. <b>Try:</b> drop evidence to 1.`;},
 brk:'the bar moves: adding a stronger claim to the list pushes the cut-off up for everyone.'});

/* ================= 3D for the Try it | Metaphor pairs ================= */
add3('ty_cohort',{ctl:()=>S('Monthly churn (%)','c',0,3,.1,.8)+S('Extra churn at month 12 renewal (%)','k',0,20,.5,6)+S('Monthly expansion of retained ARR (%)','x',0,3,.1,1.2),fmts:{c:v=>f(v)+'%',k:v=>f(v)+'%',x:v=>f(v)+'%'},n:4,fmt:x=>P(x),
 calc:v=>{let G=100,N=100;const g=[],n=[];for(let m=1;m<=24;m++){G*=1-v.c/100;N*=(1-v.c/100)*(1+v.x/100);if(m===12){G*=1-v.k/100;N*=1-v.k/100;}g.push(G);n.push(N);}return {g12:g[11],n12:n[11],g24:g[23],n24:n[23]};},
 cols:(v,d)=>[{x:-5,lab:'GRR M12',tag:P(d.g12),segs:[[d.g12,SLATE,'kept ARR']]},{x:-1.7,lab:'NRR M12',tag:P(d.n12),segs:[[Math.min(d.n12,100),NAVY,'kept and grown'],[Math.max(0,d.n12-100),GREEN,'above 100%']]},{x:1.7,lab:'GRR M24',tag:P(d.g24),segs:[[d.g24,SLATE,'kept ARR']]},{x:5,lab:'NRR M24',tag:P(d.n24),segs:[[Math.min(d.n24,100),NAVY,'kept and grown'],[Math.max(0,d.n24-100),GREEN,'above 100%']]}],
 props(x,s){s.l100=x.box(14,.04,2.6,GOLD,0,0,0,{op:.35});},after(x,d,u,s,v,sc){x.setBox(s.l100,14,.04,2.6,0,100*sc,0);},
 kpis:d=>F.kpis([['NRR at M12',P(d.n12),d.n12>=100?'good':'bad'],['NRR at M24',P(d.n24),d.n24>=100?'good':'bad']]),
 cap:d=>{const v=d.v;return `Four towers show what a cohort's starting ARR has become: gross retention (customers kept, no expansion) and net retention (with expansion) at months 12 and 24. A gold glass plane marks 100%, the cohort's starting size. Churn of ${f(v.c)}% a month and an extra ${f(v.k)}% at the renewal leave ${P(d.g12)} gross at M12; ${f(v.x)}% monthly expansion of the survivors lifts net to ${P(d.n12)}. ${d.n24>=100?'Net towers above the plane mean the cohort grows even as customers leave: the hallmark of a strong SaaS franchise.':'Net towers below the plane mean expansion does not make up for churn.'} <b>Try:</b> set expansion to 0.`;},
 brk:'one cohort is not the company; mix changes across cohorts can make blended NRR look better or worse than any single curve.'});
add3('ty_elastic',{ctl:()=>S('Price increase (%)','p',0,20,.5,4)+S('Own-price elasticity','e',-3,0,.05,-.6),fmts:{p:v=>'+'+f(v)+'%',e:v=>F.fmt(v,2)},n:3,fmt:x=>f(x),
 calc:v=>({pr:100+v.p,vol:100+v.e*v.p,rev:(1+v.p/100)*(1+v.e*v.p/100)*100}),
 cols:(v,d)=>[{x:-4,lab:'price',tag:f(d.pr),segs:[[d.pr,GOLD,'price index']]},{x:0,lab:'volume',tag:f(d.vol),segs:[[Math.max(0,d.vol),RED,'volume index']]},{x:4,lab:'revenue',tag:f(d.rev),segs:[[Math.max(0,d.rev),d.rev>=100?GREEN:RED,'revenue index']]}],
 props(x,s){s.plane=x.box(14,.04,2.6,NAVY,0,0,0,{op:.25});},after(x,d,u,s,v,sc){x.setBox(s.plane,14,.04,2.6,0,100*sc,0);},max:(v,d)=>Math.max(d.pr,d.rev,100)*1.05,
 kpis:d=>F.kpis([['Revenue change',(d.rev>=100?'+':'')+f(d.rev-100)+'%',d.rev>=100?'good':'bad']]),
 cap:d=>{const v=d.v;return `Three towers indexed to 100 before the change (the faint plane). Raise price ${f(v.p)}% and the price tower grows to ${f(d.pr)}. With an elasticity of ${F.fmt(v.e,2)}, volume falls ${f(-v.e*v.p)}% to ${f(d.vol)}. Revenue is price times volume: ${f(d.rev)}, ${d.rev>=100?'above':'below'} the plane. ${v.e>-1?'Demand is inelastic, so the price rise pays.':'Demand is elastic, so the price rise loses revenue.'} <b>Try:</b> set the elasticity to −2.`;},
 brk:'elasticity measured on small moves rarely holds for big ones, where customers start to switch or trade down.'});
add3('ty_unit',{ctl:()=>S('ARPU a month ($)','a',100,3000,10,1000)+S('Gross margin (%)','g',40,95,1,78)+S('Cost to serve a month ($)','s',0,800,10,230)+S('CAC ($)','cac',1000,40000,100,12000)+S('Monthly churn (%)','c',.3,5,.1,1.5),fmts:{a:v=>U(v),g:v=>v+'%',s:v=>U(v),cac:v=>U(v),c:v=>f(v)+'%'},n:3,fmt:U,
 calc:v=>{const cm2=v.a*v.g/100-v.s,ltv=cm2>0?cm2/(v.c/100):0;return {cm2,ltv,yr:12*Math.max(0,cm2),r:ltv/v.cac};},
 cols:(v,d)=>[{x:-4,lab:'CAC',tag:U(v.cac),segs:[[v.cac,RED,'cost to acquire']]},{x:0,lab:'first year of CM2',tag:U(d.yr),segs:[[d.yr,GOLD,'12 × CM2']]},{x:4,lab:'LTV',tag:U(d.ltv),segs:[[d.ltv,d.r>=3?GREEN:SLATE,'CM2 ÷ churn']]}],
 kpis:d=>F.kpis([['LTV / CAC',f(d.r)+'×',d.r>=3?'good':'bad'],['CM2 a month',U(d.cm2)]]),
 cap:d=>{const v=d.v;return `Three towers per customer. Red: the ${U(v.cac)} it costs to win one. Gold: one year of contribution after cost to serve, ${U(d.yr)} (CM2 of ${U(d.cm2)} a month). Green or grey: lifetime value, monthly CM2 divided by ${f(v.c)}% churn, ${U(d.ltv)}, an upper bound because it ignores discounting. LTV is ${f(d.r)}× CAC; ${d.r>=3?'above the usual 3× benchmark':'below the usual 3× benchmark'}. <b>Try:</b> double churn to 3%.`;},
 brk:'LTV here is undiscounted and assumes churn stays flat; both flatter it, so treat 3× as a floor, not a target.'});
add3('ty_velocity',{ctl:()=>S('Open opportunities','n',50,1000,10,400)+S('Win rate (%)','w',5,60,1,22)+S('Average selling price ($k)','a',5,200,1,40)+S('Sales cycle (months)','l',1,18,.5,6),fmts:{n:v=>F.fmt(v),w:v=>v+'%',a:v=>'$'+v+'k',l:v=>f(v)+' mo'},n:5,fmt:K,
 calc:v=>{const vel=(n,w,a,l)=>n*w/100*a/l,V=vel(v.n,v.w,v.a,v.l);return {V,up:[vel(v.n*1.1,v.w,v.a,v.l),vel(v.n,v.w*1.1,v.a,v.l),vel(v.n,v.w,v.a*1.1,v.l),vel(v.n,v.w,v.a,v.l*.9)].map(x=>x-V)};},
 cols:(v,d)=>[{x:-6,lab:'today',tag:K(d.V)+'/mo',segs:[[d.V,NAVY,'velocity']]}].concat(['+10% opps','+10% win rate','+10% price','−10% cycle'].map((l,i)=>({x:-3+i*3,lab:l,tag:'+'+K(d.up[i]),segs:[[d.V,NAVY,'velocity today',.35],[d.up[i],i===3?GOLD:GREEN,'uplift']]}))),
 kpis:d=>F.kpis([['Velocity',K(d.V)+' a month']]),
 cap:d=>{const v=d.v;return `Sales velocity is opportunities × win rate × average price ÷ cycle length: ${F.fmt(v.n)} × ${v.w}% × $${v.a}k ÷ ${f(v.l)} months = ${K(d.V)} of bookings a month (navy). The four towers to the right add a 10% improvement to one lever each. The first three each add ${K(d.up[0])}; cutting the cycle 10% adds ${K(d.up[3])}, about 11%, because the cycle divides. <b>Try:</b> set the cycle to 2 months.`;},
 brk:'levers interact: chasing more opportunities usually lowers the win rate, so the towers overstate what pulling one lever alone delivers.'});
add3('ty_queue',{ctl:()=>S('Effective capacity (units a week)','c',300,1500,10,730)+S('Demand (units a week)','d',100,1500,10,600),fmts:{c:v=>F.fmt(v),d:v=>F.fmt(v)},n:4,fmt:x=>f(x)+'×',
 calc:v=>{const u=Math.min(.99,v.d/v.c),W=x=>x/(1-x);return {u,w:W(u),w70:W(.7),w85:W(.85),w95:W(.95)};},
 cols:(v,d)=>[{x:-5,lab:'70% busy',tag:f(d.w70)+'×',segs:[[d.w70,GREEN,'relative wait']]},{x:-1.7,lab:'85% busy',tag:f(d.w85)+'×',segs:[[d.w85,GOLD,'relative wait']]},{x:1.7,lab:'yours: '+P(d.u*100,0),tag:v.d>=v.c?'unbounded':f(d.w)+'×',segs:[[Math.min(d.w,30),d.u>.85?RED:NAVY,'relative wait']]},{x:5,lab:'95% busy',tag:f(d.w95)+'×',segs:[[d.w95,RED,'relative wait']]}],max:(v,d)=>Math.max(19,Math.min(d.w,30)),
 kpis:d=>F.kpis([['Utilisation',P(d.u*100,0),d.u>.85?'bad':'good']]),
 cap:d=>{const v=d.v;return `Four towers of waiting time, relative to the time to serve one unit, at the constraint. Wait grows as utilisation ÷ (1 − utilisation): ${f(d.w70)}× at 70% busy, ${f(d.w85)}× at 85%, ${f(d.w95)}× at 95%. Your plant runs ${F.fmt(v.d)} units a week of demand through ${F.fmt(v.c)} of capacity, ${P(d.u*100,0)} busy: ${v.d>=v.c?'demand exceeds capacity, so the queue grows without limit':f(d.w)+'×'}. Past about 85% the towers shoot up, which is why a plan that assumes 95% utilisation also assumes long lead times. <b>Try:</b> set demand to 700.`;},
 brk:'the formula assumes random arrivals and service; steady, scheduled work can run hotter with shorter queues.'});
add3('ty_macro',{ctl:()=>S('GDP shock (%)','g',-6,2,.1,-2.5)+S('Volume beta to GDP','b',0,4,.1,1.8)+S('Input-cost inflation (%)','i',0,15,.5,6)+S('Cost share of revenue (%)','s',20,80,1,50)+S('Pass-through to price (%)','p',0,100,5,40)+S('Starting CM2 margin (%)','m',5,50,1,25),fmts:{g:v=>f(v)+'%',b:v=>f(v)+'×',i:v=>f(v)+'%',s:v=>v+'%',p:v=>v+'%',m:v=>v+'%'},n:3,fmt:x=>f(x),
 calc:v=>{const dv=v.b*v.g/100,dp=v.p/100*v.i/100*v.s/100,R1=100*(1+dv)*(1+dp),c0=100*(1-v.m/100),ci=100*v.s/100*v.i/100*(1+dv),cm0=100-c0,cm1=R1-c0*(1+dv)-ci,lv=cm0*dv,pr=R1-100*(1+dv);return {cm0,cm1,lv,pr,ci};},
 cols:(v,d)=>[{x:-4,lab:'CM2 before',tag:f(d.cm0),segs:[[d.cm0,SLATE,'CM2 (revenue = 100)']]},{x:0,lab:'what moved',tag:'',segs:[[Math.max(0,d.pr),GREEN,'price passed through'],[Math.abs(Math.min(0,d.lv)),RED,'lost volume',.6],[d.ci,RED,'cost inflation',.85]]},{x:4,lab:'CM2 after',tag:f(d.cm1),segs:[[Math.max(0,d.cm1),d.cm1>=d.cm0?GREEN:NAVY,'CM2']]}],
 kpis:d=>F.kpis([['CM2 change',f((d.cm1/d.cm0-1)*100)+'%',d.cm1>=d.cm0?'good':'bad']]),
 cap:d=>{const v=d.v;return `Start with revenue of 100 and CM2 of ${f(d.cm0)} (left). A ${f(v.g)}% GDP shock with a volume beta of ${f(v.b)} cuts volume ${f(-v.b*v.g)}%, losing ${f(Math.abs(d.lv))} of CM2; input costs rising ${f(v.i)}% on a ${v.s}% cost share take ${f(d.ci)} more; passing ${v.p}% of that inflation into price wins back ${f(d.pr)} (middle tower, green against the reds). CM2 after: ${f(d.cm1)}, a ${f((d.cm1/d.cm0-1)*100)}% change. Pass-through is the lever diligence should test hardest, with evidence from past cycles. <b>Try:</b> set pass-through to 100%.`;},
 brk:'shocks rarely come one at a time: a recession usually brings lower inflation too, which the sliders let you combine but do not link.'});
add3('ty_rnpv',{ctl:()=>S('Gate 1 probability (%)','p1',10,100,5,80)+S('Gate 2 probability (%)','p2',10,100,5,70)+S('Gate 3 probability (%)','p3',10,100,5,80)+S('Annual cash flow once launched ($M)','cf',.5,20,.5,6)+S('Launch year','ly',1,4,1,2)+S('Stage costs ($M)','sc',0,15,.5,3)+S('Discount rate (%)','r',5,25,1,12),fmts:{p1:v=>v+'%',p2:v=>v+'%',p3:v=>v+'%',cf:v=>'$'+f(v)+'M',ly:v=>'year '+v,sc:v=>'$'+f(v)+'M',r:v=>v+'%'},n:4,fmt:M,
 calc:v=>{const P=v.p1*v.p2*v.p3/1e6;let npv=0;for(let t=v.ly;t<=5;t++)npv+=v.cf/Math.pow(1+v.r/100,t);return {P,npv,un:npv-v.sc,ra:npv*P-v.sc};},
 cols:(v,d)=>[{x:-5,lab:'prize if all gates clear',tag:M(d.npv),segs:[[d.npv,SLATE,'PV of cash flows']]},{x:-1.7,lab:'odds of clearing all three',tag:P(d.P*100,0),segs:[[d.npv*d.P,GOLD,'prize × odds'],[d.npv*(1-d.P),GREY,'lost to failed gates',.25]]},{x:1.7,lab:'stage costs',tag:M(v.sc),segs:[[v.sc,RED,'spent regardless']]},{x:5,lab:'risk-adjusted NPV',tag:M(d.ra),segs:[[Math.max(0,d.ra),d.ra>=0?GREEN:RED,'rNPV'],[d.ra<0?-d.ra:0,RED,'negative (shown as height)',.35]]}],
 kpis:d=>F.kpis([['Combined odds',P(d.P*100,0)],['rNPV',M(d.ra),d.ra>=0?'good':'bad']]),
 cap:d=>{const v=d.v;return `An initiative must clear three gates (${v.p1}%, ${v.p2}% and ${v.p3}%) before its cash flows arrive. The first tower is the prize if everything works: ${M(d.npv)} of discounted cash flow from year ${v.ly} to 5 at ${v.r}%. The second keeps only the part you can expect, prize × combined odds of ${P(d.P*100,0)}, ${M(d.npv*d.P)}; the faded glass is what failed gates take. The red tower is the ${M(v.sc)} of stage costs spent whatever happens. Net, the risk-adjusted NPV is ${M(d.ra)}${d.ra<0?': worth doing only if it buys an option the model misses':''}. <b>Try:</b> set gate 2 to 30%.`;},
 brk:'costs are spread over the stages in reality, so failing early saves the later ones; this view charges all of them up front.'});
add3('ty_ccc',{ctl:()=>S('Annual revenue ($M)','rev',10,1000,10,200)+S('DSO (days)','dso',0,120,1,48)+S('DIO (days)','dio',0,150,1,62)+S('DPO (days)','dpo',0,120,1,45)+S('DCL, deferred revenue (days)','dcl',0,180,1,0),fmts:{rev:v=>'$'+F.fmt(v)+'M',dso:v=>v,dio:v=>v,dpo:v=>v,dcl:v=>v},n:3,fmt:M,
 calc:v=>{const d=v.rev/365;return {d,tied:(v.dso+v.dio)*d,fund:(v.dpo+v.dcl)*d,net:(v.dso+v.dio-v.dpo-v.dcl)*d,ccc:v.dso+v.dio-v.dpo-v.dcl};},
 cols:(v,d)=>[{x:-4,lab:'cash tied up',tag:M(d.tied),segs:[[v.dio*d.d,GOLD,'inventory (DIO)'],[v.dso*d.d,MID,'receivables (DSO)']]},{x:0,lab:'funded by others',tag:M(d.fund),segs:[[v.dpo*d.d,TEAL,'suppliers (DPO)'],[v.dcl*d.d,PLUM,'customers prepaying (DCL)']]},{x:4,lab:'your cash in the cycle',tag:M(d.net),segs:[[Math.max(0,d.net),d.net>0?RED:GREEN,'net working capital']]}],
 kpis:d=>F.kpis([['Cash cycle',d.ccc+' days',d.ccc>0?'bad':'good'],['Cash tied up',M(d.net)]]),
 cap:d=>{const v=d.v;return `Each day of the cash cycle holds about ${M(d.d)} (revenue of ${M(v.rev)} ÷ 365). Left: what the business ties up, ${v.dio} days of inventory and ${v.dso} days of receivables, ${M(d.tied)}. Middle: what others fund, ${v.dpo} days of supplier credit and ${v.dcl} days of customer prepayments, ${M(d.fund)}. Right: the difference, a ${d.ccc}-day cycle that ${d.net>0?'ties up '+M(d.net)+' of your own cash':'is funded entirely by others, freeing '+M(-d.net)}. Ten more days of DSO would tie up another ${M(10*d.d)}. <b>Try:</b> set DCL to 60 days, like a SaaS business billing annually.`;},
 brk:'days are averages; at a quarter-end a single large invoice can move receivables far from what the average implies.'});
add3('ty_synergy',{ctl:()=>S('Run-rate saving ($M a month)','rr',.2,5,.1,2)+S('Half-way month','h',2,18,1,9)+S('One-time cost ($M)','ot',0,40,1,12)+S('Dis-synergy haircut (%)','dh',0,40,1,10),fmts:{rr:v=>'$'+f(v)+'M',h:v=>'M'+v,ot:v=>'$'+F.fmt(v)+'M',dh:v=>v+'%'},n:3,fmt:M,
 calc:v=>{const Sx=m=>v.rr*(1-v.dh/100)/(1+Math.exp(-(m-v.h)*.55));let c12=0,c24=0;for(let m=1;m<=24;m++){const s=Sx(m);if(m<=12)c12+=s;c24+=s;}return {c12,c24};},
 cols:(v,d)=>[{x:-4,lab:'one-time cost',tag:M(v.ot),segs:[[v.ot,RED,'cost to achieve']]},{x:0,lab:'saved by M12',tag:M(d.c12),segs:[[d.c12,GOLD,'savings, months 1–12']]},{x:4,lab:'saved by M24',tag:M(d.c24),segs:[[d.c12,GOLD,'months 1–12'],[d.c24-d.c12,GREEN,'months 13–24']]}],
 kpis:d=>F.kpis([['Saved in 24 months',M(d.c24)],['Covers the cost',d.c24>=d.v.ot?'yes':'no',d.c24>=d.v.ot?'good':'bad']]),
 cap:d=>{const v=d.v;return `The red tower is the ${M(v.ot)} spent to get the savings. The others are what has actually been saved: the ${M(v.rr)}-a-month run rate, cut ${v.dh}% for dis-synergies, ramps up on an S-curve half-way by month ${v.h}, so only ${M(d.c12)} arrives in the first year and ${M(d.c24)} by month 24. ${d.c24>=v.ot?'By M24 the savings exceed the cost.':'Even by M24 the savings have not covered the cost.'} Run-rate is a promise about month 24 onward; cash is what has arrived, and the deal model should use the second. <b>Try:</b> move the half-way month to 18.`;},
 brk:'the ramp is smooth here; real synergies arrive in steps as contracts are signed and systems cut over.'});
add3('ty_portvar',{ctl:()=>S('Risk 1 Cash-VaR ($M)','a',0,20,.5,8)+S('Risk 2 Cash-VaR ($M)','b',0,20,.5,6)+S('Correlation ρ','r',-1,1,.05,.3),fmts:{a:v=>'$'+f(v)+'M',b:v=>'$'+f(v)+'M',r:v=>F.fmt(v,2)},n:4,fmt:M,
 calc:v=>({comb:Math.sqrt(Math.max(0,v.a*v.a+v.b*v.b+2*v.r*v.a*v.b)),sum:v.a+v.b}),
 cols:(v,d)=>[{x:-5,lab:'risk 1',tag:M(v.a),segs:[[v.a,SLATE,'Cash-VaR']]},{x:-1.7,lab:'risk 2',tag:M(v.b),segs:[[v.b,SLATE,'Cash-VaR']]},{x:1.7,lab:'simple sum',tag:M(d.sum),segs:[[v.a,SLATE,'risk 1',.5],[v.b,GREY,'risk 2',.5]]},{x:5,lab:'combined, ρ = '+F.fmt(v.r,2),tag:M(d.comb),segs:[[d.comb,RED,'combined VaR'],[d.sum-d.comb,GREEN,'diversification benefit',.3]]}],
 kpis:d=>F.kpis([['Combined',M(d.comb)],['Benefit',M(d.sum-d.comb),'good']]),
 cap:d=>{const v=d.v;return `Two risks of ${M(v.a)} and ${M(v.b)} at 95% Cash-VaR. Stacked naively they make ${M(d.sum)} (the faded tower). But they rarely hit together: with a correlation of ${F.fmt(v.r,2)} the combined VaR is √(a² + b² + 2ρab) = ${M(d.comb)} (red), and the green glass on top is the ${M(d.sum-d.comb)} diversification benefit. At ρ = 1 the towers match; at ρ = −1 the risks offset. <b>Try:</b> set ρ to 1.`;},
 brk:'correlations rise in a crisis, exactly when diversification is needed; use a stressed ρ for the downside case.'});

/* ================= 2D for the 13.3 Try-its that had only a 3D metaphor ================= */
const W=F._w33;if(W){
 const SH=['TB','AR aging','AP aging','Inventory','Rev/COGS','Contracts','SaaS bill.','Proj. WIP','FX/tax','Season.'];
 add2('w33_datapack',{ctl:()=>W.rad('dpm','Show',[['s','one step'],['f','one folder']],'s')+S('Which (1–10)','dpi',1,10,1,3),fmts:{dpi:v=>v},kind:'bar',span:[50,910],w:56,fmt:x=>F.fmt(x,0)+' steps',
  calc:(v,root)=>{const mode=root?W.rv(root,'dpm','s'):'s',k=v.dpi-1,feeds=W.DP.map((_,i)=>W.USE.filter(u=>u.includes(i)).length);return {mode,k,feeds};},
  title:(v,d)=>d.mode==='s'?`Pigeonholes in the mail room: the folders step ${d.k+1} (${W.ST[d.k]}) collects from are lit`:`Pigeonholes in the mail room: folder "${W.DP[d.k]}" and how many steps it feeds`,
  cols:(v,d)=>W.DP.map((n,i)=>{const lit=d.mode==='s'?W.USE[d.k].includes(i):i===d.k;return {lab:SH[i],tag:String(d.feeds[i]),segs:[[d.feeds[i],lit?GOLD:'#C9CED9','steps this folder feeds']]};}),legend:false,
  cap:d=>{const lit=d.mode==='s'?W.USE[d.k].map(i=>W.DP[i]):[W.DP[d.k]];return `The data pack is a mail room with ten pigeonholes, one per folder. Each pigeonhole's height is how many of the ten diligence steps collect from it (our reading of which data each step uses). ${d.mode==='s'?`Step ${d.k+1}, ${W.ST[d.k]}, collects from ${lit.length} of them, lit gold: ${lit.join(', ')}.`:`Folder "${W.DP[d.k]}" feeds ${d.feeds[d.k]} step${d.feeds[d.k]===1?'':'s'}.`} The tallest pigeonholes (${W.DP.map((n,i)=>[n,d.feeds[i]]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]+', '+x[1]).join('; ')}) are why the playbook says: request each folder once, early, and reuse it everywhere. <b>Try:</b> switch to "one folder" and pick 1.`;},
  brk:'every folder is not equally hard to get: a small pigeonhole can still hold the request that takes three weeks.'});
 add2('w33_earlypay',{ctl:()=>S('Discount offered (%)','d',.25,4,.25,2)+S('Pay within (days) to earn it','dd',0,30,1,10)+S('Otherwise due in (days)','nd',15,120,1,30)+S('Your cost of capital (%)','k',2,30,.5,12)+S('Annual purchases from this supplier ($M)','pu',1,200,1,40),fmts:{d:v=>F.fmt(v,2)+'%',dd:v=>v+' d',nd:v=>v+' d',k:v=>f(v)+'%',pu:W.U0},kind:'coins',fmt:x=>P(x),
  calc:v=>{const ds=Math.max(0,v.nd-v.dd);return {ds,a:W.aprP(v.d,ds),ax:W.aprX(v.d,ds),save:v.pu*v.d/100,cash:v.pu/365*ds};},
  title:()=>'Paying early is lending your cash to the supplier: is the interest it pays you worth more than the cash costs you?',
  cols:(v,d)=>[{lab:'interest the supplier pays you',sub:'discount as an annual rate',tag:P(d.a),segs:[[d.a,d.a>v.k?GREEN:RED,'APR of the discount']]},{lab:'exact APR',sub:'earned on the net amount',tag:P(d.ax),segs:[[d.ax,d.ax>v.k?GREEN:RED,'exact APR']]},{lab:'what your cash costs you',tag:P(v.k),segs:[[v.k,NAVY,'cost of capital']]}],
  kpis:d=>F.kpis([['APR',P(d.a),d.a>d.v.k?'good':'bad'],['Decision',d.a>d.v.k?'take it':'decline',d.a>d.v.k?'good':'bad'],['Saved a year',M(d.save)]]),
  cap:d=>{const v=d.v;return `Paying ${d.ds} days early is a loan from you to the supplier, and the ${F.fmt(v.d,2)}% discount is its interest. As an annual rate that is ${F.fmt(v.d,2)}% ÷ (${d.ds} ÷ 365) = ${P(d.a)} (the playbook's form), or ${P(d.ax)} exact, because the discount is earned on the smaller amount actually paid. Your own cash costs ${v.k}% (navy). ${d.a>v.k?'The supplier pays you more than your cash costs: take the discount.':'Your cash is worth more elsewhere: decline.'} On ${M(v.pu)} of purchases that is ${M(d.save)} a year saved, for about ${M(d.cash)} more cash tied up. <b>Try:</b> shorten the normal terms to 15 days.`;},
  brk:'a loan can be called back; once you pay early the cash is gone, so a business short of liquidity may decline even an attractive discount.'});
 add2('w33_iceberg',{ctl:()=>S('Trade receivables ($M)','ar',0,150,1,48)+S('Inventory ($M)','inv',0,150,1,34)+S('Trade payables ($M)','ap',0,150,1,25)+S('VAT / GST receivable ($M)','vat',0,30,.5,4)+S('Processor and warranty reserves ($M)','res',0,30,.5,5)+S('Project retentions ($M)','ret',0,30,.5,3)+S('Trade-spend accruals ($M, a liability)','ts',0,30,.5,6)+S('Deferred revenue ($M, a liability)','dr',0,80,1,10),
  fmts:{ar:W.U0,inv:W.U0,ap:W.U0,vat:W.U0,res:W.U0,ret:W.U0,ts:W.U0,dr:W.U0},kind:'bar',fmt:M,
  calc:v=>{const top=v.ar+v.inv-v.ap,below=v.vat+v.res+v.ret-v.ts-v.dr;return {top,below,tot:top+below};},
  title:()=>'A packed suitcase at check-in: the bag you can see, then the pockets you forgot, both on the scale',
  cols:(v,d)=>[{lab:'the bag you see',sub:'AR + inventory − AP',tag:M(d.top),segs:[[v.ar,MID,'receivables'],[v.inv,GOLD,'inventory'],[-v.ap,TEAL,'payables (a liability)']]},{lab:'the forgotten pockets',tag:M(d.below),segs:[[v.vat,SLATE,'VAT receivable'],[v.res,PLUM,'reserves'],[v.ret,GOLD2,'retentions'],[-v.ts,RED,'trade-spend accruals'],[-v.dr,RED,'deferred revenue']]},{lab:'what the scale reads',sub:'oNWC',tag:M(d.tot),segs:[[d.tot,NAVY,'operating NWC']]}],
  kpis:d=>F.kpis([['Visible',M(d.top)],['Hidden',M(d.below),Math.abs(d.below)>.15*Math.abs(d.top)?'bad':''],['oNWC',M(d.tot)]]),
  cap:d=>{const v=d.v;return `Check in a suitcase. The bag you can see is the headline working capital: ${M(v.ar)} of receivables and ${M(v.inv)} of inventory, less ${M(v.ap)} of payables (hatched below the line), ${M(d.top)}. The pockets you forgot are the smaller balances: VAT receivable, reserves and retentions add weight, while trade-spend accruals and deferred revenue are liabilities that take it away (hatched): ${M(d.below)} net. The scale reads the total, operating NWC of ${M(d.tot)}, ${P(Math.abs(d.below)/Math.max(1,Math.abs(d.tot))*100,0)} of it from the pockets. A peg built only on the visible bag misses them, which is how working-capital adjustments surprise buyers at closing. <b>Try:</b> raise deferred revenue to $60M.`;},
  brk:'the pockets do not just add weight; each has its own seasonality and settlement timing, so each needs its own trend in the peg analysis.'});
 add2('w33_13wk',{ctl:()=>S('Opening cash ($M)','oc',0,100,1,25)+S('Receipts a week ($M)','rc',1,50,.5,8)+S('Payments a week ($M)','py',1,50,.5,8.2)+S('Week a big customer pays late','lw',1,13,1,6)+S('Amount held back that week ($M)','lh',0,30,1,10)+S('Weeks until it arrives','la',1,8,1,3)+S('Minimum cash buffer ($M)','mb',0,40,1,10),
  fmts:{oc:W.U0,rc:v=>'$'+f(v)+'M',py:v=>'$'+f(v)+'M',lw:v=>'week '+v,lh:W.U0,la:v=>v+' w',mb:W.U0},kind:'tank',fmt:M,
  calc:v=>{let c=v.oc,low=c,lowW=0,brk=null;for(let w=1;w<=13;w++){let r=v.rc;if(w===v.lw)r-=v.lh;if(w===v.lw+v.la)r+=v.lh;c+=r-v.py;if(c<low){low=c;lowW=w;}if(c<v.mb&&brk===null)brk=w;}return {end:c,low,lowW,brk};},
  title:()=>'A water tank with a tap and a drain: one late customer turns the tap down for a few weeks',
  cols:(v,d)=>[{lab:'week 0',tag:M(v.oc),segs:[[v.oc,NAVY,'cash']]},{lab:`lowest: week ${d.lowW}`,tag:M(d.low),segs:[[Math.max(0,d.low),d.low<v.mb?RED:GOLD,'cash']]},{lab:'week 13',tag:M(d.end),segs:[[Math.max(0,d.end),NAVY,'cash']]},{lab:'the buffer line',tag:M(v.mb),segs:[[v.mb,RED,'minimum buffer',.35]]}],
  kpis:d=>F.kpis([['Lowest point',M(d.low)+' in week '+d.lowW,d.low<d.v.mb?'bad':'good'],['Buffer breached',d.brk?'week '+d.brk:'never',d.brk?'bad':'good']]),
  cap:d=>{const v=d.v;return `Cash is a tank: ${M(v.rc)} a week flows in through the tap, ${M(v.py)} drains out. It starts at ${M(v.oc)}. In week ${v.lw} a big customer holds back ${M(v.lh)}, turning the tap down until it pays ${v.la} week${v.la>1?'s':''} later. The level bottoms at ${M(d.low)} in week ${d.lowW} and ends the quarter at ${M(d.end)}. The faded red tank is the ${M(v.mb)} buffer: ${d.brk?`the level falls below it in week ${d.brk}, which a month-end report would show only after the fact.`:'the level never falls below it.'} That is why the weekly stand-up reads the 13-week view. <b>Try:</b> delay the late payment by 8 weeks.`;},
  brk:'a tank shows one number; a 13-week view also tracks which payments are critical and which can wait, which decides what management can do about a dip.'});
 add2('w33_ready',{ctl:()=>W.ACC.map((a,i)=>W.chk('ac'+i,a,i<3)).join(''),fmts:{},kind:'bar',span:[60,880],
  calc:(v,root)=>{const ok=W.ACC.map((_,i)=>root?W.on(root,'ac'+i):i<3);return {ok,n:ok.filter(Boolean).length};},
  title:(v,d)=>d.n===6?'Six pillars standing: the platform will hold the investment committee':`${d.n} of 6 pillars standing: the platform is not safe to stand on yet`,
  cols:(v,d)=>W.ACC.map((a,i)=>({lab:'pillar '+(i+1),sub:a.split(/[;,]/)[0].slice(0,22),tag:d.ok[i]?'✓':'missing',tc:d.ok[i]?GREEN:RED,segs:[[1,d.ok[i]?GREEN:'#C9CED9',a,d.ok[i]?1:.45]]})),legend:false,max:()=>1,
  cap:d=>{const miss=W.ACC.filter((_,i)=>!d.ok[i]);return `A decision-grade review is a platform on six pillars, one per acceptance criterion the playbook sets: ${W.ACC.map((a,i)=>(i+1)+'. '+a.toLowerCase()).join('; ')}. ${d.n} stand (green). ${miss.length?`Missing: ${miss.join('; ')}. A platform with a pillar missing tips under load, and the investment committee is the load.`:'All six stand: the review is ready for the committee.'} <b>Try:</b> tick the remaining boxes.`;},
  brk:'criteria are not equally heavy, and a committee will sometimes proceed with one pillar flagged as a known, priced-in gap.'});
}
})();
