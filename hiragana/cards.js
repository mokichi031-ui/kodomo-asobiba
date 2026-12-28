/* みずの いきもの カード（ひらがな メンダコ）。え は たしざんアプリの かたに、あたらしい いきものの かたを たして かく */
(function(){
const f1=n=>(+n).toFixed(1);
const EYE=(x,y,r=5,col='#111827')=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*.6)}" fill="${col}"/><circle cx="${f1(x+r*.25)}" cy="${f1(y-r*.25)}" r="${f1(r*.22)}" fill="#fff"/>`;
const ln=(d,c,w=3,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const GLOW=(x,y,r=5,col='#fef08a')=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*1.9)}" fill="${col}" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}"/>`;
const dots=(pts,c='#7dd3fc',r=2)=>pts.map(([x,y])=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}"/>`).join('');
const SHADE='rgba(0,0,0,.25)';
const hx=c=>{c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
const mix=(c,t,a)=>{if(c[0]!=='#')return c;const A=hx(c),B=hx(t);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join('')};
const dk=(c,a=.4)=>mix(c,'#000000',a),lt=(c,a=.5)=>mix(c,'#ffffff',a);
const P=(...a)=>a.map(f1).join(' ');
const bz=(p,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
/* パス文字列 → 3次ベジェの区間（サブパスごと） */
function segsOf(d){
  const tk=d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g);let i=0,cmd='M',x=0,y=0,lc=null,cur=null;const subs=[],num=()=>+tk[i++];
  while(i<tk.length){
    if(/[a-zA-Z]/.test(tk[i]))cmd=tk[i++];
    const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase(),ox=rel?x:0,oy=rel?y:0;
    if(C==='M'){x=ox+num();y=oy+num();cur=[];subs.push(cur);cmd=rel?'l':'L';lc=null;continue}
    let p1,p2,n;
    if(C==='L'||C==='H'||C==='V'){n=C==='L'?[ox+num(),oy+num()]:C==='H'?[ox+num(),y]:[x,oy+num()];p1=[x+(n[0]-x)/3,y+(n[1]-y)/3];p2=[x+2*(n[0]-x)/3,y+2*(n[1]-y)/3]}
    else if(C==='Q'){const q=[ox+num(),oy+num()];n=[ox+num(),oy+num()];p1=[x+2/3*(q[0]-x),y+2/3*(q[1]-y)];p2=[n[0]+2/3*(q[0]-n[0]),n[1]+2/3*(q[1]-n[1])]}
    else if(C==='C'){p1=[ox+num(),oy+num()];p2=[ox+num(),oy+num()];n=[ox+num(),oy+num()]}
    else if(C==='S'){p1=lc?[2*x-lc[0],2*y-lc[1]]:[x,y];p2=[ox+num(),oy+num()];n=[ox+num(),oy+num()]}
    else{i++;continue}
    cur.push([[x,y],p1,p2,n]);lc=(C==='C'||C==='S')?p2:null;x=n[0];y=n[1];
  }
  return subs;
}
/* 中心線にそって、太さが変わる「ふくらみのある形」をつくる */
function taper(segs,wf,off,n=14){
  const pts=[];segs.forEach((s,j)=>{for(let i=j?1:0;i<=n;i++)pts.push(bz(s,i/n))});
  const N=pts.length,L=[],R=[];
  for(let i=0;i<N;i++){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(N-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,t=i/(N-1),w=wf(t)/2,o=off?off(t):0;
    const nx=-dy/l,ny=dx/l,px=pts[i][0]+nx*o,py=pts[i][1]+ny*o;
    L.push([px+nx*w,py+ny*w]);R.push([px-nx*w,py-ny*w]);
  }
  return'M'+L.map(p=>P(...p)).join('L')+'L'+R.reverse().map(p=>P(...p)).join('L')+'Z';
}
/* ln() のかわり：先にいくほど細くなる腕・あし */
const tp=(d,c,w0,w1=w0*.3,extra='')=>segsOf(d).map(s=>`<path d="${taper(s,t=>w0+(w1-w0)*t)}" fill="${c}" ${extra}/>`).join('');
const FANG=(x,y,h)=>`<path d="M${P(x-1.3,y)} Q${P(x-.3,y+h*.6)} ${P(x+.2,y+h)} Q${P(x+.5,y+h*.45)} ${P(x+1.3,y)}Z" fill="#fff"/>`;

function fish(o){
  const c=o.c,k=o.k||dk(c,.12),D=dk(c,.45),B=lt(c,.62),rx=o.slim?37:o.round?27:31,ry=o.tall?25:o.slim?11:o.round?23:16.5,
    cx=o.long?40:44,cy=54,x0=cx-rx,x1=cx+rx,ty=Math.max(ry,13),OL=`stroke="${D}" stroke-width="1.2" stroke-linejoin="round"`;
  const FIN=(A,C1,C2,E,fc=k,nr=5)=>{let s=`<path d="M${P(...A)} C${P(...C1)} ${P(...C2)} ${P(...E)}Z" fill="${fc}" ${OL}/>`;
    for(let i=1;i<nr;i++){const t=i/nr,e=bz([A,C1,C2,E],t),q=[A[0]+(E[0]-A[0])*t,A[1]+(E[1]-A[1])*t];s+=ln(`M${P(...q)} L${P(e[0]*.88+q[0]*.12,e[1]*.88+q[1]*.12)}`,D,.7,'opacity=".45"')}return s};
  const FIN2=(A,T,E,fc=k)=>{let s=`<path d="M${P(...A)} C${P(A[0]+1,A[1]+4)} ${P(T[0]-5,T[1]-1)} ${P(...T)} C${P(T[0]-1,T[1]-3)} ${P(E[0]+1,E[1]+3)} ${P(...E)}Z" fill="${fc}" ${OL}/>`;
    for(const t of[.35,.65]){const q=[A[0]+(E[0]-A[0])*t,A[1]+(E[1]-A[1])*t];s+=ln(`M${P(...q)} L${P(q[0]+(T[0]-q[0])*.75,q[1]+(T[1]-q[1])*.75)}`,D,.7,'opacity=".45"')}return s};
  let s='';
  /* せびれ */
  if(o.sail)s+=FIN([cx-rx*.62,cy-ry*.8],[cx-rx*.55,cy-ry-36],[cx+rx*.45,cy-ry-32],[cx+rx*.62,cy-ry*.55],k,7);
  else if(o.spiky){
    const b0=cx-rx*.5,b1=cx+rx*.42,n=5,w=(b1-b0)/n,base=cy-ry*.62;let d=`M${P(b0,base)}`,sp='';
    for(let i=0;i<n;i++){const x=b0+w*i+w*.35,h=cy-ry-13+i*1.6;d+=` L${P(x,h)} Q${P(x+w*.45,h+8)} ${P(x+w,h+5.5)}`;sp+=tp(`M${P(x,base)} L${P(x,h)}`,D,1.7,.5)}
    s+=`<path d="${d} L${P(b1,base)}Z" fill="${k}" fill-opacity=".9" ${OL}/>`+sp;
  }else s+=FIN([cx-rx*.38,cy-ry*.85],[cx-rx*.22,cy-ry-13],[cx+rx*.3,cy-ry-11],[cx+rx*.52,cy-ry*.62]);
  /* しりびれ・はらびれ */
  if(!o.long)s+=FIN2([cx+rx*.28,cy+ry*.78],[cx+rx*.66,cy+ry+6],[cx+rx*.62,cy+ry*.55]);
  s+=FIN2([cx-rx*.32,cy+ry*.8],[cx-rx*.02,cy+ry+7],[cx-rx*.05,cy+ry*.8]);
  /* おびれ／ながい しっぽ */
  let body;
  const head=`M${P(x0,cy+ry*.08)} C${P(x0+rx*.08,cy-ry*.72)} ${P(cx-rx*.34,cy-ry*1.02)} ${P(cx,cy-ry)}`,
    chin=`C${P(cx-rx*.36,cy+ry)} ${P(x0+rx*.07,cy+ry*.78)} ${P(x0,cy+ry*.08)}Z`;
  if(o.long){
    const t1=[[cx-rx*.1,cy-ry*.92],[cx+rx*.45,cy-ry-4.5],[cx+rx*.78,cy-ry*.2-3.5],[x1+2,cy+.5]],t2=[[x1+2,cy+.5],[x1+12,cy+5],[93,cy+10],[99,cy+15]],
      b2=[[99,cy+15],[92,cy+18.5],[x1+10,cy+16],[x1,cy+14.5]],b1=[[x1,cy+14.5],[cx+rx*.62,cy+ry*.78+4.5],[cx+rx*.32,cy+ry+4.5],[cx+rx*.05,cy+ry*.92]];
    const C=a=>`C${P(...a[1])} ${P(...a[2])} ${P(...a[3])}`;
    s+=`<path d="M${P(...t1[0])} ${C(t1)} ${C(t2)} ${C(b2)} ${C(b1)}Z" fill="${lt(c,.3)}" ${OL}/>`;
    for(const sg of[t1,t2,b2,b1])for(const t of[.2,.4,.6,.8]){const a=bz(sg,t),up=sg===t1||sg===t2;s+=ln(`M${P(a[0],a[1]+(up?1:-1))} L${P(a[0]-1.2,a[1]+(up?4:-4))}`,D,.6,'opacity=".4"')}
    body=`${head} C${P(cx+rx*.45,cy-ry*.97)} ${P(cx+rx*.78,cy-ry*.2)} ${P(x1+2,cy+4)} C${P(x1+12,cy+8)} ${P(92,cy+12)} ${P(97,cy+15)} C${P(92,cy+15)} ${P(x1+10,cy+13)} ${P(x1,cy+11)} C${P(cx+rx*.6,cy+ry*.78)} ${P(cx+rx*.4,cy+ry)} ${P(cx,cy+ry)} ${chin}`;
  }else{
    const px=x1-3,T=[[px,cy-ry*.2],[px+6,cy-ty*.4],[px+12,cy-ty*.9],[px+18,cy-ty*1.02]],U=[[px,cy+ry*.2],[px+6,cy+ty*.4],[px+12,cy+ty*.9],[px+18,cy+ty*1.02]];
    s+=`<path d="M${P(...T[0])} C${P(...T[1])} ${P(...T[2])} ${P(...T[3])} Q${P(px+10,cy)} ${P(...U[3])} C${P(...U[2])} ${P(...U[1])} ${P(...U[0])}Z" fill="${k}" ${OL}/>`;
    for(const t of[.55,.8])for(const E of[T,U]){const e=bz(E,t);s+=ln(`M${P(px+2,cy)} L${P(e[0]-.5,e[1]+(E===T?1:-1))}`,D,.7,'opacity=".45"')}
    s+=ln(`M${P(px+2,cy)} L${P(px+11,cy)}`,D,.7,'opacity=".45"');
    body=`${head} C${P(cx+rx*.5,cy-ry*.98)} ${P(x1-rx*.15,cy-ry*.42)} ${P(x1,cy-ry*.22)} L${P(x1,cy+ry*.22)} C${P(x1-rx*.15,cy+ry*.48)} ${P(cx+rx*.5,cy+ry)} ${P(cx,cy+ry)} ${chin}`;
  }
  if(o.nose)s+=`<path d="M${P(x0+3,cy-ry*.3)} Q${P(x0-6,cy-ry*.42)} ${P(x0-15,cy-ry*.38)} Q${P(x0-6,cy+ry*.05)} ${P(x0+3,cy+ry*.18)}Z" fill="${c}" ${OL}/>`;
  if(o.tripod)s+=tp(`M${P(cx-rx*.25,cy+ry*.9)} Q${P(cx-rx*.32,80)} ${P(cx-rx*.38,95)} M${P(cx-rx*.05,cy+ry*.85)} Q${P(cx-rx*.02,80)} ${P(cx+rx*.05,95)} M${P(x1+2,cy+3)} Q${P(x1+6,78)} ${P(x1+8,94)}`,k,2,1);
  /* からだ */
  s+=`<path d="${body}" fill="${c}" ${OL}/>`;
  s+=`<path d="M${P(x0+rx*.18,cy-ry*.5)} C${P(cx-rx*.3,cy-ry*.97)} ${P(cx+rx*.5,cy-ry*.93)} ${P(x1-2,cy-ry*.2)} C${P(cx+rx*.4,cy-ry*.45)} ${P(cx-rx*.3,cy-ry*.52)} ${P(x0+rx*.18,cy-ry*.5)}Z" fill="${dk(c,.22)}" opacity=".55"/>`;
  s+=`<path d="M${P(x0+rx*.1,cy+ry*.3)} C${P(x0+rx*.4,cy+ry*.95)} ${P(cx+rx*.5,cy+ry*.92)} ${P(x1-2,cy+ry*.18)} C${P(cx+rx*.4,cy+ry*.5)} ${P(x0+rx*.5,cy+ry*.52)} ${P(x0+rx*.1,cy+ry*.3)}Z" fill="${B}" opacity=".6"/>`;
  if(!o.slim&&!o.round&&!o.smooth){
    for(let y=cy-ry*.5,j=0;y<cy+ry*.45;y+=4.6,j++)for(let x=cx-rx*.12+(j%2)*2.6;x<x1-rx*.18;x+=5.2){
      const e=((x-cx)/rx)**2+((y-cy)/ry)**2;if(e<.62)s+=ln(`M${P(x-2.6,y)} q2.6 3 5.2 0`,D,.6,'opacity=".28"')}
  }
  s+=ln(`M${P(x0+rx*.55,cy-ry*.18)} Q${P(cx+rx*.2,cy-ry*.32)} ${P(x1-3,cy)}`,D,.7,'opacity=".3"');
  s+=`<path d="M${P(cx-rx*.35,cy-ry*.72)} Q${P(cx+rx*.1,cy-ry*.95)} ${P(cx+rx*.5,cy-ry*.68)}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/>`;
  if(o.spots)s+=dots([[-14,-4],[-3,-9],[8,-2],[16,-8],[-8,6],[12,7],[22,1],[2,4]].map(([x,y])=>[cx+x*rx/32,cy+y*ry/17]),o.spots===2?'#44403c':'#fff',1.8);
  if(o.lights)for(let i=0;i<6;i++){const x=x0+rx*.4+i*rx*.27,y=cy+ry*.72*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2));s+=GLOW(x,y,1.5,'#7dd3fc')}
  /* あたま */
  const r=o.big?7.5:o.slim?4.5:5.2,ex=x0+Math.max(rx*.22,r+2.5),ey=cy-ry*.24,gx=ex+r+3.5;
  s+=ln(`M${P(gx,cy-ry*.62)} Q${P(gx+rx*.13,cy)} ${P(gx,cy+ry*.62)}`,D,1.3,'opacity=".7"');
  s+=`<path d="M${P(gx+2,cy+ry*.12)} C${P(gx+7,cy-ry*.12)} ${P(gx+15,cy+ry*.02)} ${P(gx+17,cy+ry*.4)} C${P(gx+12,cy+ry*.5)} ${P(gx+6,cy+ry*.42)} ${P(gx+2,cy+ry*.12)}Z" fill="${k}" fill-opacity=".9" ${OL}/>`;
  if(o.teeth){
    s+=`<path d="M${P(x0+.8,cy+ry*.04)} Q${P(x0+9,cy+ry*.08)} ${P(x0+14.5,cy+ry*.22)} Q${P(x0+8,cy+ry*.52)} ${P(x0+2,cy+ry*.56)} Q${P(x0-.3,cy+ry*.3)} ${P(x0+.8,cy+ry*.04)}Z" fill="#1c1917"/>`;
    s+=FANG(x0+3,cy+ry*.06,5.5)+FANG(x0+7,cy+ry*.09,4.5)+FANG(x0+11,cy+ry*.15,3)+FANG(x0+4.5,cy+ry*.54,-4.5)+FANG(x0+9,cy+ry*.42,-3.5);
  }else s+=ln(`M${P(x0+.6,cy+ry*.14)} q3 2.6 6.5 .8`,D,1.4);
  if(o.barbel)s+=ln(`M${P(x0+6,cy+ry*.62)} q-2 8 -6 12`,k,1.5)+`<circle cx="${f1(x0)}" cy="${f1(cy+ry*.62+12)}" r="1.6" fill="${k}"/>`;
  if(o.lure){const lx=x0-2,ly=cy-ry-12;s+=tp(`M${P(ex+2,cy-ry*.8)} Q${P(x0+8,ly-6)} ${P(lx,ly)}`,c,2.2,1)+GLOW(lx,ly+2,3.5)}
  if(o.tube){
    s+=`<path d="M${P(x0+3,cy-ry*.55)} C${P(x0+3,cy-ry-15)} ${P(x0+30,cy-ry-15)} ${P(x0+31,cy-ry*.62)}Z" fill="#e0f2fe" fill-opacity=".45" stroke="#bae6fd" stroke-width="1.2"/>`;
    for(const x of[x0+12,x0+20])s+=`<rect x="${f1(x-3)}" y="${f1(cy-ry-6)}" width="6" height="10" rx="3" fill="#4ade80" stroke="#15803d" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(cy-ry-3.5)}" r="1.6" fill="#052e16"/>`;
    s+=`<circle cx="${f1(x0+5)}" cy="${f1(cy-ry*.1)}" r="1.8" fill="#1c1917"/>`;
  }else s+=EYE(ex,ey,r,o.eyeC);
  if(o.glow)s+=GLOW(ex+1,ey+r+3,2.8,o.glow);
  return s;
}
function angler(o){
  const c=o.c,D=dk(c,.45),k=dk(c,.12),OL=`stroke="${D}" stroke-width="1.2" stroke-linejoin="round"`;let s='';
  s+=`<path d="M82 50 C88 44 93 38 98 37 C95 48 95 62 98 73 C93 72 88 66 82 61Z" fill="${k}" ${OL}/>`+ln('M84 55 L96 41 M84 55 L95 50 M84 55 L95 61 M84 55 L96 69',D,.7,'opacity=".45"');
  s+=`<path d="M64 31 C68 23 76 22 80 29 C76 30 70 31 64 31Z" fill="${k}" ${OL}/>`;
  s+=`<path d="M30 50 Q38 55 44 60 Q36 64 24 70 Q19 60 30 50Z" fill="#1c0a0a"/>`;
  s+=`<path d="M30 50 C32 36 46 28 60 29 C74 30 84 40 84 54 C84 68 76 80 60 83 C46 86 32 82 24 70 Q34 64 42 60 Q36 55 30 50Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M27 71 C38 81 54 84 68 79 C76 75 80 68 82 62 C76 70 64 76 50 76 C40 76 33 74 27 71Z" fill="${lt(c,.6)}" opacity=".55"/>`;
  s+=`<path d="M40 37 C48 31 62 29 74 35" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/>`;
  s+=`<path d="M62 64 C66 59 73 61 75 68 C71 72 65 70 62 64Z" fill="${k}" ${OL}/>`+ln('M63 64 L72 64 M63 64 L71 68',D,.6,'opacity=".5"');
  s+=FANG(31.5,51.5,5)+FANG(35.5,54,5.5)+FANG(39.5,56.8,4)+FANG(27,68.5,-5)+FANG(31.5,66,-5.5)+FANG(36,63.4,-4);
  if(o.hair)for(const[x,y,a]of[[60,40,-1],[72,48,1],[68,66,1],[54,76,-1],[78,62,1],[62,54,1],[50,44,-1],[74,38,1],[44,72,-1]])s+=ln(`M${x} ${y} q${a*2} -3 ${a} -6`,lt(c,.55),1)+`<circle cx="${x+a}" cy="${y-6}" r="1.2" fill="${lt(c,.7)}"/>`;
  const[lx,ly,q]=o.long?[12,8,'46 -2']:o.short?[42,20,'50 22']:[24,16,'46 6'];
  s+=tp(`M52 30 Q${q} ${lx} ${ly}`,c,2.6,1.3)+(o.dull?`<circle cx="${lx}" cy="${ly}" r="3.5" fill="${c}" ${OL}/>`:GLOW(lx,ly,4)+ln(`M${lx-3} ${ly-2} l-3 -2 M${lx-3} ${ly+2} l-3 2 M${lx} ${ly-4} l0 -3`,'#fde68a',.8));
  s+=EYE(46,43,3.6,o.eyeC);
  return s;
}
function eel(o){
  const c=o.c,w=o.w||11,D=dk(c,.45),S=segsOf('M16 30 C30 16 42 56 58 49 S84 40 92 80')[0],prof=t=>t<.06?.88+2*t:1-.92*Math.pow((t-.06)/.94,1.15);
  let s='';
  const finW=o.crest?10:4.5;
  s+=`<path d="${taper(S,t=>t<.1?w*prof(t):w*prof(t)+finW*Math.min(1,(t-.1)*5)*Math.min(1,(1-t)*5))}" fill="${o.crest?'#ef4444':lt(c,.3)}" stroke="${o.crest?'#b91c1c':D}" stroke-width=".8"/>`;
  if(o.crest)s+=tp('M15 26 q-4 -14 8 -20 M19 24 q4 -14 16 -14 M23 24 q10 -8 20 -4 M26 25 q12 -2 18 4','#ef4444',3,1);
  s+=`<path d="${taper(S,t=>w*prof(t))}" fill="${c}" stroke="${D}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="16" cy="30" r="${f1(w*.45)}" fill="${c}"/>`;
  s+=`<path d="${taper(S,t=>w*prof(t)*.3,t=>-w*prof(t)*.2)}" fill="#fff" opacity=".28"/>`;
  if(o.crest)s+=dots([[30,24],[40,38],[50,47],[62,45],[74,42],[84,52]],'#94a3b8',1.4);
  if(o.lights)s+=[[32,24],[42,38],[52,50],[64,45],[76,44],[86,54]].map(([x,y])=>GLOW(x,y,1.6,'#7dd3fc')).join('');
  if(o.tailglow)s+=GLOW(94,83,3,'#f472b6');
  if(o.gulp)s+=`<path d="M21 33 C11 30 5 18 2 5 C14 7 30 9 41 14 C33 20 27 26 21 33Z" fill="${c}" stroke="${D}" stroke-width="1.1" stroke-linejoin="round"/><path d="M18 28 C12 23 8 16 7 10 C18 11 28 13 35 15 C29 19 23 23 18 28Z" fill="#1c1917"/>`;
  if(o.beak)s+=tp('M14 27 Q7 18 2 10',c,2.4,.5)+tp('M13 32 Q6 31 1 25',c,2.4,.5);
  if(o.teeth)s+=`<ellipse cx="14" cy="31.5" rx="9" ry="6" transform="rotate(-30 14 31.5)" fill="${c}" stroke="${D}" stroke-width="1.1"/><path d="M6.5 33 Q13 32 18 33.5 Q13 37.5 8 37Z" fill="#1c1917"/>`+FANG(9,33,3.5)+FANG(13,33.2,3)+FANG(10.5,37,-2.8);
  if(o.barbel)s+=ln('M16 37 q-6 14 4 22',dk(c,.1),1.4)+GLOW(21,59,2.6);
  s+=EYE(18,27,o.big?5.5:4);
  return s;
}
function shark(o){
  const c=o.c,k=o.k||dk(c,.1),D=dk(c,.45),OL=`stroke="${D}" stroke-width="1.2" stroke-linejoin="round"`,ft=o.fin||15;let s='';
  s+=`<path d="M38 43 C42 33 47 ${ft+8} 55 ${ft} C55 ${ft+10} 58 36 64 44Z" fill="${k}" ${OL}/>`;
  s+=`<path d="M68 48 Q71 41 75 40 Q74 45 77 50Z" fill="${k}" ${OL}/>`;
  s+=`<path d="M60 66 Q63 72 66 72 Q66 68 68 64Z" fill="${k}" ${OL}/>`;
  s+=`<path d="M4 56 C6 47 18 42 34 41 C52 40 70 43 81 50 C86 42 92 32 97 22 C96 36 93 47 89 56 C92 62 95 68 96 75 C90 71 84 65 80 62 C66 70 40 72 22 68 C12 66 5 62 4 56Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M5 58 C14 62 30 62 46 61 C60 60 72 59 80 59 L80 62 C66 70 40 72 22 68 C12 66 6 62 5 58Z" fill="${lt(c,.75)}" opacity=".85"/>`;
  s+=`<path d="M14 46 C26 41 50 40 70 45" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".35"/>`;
  s+=`<path d="M33 61 C31 70 28 78 23 83 C33 79 41 71 46 63Z" fill="${k}" ${OL}/>`;
  if(o.snout)s+=`<path d="M9 51 C4 48 -1 47 0 49.5 C1 52 5 55 9 57Z" fill="${c}" ${OL}/>`;
  if(o.frill)for(const x of[27,31,35,39,43])s+=ln(`M${x} 47 q2.5 8 0 15`,'#f87171',2.2);
  else for(const x of[28,31.5,35,38.5])s+=ln(`M${x} 49 q1.6 5 0 10`,D,1,'opacity=".7"');
  s+=o.mega?`<path d="M3 56 Q18 66 34 60 Q20 61 3 56Z" fill="#1c1917"/>`+ln('M4 56 Q18 64 34 59.5','#f1f5f9',1.8):ln('M9 61 Q17 64 24 61',D,1.3);
  if(o.lights)s+=[[24,65],[33,67],[42,68],[51,67],[60,66],[69,63]].map(([x,y])=>GLOW(x,y,1.5,'#7dd3fc')).join('');
  s+=EYE(18,51,o.big?5.5:4.2,o.eyeC);
  return o.small?`<g transform="translate(15 15) scale(.7)">${s}</g>`:s;
}
function whale(o){
  const c=o.c,D=dk(c,.45),OL=`stroke="${D}" stroke-width="1.2" stroke-linejoin="round"`,F='C90 44 94 38 98 35 C96 45 93 52 91 56 C93 60 96 67 98 76 C93 73 89 67 86 62';let s='';
  if(o.kind==='sperm'){
    s+=`<path d="M6 40 C6 31 11 28 20 28 C32 28 44 29 54 31 C70 34 79 44 86 50 ${F} C76 72 50 74 24 70 C12 68 6 63 6 54Z" fill="${c}" ${OL}/>`;
    s+=`<path d="M10 63 Q24 70 42 66 Q24 66 10 63Z" fill="#e2e8f0" ${OL}/>`;
    s+=ln('M58 40 q4 3 8 0 M64 46 q4 3 8 0 M56 50 q4 3 8 0 M70 52 q3 2 6 0',D,.9,'opacity=".45"');
  }else{
    s+=`<path d="M2 57 C4 54 8 53 14 52 C22 41 60 38 84 50 ${F} C66 74 30 74 14 62 C8 61 4 60 2 57Z" fill="${c}" ${OL}/>`;
    s+=ln('M3 57 L13 57.5',D,1.2);
  }
  s+=`<path d="M14 64 C34 73 62 73 80 62 C62 68 34 69 14 64Z" fill="${lt(c,.7)}" opacity=".7"/>`;
  s+=`<path d="${o.kind==='sperm'?'M18 36 C34 31 56 32 72 40':'M24 47 C38 42 56 42 72 47'}" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".35"/>`;
  s+=`<path d="M40 66 C38 74 34 80 30 83 C38 81 46 75 50 68Z" fill="${dk(c,.1)}" ${OL}/>`;
  if(o.scars)s+=ln('M34 48 l14 6 M50 46 l12 8 M60 50 l10 4 M42 56 l10 3','#fff',1.2,'opacity=".7"');
  s+=EYE(o.kind==='sperm'?44:24,o.kind==='sperm'?54:53,3.4);
  return s;
}
function squid(o){
  const c=o.c,D=dk(c,.4),op=o.see?' opacity=".75"':'',OL=`stroke="${D}" stroke-width="1.1" stroke-linejoin="round"`;let s='';
  s+=tp('M44 64 q-4 14 -12 26 M50 64 v28 M56 64 q4 14 12 26 M40 64 q-10 8 -16 18 M60 64 q10 8 16 18',c,5.5,1.2,`${OL}${op}`);
  if(o.long)s+=tp('M46 66 q-10 20 -32 30 M54 66 q10 20 32 30',c,3,.8,op)+`<ellipse cx="15" cy="95" rx="3" ry="1.8" fill="${c}"${op}/><ellipse cx="85" cy="95" rx="3" ry="1.8" fill="${c}"${op}/>`;
  if(o.round)s+=`<ellipse cx="50" cy="14" rx="${o.wide?30:20}" ry="7" fill="${c}" ${OL}${op}/><ellipse cx="50" cy="38" rx="20" ry="28" fill="${c}" ${OL}${op}/>`;
  else{
    const W=o.wide?90:76,H=o.wide?30:34;
    s+=`<path d="M50 9 C58 14 ${W-6} ${H-12} ${W} ${H} C${W-10} ${H+3} 66 ${H+1} 60 ${H-2}Z M50 9 C42 14 ${106-W} ${H-12} ${100-W} ${H} C${110-W} ${H+3} 34 ${H+1} 40 ${H-2}Z" fill="${c}" ${OL}${op}/>`;
    s+=`<path d="M50 4 C58 10 62 24 62 40 L62 62 Q50 68 38 62 L38 40 C38 24 42 10 50 4Z" fill="${c}" ${OL}${op}/>`;
  }
  if(o.threads)s+=ln('M42 66 L28 74 L26 100 M58 66 L72 74 L74 100 M46 68 L38 78 L37 100 M54 68 L62 78 L63 100',c,1.5,op);
  s+=`<ellipse cx="50" cy="60" rx="13" ry="7" fill="${c}" ${OL}${op}/>`;
  if(o.coil)s+=`<circle cx="50" cy="14" r="9" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/>`+ln('M50 14 m-5 0 a5 5 0 1 1 5 5 a2.5 2.5 0 1 1 -2 -3','#c2410c',1.6);
  s+=`<path d="M45 14 C42 24 42 38 44 50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>`;
  s+=dots([[46,22],[54,28],[44,36],[56,40],[50,46],[47,52]],dk(c,.25),1.1).replace(/<circle/g,'<circle opacity=".5"');
  if(o.lights)s+=[[44,24],[56,24],[42,38],[58,38],[46,48],[54,48],[50,90],[32,88],[68,88]].map(([x,y])=>GLOW(x,y,1.8,'#7dd3fc')).join('');
  s+=EYE(43,58,5.5)+EYE(57,58,5.5);
  return s;
}
function octo(o){
  const c=o.c;let s='';
  if(o.kind==='dumbo'){
    s+=`<ellipse cx="25" cy="32" rx="13" ry="7" transform="rotate(-30 25 32)" fill="${o.k||c}"/><ellipse cx="75" cy="32" rx="13" ry="7" transform="rotate(30 75 32)" fill="${o.k||c}"/>`;
    s+=tp('M30 58 q-6 18 -14 26 M40 60 q-2 18 -6 30 M50 60 v32 M60 60 q2 18 6 30 M70 58 q6 18 14 26',c,6,1.5,`stroke="${dk(c,.3)}" stroke-width=".8"`);
    s+=`<path d="M28 58 Q50 86 72 58Z" fill="${c}" opacity=".75"/><path d="M28 60 C26 16 74 16 72 60Z" fill="${c}"/>`;
    s+=EYE(42,46,5)+EYE(58,46,5);
  }else if(o.kind==='vamp'){
    s+=`<ellipse cx="30" cy="22" rx="9" ry="5" transform="rotate(-30 30 22)" fill="${c}"/><ellipse cx="70" cy="22" rx="9" ry="5" transform="rotate(30 70 22)" fill="${c}"/>`;
    s+=`<path d="M26 52 L8 92 Q50 80 92 92 L74 52Z" fill="#450a0a"/>`+tp('M26 56 L10 90 M38 58 L30 86 M50 58 V84 M62 58 L70 86 M74 56 L90 90',c,3.6,1.4);
    s+=dots([[10,90],[30,86],[50,84],[70,86],[90,90]],'#f8fafc',2.2);
    s+=`<path d="M28 56 C26 12 74 12 72 56Z" fill="${c}"/>`+EYE(41,40,6.5,'#1d4ed8')+EYE(59,40,6.5,'#1d4ed8');
  }else{
    s+=tp('M38 70 q-4 12 -12 18 M46 72 q-2 12 -4 20 M54 72 q2 12 4 20 M62 70 q4 12 12 18',c,5,1.2,'opacity=".8"');
    s+=`<path d="M30 72 C18 18 82 18 70 72Z" fill="${c}" opacity=".75"/><path d="M40 60 q10 8 20 0" fill="#be185d" opacity=".5"/>`;
    if(o.scope)s+=`<rect x="36" y="26" width="10" height="16" rx="4" fill="#fde68a"/><rect x="54" y="26" width="10" height="16" rx="4" fill="#fde68a"/><circle cx="41" cy="27" r="4" fill="#111827"/><circle cx="59" cy="27" r="4" fill="#111827"/>`;
    else s+=EYE(42,52,4.5)+EYE(58,52,4.5);
  }
  return s;
}
function shell(o){
  let s='';
  if(o.kind==='nautilus'){
    s+=`<circle cx="58" cy="48" r="30" fill="#fff7ed"/>`+ln('M42 22 q6 14 0 28 M54 18 q8 16 2 32 M68 22 q6 14 -2 28 M80 34 q-4 10 -12 14','#c2410c',5);
    s+=`<circle cx="60" cy="46" r="9" fill="#fff7ed" stroke="#9a3412" stroke-width="3"/>`;
    s+=ln('M26 56 q-10 4 -20 2 M26 62 q-10 6 -18 12 M28 50 q-10 0 -20 -6 M30 66 q-6 10 -14 16','#fca5a5',2.5);
    s+=`<path d="M30 40 Q18 54 30 72 L44 68 Q34 56 42 44Z" fill="#fca5a5"/>`+EYE(34,52,3.5);
  }else if(o.kind==='mussel'){
    s+=`<ellipse cx="50" cy="52" rx="38" ry="16" transform="rotate(-25 50 52)" fill="${o.c}"/>`+ln('M22 70 Q50 50 82 32 M28 64 Q52 48 76 34',SHADE,2);
    s+=`<ellipse cx="40" cy="58" rx="14" ry="4" transform="rotate(-25 40 58)" fill="#fff" opacity=".15"/>`;
  }else if(o.kind==='whelk'){
    s+=`<path d="M52 6 L64 36 Q84 46 78 70 Q72 86 58 88 L54 98 L48 88 Q30 84 28 64 Q28 44 42 36Z" fill="${o.c}" stroke="${o.k}" stroke-width="2"/>`;
    s+=ln('M46 22 Q54 26 60 22 M40 36 Q54 42 66 36 M30 56 Q54 64 78 56 M30 70 Q54 78 76 70',o.k,2);
    s+=`<ellipse cx="58" cy="68" rx="9" ry="14" fill="#fff" opacity=".35"/>`;
  }else if(o.kind==='clam'){
    s+=`<path d="M40 66 q10 22 28 6Z" fill="#f87171"/><path d="M12 62 Q50 8 88 62 Q50 80 12 62Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>`;
    s+=ln('M24 58 Q50 28 76 58 M34 58 Q50 40 66 58','#cbd5e1',2);
  }else{
    s+=`<path d="M12 76 Q16 58 40 58 L86 62 Q90 76 70 80Z" fill="#1f2937"/>`+dots([[30,68],[40,66],[50,68],[60,67],[70,70],[46,74],[58,75],[34,74]],'#9ca3af',2.6);
    s+=ln('M14 64 l-8 -12 M18 62 l-4 -14','#1f2937',2.5);
    s+=`<circle cx="58" cy="42" r="22" fill="#374151"/>`+ln('M58 42 m-12 0 a12 12 0 1 1 12 12 a7 7 0 1 1 -6 -9','#9ca3af',3);
  }
  return s;
}
function isopod(o){
  const c=o.c,k=o.k||c;let s='';
  s+=tp('M28 36 l-14 -6 M25 48 l-16 -1 M25 60 l-16 4 M28 72 l-14 8 M72 36 l14 -6 M75 48 l16 -1 M75 60 l16 4 M72 72 l14 8',k,4.2,1.6,`stroke="${dk(k,.3)}" stroke-width=".7"`);
  s+=tp('M42 18 q-16 -10 -30 -12 M58 18 q16 -10 30 -12',k,2.8,.6);
  s+=`<path d="M34 86 Q50 100 66 86Z" fill="${k}"/><ellipse cx="50" cy="54" rx="27" ry="38" fill="${c}"/>`;
  for(const y of[30,40,50,60,70,80])s+=ln(`M${y>74?30:24} ${y} Q50 ${y+7} ${y>74?70:76} ${y}`,SHADE,1.6);
  s+=`<ellipse cx="50" cy="44" rx="8" ry="30" fill="#fff" opacity=".15"/>`;
  s+=`<ellipse cx="37" cy="22" rx="7" ry="4" transform="rotate(-20 37 22)" fill="#374151"/><ellipse cx="63" cy="22" rx="7" ry="4" transform="rotate(20 63 22)" fill="#374151"/>`;
  return s;
}
function crab(o){
  const c=o.c;let s='';
  if(o.long)s+=tp('M38 54 Q16 28 4 38 M38 60 Q12 50 2 66 M38 66 Q14 72 6 94 M62 54 Q84 28 96 38 M62 60 Q88 50 98 66 M62 66 Q86 72 94 94',c,4.2,1.4,`stroke="${dk(c,.3)}" stroke-width=".7"`);
  else s+=tp('M30 54 l-18 -2 M30 60 l-18 8 M30 66 l-14 14 M70 54 l18 -2 M70 60 l18 8 M70 66 l14 14',c,6,2,`stroke="${dk(c,.3)}" stroke-width=".7"`);
  const r=o.long?7:10;
  s+=ln(`M38 50 L${o.long?26:22} 36 M62 50 L${o.long?74:78} 36`,c,5)+`<circle cx="${o.long?24:20}" cy="32" r="${r}" fill="${c}"/><circle cx="${o.long?76:80}" cy="32" r="${r}" fill="${c}"/>`;
  if(o.hair)s+=ln('M14 36 l-6 -2 M16 42 l-6 2 M86 36 l6 -2 M84 42 l6 2',c,2);
  if(!o.blind)s+=ln('M44 48 V36 M56 48 V36',c,3.5);
  s+=o.long?`<ellipse cx="50" cy="58" rx="17" ry="15" fill="${c}"/>`:o.round?`<circle cx="50" cy="60" r="22" fill="${c}"/>`:`<ellipse cx="50" cy="60" rx="26" ry="18" fill="${c}"/>`;
  s+=`<ellipse cx="46" cy="52" rx="9" ry="4" fill="#fff" opacity=".25"/>`;
  if(o.hair)s+=dots([[40,58],[50,62],[60,58],[45,68],[56,69],[50,52]],'#fff',1.8);
  if(!o.blind)s+=EYE(44,34,4)+EYE(56,34,4);
  return s;
}
function shrimp(o){
  const c=o.c,op=o.see?' opacity=".8"':'';let s='';
  if(o.barrel)s+=`<rect x="10" y="18" width="80" height="70" rx="28" fill="#bae6fd" opacity=".3" stroke="#e0f2fe" stroke-width="2"/>`;
  s+=ln('M22 46 Q6 20 32 4 M24 48 Q2 40 4 12',c,1.5);
  s+=ln('M34 56 l-4 10 M42 58 l-2 10 M50 58 l0 10 M58 56 l2 9',c,2);
  if(o.claws)s+=ln('M28 54 L6 70 M32 56 L12 80',c,4)+`<ellipse cx="6" cy="72" rx="4" ry="7" fill="${c}"/><ellipse cx="12" cy="82" rx="4" ry="7" fill="${c}"/>`;
  s+=`<path d="M68 68 L58 88 L78 84Z" fill="${c}"${op}/><path d="M18 46 C28 24 66 22 78 42 C86 54 80 68 70 72 L64 64 C70 58 70 50 64 44 C54 34 34 38 28 54Z" fill="${c}"${op}/>`;
  s+=ln('M44 32 q4 6 2 12 M56 32 q4 6 0 12 M66 38 q2 6 -2 10',SHADE,1.6);
  if(o.amphi)s+=ln('M30 40 q-2 8 0 14',SHADE,1.6);
  s+=o.blind?`<circle cx="25" cy="42" r="2" fill="#fff"/>`:EYE(25,41,3.8);
  return s;
}
function urchin(o){
  const c=o.c,k=o.k||c,U=o.kind==='ultra';let s='';
  if(U)for(let i=0;i<28;i++){const a=i/28*2*Math.PI;s+=ln(`M${f1(50+24*Math.cos(a))} ${f1(56+18*Math.sin(a))} L${f1(50+46*Math.cos(a))} ${f1(56+38*Math.sin(a))}`,k,1.6)}
  s+=`<ellipse cx="50" cy="56" rx="${U?27:36}" ry="${U?21:27}" fill="${c}"/>`;
  if(!U)s+=dots([[26,48],[34,40],[66,40],[74,48],[28,64],[72,64],[40,74],[60,74],[50,36],[36,56],[64,56]],'rgba(0,0,0,.18)',2);
  for(let i=0;i<5;i++){const a=-90+72*i,r=Math.PI*a/180;s+=`<ellipse cx="${f1(50+10*Math.cos(r))}" cy="${f1(54+10*Math.sin(r))}" rx="9" ry="3.2" transform="rotate(${a} ${f1(50+10*Math.cos(r))} ${f1(54+10*Math.sin(r))})" fill="#fff" opacity=".55"/>`}
  return s;
}
function cucumber(o){
  const c=o.c;let s='';
  if(o.kind==='yume'){
    s+=`<path d="M18 56 Q2 26 30 32Z" fill="${c}" opacity=".6"/><path d="M14 60 C14 36 86 36 88 60 C88 74 14 76 14 60Z" fill="${c}" opacity=".8"/>`;
    s+=ln('M22 58 Q50 66 80 58','#9f1239',2.5)+`<path d="M86 58 Q98 48 96 66Z" fill="${c}" opacity=".6"/>`;
  }else{
    s+=ln('M24 72 v14 M36 75 v14 M48 76 v14 M60 76 v14 M72 74 v14',c,6);
    s+=ln('M32 44 q-4 -16 -12 -20 M42 40 q0 -16 -4 -22 M54 40 q4 -14 2 -22',c,6);
    s+=`<ellipse cx="50" cy="58" rx="38" ry="20" fill="${c}"/><ellipse cx="44" cy="50" rx="20" ry="6" fill="#fff" opacity=".25"/>`;
    s+=ln('M12 58 l-6 -4 M12 62 l-7 2',c,3);
  }
  return s;
}
function crinoid(o){
  const st=o.k||'#d6d3d1';let s=ln('M50 96 L50 46',st,4);
  for(let y=60;y<=90;y+=10)s+=ln(`M50 ${y} l-9 5 M50 ${y} l9 5`,st,1.6);
  for(let i=0;i<7;i++){const a=-Math.PI*(0.1+0.8*i/6),x2=50+40*Math.cos(a),y2=44+38*Math.sin(a),d=`M50 44 Q${f1(50+18*Math.cos(a))} ${f1(44+30*Math.sin(a)-6)} ${f1(x2)} ${f1(y2)}`;
    s+=ln(d,o.c,9,'stroke-dasharray="1.5 3" opacity=".8"')+ln(d,o.c,3)}
  return s+`<circle cx="50" cy="46" r="6" fill="${o.c}"/>`;
}
function basket(o){
  let s='';const br=(x,y,a,l,d)=>{const x2=x+l*Math.cos(a),y2=y+l*Math.sin(a);s+=ln(`M${f1(x)} ${f1(y)} L${f1(x2)} ${f1(y2)}`,o.c,d+1.2);if(d>0){br(x2,y2,a-.5,l*.72,d-1);br(x2,y2,a+.5,l*.72,d-1)}};
  for(let i=0;i<5;i++)br(50,52,-Math.PI/2+i*2*Math.PI/5,14,3);
  return s+`<circle cx="50" cy="52" r="11" fill="${o.c}"/>`+ln('M50 44 L50 60 M42 52 L58 52',SHADE,2);
}
function spider(o){
  const c=o.c;let s='';
  for(const[d,y]of[[-1,30],[-1,40],[-1,50],[-1,60],[1,30],[1,40],[1,50],[1,60]])s+=ln(`M50 ${y} L${50+d*24} ${y-16} L${50+d*44} ${y+30}`,c,2.6);
  return s+ln('M50 24 L50 66',c,8)+ln('M50 24 L50 10',c,4)+`<circle cx="50" cy="26" r="2" fill="#111827"/>`;
}
function jelly(o){
  const c=o.c;let s='';
  if(o.kind==='kamuri'){
    s+=tp('M34 58 q-4 14 -2 30 M42 60 q-2 14 0 28 M50 60 v30 M58 60 q2 14 0 28 M66 58 q4 14 2 30',c,3.2,.7);
    s+=`<path d="M28 60 L34 18 Q50 4 66 18 L72 60Z" fill="${c}"/>`+ln('M31 40 L69 40',SHADE,2)+`<path d="M42 24 L58 24 L60 54 L40 54Z" fill="#b91c1c" opacity=".6"/>`;
  }else if(o.kind==='chochin'){
    s+=ln('M30 64 q-2 14 0 26 M40 66 q-2 12 0 24 M60 66 q2 12 0 24 M70 64 q2 14 0 26','#fecaca',1.5);
    s+=`<path d="M28 22 Q50 6 72 22 L76 64 Q50 72 24 64Z" fill="#fecaca" opacity=".75"/><path d="M42 26 L58 26 L56 62 L44 62Z" fill="#dc2626"/>`;
    s+=ln('M28 36 Q50 42 72 36 M27 50 Q50 56 73 50','#ef4444',2);
  }else if(o.kind==='daio'){
    s+=tp('M30 44 C20 70 40 80 28 98 M44 46 C38 70 56 80 46 98 M56 46 C62 70 46 80 56 98 M70 44 C80 70 60 80 74 98',c,8,2.5);
    s+=`<path d="M12 48 C12 12 88 12 88 48Z" fill="${c}"/><ellipse cx="40" cy="26" rx="14" ry="5" fill="#fff" opacity=".2"/>`;
  }else if(o.kind==='pyro'){
    s+=`<rect x="32" y="8" width="36" height="86" rx="18" fill="#fde68a" opacity=".7"/><ellipse cx="50" cy="12" rx="12" ry="5" fill="#1e3a5f" opacity=".5"/>`;
    const p=[];for(let y=22;y<90;y+=10)for(const x of(y%20?[40,60]:[50]))p.push([x,y]);
    s+=p.map(([x,y])=>GLOW(x,y,2.4,'#bbf7d0')).join('');
  }else{
    s+=ln('M50 96 Q46 72 50 52','#fde68a',4);
    for(let i=0;i<14;i++){const a=i/14*2*Math.PI;s+=ln(`M50 42 L${f1(50+24*Math.cos(a))} ${f1(42+18*Math.sin(a))}`,'#f9a8d4',2.4)}
    s+=`<circle cx="50" cy="42" r="10" fill="#f472b6"/><circle cx="50" cy="42" r="4" fill="#fde68a"/>`;
  }
  return s;
}
function tube(o){
  let s='';
  if(o.kind==='worm'){
    for(const[x,t]of[[28,36],[42,22],[58,28],[72,42]])s+=`<rect x="${x-5}" y="${t}" width="10" height="${96-t}" rx="3" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="1.5"/><ellipse cx="${x}" cy="${t-7}" rx="8" ry="11" fill="#dc2626"/>`;
  }else if(o.kind==='hossu'){
    for(let i=0;i<9;i++)s+=ln(`M${46+i} 50 Q${44+i*1.5} 76 ${38+i*3} 98`,'#e7e5e4',1.4);
    s+=`<ellipse cx="52" cy="74" rx="7" ry="9" fill="#fb923c" opacity=".8"/>`+dots([[48,68],[56,70],[50,80],[55,78]],'#fed7aa',1.6);
    s+=`<path d="M36 52 Q30 22 50 10 Q70 22 64 52Z" fill="#f5f5f4" opacity=".9"/>`;
    for(let i=0;i<4;i++)s+=ln(`M${34+i} ${22+i*9} L${66-i} ${22+i*9}`,'#d6d3d1',1.2);
  }else if(o.kind==='bone'){
    s+=`<rect x="12" y="66" width="76" height="18" rx="9" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="2"/><circle cx="14" cy="68" r="9" fill="#f5f5f4"/><circle cx="86" cy="68" r="9" fill="#f5f5f4"/>`;
    for(const[x,t]of[[30,40],[44,30],[58,36],[72,44]]){s+=ln(`M${x} 68 L${x} ${t+8}`,'#fde68a',2.5);for(let j=0;j<4;j++)s+=`<ellipse cx="${x-6+j*4}" cy="${t}" rx="2.6" ry="9" transform="rotate(${-30+j*20} ${x} ${t+8})" fill="#ef4444"/>`}
  }else if(o.kind==='sponge'){
    s+=`<path d="M34 94 L26 16 Q50 6 74 16 L66 94Z" fill="#f5f5f4" opacity=".85"/>`;
    for(let i=0;i<7;i++)s+=ln(`M${28+i*7.5} 14 L${36+i*5} 94`,'#d6d3d1',1.2)+ln(`M28 ${22+i*11} L72 ${22+i*11}`,'#d6d3d1',1.2);
    s+=`<path d="M44 54 q6 -6 12 0 l-3 3Z" fill="#fca5a5"/>`;
  }else{
    s+=ln('M50 96 Q48 74 50 52','#fde68a',5);
    s+=`<path d="M32 50 Q16 24 28 10 Q50 34 72 10 Q84 24 68 50 Q50 62 32 50Z" fill="${o.c}"/><path d="M28 12 Q50 38 72 12 Q50 28 28 12Z" fill="#7f1d1d"/>`;
  }
  return s;
}

