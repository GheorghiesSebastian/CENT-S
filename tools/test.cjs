const fs=require('fs'),vm=require('vm'),script=name=>fs.readFileSync(name+'.html','utf8').split('<script>')[1].split('</script>')[0];
const stub=script('tools/mock_template').split('/*FACTORIES*/')[0];
for(const name of ['maths','reasoning']){
 const code=stub+'\nconst document=new Proxy(__doc(),{get:(d,k)=>k==="createElement"?()=>({textContent:"test",querySelectorAll:()=>[],innerText:"test",style:{},remove(){}}):d[k]}),window=__STUB,localStorage=__STUB,setInterval=__z,clearInterval=__n,addEventListener=__n,setTimeout=__z,scrollTo=__n;\n'+script(name);
 vm.runInNewContext(code+'\n'+fs.readFileSync('tools/tests/subject.js','utf8'),{console,name},{timeout:90000})
}
{
const vm=require('vm'),fs=require('fs');
const code=fs.readFileSync('mock.html','utf8').split('<script>')[1].split('</script>')[0];
vm.runInNewContext(code+`
const document=__doc(),window=__STUB;
for (const [k,n] of Object.entries({maths:15,reasoning:15,chemistry:10,physics:5})){
 const engine=FACT[k]();
 for(let i=0;i<5;i++){
 const qs=engine.gen(n,i%2===1); if(i%2&&["maths","reasoning"].includes(k)&&!qs.every(q=>q.challenge))throw Error(k+" challenge"); if(qs.length!==n)throw Error(k);
 if(k==="maths"&&i%2===0&&qs.filter(q=>q.concept).length!==2)throw Error("mock statement count");
 if(k==="maths"&&i%2===0&&!qs.some(q=>q.family&&!q.concept))throw Error("no applied algebra item");
 for(const q of qs)if(q.ci<0||!q.o[q.ci]||!q.x(null))throw Error(k+q.q)
 }
 console.log(k,'ok')
}`,{console,localStorage:{getItem:()=>null,setItem:()=>{}}});
}
