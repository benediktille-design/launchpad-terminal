/* ============================================================
   QUANT MODULE: MC (Monte Carlo), YCRV (US Treasury curve), RND (risk-neutral density)
   ============================================================ */
(()=>{
const Q3={};
const N01=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const ncdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
const npdf=x=>Math.exp(-x*x/2)/2.5066283;
const bs=(cp,S,K,T,r,v)=>{const sq=v*Math.sqrt(T),d1=(Math.log(S/K)+(r+v*v/2)*T)/sq,d2=d1-sq;return cp=='c'?S*ncdf(d1)-K*Math.exp(-r*T)*ncdf(d2):K*Math.exp(-r*T)*ncdf(-d2)-S*ncdf(-d1)};
const ivol=(cp,S,K,T,r,P)=>{let a=.005,b=4;if(bs(cp,S,K,T,r,a)>P||bs(cp,S,K,T,r,b)<P)return null;for(let i=0;i<60;i++){const m=(a+b)/2;if(bs(cp,S,K,T,r,m)>P)b=m;else a=m}return (a+b)/2};
const pct=(a,p)=>a[Math.min(a.length-1,Math.max(0,Math.floor(p*(a.length-1))))];
const F=(v,d=2)=>v==null||!isFinite(v)?'—':v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const P=v=>v==null||!isFinite(v)?'—':(v*100).toFixed(1)+'%';
const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));

/* ---------- 2D chart helper ---------- */
function cvx(c){const r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;c.width=w*r;c.height=h*r;const x=c.getContext('2d');x.scale(r,r);x.font='11px Consolas';x.fillStyle='#000';x.fillRect(0,0,w,h);return [x,w,h]}
function qp(c,o){if(!c||!c.clientWidth)return;const [x,w,h]=cvx(c),L=o.L||56,R=10,T=10,B=18,[x0,x1]=o.xr,[y0,y1]=o.yr;
 const X=v=>L+(v-x0)/(x1-x0||1)*(w-L-R),Y=v=>h-B-(v-y0)/(y1-y0||1)*(h-T-B);
 x.strokeStyle='#1e1e1e';x.fillStyle='#8a8a8a';x.lineWidth=1;
 for(let k=0;k<=4;k++){const v=y0+(y1-y0)*k/4,yy=Y(v);x.beginPath();x.moveTo(L,yy);x.lineTo(w-R,yy);x.stroke();x.fillText((o.yf||F)(v),3,yy+4)}
 const nx=o.nx||5;for(let k=0;k<=nx;k++){const v=x0+(x1-x0)*k/nx,xx=X(v);x.beginPath();x.moveTo(xx,T);x.lineTo(xx,h-B);x.stroke();const s=(o.xf||F)(v);x.fillText(s,Math.min(w-R-x.measureText(s).width,Math.max(L,xx-x.measureText(s).width/2)),h-4)}
 x.strokeStyle='#444';x.strokeRect(L,T,w-L-R,h-T-B);
 x.save();x.beginPath();x.rect(L,T,w-L-R,h-T-B);x.clip();
 (o.bars||[]).forEach(b=>{x.fillStyle=b.c;const yy=Y(b.y);x.fillRect(X(b.x0),yy,Math.max(1,X(b.x1)-X(b.x0)-1),h-B-yy)});
 (o.band||[]).forEach(b=>{x.fillStyle=b.c;x.beginPath();b.x.forEach((v,i)=>i?x.lineTo(X(v),Y(b.hi[i])):x.moveTo(X(v),Y(b.hi[i])));for(let i=b.x.length-1;i>=0;i--)x.lineTo(X(b.x[i]),Y(b.lo[i]));x.closePath();x.fill()});
 (o.hl||[]).forEach(l=>{x.strokeStyle=l.c;x.setLineDash(l.d||[4,3]);x.beginPath();x.moveTo(L,Y(l.y));x.lineTo(w-R,Y(l.y));x.stroke();x.setLineDash([]);if(l.t){x.fillStyle=l.c;x.fillText(l.t,w-R-x.measureText(l.t).width-2,Y(l.y)-3)}});
 (o.series||[]).forEach(s=>{x.strokeStyle=s.c;x.lineWidth=s.w||1.4;x.globalAlpha=s.a||1;x.setLineDash(s.d||[]);x.beginPath();let st=0;s.x.forEach((v,i)=>{const yv=s.y[i];if(yv==null||!isFinite(yv)){st=0;return}st?x.lineTo(X(v),Y(yv)):x.moveTo(X(v),Y(yv));st=1});x.stroke();
  if(s.f!=null){x.globalAlpha=.18;x.fillStyle=s.c;x.lineTo(X(s.x.at(-1)),Y(s.f));x.lineTo(X(s.x[0]),Y(s.f));x.closePath();x.fill()}x.globalAlpha=1;x.setLineDash([]);x.lineWidth=1});
 (o.pts||[]).forEach(p=>{x.fillStyle=p.c;p.x.forEach((v,i)=>{x.beginPath();x.arc(X(v),Y(p.y[i]),p.r||2,0,7);x.fill()})});
 (o.vl||[]).forEach(l=>{x.strokeStyle=l.c;x.setLineDash(l.d||[4,3]);x.beginPath();x.moveTo(X(l.x),T);x.lineTo(X(l.x),h-B);x.stroke();x.setLineDash([]);if(l.t){x.fillStyle=l.c;x.fillText(l.t,X(l.x)+3,T+11+(l.o||0))}});
 x.restore();
 if(o.leg){let lx=L+8;o.leg.forEach(([t,c])=>{x.fillStyle=c;x.fillRect(lx,T+6,10,3);x.fillStyle='#ccc';x.fillText(t,lx+14,T+11);lx+=x.measureText(t).width+28})}}