/* ===== みずの いきもの：あたらしい え ===== */
const along=(d,ts)=>{const sg=segsOf(d)[0];return ts.map(t=>{const u=t*sg.length,i=Math.min(sg.length-1,Math.floor(u));return bz(sg[i],u-i)})};
const mir=s=>`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const OLs=(c,w=1.2)=>`stroke="${dk(c,.42)}" stroke-width="${w}" stroke-linejoin="round"`;
const HL=(x,y,rx,ry,r=-20,o=.35)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity="${o}"/>`;
const CHEEK=(x,y,r=3.4)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r*.6)}" fill="#ff8fa3" opacity=".55"/>`;
const WATER=(y=62,c='#7dd3fc',o=.5)=>`<ellipse cx="50" cy="${y+4}" rx="47" ry="11" fill="${c}" opacity="${o}"/>`+ln(`M8 ${y} Q16 ${y-3} 24 ${y} T40 ${y} T56 ${y} T72 ${y} T88 ${y}`,'#e0f2fe',1.4,'opacity=".9"')+ln(`M20 ${y+7} Q26 ${y+5} 32 ${y+7} M62 ${y+8} Q68 ${y+6} 74 ${y+8}`,'#e0f2fe',1.1,'opacity=".7"');
const SAND=(y=84)=>`<path d="M0 ${y} Q25 ${y-4} 50 ${y} T100 ${y} V100 H0Z" fill="#e9d8a6"/>`+dots([[12,y+6],[30,y+9],[52,y+5],[70,y+10],[88,y+6]],'#c9b37a',1.2);

