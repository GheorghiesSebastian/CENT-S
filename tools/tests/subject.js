const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
let count=0;
function validate(q){
 assert(q && q.o.length===5&&q.o.filter(x=>x.c).length===1&&new Set(q.o.map(x=>x.v)).size===5&& !/undefined|NaN|\[object Object\]/.test(JSON.stringify(q)),JSON.stringify(q)?.slice(0,600));
 ++count;
}
banFp=new Set();
for(const g of G.filter(g=>g.extra||g.sample||g.section))for(let i=0;i<100;i++){const q=mk(g);assert(q,'bad '+g.id);validate(q);assert(q.h.length>=2&&q.e===q.o.find(x=>x.c).v,q.q)}
for(topic of ['all',...Object.keys(TP)])for(mode of ['foundation','challenge','extra','hard','core','theory','exam'])for(N of [5,10,15,20,30]){
 const test=draw15();
 assert(test.length===N,[name,topic,mode,N,test.length]);
 assert(new Set(test.map(q=>q.fp)).size===N,'duplicate');
 for(const q of test){if(mode==='challenge')assert(q.challenge,'challenge filter');validate(q);assert(topic==='all'||q.t===topic,'topic')}
}
console.log(name,count)
topic='all';mode='extra';N=15;mins=30;start();
for(let i=0;i<N;i++){go(i);pick(qs[i].o.findIndex(x=>x.c));assert(qs[i].o[ans[i]].c,'pick');hs[i]=true;hint()}
left=1;tick();assert(phase==='res','timer submission');
if(name==='maths'){
 lclassify();
 for(const b of BUL)assert(G.some(g=>g.extra&&g.bul===b.id),b.id);
 for(const g of G.filter(g=>g.extra||g.sample||g.section)){
  const q=lmk(g);assert(notesFor(q).length>0,'notes '+g.bul);
 }
}
// Independent answers for representative generated questions.
function verify(pattern,solve){
 let found=false;
 banFp=new Set();
 for(const g of G.filter(g=>g.foundation)){
  if(!pattern.test(mk(g).q))continue;
  found=true;
  for(let i=0;i<80;i++){
   const q=mk(g),match=q.q.match(pattern);
   assert(match&&q.e===M(solve(...match.slice(1).map(Number))),q.q+' '+q.e);
  }
 }
 assert(found,pattern);
}
if(name==='maths'){
 verify(/^Solve √\(x \+ (\d+)\) = x \+ (\d+)/,(n,k)=>{
  for(let x=-k;x<200;x++)if(Math.sqrt(x+n)===x+k)return x;
 });
 verify(/largest integer below √(\d+)/,n=>Math.floor(Math.sqrt(n)));
 verify(/bells ring every (\d+) and (\d+) minutes/,(a,b)=>{let n=a;while(n%b)n+=a;return n});
 verify(/mean of (\d+) values is (\d+).*mean of (\d+)/,(n,m,r)=>n*m-(n-1)*r);
}else{
 verify(/seat (\d+) guests.*seats (\d+)/,(n,k)=>Math.ceil(n/k));
 verify(/U = \{1, …, (\d+)\}, A contains the even/,n=>Array.from({length:n},(_,i)=>i+1).filter(x=>x%2===0&&x%3).length);
 verify(/Of (\d+) students, (\d+) play tennis and (\d+) swim/,(n,a,b)=>2*n-a-b);
 verify(/(\d+) identical printers finish an order in (\d+) hours.*would (\d+) printers/,(n,h,k)=>n*h/k);
}
banFp=new Set();
for(const g of G.filter(g=>g.challenge)){
 for(let i=0;i<100;i++){
  const q=mk(g);
  assert(q,'failed challenge '+g.id);
  validate(q);
  assert(q.challenge&&q.e===q.o.find(x=>x.c).v&&q.h.length>=3&&!q.sol.includes('data-ol'),q.q);
  q.o.forEach((x,j)=>assert(q.sol.includes('class="ol">'+'ABCDE'[j]+'</span> · '+x.v+'</b>'),q.q));
 }
}
console.log(name,'including challenge samples',count);
// Recompute selected challenge answers from the displayed prompt.
const ints=(lo,hi)=>Array.from({length:Math.max(0,hi-lo+1)},(_,i)=>lo+i);
const values=s=>s.match(/\d+(?:\.\d+)?/g).map(Number);
let checked=0;
for(const g of G.filter(g=>g.challenge)){
 for(let i=0;i<60;i++){
  const q=mk(g),s=q.q;
  let ans;
  if(s.startsWith('A price rises')){
   const [now]=values(s);
   ans=Number(((100/now-1)*100).toFixed(2))+'%';
  }else if(s.startsWith('Find the smallest multiple')){
   const [m,base,r,d]=values(s);
   ans=ints(base+1,base+m*d).find(x=>x%m===0&&x%d===r);
  }else if(s.startsWith('What is the greatest integer at most')){
   const [a,b]=values(s);
   ans=Math.floor(1/(Math.sqrt(a)-Math.sqrt(b)));
  }else if(s.startsWith('How many integers satisfy (x²')){
   const [r,a,b,c]=values(s);
   ans=ints(-c+1,c-1).filter(x=>x!==a&&(x*x-r)/(x-a)<=b).length;
  }else if(s.startsWith('For which k does x²')){
   const [sum,,gap]=values(s);
   ans=ints(1,sum**2).find(k=>Math.sqrt(sum*sum-4*k)===gap);
  }else if(s.startsWith('For how many integer values of t')){
   const [a,b]=values(s);
   ans=ints(0,a+1).filter(t=>new Set([a-t,a+t].filter(y=>y>b)).size===2).length;
  }else if(s.startsWith('How many integers x in [0,')){
   const [,hi,a,b]=values(s);
   ans=ints(0,hi).filter(x=>x!==b&&(x-a)/(x-b)>=1).length;
  }else if(s.startsWith('A metal sphere')){
   const [r,,h]=values(s);ans=Math.floor((4*Math.PI*r**3/3)/(Math.PI*r**2*h/3));
  }else if(s.startsWith('A team of three')){
   const [n]=values(s);ans=0;
   for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)
    if([a,b,c].filter(x=>x<2).length===1)ans+=[a,b,c].filter(x=>x>=2).length;
  }else if(s.startsWith('Two counters are sampled')){
   const [r,b]=values(s);let good=0,total=0;
   for(let a=0;a<r+b;a++)for(let j=a+1;j<r+b;j++){
    if(a<r||j<r)total++;if(a<r&&j<r)good++;
   }
   ans=F(good,total);
  }else if(s.startsWith('A book has more')){
   const [lo,hi,r4,r5]=values(s);
   const options=ints(lo+1,hi-1).filter(x=>x%4===r4&&x%5===r5);
   assert(options.length===1,s);ans=options[0];
  }else if(s.startsWith('A pass costs')){
   const [fee,a,b]=values(s);ans=ints(1,100).find(x=>fee+a*x<b*x);
  }else if(s.startsWith('A bus has')){
   const [rows,seats,n]=values(s);
   ans=2*ints(1,100).find(x=>x*rows*seats>=n+2*x);
  }else if(s.startsWith('A courier travels')){
   const [d,a,b,t]=values(s);ans=2*d/(d/a+d/b+t);
  }else if(s.startsWith('Five talks')){
   const [a,b,c,,d,e]=s.match(/\b(?:Lina|Milo|Nora|Ravi|Ines|Theo|Max|Bea|Elio|Ari)\b/g);
   const slot=values(s).at(-1),possible=new Set();
   for(let first=1;first<=3;first++)for(const second of ints(first+1,5))
    for(const fourth of ints(1,4))for(const fifth of ints(fourth+1,5)){
     const pos=[first,second,first+2,fourth,fifth];
     if(new Set(pos).size===5)possible.add([a,b,c,d,e][pos.indexOf(slot)]);
    }
   assert(possible.size===4,s);ans=[a,b,c,d,e].find(n=>!possible.has(n));
  }else if(s.startsWith('One person holds')){
   const names=s.match(/\b(?:Lina|Milo|Nora|Ravi|Ines|Theo|Max|Bea|Elio|Ari)\b/g);
   const [a,b,c,d,,,,,e]=names;
   const votes=[a,b,c,d,e].filter(n=>[n!==a,[c,d].includes(n),n!==b,[a,e].includes(n),n!==d].filter(Boolean).length===values(s)[0]);
   assert(votes.length===1,s);ans=votes[0];
  }else continue;
  assert(M(ans)===q.e,s+' expected '+ans+' got '+q.e);checked++;
 }
}
console.log(name,checked,'independently checked challenge answers');
assert(G.filter(g=>g.extra).length===(name==='maths'?72:45),'revised count');
topic='all';N=15;mode='exam';
for(let i=0;i<80;i++){
 const paper=draw15();
 assert(paper.length===15&&paper.every(q=>!q.foundation),'exam length or pool');
 if(name==='maths')assert(paper.some(q=>q.family&&!q.concept),'applied algebra coverage');
 assert(paper.filter(q=>q.concept).length===(name==='maths'?2:0),'statement quota');
 assert(paper.every(q=>!q.th||q.concept),'theory leak');
 assert(new Set(paper.map(q=>q.fp)).size===15,'repeat');
 for(const [t,n] of Object.entries(name==='maths'?{N:3,A:3,G:3,F:3,L:1,C:1,S:1}:{L:5,D:5,P:5}))
  assert(paper.filter(q=>q.t===t).length===n,'topic coverage '+t);
 paper.forEach(validate);
}
console.log(name,'80 mixed papers passed');
if(name==='maths'){
 for(mode of ['hands','methods'])for(topic of ['all',...Object.keys(TP)])for(N of [10,15,20,30]){
  const paper=draw15();
  assert(paper.length===N,[mode,topic,N,paper.length]);
  assert(paper.every(q=>!q.concept&&!q.foundation&&!q.th),'unexpected theory');
  if(mode==='methods')assert(paper.every(q=>q.method||q.src),'methods pool');
  paper.forEach(validate);
 }
}
banFp=new Set();
let independent=0;
for(const g of G.filter(g=>g.extra||g.sample||g.section)){
 for(let i=0;i<60;i++){
  const q=mk(g),s=q.q;
  let answer;
  const [a,b,c,d,e,f]=values((''+s+' 0').replaceAll('−','-').replaceAll('²',''));
  if(s.startsWith('How many integers n satisfy'))answer=ints(-100,100).filter(x=>2*x+1> -Math.sqrt(a)&&2*x+1<=d).length;
  else if(s.startsWith('What is the least integer k for'))answer=Math.ceil(2*Math.sqrt(a));
  else if(s.startsWith('When 2n is divided'))answer=(ints(1,b).find(x=>(2*x)%b===1)**2+d)%b;
  else if(s.startsWith('Two lights flash'))answer=ints(1,c).filter(x=>x%a===0&&x%b===0).length;
  else if(s.startsWith('How many integers solve (x +'))answer=ints(-a,b).filter(x=>(x+a)*(x-b)<0&&Math.abs(x)>=2).length;
  else if(s.startsWith('What is the sum of all real solutions of √'))answer=ints(-a,a+30).filter(x=>Math.sqrt(x+a)===Math.abs(x+b)).reduce((u,v)=>u+v,0);
  else if(s.startsWith('A regular polygon')||s.startsWith('Each interior angle')){let n=360/(180-a);answer=ints(1,n).reduce((sum,i)=>sum+ints(i+1,n).filter(j=>j-i!==1&&j-i!==n-1).length,0)}
  else if(s.startsWith('How many integer inputs belong'))answer=ints(-a,b).filter(x=>Number.isFinite(Math.sqrt(x+a)/Math.sqrt(b-x))).length;
  else if(s.startsWith('For how many integer k does'))answer=ints(0,a*2).filter(k=>ints(1,3*a).filter(x=>Math.abs(x-a)===k).length===2).length;
  else if(s.startsWith('Archive A starts'))answer=ints(0,20).find(n=>a*3**n===b*3**Math.floor(n/2));
  else if(s.startsWith('A group has')&&s.includes('seniors'))answer=ints(1,a+b).reduce((n,x)=>n+ints(x+1,a+b).filter(y=>x<=a||y<=a).length,0);
  else if(s.startsWith('A list contains')&&s.includes('sixth value')){
   const xs=ints(-50,100).filter(x=>{const sorted=[a,b,c,d,e,x].sort((x,y)=>x-y);return (sorted[2]+sorted[3])/2===f});
   assert(xs.length===1,s);answer=xs[0]
  }
  else if(s.startsWith('A display cycles'))answer=ints(1,7).find(x=>(x-1+e*f)%7===3);
  else if(s.startsWith('How many points with positive integer coordinates'))answer=ints(1,a).reduce((n,x)=>n+ints(1,a).filter(y=>x+y<a).length,0);
  else if(s.startsWith('A teacher can select two'))answer=ints(1,30).find(k=>k*(k-1)/2===a),answer*=answer+1;
  else if(s.startsWith('A teacher can give'))answer=ints(1,100).find(x=>a*x+b===c*x-d);
  else if(s.startsWith('A tailor cuts'))answer=ints(1,100).find(n=>n*Math.floor(b/(a+c))>=d);
  else if(s.startsWith('Plan A costs'))answer=ints(1,200).filter(n=>a+b*n>c+d*n).length;
  else if(s.startsWith('A hall must seat'))answer=ints(1,100).find(t=>t*(b-1)>=a);
  else if(s.startsWith('A shuttle must carry')){let remaining=a,t=0;while(remaining>0){t+=c;remaining-=b;if(remaining>0)t+=c}answer=t}
  else if(s.startsWith('A tank is')&&s.includes('half full'))answer=ints(1,1000).find(n=>a*n-100*b+100*c===50*n);
  else if(s.startsWith('Of ')&&s.includes('chose neither course'))answer=ints(0,a).find(x=>x+2*x+d+b+c===a);
  else if(s.startsWith('A group has')&&s.includes('speak Spanish'))answer=Math.min(a-b-c,a-b-d);
  else if(s.startsWith('A club invited'))answer=100*c/a;
  else continue;
  assert(M(answer)===q.e,s+' expected '+answer+' got '+q.e);independent++;
 }
}
console.log(name,independent,'independent revision checks');