/* ---------- 3D surface helper (three.js) ---------- */
async function surf3(host,o){const T=await T3();if(!host.isConnected)return null;host.innerHTML='';let W=host.clientWidth,H=host.clientHeight;
 const ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(devicePixelRatio);ren.setSize(W,H);host.appendChild(ren.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,W/H,.1,100),C0=o.cam||[0,1.1,5.4];cam.position.set(...C0);cam.lookAt(0,-.1,0);const grp=new T.Group();sc.add(grp);
 const nx=o.nx,nz=o.nz,pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),c=new T.Color(),Y=v=>-1+1.85*v;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,hv=o.h(i,j);pos.set([-1+2*i/(nx-1),Y(hv),-1+2*j/(nz-1)],k*3);c.set(jet(o.col?o.col(i,j):hv));col.set([c.r,c.g,c.b],k*3)}
 const idx=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;idx.push(a,a+1,a+nx,a+1,a+nx+1,a+nx)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(idx);
 grp.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:o.op||.72,depthWrite:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
 const wl=[],gx=o.gx||Math.max(1,Math.round(nx/24)),gz=o.gz||Math.max(1,Math.round(nz/24)),P3=(i,j)=>[pos[(j*nx+i)*3],pos[(j*nx+i)*3+1],pos[(j*nx+i)*3+2]];
 for(let j=0;j<nz;j+=gz)for(let i=0;i<nx-1;i++)wl.push(...P3(i,j),...P3(i+1,j));for(let i=0;i<nx;i+=gx)for(let j=0;j<nz-1;j++)wl.push(...P3(i,j),...P3(i,j+1));
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(new Float32Array(wl),3));grp.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x000000,transparent:true,opacity:.45})));
 (o.lines||[]).forEach(L=>{const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(L.p.flat()),3));grp.add(new (L.seg?T.LineSegments:T.Line)(lg,new T.LineBasicMaterial({color:L.c,transparent:true,opacity:L.o||1,blending:L.add?T.AdditiveBlending:T.NormalBlending,depthWrite:false})))});
 /* VPRO-style: glowing point cloud on the surface + floor heat projection + back-wall profile + white cube */
 {const pc=new Float32Array(col.length);for(let k=0;k<pc.length;k+=3){const t=(pos[k+1]+1)/1.85;pc[k]=col[k]*(.35+.9*t);pc[k+1]=col[k+1]*(.35+.9*t);pc[k+2]=col[k+2]*(.35+.9*t)}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos.slice(),3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
  grp.add(new T.Points(pg,new T.PointsMaterial({size:2.4,sizeAttenuation:false,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})));
  const fp=pos.slice();for(let k=1;k<fp.length;k+=3)fp[k]=-.998;const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(pc,3));fg.setIndex(idx);
  grp.add(new T.Mesh(fg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false})));
  const bw=[];for(let i=0;i<nx;i++){let m=-1;for(let j=0;j<nz;j++)m=Math.max(m,pos[(j*nx+i)*3+1]);bw.push(-1+2*i/(nx-1),m,-1)}const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(new Float32Array(bw),3));
  grp.add(new T.Line(bg,new T.LineBasicMaterial({color:0xffa028,transparent:true,opacity:.7})))}
 grp.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2,2,2)),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85})));
 const gr=new T.GridHelper(2,10,0x2a2a2a,0x1a1a1a);gr.position.y=-1;grp.add(gr);
 const lay=document.createElement('div');lay.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';host.appendChild(lay);
 const LB=(o.labels||[]).map(([a,b,d,t,cl])=>{const e=document.createElement('div');e.className='vlab';e.textContent=t;if(cl)e.style.color=cl;lay.appendChild(e);return [new T.Vector3(a,b,d),e]});
 if(o.bar){const b=document.createElement('div');b.className='vbar';b.innerHTML=`<div class="t">${o.bar.t}</div><div style="display:flex;gap:4px"><div style="width:14px;height:240px;background:linear-gradient(${[...Array(11)].map((_,k)=>jet(1-k/10)).join(',')})"></div><div style="display:flex;flex-direction:column;justify-content:space-between;height:240px">${o.bar.l.map(v=>`<span>${v}</span>`).join('')}</div></div>`;lay.appendChild(b)}
 if(o.title){const t=document.createElement('div');t.style.cssText='position:absolute;right:12px;top:8px;text-align:right;color:#ffa028;font:12px Consolas;line-height:16px;text-shadow:0 0 4px #000';t.innerHTML=o.title;lay.appendChild(t)}
 const R0=o.rot||[.42,-.62];let drag=0,lx,ly,rx=R0[0],ry=R0[1],auto=1;const el=ren.domElement;
 el.onpointerdown=e=>{drag=1;auto=0;lx=e.clientX;ly=e.clientY;el.setPointerCapture(e.pointerId)};el.onpointerup=()=>drag=0;
 el.onpointermove=e=>{if(!drag)return;ry+=(e.clientX-lx)*.006;rx=Math.max(-1.3,Math.min(1.4,rx+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY};
 el.onwheel=e=>{e.preventDefault();cam.position.multiplyScalar(e.deltaY>0?1.08:.93)};el.ondblclick=()=>{auto=!auto};
 let run=1;const v=new T.Vector3(),t0=performance.now();
 function frame(){if(!run)return;if(!host.isConnected){S.stop();return}if(auto&&!drag)ry=R0[1]+Math.sin((performance.now()-t0)/9000)*.55;
  grp.rotation.x+=(rx-grp.rotation.x)*.12;grp.rotation.y+=(ry-grp.rotation.y)*.12;ren.render(sc,cam);
  LB.forEach(([p,e])=>{v.copy(p).applyMatrix4(grp.matrixWorld).project(cam);e.style.transform=`translate(${(v.x*.5+.5)*W+3}px,${(-v.y*.5+.5)*H-7}px)`});requestAnimationFrame(frame)}requestAnimationFrame(frame);
 const S={rs(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;W=w;H=h;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()},stop(){run=0;ren.dispose()},reset(){rx=R0[0];ry=R0[1];auto=1;cam.position.set(...C0)}};return S}

function shell(m,side){const b=$('#B_'+m);if(!b)return null;if(Q3[m]&&Q3[m].gl)Q3[m].gl.stop();
 b.innerHTML=`<div style="display:flex;height:100%"><div class="q3" style="flex:1;position:relative;overflow:hidden;background:#000"></div><div class="qs" style="flex:0 0 ${side||430}px;display:flex;flex-direction:column;border-left:1px solid #333;min-height:0;overflow:hidden"></div></div>`;
 return [b.querySelector('.q3'),b.querySelector('.qs')]}
const sec=(n,t,r='')=>`<div class="ph" style="cursor:default"><span class="mn">${n})</span><span>${t}</span><span class="x" style="color:#888">${r}</span></div>`;
const cbox=(id,fl)=>`<div style="flex:${fl};position:relative;min-height:0"><canvas id="${id}" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>`;
const chips=(L,cur,fn)=>`<div class="tabs" style="flex-wrap:wrap">${L.map(([k,l])=>`<span class="${k==cur?'on':''}" onclick="${fn}('${k}')">${l}</span>`).join('')}</div>`;
const msg=(m,t,c='g')=>{const b=$('#B_'+m);if(b)b.innerHTML=`<div class="${c}" style="padding:10px">${t}</div>`};

/* =================== MC: Monte Carlo =================== */
const MC={s:'NQ=F',m:'GBM',H:63,N:4000,tg:null,raw:null,sim:null};
const MCN={GBM:'Geometric Brownian Motion',JUMP:'Merton Jump Diffusion',HESTON:'Heston Stochastic Vol'};
async function loadMC(s){if(s){MC.s=s;MC.raw=null;MC.tg=null}if(!MC.raw){msg('MC','loading 2 years of daily data for '+esc(MC.s)+'…');try{const d=(await (await fetch(`/api/hist?s=${encodeURIComponent(MC.s)}&r=2y&i=1d`)).json()).d.filter(p=>p[1]>0);if(d.length<60)throw 0;MC.raw=d}catch(e){msg('MC','no history for '+esc(MC.s),'d');return}}
 calMC();simMC();drawMC()}
function calMC(){const c=MC.raw.map(p=>p[1]),r=[];for(let i=1;i<c.length;i++)r.push(Math.log(c[i]/c[i-1]));
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1))};
 const m=mean(r),s=sd(r),th=2.8*s,J=r.filter(x=>Math.abs(x)>th),D=r.filter(x=>Math.abs(x)<=th),rec=r.slice(-21);
 const sig=s*Math.sqrt(252);let mu=m*252+sig*sig/2;mu=Math.max(-.4,Math.min(.4,mu));
 MC.cal={S0:c.at(-1),mu,sig,n:r.length,lam:J.length/(r.length/252),mJ:J.length?mean(J):0,sJ:J.length>1?sd(J):s*3,sD:sd(D)*Math.sqrt(252),v0:sd(rec)**2*252,th:sig*sig,ka:3,xi:.6,rho:-.6,
  sk:r.reduce((a,x)=>a+((x-m)/s)**3,0)/r.length,ku:r.reduce((a,x)=>a+((x-m)/s)**4,0)/r.length};if(MC.tg==null)MC.tg=+(MC.cal.S0*1.05).toPrecision(4)}