function tako(o){const c=o.c||'#e8553f',K=dk(c,.18),L=lt(c,.6),OL=OLs(c,1.1);let s='';
  for(const d of['M42 60 C38 70 33 77 29 85 C27 90 32 92 34 87','M58 60 C62 70 67 77 71 85 C73 90 68 92 66 87'])s+=tp(d,K,7,2.4,OL);
  const legs=['M37 58 C26 62 15 66 11 78 C9 86 17 89 19 82','M41 62 C35 72 27 79 25 88 C24 95 31 96 32 90','M47 64 C46 74 42 82 42 91 C42 96 48 96 47 91','M53 64 C54 74 58 82 58 91 C58 96 52 96 53 91','M59 62 C65 72 73 79 75 88 C76 95 69 96 68 90','M63 58 C74 62 85 66 89 78 C91 86 83 89 81 82'];
  for(const d of legs){s+=tp(d,c,8.5,2.6,OL);s+=along(d,[.3,.45,.6,.74]).map(([x,y],i)=>`<circle cx="${f1(x)}" cy="${f1(y+1.6)}" r="${f1(1.8-i*.28)}" fill="${L}"/>`).join('')}
  s+=`<path d="M30 60 C21 46 24 11 50 10 C76 11 79 46 70 60 C62 67 38 67 30 60Z" fill="${c}" ${OL}/>`;
  s+=HL(41,24,10,6)+dots([[58,20],[64,30],[36,34],[62,40],[44,16]],K,1.4);
  s+=EYE(41,45,5.4)+EYE(59,45,5.4)+CHEEK(34,53)+CHEEK(66,53);
  s+=`<ellipse cx="50" cy="56" rx="4.6" ry="3.8" fill="${K}" ${OL}/><ellipse cx="50" cy="56.4" rx="2.1" ry="1.7" fill="${dk(c,.5)}"/>`;
  return s}

function ika(o){const c=o.c||'#f3cbb5',D=dk(c,.45),K=dk(c,.12),OL=OLs(c,1.1);let s='';
  s+=`<path d="M50 6 C57 11 70 22 81 35 C70 37 62 34 57 29Z" fill="${K}" ${OL}/><path d="M50 6 C43 11 30 22 19 35 C30 37 38 34 43 29Z" fill="${K}" ${OL}/>`;
  s+=tp('M46 66 C44 80 40 88 35 96',c,2.6,1.6,OL)+tp('M54 66 C56 80 60 88 65 96',c,2.6,1.6,OL);
  s+=`<ellipse cx="34" cy="96" rx="3.6" ry="2.2" transform="rotate(-30 34 96)" fill="${c}" ${OL}/><ellipse cx="66" cy="96" rx="3.6" ry="2.2" transform="rotate(30 66 96)" fill="${c}" ${OL}/>`;
  for(const x of[39,43.5,48,52,56.5,61])s+=tp(`M${x} 66 Q${f1(x+(x-50)*.5)} 77 ${f1(x+(x-50)*.9)} 86`,c,4.8,1.4,OL);
  s+=`<path d="M50 4 C60 12 63 30 62 57 Q50 62 38 57 C37 30 40 12 50 4Z" fill="${c}" ${OL}/>`;
  s+=dots([[46,18],[54,24],[45,32],[56,36],[49,44],[55,50],[44,49],[50,28]],'#c8765a',1.3);
  s+=HL(45,26,4,14,0,.45);
  s+=`<ellipse cx="50" cy="63" rx="13" ry="6.5" fill="${c}" ${OL}/>`+EYE(43,62,4.4)+EYE(57,62,4.4);
  return s}

const CLAW=(c,OL)=>`<path d="M15 31 C8 24 9 12 18 8 C25 5 32 10 31 17 C30 19 27 19 25.5 18 C26 15 24 13 21.5 14 C19 16 20 20 24 22 C28 24 31 23 32 21 C34 27 29 34 22 34 C19 34 17 33 15 31Z" fill="${c}" ${OL}/>`;
function kani(o){const c=o.c||'#e4572e',K=dk(c,.14),OL=OLs(c,1.1);let s='';
  const side=`${['M32 57 C22 52 13 56 7 67','M30 63 C19 63 11 70 8 81','M32 69 C24 73 18 80 16 91'].map(d=>tp(d,K,6,2.2,OL)).join('')}${tp('M36 50 C29 44 25 38 24 30',c,7,6,OL)}${CLAW(c,OL)}`;
  s+=side+mir(side);
  s+=ln('M44 43 L42 33 M56 43 L58 33',c,3.6);
  s+=`<path d="M23 60 C21 46 34 40 50 40 C66 40 79 46 77 60 C75 72 63 77 50 77 C37 77 25 72 23 60Z" fill="${c}" ${OL}/>`;
  s+=HL(42,49,10,4,-8)+dots([[34,58],[66,58],[42,66],[58,66],[50,58]],lt(c,.4),1.6);
  s+=EYE(42,31,4.2)+EYE(58,31,4.2)+ln('M45 62 q5 4 10 0',dk(c,.5),1.6)+CHEEK(35,64,3)+CHEEK(65,64,3);
  return s}

