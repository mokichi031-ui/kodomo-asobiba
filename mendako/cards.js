/* 深海の生き物カード：名前は図鑑の和名。絵は体のつくりごとの型（さかな・アンコウ・サメ…）に色と特徴をのせて描く */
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
const MENDAKO=()=>`<use href="#mdk" x="6" y="12" width="88" height="77" style="color:#ff6a4d"/>`;
const T={whale,fish,angler,eel,shark,squid,octo,shell,isopod,crab,shrimp,urchin,cucumber,crinoid,basket,spider,jelly,tube,mendako:MENDAKO};

/* [名前, かた, とくちょう]  r:1 = レア（きんいろ） */
const LIST=[
['チョウチンアンコウ','angler',{c:'#57534e'}],
['ミツクリエナガチョウチンアンコウ','angler',{c:'#44403c',short:1}],
['ビワアンコウ','angler',{c:'#92400e'}],
['シダアンコウ','angler',{c:'#3f3f46',long:1}],
['フサアンコウ','angler',{c:'#f97316',hair:1}],
['ミドリフサアンコウ','angler',{c:'#f472b6',hair:1,eyeC:'#16a34a'}],
['アカグツ','angler',{c:'#ef4444',dull:1}],
['デメニギス','fish',{c:'#64748b',tube:1}],
['ホウライエソ','fish',{c:'#334155',teeth:1,lights:1,slim:1,lure:1}],
['オニキンメ','fish',{c:'#3f3f46',teeth:1,round:1}],
['キンメダイ','fish',{c:'#ef4444',big:1,spiky:1,eyeC:'#ca8a04'}],
['ハダカイワシ','fish',{c:'#475569',lights:1,big:1}],
['スルガホウネンエソ','fish',{c:'#cbd5e1',tall:1,lights:1,big:1}],
['コガシラボウエンギョ','fish',{c:'#9ca3af',slim:1,tube:1}],
['イバラヒゲ','fish',{c:'#78716c',long:1,big:1}],
['ナガヅエエソ','fish',{c:'#57534e',slim:1,tripod:1}],
['クレナイホシエソ','fish',{c:'#27272a',teeth:1,slim:1,glow:'#ef4444'}],
['アオメエソ','fish',{c:'#9ca3af',slim:1,big:1,eyeC:'#16a34a'}],
['オオクチホシエソ','fish',{c:'#27272a',teeth:1,slim:1,glow:'#f87171'}],
['ホソワニトカゲギス','fish',{c:'#334155',slim:1,teeth:1,lights:1}],
['ニュウドウカジカ','fish',{c:'#f9a8d4',round:1}],
['ユメカサゴ','fish',{c:'#ef4444',spiky:1,big:1}],
['キチジ','fish',{c:'#dc2626',spiky:1,big:1,k:'#b91c1c'}],
['アブラボウズ','fish',{c:'#57534e'}],
['バラムツ','fish',{c:'#44403c',slim:1}],
['アカムツ','fish',{c:'#f87171',big:1}],
['ヒウチダイ','fish',{c:'#f97316',tall:1,big:1}],
['ギンメダイ','fish',{c:'#cbd5e1',big:1}],
['クロシビカマス','fish',{c:'#374151',slim:1,teeth:1}],
['イレズミコンニャクアジ','fish',{c:'#a8a29e',spots:2}],
['シーラカンス','fish',{c:'#1e40af',spots:1,big:1},1],
['アカナマダ','fish',{c:'#fca5a5',slim:1,k:'#dc2626'}],
['ミズウオ','fish',{c:'#d6d3d1',slim:1,teeth:1,sail:1}],
['ソコボウズ','fish',{c:'#e7e5e4',long:1}],
['ヨミノアシロ','fish',{c:'#fde68a',long:1,slim:1}],
['ノロゲンゲ','fish',{c:'#e9d5ff',slim:1,long:1}],
['タナカゲンゲ','fish',{c:'#57534e',slim:1,long:1,big:1}],
['タマコンニャクウオ','fish',{c:'#fbcfe8',round:1,long:1}],
['シンカイクサウオ','fish',{c:'#fce7f3',long:1}],
['ギンザメ','fish',{c:'#cbd5e1',long:1,big:1,spiky:1}],
['テングギンザメ','fish',{c:'#a8a29e',long:1,big:1,nose:1}],
['フクロウナギ','eel',{c:'#3f3f46',gulp:1,tailglow:1,w:7}],
['フウセンウナギ','eel',{c:'#52525b',gulp:1,w:6}],
['ミツマタヤリウオ','eel',{c:'#27272a',teeth:1,barbel:1,w:9}],
['リュウグウノツカイ','eel',{c:'#e2e8f0',crest:1,w:12},1],
['サケガシラ','eel',{c:'#cbd5e1',crest:1,w:14}],
['ホラアナゴ','eel',{c:'#78716c',w:10}],
['シギウナギ','eel',{c:'#a16207',beak:1,w:6}],
['ラブカ','shark',{c:'#57534e',frill:1},1],
['ミツクリザメ','shark',{c:'#fda4af',snout:1}],
['オンデンザメ','shark',{c:'#4b5563',fin:30}],
['ニシオンデンザメ','shark',{c:'#6b7280',fin:30}],
['メガマウスザメ','shark',{c:'#475569',mega:1},1],
['ヨロイザメ','shark',{c:'#374151'}],
['カグラザメ','shark',{c:'#57534e',big:1,eyeC:'#16a34a'}],
['ダルマザメ','shark',{c:'#78716c',small:1,lights:1}],
['フジクジラ','shark',{c:'#3f3f46',small:1,lights:1}],
['カラスザメ','shark',{c:'#27272a',lights:1}],
['ツラナガコビトザメ','shark',{c:'#52525b',small:1,lights:1}],
['ユメザメ','shark',{c:'#44403c',big:1,eyeC:'#16a34a'}],
['ヘラツノザメ','shark',{c:'#57534e',snout:1}],
['ダイオウイカ','squid',{c:'#dc2626',long:1},1],
['ダイオウホウズキイカ','squid',{c:'#ef4444',round:1,long:1}],
['ホタルイカ','squid',{c:'#2563eb',lights:1}],
['ユウレイイカ','squid',{c:'#fecdd3',see:1,long:1}],
['サメハダホウズキイカ','squid',{c:'#fb7185',round:1}],
['ソデイカ','squid',{c:'#b91c1c',wide:1}],
['コウモリダコ','octo',{kind:'vamp',c:'#7f1d1d'}],
['ジュウモンジダコ','octo',{kind:'dumbo',c:'#fb923c',k:'#fdba74'}],
['フクロダコ','octo',{kind:'bag',c:'#f9a8d4'}],
['オウムガイ','shell',{kind:'nautilus'}],
['シンカイヒバリガイ','shell',{kind:'mussel',c:'#4d7c0f'}],
['シロウリガイ','shell',{kind:'clam'}],
['ウロコフネタマガイ','shell',{kind:'snail'}],
['ダイオウグソクムシ','isopod',{c:'#d4cfe0',k:'#a8a2b8'},1],
['オオグソクムシ','isopod',{c:'#a8a29e',k:'#78716c'}],
['タカアシガニ','crab',{c:'#f97316',long:1}],
['ズワイガニ','crab',{c:'#ea580c'}],
['ベニズワイガニ','crab',{c:'#dc2626'}],
['オオエンコウガニ','crab',{c:'#b91c1c',round:1}],
['ユノハナガニ','crab',{c:'#f5f5f4',blind:1}],
['ゴエモンコシオリエビ','crab',{c:'#e7e5e4',hair:1}],
['ボタンエビ','shrimp',{c:'#f87171'}],
['アカザエビ','shrimp',{c:'#fb923c',claws:1}],
['サクラエビ','shrimp',{c:'#fda4af',see:1}],
['ヒメセンジュエビ','shrimp',{c:'#fdba74',claws:1,blind:1}],
['ドウケツエビ','shrimp',{c:'#fecaca',see:1}],
['カイコウオオソコエビ','shrimp',{c:'#fef3c7',amphi:1}],
['オオタルマワシ','shrimp',{c:'#fecdd3',barrel:1,see:1}],
['ウルトラブンブク','urchin',{kind:'ultra',c:'#c4b5fd',k:'#a78bfa'},1],
['ブンブクチャガマ','urchin',{kind:'heart',c:'#d6d3d1'}],
['ユメナマコ','cucumber',{kind:'yume',c:'#fb7185'}],
['センジュナマコ','cucumber',{kind:'senju',c:'#f9a8d4'}],
['トリノアシ','crinoid',{c:'#fde68a'}],
['セノテヅルモヅル','basket',{c:'#fdba74'}],
['ベニオオウミグモ','spider',{c:'#ef4444'}],
['クロカムリクラゲ','jelly',{kind:'kamuri',c:'#7f1d1d'}],
['アカチョウチンクラゲ','jelly',{kind:'chochin'}],
['ダイオウクラゲ','jelly',{kind:'daio',c:'#9f1239'}],
['ヒカリボヤ','jelly',{kind:'pyro'}],
['オトヒメノハナガサ','jelly',{kind:'hydroid'}],
['カイロウドウケツ','tube',{kind:'sponge'}],
['サツマハオリムシ','tube',{kind:'worm'}],
['オオグチボヤ','tube',{kind:'mouth',c:'#fda4af'}],
['オニハダカ','fish',{c:'#1c1917',slim:1,teeth:1,lights:1}],
['ヨコヅナイワシ','fish',{c:'#1e293b',big:1,k:'#0f172a'}],
['アコウダイ','fish',{c:'#ef4444',spiky:1,big:1,round:1}],
['オオサガ','fish',{c:'#dc2626',spiky:1,big:1,tall:1}],
['トウジン','fish',{c:'#a8a29e',long:1,nose:1,big:1}],
['チゴダラ','fish',{c:'#a16207',long:1,barbel:1}],
['イラコアナゴ','eel',{c:'#78716c',w:9,big:1}],
['ヒレタカフジクジラ','shark',{c:'#292524',small:1,lights:1,fin:22}],
['ミズヒキイカ','squid',{c:'#fecaca',round:1,wide:1,threads:1,see:1}],
['トグロコウイカ','squid',{c:'#fdba74',round:1,coil:1}],
['クラゲダコ','octo',{kind:'jelly',c:'#bae6fd',scope:1}],
['ホッコクアカエビ','shrimp',{c:'#ef4444'}],
['シロエビ','shrimp',{c:'#fbcfe8',see:1}],
['エッチュウバイ','shell',{kind:'whelk',c:'#f5f5f4',k:'#a8a29e'}],
['クラゲナマコ','cucumber',{kind:'yume',c:'#c4b5fd'}],
['ホッスガイ','tube',{kind:'hossu'}],
['ホネクイハナムシ','tube',{kind:'bone'}],
['マッコウクジラ','whale',{kind:'sperm',c:'#64748b'}],
['アカボウクジラ','whale',{kind:'beaked',c:'#a8a29e',scars:1}]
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
/* せつめい文（こどもむけ・ひらがな中心）。深海の生き物は、たしかな事実だけを書く */
const DESC={
'メンダコ':'みみのような ひれを パタパタ うごかして およぐ タコの なかま。ふかい うみの そこの ちかくで くらしているよ。',
'つぶれたメンダコ':'メンダコの からだは とても やわらかいので、うみから だされると じぶんの おもさで ぺたんと ひらたく なるよ。',
'おうさまメンダコ':'しんかいの おうさま。たしざんを がんばる こが だいすきだよ。',
'おひめさまメンダコ':'ピンクいろの おひめさま。ティアラは うみの そこで みつけた たからものだよ。',
'にんじゃメンダコ':'くらい しんかいに こっそり かくれる にんじゃ。でも みみが パタパタして みつかっちゃう。',
'コックさんメンダコ':'しんかいの レストランの コックさん。とくいりょうりは マリンスノーの スープだよ。',
'サンタメンダコ':'しんかいの いきものたちに プレゼントを くばる サンタさんだよ。',
'まほうつかいメンダコ':'ほしの つえで まほうを かける。こたえが わかる まほうは ないから、じぶんで かぞえてね。',
'うちゅうひこうしメンダコ':'しんかいの つぎは うちゅうへ ぼうけん。どっちも まっくらで ふしぎが いっぱいだよ。',
'おやすみメンダコ':'たくさん べんきょうしたら ぐっすり おやすみ。ゆめの なかでも たしざん してるかも。',
'おまつりメンダコ':'はちまきと うちわで おまつりを たのしむ メンダコ。わっしょい！',
'きんぴかメンダコ':'きんいろに かがやく とっても めずらしい メンダコ。みつけたら ラッキー！',
'ふたごメンダコ':'いつも いっしょの なかよし ふたご。1ぴき たす 1ぴきで 2ひきだね。',
'あかちゃんメンダコ':'うまれた ばかりの メンダコ。メンダコの なかまは たまごから うまれるよ。',
'かいぞくメンダコ':'しんかいの たからものを さがす かいぞく。でも たからものより たしざんが すき。',
'チョウチンアンコウ':'あたまの ちょうちんを ひからせて、ちかよってきた さかなを パクッと たべるよ。ちょうちんの ひかりは、なかに すむ バクテリアが だしているよ。',
'ミツクリエナガチョウチンアンコウ':'なまえが とっても ながい アンコウ。メスは 40センチちかく なるけど、オスは 7センチくらい。オスは メスの からだに くっついて くらすよ。',
'ビワアンコウ':'メスは おおきく なるけど、オスは とても ちいさい。オスは メスに くっついて、からだが つながって しまうよ。',
'シダアンコウ':'とても ながい つりざおのような ひれを もつ アンコウ。さかさまの かっこうで およぐ すがたが みられているよ。',
'フサアンコウ':'ひれを あしのように つかって、うみの そこを あるくように うごくよ。みずを のんで からだを ふくらませる ことも できるよ。',
'ミドリフサアンコウ':'フサアンコウの なかま。うみの そこで じっと まって、ちかくに きた えものを たべるよ。',
'アカグツ':'むなびれを あしのように つかって、うみの そこを のそのそ あるく さかなだよ。',
'デメニギス':'あたまが すきとおっていて、なかの みどりいろの めで うえを みあげているよ。',
'ホウライエソ':'くちから はみだすほど ながい きばを もつ さかな。せびれの さきが ひかるよ。',
'オニキンメ':'からだの おおきさに くらべて、とても おおきな きばを もっているよ。',
'キンメダイ':'あかい からだと、ひかりを はねかえして きんいろに みえる おおきな めが とくちょうだよ。',
'ハダカイワシ':'からだに ひかる てんが ならんでいるよ。よるに なると、あさい ところまで あがってくるよ。',
'イバラヒゲ':'しっぽが ほそく ながく のびる「ソコダラ」の なかま。ふかい うみの そこで くらすよ。',
'ナガヅエエソ':'ながい ひれを 3ぼんの あしのように つかって、うみの そこに たって えものを まつよ。',
'アオメエソ':'ひかりが あたると めが あおみどりいろに ひかって みえる さかな。「メヒカリ」と よばれて たべられているよ。',
'オオクチホシエソ':'あかい ひかりを だせる めずらしい さかな。ほかの いきものに みえにくい ひかりで えものを さがすよ。',
'ニュウドウカジカ':'まるくて おおきな あたまの カジカの なかま。おおきい ものは 70センチにも なるよ。',
'ユメカサゴ':'あかい からだの カサゴの なかま。くちの なかが くろいので「のどぐろ」とも よばれるよ。エビや カニを よく たべるよ。',
'キチジ':'「キンキ」とも よばれる あかい さかな。ふかい うみの そこで くらすよ。',
'アブラボウズ':'おおきい ものは 1.8メートル、100キロちかくにも なる さかな。からだに あぶらが とても おおいよ。',
'バラムツ':'からだに ひとが けせない あぶらが たくさん あるので、たべては いけない さかなだよ。',
'アカムツ':'「ノドグロ」とも よばれる あかい さかな。くちの なかが くろいよ。',
'ヒウチダイ':'おおきくても 13センチくらいの ちいさな さかな。キンメダイに ちかい なかまだよ。',
'ギンメダイ':'ぎんいろの からだの さかな。あごの したに 2ほんの ひげが あるよ。',
'クロシビカマス':'ほそながい からだと するどい はを もつ、くろっぽい さかな。よるに なると うみの まんなかあたりまで あがってくるよ。',
'イレズミコンニャクアジ':'からだが こんにゃくのように やわらかい さかな。てんてんの もようが いれずみのように みえるよ。',
'シーラカンス':'「いきている かせき」と よばれる さかな。おおむかしと ほとんど おなじ すがたで いきているよ。',
'アカナマダ':'あかい ひれを もつ ほそながい さかな。リュウグウノツカイの なかまだよ。',
'ミズウオ':'おおきな せびれと するどい はを もつ さかな。いろいろな ものを のみこむ くいしんぼうだよ。',
'ソコボウズ':'2000〜3000メートルくらいの うみの そこに すむ アシロの なかま。しんかいぎょの なかでは とても おおきく なるよ。',
'ヨミノアシロ':'8370メートルの ふかさで つかまった、つかまった さかなの なかで いちばん ふかい きろくを もつ さかなだよ。',
'ノロゲンゲ':'からだが ぷるぷるの ゼラチンのように やわらかい さかな。にほんかいの ふかい ところに すむよ。',
'タナカゲンゲ':'ゲンゲの なかまで、おおきく なる さかな。ふかい うみの そこで くらすよ。',
'シンカイクサウオ':'7000メートルを こえる とても ふかい ところに すむ クサウオの なかまだよ。',
'ギンザメ':'サメや エイに ちかい なかまの さかな。おおきな めと ほそながい しっぽが とくちょうだよ。',
'テングギンザメ':'はなが てんぐのように ながく のびている ギンザメの なかまだよ。',
'フクロウナギ':'ふくろのように おおきく ひらく くちで、えものを まるのみに するよ。しっぽの さきが ひかるよ。',
'フウセンウナギ':'くちと おなかが ふうせんのように おおきく ふくらむ ウナギの なかまだよ。',
'ミツマタヤリウオ':'あごの したに ながい ひげが あって、その さきが ひかるよ。するどい はを もつ さかなだよ。',
'リュウグウノツカイ':'ほねの ある さかなの なかで、せかいで いちばん ながく なる さかな。あかい せびれが きれいだよ。',
'サケガシラ':'リュウグウノツカイの なかまで、ぎんいろの ほそながい からだを しているよ。',
'ホラアナゴ':'うみの そこに すむ アナゴの なかま。しんだ いきものを たべる そうじやさんだよ。',
'シギウナギ':'とりの くちばしのように ほそく ながい あごを もつ ウナギの なかまだよ。',
'ラブカ':'「いきている かせき」と よばれる サメ。えらの ふちが フリルのように ひらひらしているよ。',
'ミツクリザメ':'ながく つきでた はなが とくちょう。えものを とる ときは、あごが まえに とびだすよ。',
'オンデンザメ':'つめたくて ふかい うみに すむ おおきな サメ。とても ゆっくり およぐよ。',
'ニシオンデンザメ':'400ねん ちかく いきると いわれる、とても ながいきな サメだよ。',
'メガマウスザメ':'おおきな くちで プランクトンを たべる サメ。みつかる ことが とても すくないよ。',
'ヨロイザメ':'からだを ひからせる ことが できる サメ。ひかる せきついどうぶつ（ほねの ある どうぶつ）の なかで いちばん おおきいよ。',
'カグラザメ':'えらの あなが 6つ ある、むかしからの すがたを のこす サメだよ。',
'ダルマザメ':'おおきな さかなや クジラに かみついて、からだを まるく かじりとって たべるよ。',
'フジクジラ':'なまえに クジラと ついているけど サメの なかま。おなかが ひかるよ。',
'カラスザメ':'くろっぽい からだの ちいさな サメ。カラスザメの なかまは、おなかを ひからせて みを かくすと かんがえられているよ。',
'ツラナガコビトザメ':'せかいで いちばん ちいさい サメの ひとつ。おとなでも 22センチくらいだよ。',
'ユメザメ':'ぜんしんが くろい うろこで おおわれた サメ。400〜1500メートルくらいの ふかい うみに すむよ。',
'ヘラツノザメ':'へらのように ひらたくて ながい はなを もつ サメだよ。',
'ダイオウイカ':'とても おおきく なる イカ。めの おおきさは 27センチほどで、どうぶつの なかで いちばん おおきい めの ひとつだよ。',
'ダイオウホウズキイカ':'せかいで いちばん おもい イカ。うでに くるくる まわる かぎづめが ついているよ。',
'ホタルイカ':'からだが あおく ひかる ちいさな イカ。はるに とやまわんで ひかる すがたが みられるよ。',
'ユウレイイカ':'からだ ぜんぶが ゼリーのように やわらかい、ほそながい イカ。めの まわりに ひかる てんが ならんでいるよ。',
'サメハダホウズキイカ':'からだの ひょうめんに つぶつぶの とっきが ある イカ。からだの ほとんどが すきとおっているよ。',
'ソデイカ':'ひしがたの おおきな ひれを もつ、おおきな イカだよ。',
'コウモリダコ':'タコと イカの あいだのような いきもの。うでの あいだの まくを マントのように ひろげて みを まもるよ。',
'ジュウモンジダコ':'みみのような ひれを うごかして およぐ タコ。メンダコに ちかい なかまだよ。',
'フクロダコ':'からだが すきとおった ゼラチンのように やわらかい、おおきな タコだよ。',
'オウムガイ':'からの なかの くうきを ちょうせつして、うかんだり しずんだり するよ。「いきている かせき」だよ。',
'シンカイヒバリガイ':'うみの そこから あつい みずが わく ところに すむ かい。からだの なかの バクテリアから えいようを もらうよ。',
'シロウリガイ':'うみの そこから みずが しみだす ところに、むれで くらす しろい かい。バクテリアから えいようを もらうよ。',
'ウロコフネタマガイ':'あしが てつを ふくむ うろこで おおわれている まきがい。「スケーリーフット」とも よばれるよ。',
'ダイオウグソクムシ':'ダンゴムシに ちかい なかまで いちばん おおきい。なにも たべずに 5ねんも いきた ことが あるよ。',
'オオグソクムシ':'にほんの ちかくの ふかい うみに すむ グソクムシ。しんだ さかなを たべる そうじやさんだよ。',
'タカアシガニ':'あしを ひろげると 3メートルを こえる こともある、せかいで いちばん おおきい カニだよ。',
'ズワイガニ':'ふゆに たべられる にんきの カニ。ふかい うみの どろの そこに すむよ。',
'ベニズワイガニ':'ズワイガニよりも ふかい ところに すむ、あかい カニだよ。',
'オオエンコウガニ':'500メートルより ふかい うみの そこに すむ カニ。カニかごで とられる ことも あるよ。',
'ユノハナガニ':'うみの そこから あつい みずが わく ところに すむ しろい カニ。めは ほとんど みえないよ。',
'ゴエモンコシオリエビ':'むねの けに バクテリアを そだてて、それを たべて くらしているよ。',
'ボタンエビ':'250〜350メートルくらいの ふかさに すむ エビ。あまくて おいしいので たべものと しても にんきだよ。',
'アカザエビ':'ほそながい はさみを もつ オレンジいろの エビ。うみの そこに あなを ほって すむよ。',
'サクラエビ':'ひるは ふかい ところに いて、よるに あさい ところへ あがってくる ちいさな エビ。からだが ひかるよ。',
'ドウケツエビ':'カイロウドウケツの なかに オスと メスの 2ひきで すむ エビ。おおきく なると そとに でられなく なるよ。',
'カイコウオオソコエビ':'せかいで いちばん ふかい うみ、マリアナかいこうの そこにも すむ ヨコエビの なかまだよ。',
'オオタルマワシ':'サルパと いう いきものの なかみを たべて、からっぽの たるに するよ。その なかで こどもを そだてるんだ。',
'ウルトラブンブク':'ブンブクという ウニの なかまで、いちばん おおきい ほう（20センチくらい）。うみの そこを はいまわって、どろの なかの えいようを たべるよ。',
'ブンブクチャガマ':'まるっこい ウニの なかま。すなの なかに もぐって くらすよ。',
'ユメナマコ':'すきとおった ピンクいろの ナマコ。からだの ひれのような ところを うごかして およげるよ。',
'センジュナマコ':'あしのような ものを うごかして、うみの そこを あるく ナマコ。「うみの ブタ」とも よばれるよ。',
'トリノアシ':'しょくぶつのように みえるけど どうぶつ。ウミユリの なかまで、うでを ひろげて えさを つかまえるよ。',
'セノテヅルモヅル':'うでが きのえだのように なんども わかれている、ヒトデに ちかい なかまの いきもの。ほかの どうぶつに からまって くらすよ。',
'クロカムリクラゲ':'ふかい うみに すむ、あかくろい いろの クラゲ。ひかりを だす ことが できるよ。',
'アカチョウチンクラゲ':'ちょうちんのような かたちの クラゲ。からだの なかが こい あかちゃいろに すけて みえるよ。',
'ダイオウクラゲ':'しょくしゅの かわりに、リボンのような ながい うでを 4ほん もつ クラゲ。うでを あわせると 10メートルにも なるよ。',
'ヒカリボヤ':'ちいさな いきものが たくさん あつまって、つつの かたちに なったもの。あおじろく ひかるよ。',
'オトヒメノハナガサ':'はなのように みえるけど どうぶつ。ヒドロむしの なかまで、6000メートルより ふかい うみでも みつかっているよ。',
'カイロウドウケツ':'ガラスのような ほねで できた かごの かたちの カイメン。なかに ドウケツエビが すんでいるよ。',
'サツマハオリムシ':'くちも おなかも ない いきもの。からだの なかの バクテリアから えいようを もらって いきているよ。',
'オオグチボヤ':'おおきな くちを ひらいて、ながれてくる えさを まつ ホヤの なかまだよ。',
'ホソワニトカゲギス':'ほそながい からだの さかな。あごの したに とても ながい ひげが あるよ。400〜1400メートルくらいの ふかさで くらすよ。',
'スルガホウネンエソ':'うすくて せの たかい からだの さかな。ホウネンエソの なかまは、おなかに ひかる てんが ならんでいるよ。',
'コガシラボウエンギョ':'ぼうえんきょうのような つつの かたちの めを もつ「ボウエンギョ」の なかま。ほそながい からだだよ。',
'クレナイホシエソ':'あかい ひかりを だせる さかな。しんかいの いきものの おおくは あかい ひかりが みえないので、こっそり えものを さがせるよ。',
'タマコンニャクウオ':'あたまが おおきく、オタマジャクシのような かたちの さかな。うろこが なく、からだは ゼリーのような そうで おおわれているよ。しれとこの うみで みつかったよ。',
'ヒメセンジュエビ':'センジュエビの なかま。この なかまは めが みえない かわりに、たくさんの あしに はさみが ついているよ。',
'ベニオオウミグモ':'あしが とても ながい ウミグモの なかま。ほそい くだのような くちで、えものの からだの しるを すうよ。',
'オニハダカ':'ゆびくらいの ちいさな さかな。ふかさ 200〜2000メートルに すんでいて、ちきゅうで いちばん かずが おおい せぼねの ある どうぶつの なかまだと かんがえられているよ。',
'ヨコヅナイワシ':'2016ねんに するがわんの ふかさ 2000メートルより ふかい ところで みつかった、あたらしい しゅるいの さかな。ながさ 1.4メートル、おもさ 25キロにも なる、うみの そこの つよい かりうどだよ。',
'アコウダイ':'ふかさ 300〜700メートルくらいに すむ あかい さかな。つりあげられると みずの おす ちからが かわって、からだが ふくらみ、めが とびだすよ。',
'オオサガ':'「ベニアコウ」とも よばれる あかい さかな。ふかさ 200〜1300メートルの いわばに すみ、10キロより おおきく なる ことも あるよ。',
'トウジン':'あたまの さきが とがった、ソコダラの なかまの さかな。ふかい うみの そこの ちかくで くらしているよ。しずおかけんでは たべられて いるんだって。',
'チゴダラ':'したあごに ひげが ある タラの なかま。ふかさ 150〜880メートルくらいの うみに すみ、ながさは 35センチくらいまで なるよ。',
'イラコアナゴ':'ふかさ 236〜3200メートルの ふかい うみに すむ アナゴの なかま。おみせで うっている アナゴの りょうりに つかわれる ことも あるよ。',
'ヒレタカフジクジラ':'なまえは クジラだけど、ながさ 40〜50センチの ちいさな サメ。ふかさ 200〜900メートルに すみ、からだじゅうが ひかり、とくに おなかが よく ひかるよ。',
'ミズヒキイカ':'ふかさ 1000〜4000メートルくらいに すむ めずらしい イカ。ひものように とても ながい うでを もっていて、すがたを みられる ことは めったに ないよ。',
'トグロコウイカ':'からだの なかに くるくる まいた からを もつ イカ。からの なかの みずを だしいれして、うきしずみ すると かんがえられているよ。2020ねんに はじめて うみで およぐ すがたが さつえい されたよ。',
'クラゲダコ':'からだが すきとおった タコ。つつの かたちの めを もつ ただ ひとつの タコで、ひろい うみを ただよって くらすよ。',
'ホッコクアカエビ':'「あまエビ」の なまえで おなじみの エビ。ふかさ 1000メートルくらいまでの つめたい うみに すむよ。はじめは オスで、おおきく なると みんな メスに かわるよ。',
'シロエビ':'すきとおった ピンクいろで「とやまわんの ほうせき」と よばれる エビ。ふかさ 100〜600メートルで むれに なって およいでいるよ。',
'エッチュウバイ':'にほんかいの ふかさ 200メートルくらいの すなや どろの そこに すむ まきがい。かごを つかって とられ、「しろバイ」とも よばれるよ。',
'クラゲナマコ':'クラゲのような かたちで、うみの なかを ただよって くらす めずらしい ナマコ。こんな くらしを する ナマコは この なかまだけだよ。',
'ホッスガイ':'なまえに「かい」と つくけど、カイメンの なかま。ガラスで できた けの たばを うみの そこに さして、まっすぐ たって くらすよ。',
'ホネクイハナムシ':'うみの そこに しずんだ クジラの ほねに すむ ゴカイの なかま。くちも おなかも なく、ねっこで ほねを とかして えいようを とるよ。あかい はなのように みえるのは メスだよ。',
'マッコウクジラ':'しかくくて おおきな あたまの クジラ。ふかさ 1000メートルまで 10ぷんくらいで もぐり、しんかいで イカなどを つかまえて たべるよ。',
'アカボウクジラ':'ふかさ 2992メートルまで もぐった きろくを もつ クジラ。3じかん42ふんも もぐりつづけた きろくも あるよ。'
};
window.CARDS=[
  ...MLIST.map(([name,f],i)=>({id:name,name,lab:`メンダコ ${i+1}`,m:true,svg:'<g filter="url(#vol)">'+f()+'</g>',desc:DESC[name]})),
  ...LIST.map(([name,t,o,r],i)=>({id:name,name,lab:`No.${i+1}`,gold:!!r,svg:'<g filter="url(#vol)">'+T[t](o)+'</g>',desc:DESC[name]}))
];
})();