function simMC(){const C=MC.cal,N=MC.N,H=MC.H,dt=1/252,sq=Math.sqrt(dt),p=new Float32Array(N*(H+1)),k=Math.exp(C.mJ+C.sJ*C.sJ/2)-1;
 for(let n=0;n<N;n++){let S=C.S0,v=C.v0;p[n*(H+1)]=S;for(let t=1;t<=H;t++){const z=N01();
  if(MC.m=='GBM')S*=Math.exp((C.mu-C.sig*C.sig/2)*dt+C.sig*sq*z);
  else if(MC.m=='JUMP'){let j=0;if(Math.random()<C.lam*dt)j=C.mJ+C.sJ*N01();S*=Math.exp((C.mu-C.sD*C.sD/2-C.lam*k)*dt+C.sD*sq*z+j)}
  else{const vp=Math.max(v,0),z2=C.rho*z+Math.sqrt(1-C.rho*C.rho)*N01();S*=Math.exp((C.mu-vp/2)*dt+Math.sqrt(vp)*sq*z);v+=C.ka*(C.th-vp)*dt+C.xi*Math.sqrt(vp)*sq*z2}
  p[n*(H+1)+t]=S}}
 const fin=[];for(let n=0;n<N;n++)fin.push(p[n*(H+1)+H]);fin.sort((a,b)=>a-b);
 const qs=[.05,.25,.5,.75,.95].map(q=>{const o=[];for(let t=0;t<=H;t++){const col=[];for(let n=0;n<N;n+=2)col.push(p[n*(H+1)+t]);col.sort((a,b)=>a-b);o.push(pct(col,q))}return o});
 const rets=fin.map(v=>v/C.S0-1),v95=-pct(rets,.05),tail=rets.filter(x=>x<=-v95);
 MC.sim={p,fin,qs,var95:v95,cvar95:tail.length?-tail.reduce((a,b)=>a+b,0)/tail.length:v95,mean:fin.reduce((a,b)=>a+b,0)/N}}