function ebi(o){const c=o.c||'#c4472d',K=dk(c,.15),L=lt(c,.45),OL=OLs(c,1.1);let s='';
  s+=tp('M22 41 C12 22 32 6 62 5 C78 5 90 12 96 20',K,3.4,.9)+tp('M23 44 C8 34 10 14 34 9',K,2.8,.8);
  for(const d of['M30 58 l-5 13','M37 59 l-3 14','M44 59 l-1 14','M51 58 l1 13'])s+=tp(d,K,3,1.2);
  if(o.claws)s+=tp('M24 56 C14 60 8 66 4 74',K,2.4,1.6)+tp('M28 58 C20 66 16 74 14 84',K,2.4,1.6)+`<path d="M1 72 L5 79 L8 74Z M11 82 L15 90 L18 84Z" fill="${K}"/>`;
  s+=`<path d="M70 70 L62 88 Q71 93 80 89 Q86 82 84 72Z" fill="${K}" ${OL}/>`+ln('M71 72 L67 87 M75 72 L74 89 M79 72 L80 86',dk(c,.4),.8,'opacity=".6"');
  s+=`<path d="M56 36 C70 32 84 42 86 56 C87 64 82 71 75 73 L69 65 C73 61 73 54 69 50 C65 46 60 46 57 47Z" fill="${c}" ${OL}/>`;
  s+=ln('M64 37 Q62 44 64 48 M72 40 Q68 47 70 52 M79 46 Q74 52 73 57 M84 55 Q78 58 74 62',dk(c,.45),1.1);
  s+=`<path d="M17 46 C19 34 33 30 47 31 C56 32 61 38 61 46 C61 54 55 59 46 59 L25 59 C19 57 16 52 17 46Z" fill="${c}" ${OL}/>`;
  s+=dots([[30,38],[38,36],[46,37],[34,46],[44,45],[52,42],[54,50]],L,1.5)+HL(36,40,10,3.5,-6,.4);
  s+=EYE(25,41,3.6);
  return s}

function iruka(o){const c=o.c||'#6f9bbd',B='#e4eef5',OL=OLs(c);let s='';
  s+=`<path d="M49 38 C53 28 59 21 66 19 C64 27 64 34 67 41Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="M6 52 C8 48 14 46 20 45 C30 36 52 34 70 42 C78 46 83 50 87 52 C91 46 95 41 99 38 C98 46 96 52 94 56 C96 60 98 66 99 72 C95 70 91 64 87 60 C76 66 52 70 34 66 C24 64 16 60 12 57 C9 56 6 55 6 52Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M9 55 C20 62 40 66 60 62 C70 60 80 58 86 57 C76 64 52 69 34 66 C24 64 14 60 9 55Z" fill="${B}"/>`;
  s+=`<path d="M38 61 C36 69 32 75 25 79 C34 78 42 73 46 64Z" fill="${dk(c,.1)}" ${OL}/>`;
  s+=HL(42,42,16,3.5,-4,.4)+ln('M7 53.2 Q14 55.6 21 53.4',dk(c,.45),1.2)+EYE(25,48,3.4)+`<ellipse cx="38" cy="38.5" rx="1.8" ry="1" fill="${dk(c,.4)}"/>`;
  return s}

function kujira(o){const c=o.c||'#3d6a9e',OL=OLs(c);let s='';
  s+=tp('M33 30 C32 24 31 19 30 14',' #cfeeff',3,2.2)+['M30 15 C24 8 17 8 12 13','M30 15 C29 6 34 3 39 5','M30 15 C37 8 45 9 48 14'].map(d=>ln(d,'#bfe6ff',3.2)).join('')+dots([[11,17],[48,18],[40,3],[20,6]],'#bfe6ff',2.2);
  s+=`<path d="M6 57 C6 41 20 33 40 33 C60 33 76 41 86 51 C90 45 94 39 99 35 C98 45 95 53 92 57 C95 61 98 69 99 77 C94 73 90 67 86 63 C72 73 46 77 26 73 C14 71 6 65 6 57Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M8 61 C16 71 36 75 56 71 C42 71 22 69 8 61Z" fill="${lt(c,.75)}"/>`+ln('M12 64 Q30 70 48 70 M16 67 Q32 72 46 72.5',dk(c,.25),.8,'opacity=".6"');
  s+=`<path d="M38 67 C36 79 28 89 17 93 C31 93 43 83 47 69Z" fill="${dk(c,.08)}" ${OL}/>`+ln('M24 90 C32 87 39 81 43 72',lt(c,.6),1.4,'opacity=".7"');
  s+=HL(42,40,18,4,-4,.35)+ln('M7 59 Q18 63 30 61',dk(c,.45),1.2)+EYE(22,54,3.4)+dots([[50,42],[58,46],[44,48]],lt(c,.3),1.2);
  return s}

function shachi(o){const c='#151b2b',W='#f8fafc',OL=OLs('#334155',1);let s='';
  s+=`<path d="M45 40 C47 27 50 15 54 6 C58 18 60 30 62 41Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M6 54 C6 44 16 38 30 38 C46 38 66 40 82 48 C88 42 93 36 99 33 C97 43 95 50 92 55 C95 60 98 67 99 74 C94 71 89 65 85 61 C72 68 48 72 28 70 C14 68 6 62 6 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M8 58 C14 66 30 70 46 68 C54 66 60 62 66 62 C60 70 44 74 28 70 C16 68 9 63 8 58Z" fill="${W}"/><path d="M58 62 C64 57 73 57 80 61 C74 64 66 66 58 62Z" fill="${W}"/>`;
  s+=`<ellipse cx="28" cy="47" rx="7.5" ry="3.3" transform="rotate(-8 28 47)" fill="${W}"/><path d="M57 41 C63 39.5 70 41.5 73 45 C66 46 60 45 57 41Z" fill="#9ca3af"/>`;
  s+=`<path d="M30 66 C28 76 24 82 18 86 C28 84 36 78 40 68Z" fill="${c}" ${OL}/>`;
  s+=ln('M7 56 Q16 60 26 58','#475569',1.1)+`<circle cx="20.5" cy="49.5" r="2.2" fill="#fff"/><circle cx="20.2" cy="49.7" r="1.5" fill="#0b1020"/>`+HL(34,41,10,2.5,-6,.25);
  return s}

function ishigame(o){const c=o.c||'#7a5a30',k='#6f7d3c',OL=OLs(c),OK=OLs(k);let s='';
  for(const x of[30,66])s+=`<path d="M${x} 62 L${x-4} 77 Q${x+2} 80 ${x+8} 77 L${x+8} 63Z" fill="${k}" ${OK}/>`+ln(`M${x-3} 77 l-1 2 M${x+1} 78 l0 2.4 M${x+5} 78 l1 2`,'#f5f5f4',1);
  s+=`<path d="M84 62 L95 66 L84 68Z" fill="${k}" ${OK}/>`;
  s+=`<path d="M7 57 C7 50 13 48 19 50 L33 55 L33 64 L19 64 C11 64 7 62 7 57Z" fill="${k}" ${OK}/>`+EYE(15,54.5,2.9)+ln('M8 59 q4 2 8 0',dk(k,.4),1)+dots([[22,53],[25,58],[20,60]],'#e5d57a',1);
  s+=`<path d="M23 64 C23 40 39 29 56 29 C73 29 86 41 86 64Z" fill="${c}" ${OL}/>`;
  s+=ln('M35 41 Q37 50 33 62 M47 32 Q45 46 49 62 M63 32 Q65 46 61 62 M76 40 Q74 50 78 62 M27 52 Q55 45 83 52 M38 36 Q54 31 71 36',dk(c,.45),1.4);
  s+=`<path d="M21 63 L88 63 Q89 69 84 69 L25 69 Q20 69 21 63Z" fill="${lt(c,.25)}" ${OL}/>`+ln('M32 63 v6 M44 63 v6 M56 63 v6 M68 63 v6 M80 63 v6',dk(c,.4),1);
  s+=HL(50,38,14,4,-6,.3);
  return s}

function umigame(o){const c=o.c||'#a8642e',k=o.k||'#c9a46a',OL=OLs(c),OK=OLs(k);let s='';
  for(const d of['M40 36 C34 23 25 12 15 7 C17 19 24 31 33 41Z','M72 37 C76 30 82 27 87 27 C85 33 80 38 74 41Z'])s+=`<path d="${d}" fill="${k}" ${OK}/>`;
  for(const d of['M40 64 C34 77 25 88 15 93 C17 81 24 69 33 59Z','M72 63 C76 70 82 73 87 73 C85 67 80 62 74 59Z'])s+=`<path d="${d}" fill="${k}" ${OK}/>`;
  s+=dots([[24,15],[30,24],[22,85],[30,76]],dk(k,.25),1.6);
  s+=`<path d="M81 47 L94 50 L81 53Z" fill="${k}" ${OK}/>`;
  s+=`<ellipse cx="19" cy="50" rx="11" ry="8.5" fill="${k}" ${OK}/>`+EYE(15,44.5,2.5)+EYE(15,55.5,2.5)+dots([[22,47],[24,53],[20,50]],dk(k,.25),1.3);
  s+=`<ellipse cx="55" cy="50" rx="28" ry="21" fill="${c}" ${OL}/>`;
  s+=`<path d="M41 50 L47 41 L59 41 L65 50 L59 59 L47 59Z M65 50 L72 44 L79 48 M65 50 L72 56 L79 52 M41 50 L34 44 L29 48 M41 50 L34 56 L29 52 M47 41 L44 32 M59 41 L62 32 M47 59 L44 68 M59 59 L62 68" fill="none" stroke="${dk(c,.4)}" stroke-width="1.4" stroke-linejoin="round"/>`;
  s+=`<ellipse cx="55" cy="50" rx="28" ry="21" fill="none" stroke="${lt(c,.35)}" stroke-width="2.4" opacity=".6"/>`+HL(48,38,12,4,-10,.35);
  return s}

function fugu(o){const c=o.c||'#5d5a55',W='#f8fafc',OL=OLs(c);let s='';
  s+=`<path d="M80 52 C86 44 92 42 97 44 C95 50 95 56 97 62 C92 64 86 60 80 56Z" fill="${dk(c,.05)}" ${OL}/><path d="M64 30 C68 23 75 23 78 27 C74 32 70 34 66 35Z" fill="${dk(c,.05)}" ${OL}/>`;
  s+=`<path d="M14 54 C14 34 34 24 54 26 C72 28 82 40 82 52 C82 66 70 76 52 77 C32 78 14 70 14 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M15 58 C22 66 36 70 52 70 C66 70 76 64 81 56 C80 68 68 77 52 77 C32 78 17 70 15 58Z" fill="${W}"/>`;
  s+=dots([[40,32],[50,30],[60,33],[46,38],[56,40],[66,40],[36,40],[70,48]],dk(c,.35),1.5);
  s+=`<circle cx="60" cy="58" r="6" fill="#111827" stroke="${W}" stroke-width="2.2"/>`;
  s+=`<path d="M43 53 C47 46 54 46 56 50 C52 55 48 57 43 53Z" fill="#facc15" opacity=".9" ${OLs('#facc15',1)}/>`;
  s+=HL(38,34,12,5,-18,.3)+EYE(27,45,5.2)+`<ellipse cx="13.5" cy="56" rx="3.2" ry="2.6" fill="#f1e6d8" ${OLs('#f1e6d8',1)}/>`+CHEEK(24,58,3);
  return s}

function harisen(o){const c=o.c||'#d9c48e',OL=OLs(c);let s='';
  s+=`<path d="M78 52 C84 46 90 44 95 46 C93 51 93 56 95 61 C90 63 84 60 78 56Z" fill="${dk(c,.08)}" ${OL}/>`;
  for(let i=0;i<26;i++){const a=i/26*2*Math.PI+.1,x=48+29*Math.cos(a),y=54+26*Math.sin(a),X=48+40*Math.cos(a),Y=54+37*Math.sin(a);
    if(Math.cos(a)>.92)continue;s+=tp(`M${f1(x)} ${f1(y)} L${f1(X)} ${f1(Y)}`,'#f5ecd2',2.6,.5,OLs('#c9b77f',.6))}
  s+=`<ellipse cx="48" cy="54" rx="31" ry="28" fill="${c}" ${OL}/>`;
  s+=`<path d="M19 62 C26 74 40 80 52 80 C64 80 74 74 78 64 C72 72 60 76 48 76 C36 76 26 71 19 62Z" fill="#fffaf0" opacity=".8"/>`;
  s+=dots([[40,36],[54,34],[64,42],[34,46],[50,46],[62,56],[70,48],[44,58]],'#7c5a2a',2.2);
  s+=HL(38,38,12,5,-20,.35)+EYE(28,48,6.2)+`<ellipse cx="17.5" cy="58" rx="3" ry="2.6" fill="#f1e6d8" ${OLs('#e6d6b8',1)}/>`+CHEEK(26,60,3);
  s+=`<path d="M48 56 C52 50 58 50 60 54 C56 59 52 60 48 56Z" fill="${dk(c,.05)}" ${OL}/>`;
  return s}

function kuma(o){const c='#f2741f',W='#ffffff',K='#1f1a17',OL=OLs(c);let s='';
  const B='M10 52 C12 38 30 30 48 30 C64 30 76 40 80 50 C76 60 64 70 48 70 C30 70 12 64 10 52Z';
  s+=`<path d="M78 50 C84 40 92 38 96 40 C93 48 93 54 96 62 C92 64 84 60 78 52Z" fill="${c}" stroke="${K}" stroke-width="1.6"/>`;
  s+=`<path d="M34 32 C38 20 58 18 68 35Z" fill="${c}" stroke="${K}" stroke-width="1.6"/><path d="M40 68 C44 78 56 80 62 66Z" fill="${c}" stroke="${K}" stroke-width="1.6"/>`;
  s+=`<clipPath id="cpKuma"><path d="${B}"/></clipPath><path d="${B}" fill="${c}"/>`;
  s+=`<g clip-path="url(#cpKuma)">${[[22,8],[45,9],[69,6]].map(([x,w])=>`<path d="M${x} 20 C${x+w*.2} 40 ${x-w*.2} 60 ${x} 80 L${x+w} 80 C${x+w*.8} 60 ${x+w*1.2} 40 ${x+w} 20Z" fill="${W}" stroke="${K}" stroke-width="1.6"/>`).join('')}</g>`;
  s+=`<path d="${B}" fill="none" stroke="${K}" stroke-width="1.4"/>`;
  s+=`<path d="M38 54 C42 48 49 48 51 52 C47 57 43 58 38 54Z" fill="${c}" stroke="${K}" stroke-width="1.2"/>`;
  s+=HL(52,38,12,3.5,-4,.35)+EYE(18,45,4.4)+ln('M10.6 53 q3 2 6 0','#7c2d12',1.3);
  return s}

function tatsu(o){const c=o.c||'#f2a23a',OL=OLs(c),D=dk(c,.4);let s='';
  const S=segsOf('M52 20 C62 28 63 42 57 54 C51 66 55 78 63 82 C71 86 76 78 70 73 C66 70 63 74 65 77')[0];
  s+=`<path d="M60 40 C70 38 74 46 70 54 C66 52 62 48 60 46Z" fill="${lt(c,.35)}" ${OL}/>`+ln('M62 42 L69 45 M61 45 L70 50',D,.6,'opacity=".6"');
  s+=`<path d="${taper(S,t=>t<.08?11+70*t:t<.42?16.6:Math.max(2,16.6*(1-(t-.42)/.58)))}" fill="${c}" ${OL}/>`;
  for(const t of[.14,.2,.26,.32,.38,.44,.5])s+=(([x,y])=>ln(`M${f1(x-6)} ${f1(y-1)} Q${f1(x)} ${f1(y+2)} ${f1(x+6)} ${f1(y-1)}`,D,.8,'opacity=".55"'))(along('M52 20 C62 28 63 42 57 54 C51 66 55 78 63 82',[t])[0]);
  s+=`<path d="M44 12 C52 7 61 12 59 22 C57 28 48 31 42 27 L29 31 C25 32 23 28 27 25 L40 20 C40 16 41 14 44 12Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M48 9 L49 3 L52 8 L55 4 L56 10Z" fill="${c}" ${OL}/>`+HL(50,30,3,10,-10,.35)+EYE(50,18,3.4)+CHEEK(52,25,2.4);
  return s}

function ei(o){const c=o.c||'#9a7656',OL=OLs(c);let s='';
  s+=tp('M50 74 C50 84 52 92 57 99',dk(c,.1),3.4,.7,OL)+tp('M51 82 l5 -2',dk(c,.3),1.6,.4);
  s+=`<path d="M44 70 C38 74 38 80 44 80 L50 74Z" fill="${dk(c,.1)}" ${OL}/><path d="M56 70 C62 74 62 80 56 80 L50 74Z" fill="${dk(c,.1)}" ${OL}/>`;
  s+=`<path d="M50 16 C58 25 76 37 95 44 C81 52 65 62 57 70 L50 76 L43 70 C35 62 19 52 5 44 C24 37 42 25 50 16Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M50 24 C55 32 62 44 62 52 C62 60 56 66 50 70 C44 66 38 60 38 52 C38 44 45 32 50 24Z" fill="${lt(c,.18)}" opacity=".7"/>`;
  s+=HL(36,40,10,3,-25,.3)+EYE(44,36,3)+EYE(56,36,3)+`<ellipse cx="44" cy="42" rx="1.6" ry="1.1" fill="${dk(c,.4)}"/><ellipse cx="56" cy="42" rx="1.6" ry="1.1" fill="${dk(c,.4)}"/>`;
  return s}

