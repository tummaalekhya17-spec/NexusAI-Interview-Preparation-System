/* Pure, deterministic practice rubric. It measures proxies, not truth or personality. */
const Engine = (() => {
  const alias = {'react.js':'react','reactjs':'react','nodejs':'node.js','postgres':'postgresql','html5':'html','css3':'css','nlp':'natural language processing','rest apis':'rest api','golang':'go','angularjs':'angular','verilog hdl':'verilog','system verilog':'systemverilog','c plus plus':'c++'};
  const normalize = s => String(s||'').toLowerCase().trim().replace(/\s+/g,' ');
  const canon = s => alias[normalize(s)] || normalize(s);
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const words = s => normalize(s).match(/[a-z0-9]+(?:['-][a-z0-9]+)*/g)||[];
  // Lookarounds correctly handle C++, C#, and punctuation unlike \b after symbols.
  function mentions(text, term) {
    const t=normalize(term);
    return !!t && new RegExp('(?<![a-z0-9_])'+escape(t).replace(/ /g,'\\s+')+'(?![a-z0-9_])','i').test(text||'');
  }
  function matchSkills(profile, required) {
    const keys=new Set(profile.map(canon));
    const distinct=[...new Map(required.map(s=>[canon(s),s])).values()];
    const matched=distinct.filter(s=>keys.has(canon(s)));
    const missing=distinct.filter(s=>!keys.has(canon(s)));
    return {matched,missing,score:distinct.length?Math.round(100*matched.length/distinct.length):0};
  }
  function evaluate(answer, q, transcript='', spokenSeconds=0){
    const text=String(answer||'').trim(), w=words(text), terms=[...new Set((q.kw||[]).map(normalize).filter(Boolean))];
    const matched=terms.filter(t=>mentions(text,t)), missing=terms.filter(t=>!matched.includes(t));
    const coverage=terms.length?matched.length/terms.length:0;
    // Repetition alone cannot inflate depth.
    const depth=Math.min(1,new Set(w).size/30), meaningful=w.length>=5;
    const content=meaningful?Math.round(100*(0.8*coverage+0.2*depth)):0;
    const speechWords=words(transcript).length;
    const fillers=(String(transcript||'').match(/\b(?:um+|uh+|erm|you know|i mean)\b/gi)||[]).length;
    const textClarity=meaningful?Math.round(100*(0.5*Math.min(1,(new Set(w).size/w.length)/0.7)+0.5*depth)):0;
    const completion=meaningful?Math.round(100*(0.5+0.5*depth)):0;
    const score=Math.round(0.6*content+0.25*textClarity+0.15*completion);
    return {question:q.q,round:q.roundName||q.tag||'Practice',tag:q.tag||'',answer:text,matched,missing,words:w.length,content,textClarity,completion,score,meaningful,speechWords,fillers,spokenSeconds,pace:speechWords>0&&spokenSeconds>=5?Math.round(speechWords/(spokenSeconds/60)):null};
  }
  const mean=(xs,key)=>xs.length?Math.round(xs.reduce((s,x)=>s+x[key],0)/xs.length):0;
  function round(evidence,expected,passMark){
    const answered=evidence.filter(x=>x.meaningful).length;
    const score=expected?Math.round(evidence.reduce((a,b)=>a+b.score,0)/expected):0;
    return {score,answered,skipped:Math.max(0,expected-answered),passed:answered===expected&&score>=passMark};
  }
  return {mentions,canon,words,matchSkills,evaluate,mean,round};
})();
if(typeof module!=='undefined') module.exports=Engine;