async function drawMC(){const sh=shell('MC',440);if(!sh||!MC.sim)return;const [h3,sd]=sh,C=MC.cal,S=MC.sim,H=MC.H,N=MC.N;
 $('#S_MC').innerHTML=`<span class="t">${esc(MC.s)}</span> · ${MCN[MC.m]} · ${N.toLocaleString('en-US')} paths × ${H} days · μ ${P(C.mu)} σ ${P(C.sig)} p.a. · drag = rotate · wheel = zoom · dbl-click = auto-spin`;
 /* density surface: X = time, Z = price, Y = path density */
 const nt=Math.min(H,56),nb=72,lo=Math.min(C.S0,pct(S.fin,.004)),hi=Math.max(C.S0,pct(S.fin,.996)),G=[];
 for(let j=0;j<nt;j++){const t=1+Math.round(j*(H-1)/(nt-1)),cn=new Float32Array(nb);for(let n=0;n<N;n++){const b=Math.floor((S.p[n*(H+1)+t]-lo)/(hi-lo)*nb);if(b>=0&&b<nb)cn[b]++}
  G.push(cn.map((_,i)=>(cn[i-1]||0)*.25+cn[i]*.5+(cn[i+1]||0)*.25))}
 {const ref=Math.max(...G[Math.min(2,nt-1)]);for(const r of G)for(let i=0;i<nb;i++)r[i]=Math.min(1,Math.pow(r[i]/ref,.55))}
 const Zp=v=>-1+2*(v-lo)/(hi-lo),paths=[];for(let n=0;n<60;n++){const pts=[];for(let t=0;t<=H;t+=Math.max(1,Math.floor(H/80)))pts.push([-1+2*t/H,-.995,Math.max(-1,Math.min(1,Zp(S.p[n*(H+1)+t])))]);paths.push({p:pts,c:n%7?0xffa028:0x3d7bff,o:.35,add:1})}
 const med=S.qs[2].map((v,t)=>[-1+2*t/H,-.99,Zp(v)]),tgz=Zp(MC.tg);
 const lines=[...paths,{p:med,c:0xffffff,o:.95}];if(tgz>-1&&tgz<1)lines.push({p:[[-1,-.99,tgz],[1,-.99,tgz]],c:0xff433d,o:.9});
 const gl=await surf3(h3,{nx:nb,nz:nt,h:(i,j)=>G[j][i],lines,rot:[.5,-.95],gx:3,gz:2,
  labels:[[-1,-1.1,-1,'D+1'],[1,-1.1,-1,'D+'+H],[1.05,-1.02,-1,fmtN(lo)],[1.05,-1.02,1,fmtN(hi)],[1.05,-1.1,0,'price'],[-1.08,1,-1,'intensity'],[1.05,-.98,Zp(C.S0),'S₀ '+fmtN(C.S0),'#ffd84a']],
  bar:{t:'Density',l:['max','','','','','','','','','','0']},
  title:`MC ${esc(MC.s)} · ${MCN[MC.m]}<br><span style="color:#888">X = horizon · Z = price · height/colour = path intensity</span>`});
 Q3.MC={gl,rs:()=>{gl&&gl.rs();mcSide()}};mcSide()}
function mcSide(){const sd=$('#B_MC .qs');if(!sd||!MC.sim)return;const C=MC.cal,S=MC.sim,H=MC.H,pT=S.fin.filter(v=>MC.tg>=C.S0?v>=MC.tg:v<=MC.tg).length/MC.N;
 sd.innerHTML=`<div class="frm" style="flex-wrap:wrap;background:#111;border-bottom:1px solid #333"><input id="mcs" value="${esc(MC.s)}" size="8" title="Ticker" onkeydown="if(event.key=='Enter'){MCgo()}"><select id="mch" onchange="MCset('H',+this.value)">${[[21,'1M'],[63,'3M'],[126,'6M'],[252,'1Y']].map(([v,l])=>`<option value="${v}"${v==H?' selected':''}>${l}</option>`).join('')}</select><select id="mcn" onchange="MCset('N',+this.value)">${[1000,4000,10000].map(v=>`<option value="${v}"${v==MC.N?' selected':''}>${v.toLocaleString('en-US')} paths</option>`).join('')}</select><span class="g" style="padding:0 4px">target</span><input id="mct" value="${MC.tg}" size="8" onkeydown="if(event.key=='Enter'){MCset('tg',+this.value)}"><button onclick="MCgo()">GO</button></div>`+
 chips([['GBM','GBM'],['JUMP','Jump Diffusion'],['HESTON','Heston']],MC.m,'MCmod')+
 sec(1,'Fan Chart','hist 120D + percentiles 5/25/50/75/95')+cbox('mc1',2.2)+sec(2,'Terminal Distribution',`D+${H}`)+cbox('mc2',1.6)+sec(3,'Statistics')+
 `<table style="height:auto"><tr><td class="t">Spot S₀</td><td>${fmtN(C.S0)}</td><td class="t">E[S<sub>T</sub>]</td><td>${fmtN(S.mean)}</td></tr>
 <tr><td class="t">Median</td><td>${fmtN(S.qs[2][H])}</td><td class="t">5% / 95%</td><td>${fmtN(S.qs[0][H])} / ${fmtN(S.qs[4][H])}</td></tr>
 <tr><td class="t">VaR 95%</td><td class="d">-${P(S.var95)}</td><td class="t">CVaR 95%</td><td class="d">-${P(S.cvar95)}</td></tr>
 <tr><td class="t">P(${MC.tg>=C.S0?'≥':'≤'} ${fmtN(MC.tg)})</td><td style="color:#ffd84a">${P(pT)}</td><td class="t">σ hist p.a.</td><td>${P(C.sig)}</td></tr>
 <tr><td class="t">${MC.m=='JUMP'?'λ jumps/yr':MC.m=='HESTON'?'√v₀ (21D)':'μ p.a.'}</td><td>${MC.m=='JUMP'?F(C.lam,1):MC.m=='HESTON'?P(Math.sqrt(C.v0)):P(C.mu)}</td><td class="t">${MC.m=='JUMP'?'jump μ / σ':MC.m=='HESTON'?'κ θ ξ ρ':'skew / kurt'}</td><td>${MC.m=='JUMP'?P(C.mJ)+' / '+P(C.sJ):MC.m=='HESTON'?`3 ${F(C.th,3)} .6 -.6`:F(C.sk)+' / '+F(C.ku)}</td></tr></table>`;
 const hist=MC.raw.slice(-120).map(p=>p[1]),hx=hist.map((_,i)=>i-hist.length+1),tx=[...Array(H+1)].map((_,i)=>i),q=S.qs,all=[...hist,q[0].reduce((a,b)=>Math.min(a,b)),q[4].reduce((a,b)=>Math.max(a,b))];
 const sp=[];for(let n=0;n<14;n++)sp.push({x:tx,y:[...Array(H+1)].map((_,t)=>S.p[n*(H+1)+t]),c:'#3d7bff',w:.8,a:.45});
 qp($('#mc1'),{xr:[hx[0],H],yr:[Math.min(...all)*.99,Math.max(...all)*1.01],xf:v=>v<=0?Math.round(v)+'d':'+'+Math.round(v)+'d',yf:fmtN,
  band:[{x:tx,lo:q[0],hi:q[4],c:'rgba(255,160,40,.13)'},{x:tx,lo:q[1],hi:q[3],c:'rgba(255,160,40,.28)'}],series:[...sp,{x:hx,y:hist,c:'#e8e8e8',w:1.5},{x:tx,y:q[2],c:'#ffa028',w:2}],
  hl:[{y:MC.tg,c:'#ff433d',t:'target'}],vl:[{x:0,c:'#666',t:'today'}]});
 const nb=44,f=S.fin,lo=pct(f,.005),hi=pct(f,.995),bw=(hi-lo)/nb,cn=Array(nb).fill(0);f.forEach(v=>{const b=Math.floor((v-lo)/bw);if(b>=0&&b<nb)cn[b]++});const mx=Math.max(...cn),vr=C.S0*(1-S.var95);
 qp($('#mc2'),{xr:[lo,hi],yr:[0,mx*1.1],xf:fmtN,yf:v=>(v/MC.N*100).toFixed(1)+'%',nx:4,bars:cn.map((c,i)=>({x0:lo+i*bw,x1:lo+(i+1)*bw,y:c,c:lo+(i+.5)*bw<vr?'#ff433d':lo+(i+.5)*bw<C.S0?'#8a5a1c':'#ffa028'})),
  vl:[{x:C.S0,c:'#ffd84a',t:'S₀'},{x:vr,c:'#ff433d',t:'VaR95',o:13},{x:MC.tg,c:'#e8e8e8',t:'target',o:26}]})}