function kurage(o){const c=o.c||'#c7d2fe',R=o.k||'#d98fd0';let s='';
  for(let x=16;x<=84;x+=4)s+=ln(`M${x} 52 q${x<50?-1:1} 7 0 13`,lt(c,.4),.9,'opacity=".8"');
  s+=['M44 52 C40 66 46 76 40 90','M50 52 C52 68 46 78 52 95','M56 52 C60 66 54 76 60 88'].map(d=>tp(d,'#f5d0fe',5.5,1.6,'opacity=".85"')).join('');
  s+=`<path d="M14 52 C14 26 32 14 50 14 C68 14 86 26 86 52 C80 55 76 51 70 54 C64 51 58 55 50 53 C42 55 36 51 30 54 C24 51 20 55 14 52Z" fill="${c}" opacity=".78" stroke="${lt(c,.5)}" stroke-width="1.4"/>`;
  s+=[[36,37],[50,30],[64,37],[50,43]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="none" stroke="${R}" stroke-width="3"/>`).join('');
  s+=HL(36,24,12,4,-18,.5);
  return s}

function hitode(o){const c=o.c||'#2f6aa3',k=o.k||'#f0743b',cx=50,cy=53,R=43,r=17;let d='';
  for(let i=0;i<5;i++){const a=(-90+72*i)*Math.PI/180,b=a-36*Math.PI/180,q=a+36*Math.PI/180,p=(rr,aa)=>P(cx+rr*Math.cos(aa),cy+rr*Math.sin(aa));
    d+=(i?' L':'M')+p(r,b)+` C${p(R*.86,a-.16)} ${p(R*1.04,a-.07)} ${p(R,a)} C${p(R*1.04,a+.07)} ${p(R*.86,a+.16)} ${p(r,q)}`}
  let s=`<path d="${d}Z" fill="${c}" ${OLs(c,1.2)}/>`;
  for(let i=0;i<5;i++){const a=(-90+72*i)*Math.PI/180;for(const t of[.28,.5,.7])s+=`<circle cx="${f1(cx+R*t*Math.cos(a))}" cy="${f1(cy+R*t*Math.sin(a))}" r="${f1(4.2-t*3)}" fill="${k}"/>`}
  s+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${k}"/>`+dots([[40,46],[60,46],[46,62],[56,62],[50,40]],lt(c,.4),1.2);
  return s+HL(40,40,8,3,-30,.3)}

function yadokari(o){const c='#d9573b',S='#f1d2a2',OL=OLs(c),OS=OLs(S);let s='';
  s+=tp('M38 66 C34 74 30 80 24 86',c,4,1.6,OL)+tp('M46 68 C44 76 42 82 38 88',c,4,1.6,OL);
  s+=`<path d="M40 52 C42 26 62 14 78 22 C94 30 94 56 82 70 C72 80 52 80 42 70 C38 66 38 60 40 52Z" fill="${S}" ${OS}/>`;
  s+=ln('M78 22 C64 26 60 40 70 48 C78 54 86 46 82 38 C78 32 72 36 74 40',dk(S,.4),1.6)+ln('M44 62 Q60 66 82 58 M46 70 Q62 74 78 68',lt('#c2713b',.2),2.4,'opacity=".7"');
  s+=HL(60,30,10,4,-30,.4);
  s+=tp('M28 46 C24 36 22 28 26 20',c,1.4,.6)+tp('M33 46 C32 36 34 28 38 22',c,1.4,.6);
  s+=ln('M30 50 L28 40 M36 50 L36 40',c,2.6)+EYE(28,38,3)+EYE(36,38,3);
  s+=`<path d="M22 54 C22 46 34 44 42 48 L44 64 C36 66 24 64 22 54Z" fill="${c}" ${OL}/>`;
  s+=`<g transform="translate(-2 30) scale(.85)">${CLAW(c,OL)}</g>`+tp('M30 58 C26 60 22 62 20 64',c,4,3,OL);
  return s}

function hotate(o){const c=o.c||'#e7975f',OL=OLs(c);let s='';
  s+=`<path d="M34 80 L30 92 L50 88Z" fill="${dk(c,.12)}" ${OL}/><path d="M66 80 L70 92 L50 88Z" fill="${dk(c,.12)}" ${OL}/>`;
  let d='M50 88';const n=11;
  for(let i=0;i<=n;i++){const a=Math.PI*(1.12-1.24*i/n),x=50+40*Math.cos(a),y=82-42*Math.sin(a)*1.0;d+=(i?' Q':' L')+(i?`${f1(50+44*Math.cos(a+.06))} ${f1(82-46*Math.sin(a+.06))} `:'')+`${f1(x)} ${f1(y)}`}
  s+=`<path d="${d} Z" fill="${c}" ${OL}/>`;
  for(let i=0;i<=n;i++){const a=Math.PI*(1.12-1.24*i/n);s+=ln(`M50 86 L${f1(50+38*Math.cos(a))} ${f1(82-40*Math.sin(a))}`,dk(c,.28),1.4,'opacity=".7"')}
  s+=ln('M22 62 Q50 48 78 62 M30 72 Q50 64 70 72',lt(c,.5),1.4,'opacity=".6"')+HL(40,52,12,5,-20,.35);
  return s}

function rakko(o){const c=o.c||'#7a5a3f',F='#d8c3a5',OL=OLs(c);let s='';
  s+=`<path d="M84 50 C89 43 94 41 97 43 C95 48 92 52 88 55Z" fill="${dk(c,.15)}" ${OL}/>`;
  s+=`<path d="M16 54 C18 44 30 40 44 42 C60 44 76 46 88 52 C92 54 92 59 88 61 C74 65 52 67 34 65 C24 63 16 61 16 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M36 44 C48 42 64 44 76 48 C66 52 50 52 38 50Z" fill="${lt(c,.3)}" opacity=".6"/>`;
  s+=`<ellipse cx="47" cy="42" rx="8" ry="5.5" fill="#f5f0e6" ${OLs('#e7dcc8',1)}/>`+ln('M41 41 Q47 37 53 41 M42 44 Q47 41 52 44','#cbbfa6',1);
  s+=`<ellipse cx="41" cy="44" rx="3.2" ry="2.4" fill="${dk(c,.1)}" ${OL}/><ellipse cx="53" cy="44" rx="3.2" ry="2.4" fill="${dk(c,.1)}" ${OL}/>`;
  s+=`<circle cx="25" cy="44" r="13.5" fill="${c}" ${OL}/><ellipse cx="25" cy="46.5" rx="10" ry="8.6" fill="${F}"/>`;
  s+=`<circle cx="15" cy="34" r="3" fill="${c}"/><circle cx="35" cy="34" r="3" fill="${c}"/>`;
  s+=EYE(20.5,42.5,2.6)+EYE(29.5,42.5,2.6)+`<ellipse cx="25" cy="47.3" rx="2.4" ry="1.7" fill="#2b1d14"/>`+ln('M23 50 q2 1.6 4 0','#2b1d14',1)+ln('M16 48 l-7 -1 M16 50 l-7 2 M34 48 l7 -1 M34 50 l7 2','#fff',.8,'opacity=".8"');
  return s+WATER(60)}

function azarashi(o){const c=o.c||'#b9bdc6',OL=OLs(c);let s='';
  s+=`<path d="M86 62 L99 53 L97 64 L99 76Z" fill="${dk(c,.15)}" ${OL}/>`;
  s+=`<path d="M10 56 C10 43 20 37 31 39 C45 41 62 46 78 52 C86 55 90 59 92 64 C86 67 82 67 78 67 C60 71 36 73 22 70 C14 68 10 63 10 56Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M14 64 C24 70 44 71 62 69 C70 68 78 66 84 65 C70 71 40 74 22 71 C17 69 15 67 14 64Z" fill="${lt(c,.55)}"/>`;
  s+=dots([[36,46],[46,48],[56,51],[66,54],[42,56],[54,58],[72,59],[30,52],[62,62]],dk(c,.45),1.6);
  s+=`<path d="M34 66 C34 74 30 78 25 80 C32 80 39 76 41 68Z" fill="${dk(c,.12)}" ${OL}/>`;
  s+=`<circle cx="19" cy="49" r="3.9" fill="#111827"/><circle cx="20.2" cy="47.8" r="1.4" fill="#fff"/><circle cx="29" cy="48" r="3.4" fill="#111827"/><circle cx="30" cy="47" r="1.2" fill="#fff"/>`;
  s+=`<ellipse cx="13" cy="55.5" rx="2.4" ry="1.7" fill="#1f2937"/>`+ln('M13 57 q2 2 5 1',dk(c,.5),1)+ln('M15 57 l-8 1 M15 59 l-7 4 M19 57 l6 3','#f8fafc',.7)+HL(36,43,14,3.5,-6,.4)+CHEEK(24,55,2.8);
  return s}

function pengin(o){const K='#232a36',W='#ffffff',OL=OLs('#475569',1.1);let s='';
  s+=`<ellipse cx="42" cy="91" rx="7" ry="3" fill="#f2a6a6"/><ellipse cx="58" cy="91" rx="7" ry="3" fill="#f2a6a6"/>`;
  s+=`<path d="M29 46 C20 56 18 68 22 75 C27 67 31 58 33 51Z" fill="${K}" ${OL}/><path d="M71 46 C80 56 82 68 78 75 C73 67 69 58 67 51Z" fill="${K}" ${OL}/>`;
  s+=`<path d="M50 9 C66 9 73 25 73 45 C73 70 66 88 50 90 C34 88 27 70 27 45 C27 25 34 9 50 9Z" fill="${K}" ${OL}/>`;
  s+=`<path d="M50 38 C61 40 65 52 65 64 C65 79 58 87 50 87 C42 87 35 79 35 64 C35 52 39 40 50 38Z" fill="${W}"/>`;
  s+=`<path d="M36 56 C39 45 61 45 64 56 L61.5 57 C58 50 42 50 38.5 57Z" fill="${K}"/>`+dots([[44,58],[56,62],[48,66]],K,1.2);
  s+=tp('M38 18 C33 27 35 35 46 38',W,3.2,2)+tp('M62 18 C67 27 65 35 54 38',W,3.2,2);
  s+=`<ellipse cx="50" cy="28" rx="4.4" ry="2.8" fill="#f5a3a3"/><path d="M46.5 27.5 L50 36 L53.5 27.5Z" fill="${K}" stroke="#475569" stroke-width=".6"/>`;
  s+=EYE(43,22,2.6)+EYE(57,22,2.6)+HL(42,16,6,3,-20,.25);
  return s}

function kaeru(o){const c=o.c||'#58b84a',D=dk(c,.4),OL=OLs(c);let s='';
  for(const [x,m] of[[18,1],[82,-1]])s+=`<ellipse cx="${x}" cy="76" rx="13" ry="9" fill="${dk(c,.06)}" ${OL}/>`+`<path d="M${x-m*4} 83 l${-m*9} 4 l${m*2} 2 l${m*4} -2 l${m*1} 4 l${m*4} -5Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M24 74 C20 60 28 46 40 42 L60 42 C72 46 80 60 76 74 C70 84 30 84 24 74Z" fill="${c}" ${OL}/>`;
  s+=`<ellipse cx="50" cy="71" rx="17" ry="10" fill="#effad8"/>`;
  for(const x of[34,66])s+=tp(`M${x} 64 C${x+(x<50?-2:2)} 72 ${x+(x<50?-4:4)} 78 ${x+(x<50?-6:6)} 84`,c,5,3.4,OL)+dots([[x+(x<50?-9:9),86],[x+(x<50?-5:5),88],[x+(x<50?-1:1),87]],dk(c,.1),2);
  s+=`<path d="M19 47 C19 33 33 27 50 27 C67 27 81 33 81 47 C81 57 67 61 50 61 C33 61 19 57 19 47Z" fill="${c}" ${OL}/>`;
  s+=`<circle cx="34" cy="29" r="9.5" fill="${c}" ${OL}/><circle cx="66" cy="29" r="9.5" fill="${c}" ${OL}/>`+EYE(34,28.5,6)+EYE(66,28.5,6);
  s+=tp('M20 44 C24 40 27 38 26 36',dk(c,.35),2.4,1)+tp('M80 44 C76 40 73 38 74 36',dk(c,.35),2.4,1);
  s+=ln('M30 49 Q50 59 70 49',D,1.8)+CHEEK(27,52)+CHEEK(73,52)+HL(44,34,10,3,-8,.35)+`<circle cx="46" cy="42" r="1" fill="${D}"/><circle cx="54" cy="42" r="1" fill="${D}"/>`;
  return s}

function otama(o){const c=o.c||'#463f39';let s='';
  s+=`<path d="${taper(segsOf('M48 50 C60 44 72 57 84 49 C90 45 95 47 99 44')[0],t=>Math.max(1,16*(1-t)))}" fill="#a59b92" opacity=".75"/>`;
  s+=`<path d="${taper(segsOf('M48 50 C60 44 72 57 84 49 C90 45 95 47 99 44')[0],t=>Math.max(.6,6*(1-t)))}" fill="${c}"/>`;
  s+=tp('M46 60 C48 66 46 70 44 72',c,2.6,1.4)+`<ellipse cx="43.5" cy="72.5" rx="2.4" ry="1.4" fill="${c}"/>`;
  s+=`<ellipse cx="32" cy="50" rx="20" ry="15" fill="${c}" ${OLs(c)}/>`+HL(28,42,9,3.5,-12,.3)+`<ellipse cx="32" cy="56" rx="13" ry="6" fill="${lt(c,.2)}" opacity=".6"/>`;
  s+=EYE(22,46,3.6)+ln('M13.6 53 q2.5 1.6 5 0',lt(c,.5),1.2);
  return s}

function zarigani(o){const c=o.c||'#c8352b',K=dk(c,.12),OL=OLs(c,1.1);let s='';
  s+=tp('M46 32 C40 20 30 10 16 6',K,1.6,.5)+tp('M54 32 C60 20 70 10 84 6',K,1.6,.5);
  const side=`${['M42 50 C34 50 28 54 24 60','M42 55 C34 57 30 62 27 68','M43 60 C37 63 34 68 32 74'].map(d=>tp(d,K,3.4,1.4,OL)).join('')}${tp('M42 42 C34 38 28 34 26 28',c,6,5,OL)}<g transform="translate(6 -2) scale(.95)">${CLAW(c,OL)}</g>`;
  s+=side+mir(side);
  s+=`<path d="M41 86 Q50 99 59 86 L56 82 L44 82Z" fill="${K}" ${OL}/>`+ln('M46 85 L44 94 M50 85 V97 M54 85 L56 94',dk(c,.4),.8);
  for(let i=0;i<5;i++){const y=60+i*5,w=11-i*.8;s+=`<rect x="${f1(50-w)}" y="${y}" width="${f1(2*w)}" height="6.4" rx="3" fill="${i%2?c:dk(c,.05)}" ${OL}/>`}
  s+=`<path d="M50 28 C60 30 63 40 62 50 C61 58 56 62 50 62 C44 62 39 58 38 50 C37 40 40 30 50 28Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M47 30 L50 23 L53 30Z" fill="${c}" ${OL}/>`+HL(46,42,4,10,0,.35)+dots([[45,50],[55,50],[50,55]],lt(c,.35),1.2);
  s+=EYE(44.5,33,2.8)+EYE(55.5,33,2.8);
  return s}

function kaba(o){const c=o.c||'#9b8aa0',P2='#f4a9b8',OL=OLs(c);let s='';
    s+=`<ellipse cx="31" cy="25" rx="5.5" ry="4.5" fill="${c}" ${OL}/><ellipse cx="31" cy="25" rx="2.6" ry="2" fill="${P2}"/><ellipse cx="69" cy="25" rx="5.5" ry="4.5" fill="${c}" ${OL}/><ellipse cx="69" cy="25" rx="2.6" ry="2" fill="${P2}"/>`;
  s+=`<path d="M24 48 C22 34 32 25 45 25 L55 25 C68 25 78 34 76 48 C83 54 85 64 80 72 C72 81 28 81 20 72 C15 64 17 54 24 48Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M22 56 C30 50 70 50 78 56 C80 66 76 74 68 76 C56 78 44 78 32 76 C24 74 20 66 22 56Z" fill="${lt(c,.2)}"/>`;
  s+=`<circle cx="38" cy="37" r="6.8" fill="${c}" ${OL}/><circle cx="62" cy="37" r="6.8" fill="${c}" ${OL}/>`+EYE(38,37,3.8)+EYE(62,37,3.8);
  s+=`<ellipse cx="40" cy="60" rx="3.4" ry="2.4" fill="${dk(c,.45)}"/><ellipse cx="60" cy="60" rx="3.4" ry="2.4" fill="${dk(c,.45)}"/>`;
  s+=ln('M30 70 Q50 77 70 70',dk(c,.45),1.6)+CHEEK(26,63,3.6)+CHEEK(74,63,3.6)+HL(44,30,9,3,-6,.3);
  return s+WATER(74)}

function wani(o){const c=o.c||'#587a37',B='#c7cf8d',OL=OLs(c);let s='';
  for(const x of[36,66])s+=`<path d="M${x} 61 L${x-4} 73 L${x+6} 73 L${x+7} 61Z" fill="${dk(c,.1)}" ${OL}/>`+ln(`M${x-4} 73 l-2 2 M${x} 73 l-1 3 M${x+4} 73 l0 3`,dk(c,.2),1.4);
  s+=`<path d="M4 54 L30 50 C40 44 52 44 62 46 C74 48 84 52 92 58 C96 60 99 62 99 64 C92 64 84 62 76 62 C64 64 48 66 36 64 L30 62 L4 60 C2 58 2 56 4 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M6 58.5 L30 59 C42 63 58 63 72 61 C64 64 48 66 36 64 L30 62 L4 60Z" fill="${B}"/>`;
  for(let x=8;x<28;x+=4)s+=FANG(x,57.2,x%8?2.4:3.2);
  for(let x=36;x<=88;x+=6.5)s+=`<path d="M${f1(x-2.4)} ${f1(46+(x-36)*.17)} L${f1(x)} ${f1(42+(x-36)*.18)} L${f1(x+2.4)} ${f1(46.6+(x-36)*.17)}Z" fill="${dk(c,.15)}"/>`;
  s+=`<ellipse cx="30" cy="47" rx="5.5" ry="4" fill="${c}" ${OL}/>`+EYE(30,46.6,2.8,'#a16207')+`<ellipse cx="5" cy="53.6" rx="2" ry="1.3" fill="${dk(c,.3)}"/>`+HL(50,48,14,2.4,-4,.3);
  return s}

function kingyo(o){const c=o.c||'#f2622e',OL=OLs(c,1.1);let s='';
  s+=`<path d="M62 48 C72 30 88 22 98 26 C94 38 88 46 80 52 C88 56 96 66 98 80 C86 82 72 72 62 56Z" fill="${dk(c,.05)}" opacity=".9" ${OL}/>`;
  s+=ln('M64 50 C74 40 84 32 94 28 M64 52 C76 48 86 48 92 46 M64 54 C76 58 86 66 94 76 M64 53 C74 56 84 58 90 60',dk(c,.3),.8,'opacity=".6"');
  s+=`<path d="M30 25 C36 15 50 13 56 24Z" fill="${c}" ${OL}/><path d="M40 70 C40 80 46 86 54 86 C52 80 52 74 54 68Z" fill="${c}" opacity=".9" ${OL}/>`;
  s+=`<path d="M12 54 C12 40 22 28 40 24 C54 22 64 36 66 52 C64 66 52 74 38 74 C24 74 12 66 12 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M14 60 C20 68 30 72 40 72 C50 72 58 68 62 62 C56 70 48 74 38 74 C26 74 17 69 14 60Z" fill="#fff4e6"/>`;
  s+=`<path d="M32 56 C36 50 44 50 46 54 C42 59 37 60 32 56Z" fill="${lt(c,.25)}" ${OL}/>`;
  for(let y=36;y<66;y+=6)for(let x=30+(y%12?3:0);x<60;x+=6)s+=ln(`M${x-3} ${y} q3 3 6 0`,dk(c,.3),.6,'opacity=".35"');
  s+=HL(36,32,12,4,-14,.4)+EYE(23,47,4.6)+`<circle cx="12.4" cy="54" r="1.8" fill="${dk(c,.4)}"/>`;
  return s}

function namazu(o){const c=o.c||'#5c6046',OL=OLs(c);let s='';
  s+=`<path d="M44 66 C56 72 74 70 88 63 L88 68 C74 76 56 78 44 72Z" fill="${lt(c,.15)}" ${OL}/>`;
  s+=`<path d="M32 41 C36 35 42 35 44 41Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="M6 56 C6 46 16 40 30 40 C46 40 66 44 82 50 C90 52 96 56 99 58 C96 62 90 64 82 64 C64 70 42 72 26 70 C14 68 6 64 6 56Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M8 60 C16 66 30 68 46 67 C60 66 74 63 84 61 C70 69 44 72 26 70 C16 69 10 65 8 60Z" fill="${lt(c,.55)}"/>`;
  s+=dots([[34,46],[44,47],[56,49],[66,52],[40,53],[52,54],[74,55]],dk(c,.3),1.4);
  s+=tp('M9 55 C0 47 2 34 11 28',dk(c,.2),2,.6)+tp('M11 62 C5 70 7 80 13 85',dk(c,.2),2,.6)+tp('M16 64 C14 70 15 74 18 77',dk(c,.2),1.4,.5)+tp('M20 64 C20 69 22 72 25 74',dk(c,.2),1.4,.5);
  s+=ln('M6 57 Q14 60.5 22 58.5',dk(c,.5),1.3)+EYE(20,49,2.8)+HL(40,44,16,3,-4,.3);
  return s}

function koi(o){const W='#fbf7f0',R='#e2412f',OL=OLs('#e7dccb',1.1);let s='';
  const B='M8 52 C10 40 26 32 46 32 C62 32 74 40 80 48 L84 46 C88 40 94 36 99 34 C97 44 95 50 94 54 C95 58 97 64 99 74 C94 72 88 66 84 60 L80 58 C74 66 62 72 46 72 C26 72 10 64 8 52Z';
  s+=`<path d="M36 33 C40 24 54 22 62 34Z" fill="${W}" ${OL}/><path d="M28 68 C26 76 30 80 36 82 C36 76 38 72 40 70Z" fill="${W}" ${OL}/>`;
  s+=`<clipPath id="cpKoi"><path d="${B}"/></clipPath><path d="${B}" fill="${W}"/>`;
  s+=`<g clip-path="url(#cpKoi)"><path d="M14 40 C22 30 36 32 40 40 C36 48 22 50 14 40Z" fill="${R}"/><path d="M44 34 C54 30 66 36 70 44 C64 54 50 54 44 46Z" fill="${R}"/><path d="M62 58 C70 54 80 56 84 62 C78 68 68 70 62 58Z" fill="${R}"/></g>`;
  s+=`<path d="${B}" fill="none" ${OL}/>`;
  for(let y=40;y<66;y+=6)for(let x=30+(y%12?3:0);x<76;x+=6)s+=ln(`M${x-3} ${y} q3 3 6 0`,'#c9b8a4',.6,'opacity=".45"');
  s+=`<path d="M34 56 C38 50 46 50 48 54 C44 59 39 60 34 56Z" fill="${W}" ${OL}/>`;
  s+=tp('M9 55 C6 58 5 62 6 65','#d6c2a8',1.6,.6)+tp('M12 57 C11 60 11 63 12 65','#d6c2a8',1.2,.5);
  s+=HL(40,38,14,3.5,-6,.5)+EYE(19,47,3.6);
  return s}

function tanishi(o){const c=o.c||'#4f5c3a',F='#8b8378',OL=OLs(c);let s='';
  s+=tp('M24 72 C18 64 14 60 9 57',F,2.6,1.2)+tp('M28 72 C24 64 22 58 20 54',F,2.2,1);
  s+=`<path d="M16 76 C18 69 40 67 62 70 C74 72 84 76 82 81 C62 84 30 84 16 80Z" fill="${F}" ${OLs(F)}/>`+EYE(22,70,2);
  s+=`<path d="M38 72 C28 66 28 50 36 38 C42 28 52 16 58 8 C60 18 66 28 72 38 C80 52 77 68 64 73 C55 76 46 76 38 72Z" fill="${c}" ${OL}/>`;
  s+=ln('M40 40 Q56 48 70 38 M35 54 Q56 64 76 52 M47 25 Q57 30 64 24',dk(c,.45),1.6)+ln('M32 62 Q50 70 74 64',lt(c,.3),1.4,'opacity=".6"')+HL(48,46,5,12,-20,.3);
  return s}
function shijimi(o){const c=o.c||'#2d2925';let s='';
  const one=(x,y,sc,r)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${sc})"><path d="M-30 12 C-28 -8 -14 -18 0 -18 C14 -18 28 -8 30 12 C20 20 -20 20 -30 12Z" fill="${c}" ${OLs('#6b625a')}/>${ln('M-24 8 Q0 -12 24 8 M-26 12 Q0 -4 26 12 M-18 2 Q0 -16 18 2','#6b625a',1.2,'opacity=".8"')}${HL(-8,-6,10,3.5,-20,.4)}</g>`;
  return s+one(36,58,.85,-12)+one(64,50,1,10)}