if(name==='maths'){
 const focused=G.filter(g=>g.family);
 assert(focused.length===18,'expected three variations per family');
 // Test the generated polynomials by point evaluation instead of expanding again.
 function evaluate(p,x){
  const terms=p.replace(/<sup>(\d+)<\/sup>/g,'^$1').replaceAll('−','-').replaceAll(' ','').match(/[+-]?[^+-]+/g);
  return terms.reduce((total,t)=>{
   if(!t.includes('x'))return total+Number(t);
   const [factor,power]=t.split('x');
   return total+(factor==='-'?-1:factor==='+'||!factor?1:Number(factor))*x**(power?Number(power.slice(1)):1);
  },0)
 }
 let tested=0;
 const histogram=new Map();
 for(const [idx,g] of focused.entries()){
  let valid=0;
  for(let a=2;a<=8;a++)for(let b=2;b<=7;b++)for(let c=2;c<=5;c++){
   const q=g.make(a,b,c);
   if(!q)continue; // a collision between choices is discarded before display
   valid++;tested++;
   assert(q.w.length===4&&new Set([q.e,...q.w]).size===5&&q.h.length===3,q.q);
   const values=ints(-36,36);
   let expected;
   switch(idx){
    case 0: expected=values.find(x=>Math.abs(c*x-(a*b-x)-((c+1)*a-a*b))<1e-10);break;
    case 1: expected=values.find(k=>(k+b)*a-(c-k*a)===a*b-c+2*a*(b-c));break;
    case 2: {const x=values.find(x=>c*x+b===c*a+b);expected=values.find(k=>k*x+b*b===a*b+b*b)-x;break}
    case 3: {const x=values.filter(x=>x*x-2*c*b*x+c*c*b*b===0);assert(x.length===1,q.q);expected=x[0]**2-b*b-x[0];break}
    case 4: {const x=values.find(x=>{const y=a+2*b-x;return x*x+y*y===2*x*y+a*a});expected=x*(a+2*b-x);break}
    case 5: {const pairs=values.flatMap(x=>values.filter(y=>x*x-2*a*x+y*y+2*b*y===-a*a-b*b).map(y=>x+y));assert(pairs.length===1,q.q);expected=pairs[0];break}
    case 6: expected='y = −'+b;break;
    case 7: expected='x − '+a+' = '+b;break;
    case 8: expected='x(y + '+a+') = 1';break;
    case 9: case 10: case 11:{
     const conditions=[
      (x,y)=>Math.abs(x)===a&&Math.abs(x*x+y*y-[a*a-1,a*a,a*a+b][c%3])<1e-8,
      (x,y)=>Math.abs(x-b)===a&&Math.abs(y*y+x-[b,b+a,b+a+1,b+2*a][c-2])<1e-8,
      (x,y)=>Math.abs(x)===a&&Math.abs(y)===a&&x-y===[0,a,2*a,2*a+b][c-2]
     ];
     const roots=[...new Set(ints(0,32).flatMap(r=>[Math.sqrt(r),-Math.sqrt(r),r,-r]))];expected=values.reduce((sum,x)=>sum+roots.filter(y=>conditions[idx-9](x,y)).length,0);
     histogram.set(expected,1);break;
    }
    case 12: case 14:{
     const f=idx===12?x=>(x+a*b)*(x*x-b)-c*x*b:x=>x*x-a*x*(x-b)+(x-b)**2+c*(x-b);
     const correct=[q.e,...q.w].filter(p=>[-2,-1,0,1,2].every(x=>evaluate(p,x)===f(x)));
     assert(correct.length===1,q.q);expected=correct[0];break;
    }
    case 13:{const f=x=>(x-a*b)*(b*x-b*b)+c*b*x;expected=(f(1)-f(-1))/2;break}
    case 15:expected=P('r',b)+(a%2===0?' &gt; r':' &lt; r');break;
    case 16:{const x=c%2===0?0.5:2;expected=[-a,a+b].sort((j,k)=>x**k-x**j)[0];expected=P('t',expected);break}
    case 17:{const x=b%2===0?0.5:2;expected=c*x/(1+c*x)<c/(c+1)?'0 &lt; v &lt; '+F(c,c+1):F(c,c+1)+' &lt; v &lt; 1';break}
   }
   assert(M(expected)===q.e,[idx,q.q,expected,q.e]);
  }
  assert(valid>60,'too few valid variants for '+idx);
 }
 assert(histogram.size===5,'branch count coverage');
 topic='all';mode='focus';
 for(N of [10,15,20,30])for(let i=0;i<8;i++){
  const paper=draw15();
  assert(new Set(paper.map(q=>q.fp)).size===N,'focus length or repetition');
  assert(new Set(paper.map(q=>q.family)).size===6&&paper.every(q=>q.family&&notesFor(q).length),'family coverage');
  paper.forEach(validate);
 }
 console.log(tested,'valid parameter combinations and 32 focused papers checked');
}