window.MCmod=m=>{MC.m=m;simMC();drawMC()};window.MCset=(k,v)=>{if(!v||!isFinite(v))return;MC[k]=v;if(k=='tg'){mcSide();drawMC()}else{simMC();drawMC()}};
window.MCgo=()=>{const s=sym(($('#mcs').value||'NQ').toUpperCase()),t=+$('#mct').value;if(s!=MC.s)loadMC(s);else if(t){MCset('tg',t)}};

/* =================== YCRV: US Treasury curve =================== */
let YC=null;
async function loadYCRV(){if(!YC){msg('YCRV','loading US Treasury par yield curve (treasury.gov)…');try{const d=await (await fetch('/api/x/ycrv')).json();if(!d.d||!d.d.length)throw 0;
 d.d.forEach(r=>{const v=r[1];for(let i=0;i<v.length;i++)if(v[i]==null){let a=i-1,b=i+1;while(a>=0&&v[a]==null)a--;while(b<v.length&&v[b]==null)b++;v[i]=a>=0&&b<v.length?(v[a]+v[b])/2:a>=0?v[a]:v[b]}});YC=d}catch(e){msg('YCRV','treasury.gov not reachable – retry with YCRV','d');return}}drawYCRV()}
const ycAgo=days=>{const L=YC.d,t=new Date(L.at(-1)[0]).getTime()-days*864e5;for(let i=L.length-1;i>=0;i--)if(new Date(L[i][0]).getTime()<=t)return L[i];return L[0]};
async function drawYCRV(){const sh=shell('YCRV',450);if(!sh||!YC)return;const [h3,sd]=sh,L=YC.d,step=Math.max(1,Math.floor(L.length/150)),R=L.filter((_,i)=>i%step==0||i==L.length-1),nx=YC.ten.length,nz=R.length;
 let lo=1e9,hi=-1e9;R.forEach(r=>r[1].forEach(v=>{lo=Math.min(lo,v);hi=Math.max(hi,v)}));lo=Math.floor(lo*4)/4;hi=Math.ceil(hi*4)/4;const nv=v=>(v-lo)/(hi-lo),last=L.at(-1);
 $('#S_YCRV').innerHTML=`<span class="t">US Treasury Par Yield Curve</span> · ${R[0][0]} → ${last[0]} · ${L.length} sessions · source U.S. Treasury · drag = rotate · dbl-click = auto-spin`;
 const front=last[1].map((v,i)=>[-1+2*i/(nx-1),-1+1.85*nv(v)+.005,1]),m10=ycAgo(365)[1].map((v,i)=>[-1+2*i/(nx-1),-1+1.85*nv(v),1]);
 const labs=YC.ten.map((t,i)=>[-1+2*i/(nx-1)-.03,-1.1,1.02,t]).filter((_,i)=>[0,2,4,5,6,8,10,12].includes(i));
 const gl=await surf3(h3,{nx,nz,h:(i,j)=>nv(R[j][1][i]),lines:[{p:front,c:0xffffff},{p:m10,c:0x3d7bff,o:.8}],gx:1,gz:3,rot:[.42,-.7],cam:[0,1.3,6.4],
  labels:[...labs,[1.06,-1.02,-1,R[0][0].slice(0,7)],[1.06,-1.02,1,last[0]],[-1.08,-1,-1,lo.toFixed(2)+'%'],[-1.08,1,-1,hi.toFixed(2)+'%'],[-1,-1+1.85*nv(last[1][0])+.06,1,'today','#fff'],[-1,-1+1.85*nv(ycAgo(365)[1][0])-.08,1,'1Y ago','#3d7bff']],
  bar:{t:'Yield %',l:[...Array(11)].map((_,k)=>(hi-(hi-lo)*k/10).toFixed(2))},title:`US TREASURY CURVE · ${last[0]}<br><span style="color:#888">X = tenor · Z = date · height/colour = yield</span>`});
 Q3.YCRV={gl,rs:()=>{gl&&gl.rs();ycSide()}};ycSide()}