function hamaguri(o){const c=o.c||'#e7d6bb',OL=OLs(c);let s='';
  s+=`<path d="M14 66 C14 48 34 26 50 24 C66 26 86 48 86 66 C70 77 30 77 14 66Z" fill="${c}" ${OL}/>`;
  s+=ln('M22 62 Q50 40 78 62 M30 58 Q50 40 70 58 M18 66 Q50 48 82 66',dk(c,.2),1,'opacity=".6"');
  s+=ln('M34 40 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 M30 52 l5 6 l5 -6 l5 6 l5 -6 l5 6 l5 -6 l5 6','#9a6a3a',1.6,'opacity=".75"');
  s+=HL(42,38,10,4,-24,.45)+`<path d="M46 26 Q50 20 54 26" fill="none" stroke="${dk(c,.35)}" stroke-width="1.6"/>`;
  return s}
function sazae(o){const c=o.c||'#6e5f44',OL=OLs(c);let s='';
  for(const [x,y,a] of[[34,36,-40],[46,28,-20],[60,24,0],[74,30,20],[84,42,40],[26,52,-70],[88,58,70]])s+=`<path d="M${x-4} ${y+4} L${f1(x+9*Math.sin(a*Math.PI/180))} ${f1(y-9*Math.cos(a*Math.PI/180))} L${x+4} ${y+4}Z" fill="${dk(c,.1)}" ${OL}/>`;
  s+=`<path d="M30 76 C20 62 26 44 40 34 C48 28 56 26 62 22 C66 30 74 34 80 40 C90 52 86 72 72 80 C60 86 40 84 30 76Z" fill="${c}" ${OL}/>`;
  s+=ln('M30 54 Q56 44 86 56 M34 66 Q58 58 84 70 M44 34 Q60 32 76 38',dk(c,.4),1.6)+HL(50,44,14,4,-10,.3);
  s+=`<ellipse cx="38" cy="74" rx="14" ry="10" fill="#efe6d2" ${OLs('#efe6d2')}/>`+ln('M38 74 m-7 0 a7 5 0 1 1 7 5 a4 3 0 1 1 -3 -3','#b9a67e',1.4);
  return s}
function imori(o){const c=o.c||'#2b2622',R='#ea4b2d',OL=OLs('#57534e');let s='';
  for(const [x,y,d] of[[26,60,-1],[34,58,1],[62,59,-1],[70,57,1]])s+=tp(`M${x} ${y} l${d*4} 10`,c,3.4,2.4,OL)+dots([[x+d*4-2,y+11],[x+d*4+1,y+12],[x+d*4+4,y+11]],c,1.3);
  s+=`<path d="M8 54 C10 46 20 44 30 46 C44 48 56 50 68 52 C80 54 90 50 99 43 C94 54 84 60 70 60 C56 62 40 64 26 62 C16 62 8 60 8 54Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M11 58 C22 62 44 62 66 58.5 C58 62.5 40 64.5 26 62.5 C18 62.5 13 61 11 58Z" fill="${R}"/>`+dots([[28,61],[40,61.5],[52,60.5]],'#1f1a17',1);
  s+=EYE(17,49.5,2.6,'#ca8a04')+ln('M8.6 55.5 q4 1.6 9 .6','#57534e',1)+HL(36,49,12,2.4,-3,.3);
  return s}
function sanshou(o){const c=o.c||'#6e5a40',OL=OLs(c);let s='';
  for(const [x,y] of[[26,64],[64,62]])s+=`<path d="M${x} ${y} L${x-3} ${y+9} L${x+8} ${y+9} L${x+8} ${y}Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="M6 58 C6 46 18 40 32 42 C46 44 60 46 72 50 C84 54 92 52 99 46 C96 58 86 64 72 64 C58 68 40 70 24 68 C12 66 6 64 6 58Z" fill="${c}" ${OL}/>`;
  s+=dots([[24,48],[34,47],[46,50],[58,52],[70,55],[40,56],[54,59],[30,58],[82,56]],dk(c,.4),2)+dots([[28,52],[50,54],[64,58]],lt(c,.3),1.6);
  s+=ln('M20 63 Q24 60 28 63 T36 63 T44 64 T52 63 T60 62',dk(c,.35),1.2)+ln('M6 59 Q14 62 24 60',dk(c,.5),1.3)+EYE(17,49,1.9,'#57534e')+HL(36,46,14,2.4,-4,.3);
  return s}
function suppon(o){const c=o.c||'#7c8048',OL=OLs(c);let s='';
  for(const [x,y,r] of[[40,28,-40],[40,76,40],[78,30,40],[78,74,-40]])s+=`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" transform="rotate(${r} ${x} ${y})" fill="${dk(c,.05)}" ${OL}/>`+dots([[x+(r<0?-5:-5),y+(y<50?-4:4)],[x,y+(y<50?-5:5)],[x+5,y+(y<50?-4:4)]],'#f5f5f4',1);
  s+=`<path d="M84 52 L95 51 L84 55Z" fill="${c}" ${OL}/>`;
  s+=tp('M34 52 C26 52 20 51 14 51',c,11,8,OL)+`<ellipse cx="13" cy="51" rx="7.5" ry="6" fill="${c}" ${OL}/><path d="M6 49 L1 51 L6 53Z" fill="${dk(c,.1)}" ${OL}/>`+EYE(11,47,1.9)+EYE(11,55,1.9);
  s+=`<ellipse cx="58" cy="52" rx="28" ry="24" fill="${lt(c,.2)}" ${OL}/><ellipse cx="58" cy="52" rx="22" ry="19" fill="${c}"/>`+dots([[50,44],[62,40],[66,54],[54,58],[70,46],[46,54]],dk(c,.3),1.6)+HL(52,40,12,4,-14,.3);
  return s}
function amenbo(o){const c=o.c||'#3b2f25';let s='';
  for(const [x,y] of[[10,14],[90,14],[8,92],[92,92],[30,30],[70,30]])s+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="none" stroke="#bae6fd" stroke-width="1.2" opacity=".9"/>`;
  s+=ln('M47 40 L30 30 M53 40 L70 30',c,1.8)+ln('M47 50 L26 30 L10 14 M53 50 L74 30 L90 14',c,1.6)+ln('M48 60 L28 76 L8 92 M52 60 L72 76 L92 92',c,1.6);
  s+=`<ellipse cx="50" cy="52" rx="4.6" ry="17" fill="${c}" ${OLs(c)}/><ellipse cx="50" cy="32" rx="3.4" ry="4.4" fill="${c}"/>`+ln('M48 29 L42 18 M52 29 L58 18',c,1.2)+`<circle cx="47.2" cy="31" r="1.3" fill="#e5e7eb"/><circle cx="52.8" cy="31" r="1.3" fill="#e5e7eb"/>`+HL(49,48,1.6,9,0,.35);
  return s}
function gengo(o){const c=o.c||'#20352a',Y='#e9c64a',OL=OLs(c);let s='';
  s+=tp('M38 64 C26 70 18 78 12 88',c,3.6,2.4,OL)+tp('M62 64 C74 70 82 78 88 88',c,3.6,2.4,OL)+ln('M14 84 l-3 -3 M17 81 l-3 -3 M86 84 l3 -3 M83 81 l3 -3','#b6a36a',1);
  s+=ln('M38 46 L24 40 L18 46 M62 46 L76 40 L82 46 M40 36 L30 26 M60 36 L70 26',c,2);
  s+=`<path d="M50 30 C66 30 72 46 72 62 C72 78 62 88 50 88 C38 88 28 78 28 62 C28 46 34 30 50 30Z" fill="${Y}" ${OL}/><path d="M50 33 C63 33 68 47 68 62 C68 76 60 84 50 84 C40 84 32 76 32 62 C32 47 37 33 50 33Z" fill="${c}"/>`;
  s+=ln('M50 40 V84',lt(c,.2),1.2)+`<path d="M38 30 C38 20 62 20 62 30 C62 34 38 34 38 30Z" fill="${c}" stroke="${Y}" stroke-width="2"/>`+`<ellipse cx="41" cy="26" rx="3" ry="2.4" fill="#4b5563"/><ellipse cx="59" cy="26" rx="3" ry="2.4" fill="#4b5563"/>`+HL(42,54,4,14,-6,.3);
  return s}
function tagame(o){const c=o.c||'#7a5c3a',OL=OLs(c);let s='';
  s+=tp('M44 72 C36 80 30 86 22 92',c,3,2,OL)+tp('M56 72 C64 80 70 86 78 92',c,3,2,OL)+tp('M44 58 C34 60 26 64 18 70',c,3,2,OL)+tp('M56 58 C66 60 74 64 82 70',c,3,2,OL);
  s+=tp('M43 38 C30 34 24 26 26 14 C27 10 31 10 32 14',c,6,4,OL)+tp('M57 38 C70 34 76 26 74 14 C73 10 69 10 68 14',c,6,4,OL);
  s+=`<path d="M50 28 C60 30 66 44 66 62 C66 78 58 90 50 92 C42 90 34 78 34 62 C34 44 40 30 50 28Z" fill="${c}" ${OL}/>`+tp('M50 90 L50 99',dk(c,.2),2,1.4);
  s+=ln('M50 46 V88 M38 52 Q50 58 62 52 M37 66 Q50 72 63 66',dk(c,.4),1.2)+`<path d="M44 30 L50 20 L56 30Z" fill="${c}" ${OL}/><ellipse cx="44.5" cy="29" rx="2.6" ry="3" fill="#3f3a36"/><ellipse cx="55.5" cy="29" rx="2.6" ry="3" fill="#3f3a36"/>`+HL(44,50,4,12,-6,.3);
  return s}
function kawauso(o){const c=o.c||'#7a5636',F='#dccab0',OL=OLs(c);let s='';
  for(const x of[30,40,64,74])s+=`<path d="M${x} 60 L${x-1} 72 L${x+6} 72 L${x+6} 60Z" fill="${dk(c,.12)}" ${OL}/>`;
  s+=tp('M78 56 C86 58 92 62 98 70',c,10,2,OL);
  s+=`<path d="M22 50 C24 42 34 40 44 42 C56 44 70 44 78 48 C86 52 86 62 78 64 C66 66 50 66 38 64 C28 62 20 58 22 50Z" fill="${c}" ${OL}/>`;
  s+=`<circle cx="22" cy="44" r="11" fill="${c}" ${OL}/><ellipse cx="20" cy="49" rx="9" ry="6.5" fill="${F}"/><path d="M24 54 C32 56 38 58 44 60 C36 62 28 60 24 54Z" fill="${F}"/>`;
  s+=`<circle cx="27" cy="34" r="3" fill="${c}" ${OL}/>`+EYE(18.5,41.5,2.4)+`<ellipse cx="12" cy="46" rx="2.4" ry="1.8" fill="#2b1d14"/>`+ln('M15 49 l-8 0 M15 51 l-7 3','#fff',.7,'opacity=".8"')+HL(46,45,14,2.6,-4,.3);
  return s}
function ottosei(o){const c=o.c||'#4a3a2e',OL=OLs(c);let s='';
  s+=`<path d="M58 84 L72 90 L76 84 L64 80Z" fill="${dk(c,.15)}" ${OL}/>`;
  s+=`<path d="M38 40 C34 54 32 70 34 84 C46 90 62 88 68 82 C70 70 62 54 54 40Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M40 64 C36 74 28 82 20 86 C30 88 40 84 46 74Z" fill="${dk(c,.15)}" ${OL}/>`;
  s+=`<path d="M36 44 C32 36 32 26 40 20 C46 16 56 18 58 26 C60 34 56 42 54 46Z" fill="${c}" ${OL}/><path d="M38 26 C32 26 24 28 22 32 C26 36 32 36 38 34Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M53 22 l4 -5 l1 6Z" fill="${dk(c,.2)}"/>`+EYE(42,25,2.8)+`<ellipse cx="23" cy="31" rx="2" ry="1.5" fill="#111"/>`+ln('M26 34 l-7 2 M27 35 l-6 5','#e5e7eb',.7)+HL(48,52,4,12,-10,.25);
  return s}
function jinbe(o){const c=o.c||'#3b5778',OL=OLs(c);let s='';
  s+=`<path d="M52 41 C54 32 58 26 64 24 C63 32 63 38 66 43Z" fill="${dk(c,.05)}" ${OL}/>`;
  s+=`<path d="M4 50 C4 42 12 38 24 38 C44 38 66 42 80 48 C86 40 92 30 97 22 C96 36 94 46 90 54 C93 60 96 68 97 76 C91 72 86 66 82 62 C66 68 40 70 22 66 C10 64 4 58 4 50Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M6 56 C14 64 34 66 54 64 C64 63 74 62 82 61 C66 68 40 70 22 66 C12 64 7 60 6 56Z" fill="#e8eef5"/>`;
  const sp=[];for(let x=24;x<80;x+=7)for(let y=42;y<60;y+=5.5){const yy=y+(x-24)*.06;if(yy<62-(x-24)*.02)sp.push([x+((y/5.5|0)%2)*3.5,yy])}
  s+=dots(sp,'#f1f5f9',1.4)+ln('M30 40 V58 M44 41 V60 M58 43 V61 M70 46 V60',lt(c,.5),.8,'opacity=".6"');
  s+=`<path d="M32 62 C30 72 26 78 20 82 C30 80 38 74 42 64Z" fill="${dk(c,.08)}" ${OL}/>`+ln('M4 52 Q10 55.5 18 54.5',dk(c,.5),1.8)+EYE(18,47,2.4)+HL(40,42,16,2.6,-4,.3);
  return s}
function shumoku(o){const c=o.c||'#8a97a5',OL=OLs(c);let s='';
  s+=`<path d="M50 82 C46 88 40 93 34 96 C42 97 48 94 50 90 C52 94 58 97 66 96 C60 93 54 88 50 82Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="M45 44 C36 50 28 58 24 64 C34 62 42 57 47 52Z" fill="${dk(c,.08)}" ${OL}/><path d="M55 44 C64 50 72 58 76 64 C66 62 58 57 53 52Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="${taper(segsOf('M50 26 C50 50 50 70 50 86')[0],t=>t<.2?14+20*t:Math.max(3,18*(1-(t-.2)/.8)))}" fill="${c}" ${OL}/>`;
  s+=`<path d="M8 22 C8 15 20 15 34 17 C42 18 46 15 50 15 C54 15 58 18 66 17 C80 15 92 15 92 22 C92 28 82 30 70 30 C62 30 56 31 54 35 L46 35 C44 31 38 30 30 30 C18 30 8 28 8 22Z" fill="${c}" ${OL}/>`;
  s+=ln('M50 50 V70',dk(c,.3),1.4)+EYE(11,22,2.8)+EYE(89,22,2.8)+HL(40,20,10,2.4,-2,.35);
  return s}
function manbou(o){const c=o.c||'#9db0c2',OL=OLs(c);let s='';
  s+=`<path d="M57 23 C59 11 65 3 72 1 C74 11 72 21 70 27Z" fill="${dk(c,.1)}" ${OL}/><path d="M57 77 C59 89 65 97 72 99 C74 89 72 79 70 73Z" fill="${dk(c,.1)}" ${OL}/>`;
  s+=`<path d="M76 30 C83 30 88 34 86 40 C90 44 90 50 87 54 C90 58 89 64 85 66 C87 70 82 74 76 72Z" fill="${dk(c,.08)}" ${OL}/>`;
  s+=`<path d="M14 50 C14 30 32 18 54 18 C70 18 79 32 80 50 C79 68 70 82 54 82 C32 82 14 70 14 50Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M16 58 C22 72 38 80 54 80 C66 80 74 72 78 62 C70 70 60 74 50 74 C36 74 24 68 16 58Z" fill="${lt(c,.55)}"/>`+dots([[40,30],[54,28],[64,36],[46,40],[60,46],[36,44]],lt(c,.45),1.6);
  s+=`<path d="M40 48 C44 43 50 43 52 47 C48 51 44 52 40 48Z" fill="${dk(c,.1)}" ${OL}/>`+HL(36,30,12,4,-24,.35)+EYE(26,43,4.2)+`<ellipse cx="14.6" cy="51" rx="2.4" ry="2.8" fill="${dk(c,.3)}"/>`;
  return s}
function hagi(o){const c=o.c||'#2563eb',K='#0f172a',Y='#facc15',OL=OLs(c);let s='';
  s+=`<path d="M78 50 C84 40 92 38 96 40 C93 48 93 54 96 62 C92 64 84 60 78 52Z" fill="${Y}" ${OLs(Y)}/>`;
  s+=`<path d="M18 36 C30 24 60 22 76 42 L72 44 C60 30 32 30 20 40Z" fill="${c}" stroke="${K}" stroke-width="1.4"/><path d="M22 66 C34 76 60 76 74 58 L70 56 C60 70 36 70 24 62Z" fill="${c}" stroke="${K}" stroke-width="1.4"/>`;
  s+=`<path d="M10 52 C12 36 28 27 46 27 C64 27 76 38 80 50 C76 62 64 73 46 73 C28 73 12 66 10 52Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M24 40 C40 31 62 33 75 46 C69 50 61 46 53 46 C61 52 65 60 61 64 C53 56 41 50 29 48 C24 46 22 44 24 40Z" fill="${K}"/>`;
  s+=`<path d="M34 56 C38 50 46 50 48 54 C44 59 39 60 34 56Z" fill="${Y}" stroke="${K}" stroke-width="1"/>`+HL(30,58,10,3,-6,.25)+EYE(18,46,3.8);
  return s}
function hirame(o){const c=o.c||'#8a7350',OL=OLs(c);let s='';
  s+=`<path d="M84 50 C88 42 94 40 98 42 C96 48 96 52 98 58 C94 60 88 58 84 52Z" fill="${dk(c,.1)}" ${OL}/>`;
  s+=`<path d="M18 40 C30 18 64 14 84 44 L84 56 C64 86 30 82 18 60Z" fill="${lt(c,.12)}" ${OL}/>`+ln('M26 30 l-1 -4 M36 24 l0 -4 M48 21 l1 -4 M60 22 l2 -4 M72 28 l3 -3 M26 70 l-1 4 M36 76 l0 4 M48 79 l1 4 M60 78 l2 4 M72 72 l3 3',dk(c,.3),.8);
  s+=`<path d="M10 50 C14 33 36 25 56 27 C72 29 84 40 86 50 C84 60 72 71 56 73 C36 75 14 67 10 50Z" fill="${c}" ${OL}/>`;
  s+=dots([[40,40],[54,36],[66,44],[46,54],[60,58],[34,58],[72,54]],dk(c,.3),2.2)+dots([[48,46],[62,50],[38,48]],lt(c,.35),1.6);
  s+=EYE(22,40,3.2)+EYE(30,45,3.2)+ln('M10 52 Q15 56 21 54',dk(c,.5),1.3)+HL(44,34,14,3,-6,.3);
  return s}
function chinanago(o){const c='#f5f1e6',K='#1f2937';let s=SAND(80);
  const eel=(d,hx,hy,m)=>{let t=tp(d,c,7,6.2,OLs('#d6d0c0'));t+=along(d,[.2,.35,.5,.65,.8]).map(([x,y])=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="1" fill="${K}"/>`).join('');
    return t+`<circle cx="${hx}" cy="${hy}" r="4.6" fill="${c}"/>`+EYE(hx+m*1.5,hy-1,2.2)};
  s+=eel('M28 86 C28 70 24 58 30 48 C33 43 38 42 40 44',41,45,1)+eel('M54 86 C54 66 58 52 52 40 C50 36 46 34 43 35',42,35.5,-1)+eel('M76 86 C76 72 74 62 80 54 C83 50 88 50 90 52',90.5,53,1);
  return s+`<ellipse cx="28" cy="86" rx="5" ry="1.8" fill="#a08a5a"/><ellipse cx="54" cy="86" rx="5" ry="1.8" fill="#a08a5a"/><ellipse cx="76" cy="86" rx="5" ry="1.8" fill="#a08a5a"/>`}
function isogin(o){const c=o.c||'#d8263c',OL=OLs(c);let s=`<path d="M10 92 C16 80 30 78 50 80 C70 78 86 80 90 92Z" fill="#78716c"/>`;
  for(let i=0;i<=20;i++){const a=Math.PI*(1.05+.9*i/20),x=50+22*Math.cos(a),y=52+9*Math.sin(a),X=50+38*Math.cos(a),Y=46+30*Math.sin(a);s+=tp(`M${f1(x)} ${f1(y)} Q${f1((x+X)/2+(i%2?3:-3))} ${f1((y+Y)/2)} ${f1(X)} ${f1(Y)}`,lt(c,.35),4.2,1.6,OLs(c,.6))}
  s+=`<path d="M26 54 C26 70 30 82 34 84 L66 84 C70 82 74 70 74 54Z" fill="${c}" ${OL}/><ellipse cx="50" cy="54" rx="24" ry="8" fill="${dk(c,.15)}" ${OL}/><ellipse cx="50" cy="54" rx="6" ry="2.6" fill="${dk(c,.4)}"/>`;
  return s+HL(38,66,4,10,-6,.35)}
function jugon(o){const c=o.c||'#8f8a86',OL=OLs(c);let s='';
  s+=`<path d="M6 52 C6 42 14 36 26 38 C42 40 62 44 76 50 C82 46 90 40 98 38 C96 46 92 52 88 56 C92 60 96 66 98 74 C90 72 84 66 78 62 C62 68 40 70 24 66 C12 64 6 60 6 52Z" fill="${c}" ${OL}/>`;
  s+=`<path d="M10 60 C20 66 40 68 60 64 C68 62 74 60 78 61 C62 68 40 70 24 66 C16 65 12 63 10 60Z" fill="${lt(c,.4)}"/>`;
  s+=`<path d="M5 48 C3 56 6 63 13 63 C15 58 13 53 10 50Z" fill="${lt(c,.2)}" ${OL}/>`+dots([[7,56],[9,59],[11,61],[8,53]],dk(c,.35),.8);
  s+=`<path d="M30 63 C28 71 24 75 20 77 C28 77 34 73 36 65Z" fill="${dk(c,.1)}" ${OL}/>`+EYE(19,46,2.2)+HL(42,44,16,3,-4,.3);
  return s}
function umiushi(o){const c=o.c||'#2b59c3',Y='#facc15',Or='#fb923c',OL=OLs(c);let s='';
  for(let i=0;i<7;i++){const a=-Math.PI*(.15+.7*i/6);s+=tp(`M74 48 Q${f1(74+6*Math.cos(a))} ${f1(48+6*Math.sin(a)-2)} ${f1(74+12*Math.cos(a))} ${f1(48+12*Math.sin(a))}`,Or,2.6,.9)}
  s+=tp('M22 46 C20 40 18 36 16 32',Or,3.2,2)+tp('M30 45 C30 39 30 35 32 31',Or,3.2,2)+dots([[16,32],[32,31]],Or,1.8);
  s+=`<path d="M10 64 C10 52 22 46 40 46 C60 46 80 50 92 60 C94 66 88 70 80 70 L20 70 C14 70 10 68 10 64Z" fill="${c}" ${OL}/>`;
  s+=ln('M14 66 C30 68 60 69 88 64',Y,2.2)+ln('M20 50 C36 47 58 48 76 52',Y,2)+dots([[30,58],[44,60],[58,59],[70,60]],'#e0e7ff',1.2)+HL(40,52,14,2.6,-4,.35);
  return s}
function kabuto(o){const c=o.c||'#6b5a3a',OL=OLs(c);let s='';
  s+=tp('M50 74 L50 98',dk(c,.15),3.6,1,OL);
  s+=`<path d="M24 52 L76 52 L72 60 L76 62 L68 70 L70 72 L60 78 L40 78 L30 72 L32 70 L24 62 L28 60Z" fill="${dk(c,.08)}" ${OL}/>`+ln('M50 54 V78 M38 56 Q40 66 42 76 M62 56 Q60 66 58 76',dk(c,.35),1);
  s+=`<path d="M6 56 C6 34 26 22 50 22 C74 22 94 34 94 56 C88 60 82 56 76 54 L24 54 C18 56 12 60 6 56Z" fill="${c}" ${OL}/>`;
  s+=ln('M50 24 V52 M30 32 Q28 44 32 53 M70 32 Q72 44 68 53',dk(c,.35),1.3)+`<ellipse cx="33" cy="36" rx="3.6" ry="2.2" fill="#2b241a"/><ellipse cx="67" cy="36" rx="3.6" ry="2.2" fill="#2b241a"/>`+HL(38,30,14,4,-10,.3);
  return s}
function hoya(o){const c=o.c||'#e8622e',OL=OLs(c);let s=`<path d="M14 94 C20 84 34 82 50 84 C66 82 80 84 86 94Z" fill="#78716c"/>`;
  s+=`<rect x="34" y="16" width="12" height="16" rx="5" fill="${c}" ${OL}/><rect x="56" y="20" width="12" height="16" rx="5" fill="${c}" ${OL}/>`;
  s+=`<path d="M30 88 C22 72 24 46 36 32 C44 24 58 24 66 32 C78 46 80 72 72 88Z" fill="${c}" ${OL}/>`;
  for(const [x,y] of[[38,40],[50,36],[62,42],[34,54],[46,50],[58,54],[70,58],[40,66],[54,66],[66,72],[36,78],[50,80],[62,84]])s+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${lt(c,.25)}" ${OLs(c,.6)}/>`;
  s+=ln('M37 18 h6 M40 15.5 v5',dk(c,.5),1.6)+ln('M59 22 h6',dk(c,.5),1.6)+HL(42,40,4,10,-10,.3);
  return s}
/* さかなの かたを つかう もの */
const medaka=()=>fish({c:'#d6c38d',slim:1,big:1,smooth:1});
const ginbuna=()=>fish({c:'#9aa5ab'});
const ayu=()=>fish({c:'#9caa7c',slim:1})+`<ellipse cx="25" cy="54" rx="3.6" ry="2.4" fill="#facc15"/>`;
const iwashi=()=>fish({c:'#6f97c4',slim:1,smooth:1})+dots([[26,55],[31,55.4],[36,55.8],[41,56],[46,56],[51,55.8],[56,55.4]],'#1e293b',1.4);
const sanma=()=>fish({c:'#5b7ea8',slim:1,smooth:1,nose:1})+`<path d="M8 53 Q0 52 -2 52 Q0 54 8 55Z" fill="#facc15"/>`;
const maguro=()=>{let s=fish({c:'#2d4370',smooth:1});for(const [x,t,b] of[[63,46.5,61.5],[67,47.6,60.4],[71,48.6,59.4]])s+=`<path d="M${x} ${t+1} l1.8 -3 l1.8 3.2Z M${x} ${b-1} l1.8 3 l1.8 -3.2Z" fill="#facc15"/>`;return s};
const sake=()=>fish({c:'#8ea3b0'})+dots([[40,44],[48,42],[56,44],[62,47],[44,48]],'#334155',1);
const tai=()=>fish({c:'#e45c78',tall:1})+dots([[36,42],[44,38],[52,40],[60,44],[40,50],[50,48],[58,52]],'#7dd3fc',1.4);
const dojou=()=>eel({c:'#9b7b52',w:9})+ln('M12 33 q-6 4 -8 10 M14 34 q-3 6 -2 11 M10 31 q-6 0 -9 4',dk('#9b7b52',.3),1);
const unagi=()=>eel({c:'#3d4a3e',w:10});
const utsubo=()=>eel({c:'#a8842d',teeth:1})+along('M16 30 C30 16 42 56 58 49 S84 40 92 80',[.15,.25,.35,.45,.55,.65,.75,.85]).map(([x,y],i)=>`<circle cx="${f1(x+(i%2?2:-2))}" cy="${f1(y+(i%2?1:-1))}" r="${f1(1.8-i*.1)}" fill="#3f2d12"/>`).join('');

function uni(o){const c=o.c||'#3a1f4c',k=o.k||'#8a5bb0';let s='';
  for(let i=0;i<40;i++){const a=Math.PI*(1.02+.96*i/39)+(i%2?.03:0),r0=i%2?30:28,r1=i%3?52:46;s+=tp('M'+P(50+r0*Math.cos(a),68+r0*.8*Math.sin(a))+' L'+P(50+r1*Math.cos(a),68+r1*.9*Math.sin(a)),i%2?k:dk(k,.15),3.4,.6)}
  s+='<path d="M16 70 C16 46 32 36 50 36 C68 36 84 46 84 70 C74 76 26 76 16 70Z" fill="'+c+'" '+OLs(c)+'/>';
  s+=dots([[30,56],[40,48],[50,45],[60,48],[70,56],[36,64],[64,64],[50,56]],lt(c,.25),2)+HL(40,46,10,3.5,-14,.3);
  return s}
function namako(o){const c=o.c||'#5d4636',OL=OLs(c);let s='';
  s+='<path d="M8 66 C8 54 20 46 36 46 C54 46 70 48 84 54 C94 58 96 70 88 74 C70 80 30 80 16 76 C10 74 8 70 8 66Z" fill="'+c+'" '+OL+'/>';
  s+='<path d="M12 72 C26 77 64 78 86 72 C76 78 34 80 16 76Z" fill="'+lt(c,.3)+'"/>';
  for(const [x,y,r] of[[20,52,4],[32,48,4.6],[44,47,4.8],[56,48,4.6],[68,51,4.4],[80,56,4],[26,60,3.4],[40,58,3.6],[54,58,3.6],[68,60,3.4],[82,64,3]])s+='<path d="M'+P(x-r,y+r*.4)+' Q'+P(x,y-r*1.6)+' '+P(x+r,y+r*.4)+'Z" fill="'+dk(c,.1)+'" '+OLs(c,.8)+'/>';
  s+=HL(40,52,14,3,-4,.25)+'<ellipse cx="10" cy="66" rx="2.4" ry="3" fill="'+dk(c,.4)+'"/>';
  return s}