function ycSide(){const sd=$('#B_YCRV .qs');if(!sd||!YC)return;const L=YC.d,last=L.at(-1)[1],c1=ycAgo(1)[1],w1=ycAgo(7)[1],m1=ycAgo(30)[1],y1=ycAgo(365)[1],x=YC.ten.map((_,i)=>i),i2=6,i10=10,i3m=2;
 const s210=last[i10]-last[i2],s310=last[i10]-last[i3m];
 sd.innerHTML=sec(1,'Curve vs History','par yield %')+cbox('yc1',1.6)+sec(2,'Spreads (bp)','2s10s · 3m10y')+cbox('yc2',1.3)+sec(3,'Tenor Monitor')+
 `<div style="overflow:auto;flex:0 0 auto;max-height:42%"><table><tr><th style="text-align:left">Tenor</th><th>Yield</th><th>1D bp</th><th>1W bp</th><th>1M bp</th><th>1Y bp</th></tr>${YC.ten.map((t,i)=>{const b=a=>{const v=(last[i]-a[i])*100;return `<td class="${cls(v)}">${(v>=0?'+':'')+v.toFixed(1)}</td>`};return `<tr><td class="t" style="text-align:left">${t}</td><td>${last[i].toFixed(3)}</td>${b(c1)}${b(w1)}${b(m1)}${b(y1)}</tr>`}).join('')}
 <tr><td class="t" style="text-align:left">2s10s</td><td class="${cls(s210)}">${(s210*100).toFixed(1)}bp</td><td class="t" colspan="2">3m10y</td><td class="${cls(s310)}" colspan="2">${(s310*100).toFixed(1)}bp</td></tr></table></div>`;
 const all=[...last,...m1,...y1,...w1];qp($('#yc1'),{xr:[0,x.length-1],yr:[Math.min(...all)-.08,Math.max(...all)+.08],nx:12,xf:v=>YC.ten[Math.round(v)]||'',yf:v=>v.toFixed(2),
  series:[{x,y:y1,c:'#3d7bff',w:1.2,d:[5,3]},{x,y:m1,c:'#8a8a8a',w:1.2},{x,y:w1,c:'#ffc266',w:1.2,a:.8},{x,y:last,c:'#ffa028',w:2.4}],pts:[{x,y:last,c:'#ffa028',r:2.5}],
  leg:[['now','#ffa028'],['1W','#ffc266'],['1M','#8a8a8a'],['1Y','#3d7bff']]});
 const s1=L.map(r=>(r[1][i10]-r[1][i2])*100),s2=L.map(r=>(r[1][i10]-r[1][i3m])*100),ix=L.map((_,i)=>i),al=[...s1,...s2];
 qp($('#yc2'),{xr:[0,L.length-1],yr:[Math.min(...al,0)-5,Math.max(...al,0)+5],nx:4,xf:v=>(L[Math.round(v)]||L[0])[0].slice(2,7),yf:v=>v.toFixed(0),
  series:[{x:ix,y:s1,c:'#ffa028',w:1.5,f:0},{x:ix,y:s2,c:'#3d7bff',w:1.3}],hl:[{y:0,c:'#ff433d',t:'inversion'}],leg:[['2s10s','#ffa028'],['3m10y','#3d7bff']]})}

/* =================== RND: risk-neutral density =================== */
const RN={s:'SPY',d:null,sel:0};
const RNS=[['SPY','SPY'],['QQQ','QQQ'],['IWM','IWM'],['GLD','GLD'],['TLT','TLT'],['USO','USO'],['NVDA','NVDA'],['AAPL','AAPL'],['TSLA','TSLA']];
const rfr=T=>{if(!YC)return .04;const v=YC.d.at(-1)[1],y=YC.yrs;let i=0;while(i<y.length-1&&y[i+1]<T)i++;const a=y[i],b=y[Math.min(i+1,y.length-1)],w=b>a?Math.max(0,Math.min(1,(T-a)/(b-a))):0;return (v[i]*(1-w)+v[Math.min(i+1,v.length-1)]*w)/100};
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(A[i][i])<1e-14)return null;
 for(let k=i+1;k<n;k++){const f=A[k][i]/A[i][i];for(let j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}return x}