/* [なまえ, え, ことば(もんだい用), しるし, せつめい]  しるし f:かわ・いけ p:えで わかる r:レア */
const LIST=[
['めだか',()=>medaka(),'めだか','f','たんぼや おがわに すむ ちいさな さかな。めが おおきくて、あたまの うえの ほうに ついているよ。'],
['にしきごい',()=>koi(),'こい','fp','こいの なかまを ひとが そだてて、あかや しろの きれいな もように した さかな。くちの よこに ひげが 4ほん あるよ。'],
['きんぎょ',()=>kingyo({}),'きんぎょ','fp','ふなの なかまを むかしの ひとが そだてて つくった さかな。いろや かたちが いろいろ あるよ。'],
['ぎんぶな',()=>ginbuna(),'ふな','f','かわや いけに すむ ぎんいろの さかな。きんぎょの ごせんぞさまに ちかい なかまだよ。'],
['あゆ',()=>ayu(),'あゆ','f','きれいな かわに すむ さかな。いしに ついた こけを けずりとって たべるよ。すいかのような かおりが すると いわれるよ。'],
['なまず',()=>namazu({}),'なまず','fp','ながい ひげで まわりを さぐる さかな。よるに げんきに うごいて、ちいさな さかなや えびを たべるよ。'],
['にほんうなぎ',()=>unagi(),'うなぎ','f','かわで そだつ ほそながい さかな。たまごを うむときは、とおい みなみの うみまで およいでいくよ。'],
['どじょう',()=>dojou(),'どじょう','f','たんぼや おがわの どろの なかに すむ さかな。くちの まわりに ひげが 10ぽん あるよ。'],
['あめりかざりがに',()=>zarigani({}),'ざりがに','fp','おおきな はさみを もつ いきもの。もとは アメリカから きて、いまは にほんの いけや たんぼに たくさん いるよ。'],
['さわがに',()=>kani({c:'#a8432c'}),'かに','f','きれいな おがわに すむ ちいさな かに。うまれてから ずっと かわで くらす めずらしい かにだよ。'],
['てながえび',()=>ebi({c:'#8b7f6a',claws:1}),'えび','f','かわや みずうみに すむ えび。おすは とても ながい はさみの あしを もっているよ。'],
['おおたにし',()=>tanishi({}),'たにし','f','たんぼや いけに すむ まきがい。たまごでは なく、からを もった あかちゃんを うむよ。'],
['やまとしじみ',()=>shijimi({}),'しじみ','f','かわと うみの みずが まざる ところの すなに すむ ちいさな かい。おみそしるの ぐに なるよ。'],
['にほんあまがえる',()=>kaeru({}),'かえる','fp','みどりいろの ちいさな かえる。まわりに あわせて からだの いろを かえられるよ。あめが ふりそうな ときに よく なくよ。'],
['おたまじゃくし',()=>otama({}),'おたまじゃくし','fp','かえるの こども。しっぽで およいで、おおきく なると あしが はえて、しっぽが なくなるよ。'],
['あかはらいもり',()=>imori({}),'いもり','f','おなかが あかい いもり。みずの なかで くらし、けがを した あしも また はえてくるよ。'],
['おおさんしょううお',()=>sanshou({}),'さんしょううお','fr','にほんの きれいな かわに すむ、せかいでも とても おおきい りょうせいるい。ながさ 1メートルを こえる ことも あるよ。'],
['にほんいしがめ',()=>ishigame({}),'かめ','fp','にほんにだけ すむ かめ。かわや いけで くらし、こうらの なかに あたまや あしを しまえるよ。'],
['すっぽん',()=>suppon({}),'すっぽん','f','こうらが やわらかい かめ。くびが ながく のびて、かむ ちからが とても つよいよ。'],
['あめんぼ',()=>amenbo({}),'あめんぼ','f','あしの さきの こまかい けで みずを はじいて、みずの うえを すいすい すすむ むしだよ。'],
['げんごろう',()=>gengo({}),'げんごろう','f','いけに すむ むし。おしりの さきに くうきを ためて、みずに もぐるよ。うしろあしで じょうずに およぐ。'],
['たがめ',()=>tagame({}),'たがめ','f','にほんで いちばん おおきい、みずの なかに すむ むし。おとうさんが たまごを まもるよ。'],
['こつめかわうそ',()=>kawauso({}),'かわうそ','f','あしの つめが ちいさい かわうそ。かぞくで くらし、てを じょうずに つかって かにや かいを たべるよ。'],
['かば',()=>kaba({}),'かば','fp','アフリカの かわや みずうみに すむ。ひるまは みずの なかで すごし、よるに りくへ あがって くさを たべるよ。'],
['いりえわに',()=>wani({}),'わに','fp','いま いきている わにの なかで いちばん おおきい。かわでも うみでも くらせるよ。'],

['まだこ',()=>tako({}),'たこ','p','あしが 8ほん ある。てきに おそわれると すみを はいて にげるよ。からだの いろも かえられる。'],
['するめいか',()=>ika({}),'いか','p','あしが 10ぽん あって、そのうち 2ほんが とくに ながいよ。てきに おそわれると すみを はいて にげる。'],
['ずわいがに',()=>kani({}),'かに','p','つめたい うみの ふかい そこに すむ かに。おすは めすより ずっと おおきく なるよ。'],
['いせえび',()=>ebi({}),'えび','p','ながい しょっかくを もつ おおきな えび。ひるまは いわの すきまに かくれて、よるに うごきだすよ。'],
['ばんどういるか',()=>iruka({}),'いるか','p','あたまの いい うみの どうぶつ。あたまの うえの あなで いきを するよ。なかまと こえを だしあって くらす。'],
['ざとうくじら',()=>kujira({}),'くじら','p','むなびれが とても ながい くじら。おすは うたのような こえで なくことで しられているよ。'],
['しゃち',()=>shachi({}),'しゃち','pr','くろと しろの もようの、いるかの なかまで いちばん おおきい どうぶつ。むれで きょうりょくして かりを するよ。'],
['ほおじろざめ',()=>shark({c:'#7d8a97',k:'#6b7784'}),'さめ','p','するどい はが たくさん ならぶ おおきな さめ。はは ぬけても、うしろから つぎつぎ はえてくるよ。'],
['じんべえざめ',()=>jinbe({}),'じんべえざめ','pr','せかいで いちばん おおきい さかな。おおきな くちで ちいさな プランクトンなどを すいこんで たべるよ。'],
['あかしゅもくざめ',()=>shumoku({}),'しゅもくざめ','','あたまが かなづちのような かたちの さめ。あたまの りょうはしに めが ついているよ。'],
['あかうみがめ',()=>umigame({}),'うみがめ','p','ひれのような あしで うみを およぐ かめ。すなはまに あがって、すなを ほって たまごを うむよ。'],
['まんぼう',()=>manbou({}),'まんぼう','p','まるくて ひらたい からだの おおきな さかな。せびれと しりびれを うごかして およぐよ。'],
['とらふぐ',()=>fugu({}),'ふぐ','p','びっくりすると みずを のみこんで、からだを ぷくっと ふくらませるよ。からだの なかに どくを もっているよ。'],
['はりせんぼん',()=>harisen({}),'はりせんぼん','p','ふくらむと からだの とげが ピンと たつ ふぐの なかま。とげは 1000ぼんも なくて、350ぼんくらいだよ。'],
['くまのみ',()=>kuma({}),'くまのみ','p','いそぎんちゃくの なかで くらす さかな。いそぎんちゃくの しょくしゅに まもってもらって いるよ。'],
['なんようはぎ',()=>hagi({}),'なんようはぎ','','あおい からだに くろい もようの さかな。しっぽの つけねに するどい とげを もっているよ。'],
['たつのおとしご',()=>tatsu({}),'たつのおとしご','p','うまのような かおの さかな。おとうさんの おなかの ふくろで あかちゃんが そだつよ。'],
['まいわし',()=>iwashi(),'いわし','','おおきな むれで およぐ ちいさな さかな。からだの よこに くろい てんが ならんでいるよ。'],
['さんま',()=>sanma(),'さんま','','ほそながい からだの さかな。くちの さきが きいろいよ。あきに おいしい さかなとして にんきだよ。'],
['くろまぐろ',()=>maguro(),'まぐろ','','とても はやく およぐ おおきな さかな。およぎつづけて くちから みずを とりこみ、いきを しているよ。'],
['しろざけ',()=>sake(),'さけ','','かわで うまれて うみで おおきく なる。たまごを うむときは、うまれた かわに もどってくるよ。'],
['まだい',()=>tai(),'たい','','あかい いろの きれいな さかな。おいわいの ときの りょうりに よく つかわれるよ。'],
['ひらめ',()=>hirame({}),'ひらめ','','ひらたい からだで、めが ふたつとも からだの かたほうに ある さかな。うみの そこの すなに かくれるのが じょうず。'],
['あかえい',()=>ei({}),'えい','p','ひらたい からだで うみの そこに すむ。しっぽに どくの ある とげが あるよ。'],
['うつぼ',()=>utsubo(),'うつぼ','p','いわの すきまから かおを だして くらす。するどい はで たこなどを つかまえて たべるよ。'],
['ちんあなご',()=>chinanago({}),'ちんあなご','p','すなに ほった あなから からだを だして、ながれてくる ちいさな えさを たべるよ。こわいと すなに もぐる。'],
['みずくらげ',()=>kurage({}),'くらげ','p','からだの ほとんどが みずで できている。まんなかの 4つの わの もようが めじるしだよ。'],
['いとまきひとで',()=>hitode({}),'ひとで','p','うでが 5ほんの ひとで。からだの うらに ある たくさんの ちいさな あしで、ゆっくり あるくよ。'],
['むらさきうに',()=>uni({}),'うに','p','とげの ある まるい からだ。いわに ついた かいそうを たべるよ。'],
['まなまこ',()=>namako({}),'なまこ','','うみの そこの すなや どろを たべて、なかの えいようを とる。うみを きれいに してくれるよ。'],
['うめぼしいそぎんちゃく',()=>isogin({}),'いそぎんちゃく','p','うめぼしのように あかい いそぎんちゃく。しょくしゅで ちいさな いきものを つかまえて たべるよ。'],
['ほんやどかり',()=>yadokari({}),'やどかり','p','まきがいの からを いえに する。からだが おおきく なると、もっと おおきな からに ひっこしするよ。'],
['ほたてがい',()=>hotate({}),'ほたて','p','からを ぱくぱく あけしめして みずを ふきだし、その いきおいで およぐ かい。'],
['はまぐり',()=>hamaguri({}),'はまぐり','','すなはまの すなの なかに すむ かい。ひなまつりの おすいものに つかわれるよ。'],
['さざえ',()=>sazae({}),'さざえ','','とげの ある まきがい。かたい ふたを しめて、なかみを まもるよ。'],
['らっこ',()=>rakko({}),'らっこ','p','うみに うかんで くらす。おなかの うえで いしを つかって、かいを わって たべるよ。'],
['ごまふあざらし',()=>azarashi({}),'あざらし','p','からだに ごまのような てんてんの もようが ある。あかちゃんは まっしろな けで うまれるよ。'],
['きたおっとせい',()=>ottosei({}),'おっとせい','','ちいさな みみが ある。うしろあしを まえに まげて、りくでも あるけるよ。'],
['ふんぼるとぺんぎん',()=>pengin({}),'ぺんぎん','p','そらは とべないけれど、つばさを ひれのように つかって、みずの なかを はやく およぐよ。'],
['じゅごん',()=>jugon({}),'じゅごん','r','うみの そこの うみくさを たべて くらす どうぶつ。にんぎょの おはなしの もとに なったとも いわれるよ。'],
['あおうみうし',()=>umiushi({}),'うみうし','','あおい からだに きいろい せんの もようが ある。かいの なかまだけど、からは ないよ。'],
['かぶとがに',()=>kabuto({}),'かぶとがに','r','おおむかしから すがたが ほとんど かわらない いきもの。かにと いう なまえだけど、くもに ちかい なかまだよ。'],
['まぼや',()=>hoya({}),'ほや','','いわに くっついて くらす。こどもの ときは、おたまじゃくしのような かたちで およぐよ。'],
['だいおういか',()=>squid({c:'#c2410c',long:1}),'だいおういか','r','ふかい うみに すむ、とても おおきな いか。めも とても おおきいよ。'],
['ちょうちんあんこう',()=>angler({c:'#57534e'}),'ちょうちんあんこう','','ふかい うみに すむ さかな。あたまの ちょうちんを ひからせて、えものを おびきよせるよ。'],
['だいおうぐそくむし',()=>isopod({c:'#d9cbb4',k:'#c4b296'}),'ぐそくむし','','ふかい うみの そこに すむ、だんごむしに ちかい なかま。なにも たべずに ながい あいだ いきることが あるよ。']
];

/* メンダコ コレクション（とくべつ・レア）。名前は あそびの なまえ */
const MBODY=(col,eyes)=>{
  let s=`<ellipse cx="16" cy="12" rx="5" ry="8.5" transform="rotate(-38 16 12)" fill="${col}"/><ellipse cx="44" cy="12" rx="5" ry="8.5" transform="rotate(38 44 12)" fill="${col}"/>`;
  s+=`<path d="M4 36 C4 14 16 6 30 6 C44 6 56 14 56 36 Q51 45 45 38 Q40 47 35 39 Q30 48 25 39 Q20 47 15 38 Q9 45 4 36Z" fill="${col}"/><ellipse cx="30" cy="14" rx="11" ry="4" fill="#fff" opacity=".3"/>`;
  s+=eyes==='closed'?ln('M18 26 q3 3 6 0 M36 26 q3 3 6 0','#1f2550',1.8)
    :`<circle cx="21" cy="26" r="3.6" fill="#1f2550"/><circle cx="22.3" cy="24.7" r="1.3" fill="#fff"/><circle cx="39" cy="26" r="3.6" fill="#1f2550"/><circle cx="40.3" cy="24.7" r="1.3" fill="#fff"/>`;
  s+=`<ellipse cx="14" cy="31" rx="3.6" ry="2.1" fill="#fff" opacity=".4"/><ellipse cx="46" cy="31" rx="3.6" ry="2.1" fill="#fff" opacity=".4"/>`;
  return s+ln('M27 31 q3 3 6 0','#1f2550',1.8);
};
const MD=(col='#ff6a4d',eyes)=>`<g transform="translate(8 26) scale(1.4)">${MBODY(col,eyes)}</g>`;
const SPARK=(x,y,r,c='#fff')=>`<path d="M${x} ${y-r} Q${x} ${y} ${x+r} ${y} Q${x} ${y} ${x} ${y+r} Q${x} ${y} ${x-r} ${y} Q${x} ${y} ${x} ${y-r}Z" fill="${c}"/>`;
const MLIST=[
['メンダコ',()=>MD()],
['つぶれたメンダコ',()=>`<g transform="translate(50 99) scale(1.25 .55) translate(-50 -99)">${MD()}</g>`+ln('M4 80 l-2 -8 M8 76 l-6 -4 M96 80 l2 -8 M92 76 l6 -4','#fff',2)],
['おうさまメンダコ',()=>MD()+`<polygon points="32,40 32,18 41,28 50,12 59,28 68,18 68,40" fill="#facc15" stroke="#a16207" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="32" r="3.5" fill="#ef4444"/><circle cx="39" cy="34" r="2.5" fill="#3b82f6"/><circle cx="61" cy="34" r="2.5" fill="#3b82f6"/>`],
['おひめさまメンダコ',()=>MD('#ff8fb8')+`<polygon points="37,38 39,26 45,31 50,22 55,31 61,26 63,38" fill="#fde68a" stroke="#d97706" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="31" r="3" fill="#ec4899"/>`+`<path d="M74 44 l6 -6 l6 6 l-6 6Z" fill="#f472b6"/>`],
['にんじゃメンダコ',()=>MD()+`<rect x="15" y="44" width="70" height="8" fill="#1e3a8a"/><rect x="41" y="43" width="18" height="10" rx="2" fill="#cbd5e1" stroke="#64748b"/>`+ln('M85 48 q8 4 11 14 M85 48 q10 -2 12 6','#1e3a8a',3)+`<path d="M16 68 Q50 80 84 68 L84 78 Q50 92 16 78Z" fill="#1e3a8a"/>`],
['コックさんメンダコ',()=>MD()+`<rect x="35" y="26" width="30" height="14" fill="#fff" stroke="#e5e7eb"/><circle cx="38" cy="22" r="10" fill="#fff"/><circle cx="62" cy="22" r="10" fill="#fff"/><circle cx="50" cy="15" r="12" fill="#fff"/>`],
['サンタメンダコ',()=>MD()+`<path d="M30 40 Q42 6 74 16 L70 40Z" fill="#dc2626"/><rect x="26" y="35" width="50" height="9" rx="4.5" fill="#fff"/><circle cx="76" cy="16" r="6" fill="#fff"/>`],
['まほうつかいメンダコ',()=>MD('#a78bfa')+`<path d="M34 40 L58 0 L68 40Z" fill="#6d28d9"/><ellipse cx="50" cy="40" rx="27" ry="5" fill="#5b21b6"/>`+SPARK(56,20,4,'#fde047')+SPARK(48,32,3,'#fde047')+ln('M84 84 L94 60','#92400e',3)+SPARK(95,56,6,'#fde047')],
['うちゅうひこうしメンダコ',()=>MD()+ln('M50 20 L50 8','#cbd5e1',2.5)+`<circle cx="50" cy="7" r="3.5" fill="#ef4444"/><circle cx="50" cy="60" r="40" fill="#e0f2fe" opacity=".3" stroke="#f8fafc" stroke-width="3"/>`+ln('M24 40 q8 -12 22 -16','#fff',3,'opacity=".8"')],
['おやすみメンダコ',()=>MD('#ff6a4d','closed')+`<path d="M28 42 Q46 6 84 28 L72 42Z" fill="#60a5fa"/><rect x="24" y="37" width="50" height="8" rx="4" fill="#dbeafe"/><circle cx="85" cy="29" r="5.5" fill="#dbeafe"/><text x="78" y="18" font-size="13" font-weight="900" fill="#fff">Z</text><text x="88" y="10" font-size="9" font-weight="900" fill="#fff">z</text>`],
['おまつりメンダコ',()=>MD()+`<rect x="15" y="44" width="70" height="7" fill="#fff"/>`+ln('M22 44 l4 7 M32 44 l4 7 M42 44 l4 7 M52 44 l4 7 M62 44 l4 7 M72 44 l4 7','#dc2626',2)+ln('M16 47 q-8 -6 -12 -14 M16 47 q-10 2 -14 -4','#dc2626',3)+ln('M88 98 L88 80','#92400e',2.5)+`<circle cx="88" cy="74" r="10" fill="#fde68a" stroke="#f59e0b" stroke-width="2"/>`],
['きんぴかメンダコ',()=>MD('#fbbf24')+SPARK(14,22,7)+SPARK(86,26,6)+SPARK(90,80,5)+SPARK(10,84,5)+SPARK(50,14,5,'#fef3c7')],
['ふたごメンダコ',()=>`<g transform="translate(-2 34) scale(.58)">${MD()}</g><g transform="translate(44 40) scale(.58)">${MD('#ff8fb8')}</g>`],
['あかちゃんメンダコ',()=>`<g transform="translate(20 30) scale(.6)">${MD('#ffa38a')}</g><circle cx="50" cy="72" r="4" fill="#f9a8d4" stroke="#db2777" stroke-width="1.5"/><path d="M20 30 c-4 -6 4 -10 6 -4 c2 -6 10 -2 6 4 l-6 6Z" fill="#f472b6"/><path d="M76 34 c-3 -5 3 -8 5 -3 c2 -5 8 -2 5 3 l-5 5Z" fill="#f472b6"/>`],
['かいぞくメンダコ',()=>MD()+ln('M18 54 L76 50','#111827',1.6)+`<ellipse cx="37.4" cy="62" rx="7" ry="6" fill="#111827"/><path d="M20 42 Q50 4 80 42 Q50 32 20 42Z" fill="#1f2937"/><circle cx="50" cy="28" r="4.5" fill="#f8fafc"/>`]
];

const MDESC={"メンダコ":"みみのような ひれを パタパタ うごかして およぐ タコの なかま。ふかい うみの そこの ちかくで くらしているよ。","つぶれたメンダコ":"メンダコの からだは とても やわらかいので、うみから だされると じぶんの おもさで ぺたんと ひらたく なるよ。","おうさまメンダコ":"しんかいの おうさま。ひらがなを がんばる こが だいすきだよ。","おひめさまメンダコ":"ピンクいろの おひめさま。ティアラは うみの そこで みつけた たからものだよ。","にんじゃメンダコ":"くらい しんかいに こっそり かくれる にんじゃ。でも みみが パタパタして みつかっちゃう。","コックさんメンダコ":"しんかいの レストランの コックさん。とくいりょうりは マリンスノーの スープだよ。","サンタメンダコ":"しんかいの いきものたちに プレゼントを くばる サンタさんだよ。","まほうつかいメンダコ":"ほしの つえで まほうを かける。でも もじは じぶんで かいてね。","うちゅうひこうしメンダコ":"しんかいの つぎは うちゅうへ ぼうけん。どっちも まっくらで ふしぎが いっぱいだよ。","おやすみメンダコ":"たくさん べんきょうしたら ぐっすり おやすみ。ゆめの なかでも もじを かいてるかも。","おまつりメンダコ":"はちまきと うちわで おまつりを たのしむ メンダコ。わっしょい！","きんぴかメンダコ":"きんいろに かがやく とっても めずらしい メンダコ。みつけたら ラッキー！","ふたごメンダコ":"いつも いっしょの なかよし ふたご。「ぬ」と「め」みたいに よく にているね。","あかちゃんメンダコ":"うまれた ばかりの メンダコ。メンダコの なかまは たまごから うまれるよ。","かいぞくメンダコ":"しんかいの たからものを さがす かいぞく。でも たからものより ひらがなが すき。"};
window.CARDS=[
  ...MLIST.map(([name,f],i)=>({id:name,name,lab:`メンダコ ${i+1}`,m:true,svg:'<g filter="url(#vol)">'+f()+'</g>',desc:MDESC[name]})),
  ...LIST.map(([name,f,w,fl,desc],i)=>({id:name,name,lab:`No.${i+1}`,w,fw:fl.includes('f'),pic:fl.includes('p'),gold:fl.includes('r'),svg:'<g filter="url(#vol)">'+f()+'</g>',desc}))
];
})();