function rndExp(S,ds,rows){const T=Math.max(.5,(new Date(ds+'T21:00:00Z')-Date.now())/864e5)/365,r=rfr(T),Fw=S*Math.exp(r*T),pts=[];
 rows.forEach(([K,cb,ca,pb,pa])=>{const put=K<Fw,b=put?pb:cb,a=put?pa:ca;if(!a||b==null||b<=0||a<b)return;const mid=(a+b)/2;if(mid<.03||(a-b)/mid>.5)return;const v=ivol(put?'p':'c',S,K,T,r,mid);if(v&&v>.02&&v<3)pts.push([Math.log(K/Fw),v,K])});
 if(pts.length<7)return null;pts.sort((a,b)=>a[0]-b[0]);const atm=pts.reduce((a,p)=>Math.abs(p[0])<Math.abs(a[0])?p:a)[1],s=atm*Math.sqrt(T);
 const use=pts.filter(p=>p[0]>-5*s&&p[0]<3.5*s);if(use.length<7)return null;
 const A=[...Array(4)].map(()=>Array(4).fill(0)),bb=Array(4).fill(0);use.forEach(([k,v])=>{const z=k/s,w=1/(1+.15*z*z),ph=[1,z,z*z,z*z*z];for(let i=0;i<4;i++){bb[i]+=w*ph[i]*v;for(let j=0;j<4;j++)A[i][j]+=w*ph[i]*ph[j]}});
 const co=solve(A,bb);if(!co)return null;const k0=use[0][0],k1=use.at(-1)[0],iv=k=>{const z=Math.max(k0,Math.min(k1,k))/s;return Math.max(.03,co[0]+co[1]*z+co[2]*z*z+co[3]*z*z*z)};
 const n=260,ka=Math.max(-6*s,-1.6),kb=Math.min(4.5*s,1.2),K=[],C=[];for(let i=0;i<n;i++){const k=ka+(kb-ka)*i/(n-1),Kk=Fw*Math.exp(k);K.push(Kk);C.push(bs('c',S,Kk,T,r,iv(k)))}
 let f=[];for(let i=0;i<n;i++){if(!i||i==n-1){f.push(0);continue}const h1=K[i]-K[i-1],h2=K[i+1]-K[i];f.push(Math.max(0,Math.exp(r*T)*2*((C[i+1]-C[i])/h2-(C[i]-C[i-1])/h1)/(h1+h2)))}
 let tot=0;for(let i=1;i<n;i++)tot+=(f[i]+f[i-1])/2*(K[i]-K[i-1]);if(!(tot>0))return null;f=f.map(v=>v/tot);
 const mom=g=>{let s_=0;for(let i=1;i<n;i++)s_+=(g(K[i])*f[i]+g(K[i-1])*f[i-1])/2*(K[i]-K[i-1]);return s_},mu=mom(x=>x),sd=Math.sqrt(mom(x=>(x-mu)**2)),sk=mom(x=>((x-mu)/sd)**3),ku=mom(x=>((x-mu)/sd)**4);
 const cdf=x=>{let s_=0;for(let i=1;i<n&&K[i]<=x;i++)s_+=(f[i]+f[i-1])/2*(K[i]-K[i-1]);return s_};
 const ln=K.map(k=>{const z=(Math.log(k/Fw)+atm*atm*T/2)/(atm*Math.sqrt(T));return npdf(z)/(k*atm*Math.sqrt(T))});
 return {ds,T,r,F:Fw,atm,K,f,ln,pts,iv,mu,sd,sk,ku,dn10:cdf(S*.9),up10:1-cdf(S*1.1),skew25:iv(-s)-iv(s),mv:atm*Math.sqrt(T)}}
async function loadRND(s){if(s){RN.s=s;RN.d=null;RN.sel=0}if(!RN.d){msg('RND','loading option chain '+esc(RN.s)+' (Nasdaq, delayed) and fitting the implied vol smile…');
 try{if(!YC)try{const y=await (await fetch('/api/x/ycrv')).json();if(y.d&&y.d.length)YC=y}catch(e){}
  const d=await (await fetch('/api/x/opt?s='+encodeURIComponent(RN.s))).json();if(!d.ex||!d.ex.length)throw 0;
  const now=Date.now(),E=d.ex.map(([ds,rows])=>[ds,rows,(new Date(ds+'T21:00:00Z')-now)/864e5]).filter(e=>e[2]>=3&&e[2]<=420),pick=[];
  [7,14,30,45,60,90,120,180,270,365].forEach(t=>{const e=E.reduce((a,b)=>Math.abs(b[2]-t)<Math.abs(a[2]-t)?b:a,E[0]);if(e&&!pick.includes(e))pick.push(e)});
  const X=pick.sort((a,b)=>a[2]-b[2]).map(e=>rndExp(d.spot,e[0],e[1])).filter(Boolean);if(!X.length)throw 0;RN.d={spot:d.spot,asof:d.asof,X};RN.sel=Math.min(2,X.length-1)}
 catch(e){msg('RND','no usable option chain for '+esc(RN.s)+' (Nasdaq may throttle – retry)','d');return}}drawRND()}
async function drawRND(){const sh=shell('RND',460);if(!sh||!RN.d)return;const [h3,sd]=sh,{spot,X}=RN.d,nz=X.length,nx=110;
 const mlo=Math.max(.55,Math.min(...X.map(e=>Math.exp(-3.2*e.mv)))),mhi=Math.min(1.45,Math.max(...X.map(e=>Math.exp(2.6*e.mv))));
 const G=X.map(e=>{const row=[];for(let i=0;i<nx;i++){const K=spot*(mlo+(mhi-mlo)*i/(nx-1));let j=e.K.findIndex(k=>k>=K);row.push(j<=0?0:e.f[j-1]+(e.f[j]-e.f[j-1])*(K-e.K[j-1])/(e.K[j]-e.K[j-1]))}const mx=Math.max(...row)||1;return row.map(v=>v/mx)});
 $('#S_RND').innerHTML=`<span class="t">${esc(RN.s)}</span> · spot ${fmtN(spot)} · ${nz} expiries · Breeden–Litzenberger on smoothed implied-vol smile · ${esc(RN.d.asof||'')}`;
 const ridges=G.map((row,j)=>({p:row.map((v,i)=>[-1+2*i/(nx-1),-1+1.85*v+.004,-1+2*j/Math.max(1,nz-1)]),c:j==RN.sel?0xffffff:0xffa028,o:j==RN.sel?1:.55})),sx=-1+2*(1-mlo)/(mhi-mlo);
 const gl=await surf3(h3,{nx,nz:Math.max(2,nz),h:(i,j)=>G[Math.min(j,nz-1)][i],lines:[...ridges,{p:[[sx,-1,-1],[sx,-1,1]],c:0xffd84a,o:.9}],gx:4,gz:1,rot:[.45,-.5],op:.8,
  labels:[[-1,-1.1,1.02,(mlo*100-100).toFixed(0)+'%'],[1,-1.1,1.02,'+'+(mhi*100-100).toFixed(0)+'%'],[sx,-1.1,1.02,'spot','#ffd84a'],...X.map((e,j)=>[1.05,-1,-1+2*j/Math.max(1,nz-1),e.ds.slice(5)+' · '+Math.round(e.T*365)+'d',j==RN.sel?'#fff':null])],
  bar:{t:'Density',l:['peak','','','','','','','','','','0']},title:`RISK-NEUTRAL DENSITY · ${esc(RN.s)}<br><span style="color:#888">X = strike / spot · Z = expiry · height = q(K) = e<sup>rT</sup>∂²C/∂K²</span>`});
 Q3.RND={gl,rs:()=>{gl&&gl.rs();rnSide()}};rnSide()}
function rnSide(){const sd=$('#B_RND .qs');if(!sd||!RN.d)return;const {spot,X}=RN.d,e=X[RN.sel];
 sd.innerHTML=chips(RNS,RN.s,'RNsym')+chips(X.map((x,i)=>[i,x.ds.slice(5)+' '+Math.round(x.T*365)+'d']),RN.sel,'RNexp')+
 sec(1,'Implied Density vs Lognormal',e.ds)+cbox('rn1',1.7)+sec(2,'Implied Vol Smile','market OTM mid · fit')+cbox('rn2',1.2)+sec(3,'Term Structure of the Distribution')+
 `<div style="overflow:auto;flex:0 0 auto;max-height:36%"><table><tr><th style="text-align:left">Expiry</th><th>ATM IV</th><th>±1σ move</th><th>Skew</th><th>Kurt</th><th>P(&lt;-10%)</th><th>P(&gt;+10%)</th></tr>${X.map((x,i)=>`<tr style="cursor:pointer${i==RN.sel?';background:#3a2a08':''}" onclick="RNexp(${i})"><td class="t" style="text-align:left">${x.ds.slice(5)} ${Math.round(x.T*365)}d</td><td>${P(x.atm)}</td><td>±${P(x.mv)}</td><td class="${cls(x.sk)}">${F(x.sk)}</td><td>${F(x.ku)}</td><td class="d">${P(x.dn10)}</td><td class="u">${P(x.up10)}</td></tr>`).join('')}</table></div>`;
 const xs=e.K.map(k=>k/spot*100-100),mx=Math.max(...e.f,...e.ln);
 qp($('#rn1'),{xr:[xs[0],xs.at(-1)],yr:[0,mx*1.1],xf:v=>(v>0?'+':'')+v.toFixed(0)+'%',yf:v=>(v*spot*100).toFixed(1),L:44,
  series:[{x:xs,y:e.ln,c:'#3d7bff',w:1.3,d:[5,3]},{x:xs,y:e.f,c:'#ffa028',w:2.2,f:0}],vl:[{x:0,c:'#ffd84a',t:'spot'},{x:e.mu/spot*100-100,c:'#e8e8e8',t:'E_Q',o:13}],
  leg:[['risk-neutral q(K)','#ffa028'],['lognormal (ATM IV)','#3d7bff']]});
 const kx=e.pts.map(p=>p[0]*100),ky=e.pts.map(p=>p[1]*100),fx=[...Array(80)].map((_,i)=>kx[0]+(kx.at(-1)-kx[0])*i/79);
 qp($('#rn2'),{xr:[kx[0],kx.at(-1)],yr:[Math.min(...ky)*.9,Math.max(...ky)*1.05],xf:v=>'k '+v.toFixed(0)+'%',yf:v=>v.toFixed(0)+'%',L:44,
  pts:[{x:kx,y:ky,c:'#8a8a8a',r:2}],series:[{x:fx,y:fx.map(k=>e.iv(k/100)*100),c:'#ffa028',w:2}],vl:[{x:0,c:'#ffd84a',t:'ATM'}]})}
window.RNsym=s=>loadRND(s);window.RNexp=i=>{RN.sel=+i;drawRND()};

/* =================== wiring =================== */
Object.assign(FSF,{MC:['Monte Carlo Simulation',[['1) GBM',"MCmod('GBM')"],['2) Jump Diff.',"MCmod('JUMP')"],['3) Heston',"MCmod('HESTON')"],['4) Re-run',"MCmod(MC_.m)"],['5) Export',"fsSave(FSM)"]],'MC NQ'],
 YCRV:['US Treasury Curve',[['1) Surface 3D',"Q3_('YCRV')"],['2) Export',"fsSave(FSM)"]],'YCRV'],
 RND:['Risk-Neutral Density',[['1) SPY',"RNsym('SPY')"],['2) QQQ',"RNsym('QQQ')"],['3) Reset View',"Q3_('RND')"],['4) Export',"fsSave(FSM)"]],'RND SPY']});
window.MC_=MC;window.Q3_=m=>Q3[m]&&Q3[m].gl&&Q3[m].gl.reset();
LOADW.MC=()=>loadMC();LOADW.YCRV=()=>loadYCRV();LOADW.RND=()=>loadRND();
DRAW.MC=()=>Q3.MC&&Q3.MC.rs();DRAW.YCRV=()=>Q3.YCRV&&Q3.YCRV.rs();DRAW.RND=()=>Q3.RND&&Q3.RND.rs();
const _run=run;run=function(v){const u=(v||'').trim().toUpperCase().replace(/\s+/g,' '),w=u.split(' ');
 if(w[0]=='MC'||w.at(-1)=='MC'&&w.length==2){const s=w[0]=='MC'?w[1]:w[0];const o=w[0]=='MC'?w[2]:null;if(o&&MCN[o])MC.m=o;if(WINS.MC){if(s)loadMC(sym(s));else drawMC();front(WINS.MC)}else{if(s){MC.s=sym(s);MC.raw=null;MC.tg=null}fs('MC')}return}
 if(['YCRV','YC','UST','CURVE'].includes(u)){if(WINS.YCRV)front(WINS.YCRV);else fs('YCRV');return}
 if(w[0]=='RND'||w[0]=='PDF'){const s=w[1]||RN.s;if(WINS.RND){front(WINS.RND);if(s!=RN.s)loadRND(s)}else{if(s!=RN.s){RN.s=s;RN.d=null}fs('RND')}return}
 return _run(v)};
try{FN.push(['MC NQ','Monte Carlo: GBM / Jump / Heston, 3D intensity'],['YCRV','US Treasury curve 3D + spreads'],['RND SPY','Risk-neutral implied density']);
 const o=$('#cmds');if(o)o.innerHTML+=['MC NQ','MC ES','MC BTC','MC NQ JUMP','MC NQ HESTON','YCRV','RND SPY','RND QQQ','RND NVDA'].map(v=>`<option value="${v}">`).join('')}catch(e){}
})();
