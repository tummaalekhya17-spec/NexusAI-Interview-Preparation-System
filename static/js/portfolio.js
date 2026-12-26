/* Evidence-first reports and targeted practice. Use textContent for user-authored input. */
function element(tag,text,cls){
  const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;
}
let selectPracticeQuestion=null;
function openPracticeQuestion(index){if(selectPracticeQuestion)selectPracticeQuestion(index);field('practicePanel').scrollIntoView({behavior:'smooth',block:'start'});}
function renderPortfolio(r){
  selectPracticeQuestion=null;
  const evidence=document.getElementById('evidencePanel'),practice=document.getElementById('practicePanel'),progress=document.getElementById('progressPanel');
  const reflect=r.assessment==='reflection';const all=r.evidence||[];
  evidence.replaceChildren(element('h2','Question-by-question evidence'),element('p',reflect?'Regional language review. Original responses are saved for self-review without a numeric grade.':'60% content (80% term coverage, 20% unique-word depth) + 25% text clarity + 15% completion. Detected phrases do not prove correctness.','portfolio-muted'));
  if(r.rubricVersion==='5.0')evidence.append(element('p',(r.baseQuestionCount||0)+' main questions · '+(r.followUpCount||0)+' follow-ups'+(typeof r.followUpScore==='number'?' · Follow-up practice average '+r.followUpScore+'/100':'')+'. Follow-ups do not change round qualification.','portfolio-muted'));
  if(!all.length)evidence.append(element('p','No answer evidence recorded.'));
  for(const [i,item] of all.entries()){
    const row=element('details',undefined,'evidence-detail');
    row.append(element('summary',`${i+1}. ${item.round}${item.kind==='followup'?' · Follow-up '+item.depth:''} · ${reflect?(item.answer?"Answered":"Skipped"):item.score+"/100"} — ${item.displayQuestion||item.question}`));
    if(item.kind==='followup')row.append(element('p','Response-based topic: '+item.anchor+' · Reviewed separately','hint'));
    if(item.displayQuestion)row.append(element('p','English: '+item.question,'hint'));
    row.append(element('p',item.answer||'Skipped / not answered','answer-text'));
    if(!reflect)row.append(element('p',`Content: ${item.content}/100 · Clarity: ${item.textClarity}/100 · Completion: ${item.completion}/100 · ${item.words} words`,'portfolio-muted'));
    if(!reflect)for(const [label,terms,cls] of [['Detected concepts',item.matched,'detected'],['Concepts to review',item.missing,'missing']]){
      const wrap=element('div',undefined,'evidence-tags');
      wrap.append(element('strong',label));
      for(const t of terms||[])wrap.append(element('span',t,cls));
      if(!terms?.length)wrap.append(element('span','None','portfolio-muted'));
      row.append(wrap);
    }
    const coaching=coachAnswer(item,reflect),box=element('div',undefined,'answer-coaching');box.append(element('p','Observation: '+coaching.observation),element('p','How to improve: '+coaching.action),element('p','Suggested structure: '+coaching.outline));row.append(box);
    if(item.answer&&!reflect)row.append(semanticReview(item));
    evidence.append(row);
  }
  if(r.closingQA?.length){evidence.append(element('h2','Candidate Q&A'),element('p','Simulated guidance · Not scored','hint'));for(const pair of r.closingQA){const row=element('article',undefined,'closing-exchange');row.append(element('p','You: '+pair.question,'closing-candidate'),element('p','Interviewer: '+pair.reply,'closing-reply'));evidence.append(row);}}
  const exportButton=element('button','Export report (JSON)','btn btn-outline');
  exportButton.onclick=()=>{const blob=new Blob([JSON.stringify(r,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob);const a=element('a');a.href=url;a.download='nexusai-practice-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  evidence.append(exportButton);

  practice.replaceChildren(element('h2','Targeted practice lab'),element('p','Improve a low-scoring answer before another full mock interview. The original saved score remains unchanged.','portfolio-muted'));
  const ordered=all.map((q,index)=>({...q,index})).sort((a,b)=>reflect?Number(Boolean(a.answer))-Number(Boolean(b.answer)):a.score-b.score);
  if(ordered.length){
    const select=element('select');select.setAttribute('aria-label','Choose practice question');
    ordered.forEach((q,i)=>{const o=element('option',`${reflect?(q.answer?'Answered':'Skipped'):q.score+'/100'} · ${q.displayQuestion||q.question}`);o.value=String(i);select.append(o);});
    const prompt=element('p',undefined,'practice-prompt'),ta=element('textarea');ta.rows=5;ta.maxLength=3500;ta.placeholder='Write a revised answer in your own words.';
    const result=element('div',undefined,'practice-result'),note=element('textarea');note.rows=2;note.maxLength=1500;note.placeholder='Study note: what will you revise?';note.setAttribute('aria-label','Study note');
    function load(){const q=ordered[Number(select.value)];prompt.textContent=reviewAdvice(q,reflect);ta.value=r.revisions?.[q.index]?.answer??q.answer??'';note.value=r.revisions?.[q.index]?.note||'';result.textContent=r.revisions?.[q.index]?'Saved revision available.':'';}
    select.onchange=load;load();
    selectPracticeQuestion=index=>{const at=ordered.findIndex(x=>x.index===index);if(at>=0){select.value=String(at);load();}};
    const btn=element('button',reflect?'Check revision':'Evaluate revised answer','btn btn-outline');btn.onclick=()=>{
      const q=ordered[Number(select.value)];
      if(reflect){result.textContent=ta.value.trim()?'Revision ready. Verify factual accuracy with your reference material and save it below.':'Write a revised answer first.';return;}
      const revised=Engine.evaluate(ta.value,{q:q.question,kw:q.keywords||[],roundName:q.round});
      const d=revised.score-q.score;
      result.replaceChildren(element('strong',`Original ${q.score}/100 → Revised ${revised.score}/100 (${d>=0?'+':''}${d})`),element('p','Still to review: '+(revised.missing.join(', ')||'All expected phrases detected. Verify factual correctness independently.')));
    };
    const save=element('button','Save revision & study note','btn btn-primary');
    save.onclick=async()=>{const q=ordered[Number(select.value)];if(!ta.value.trim()){result.textContent='Write a revised answer first.';return;}save.disabled=true;try{await saveRevision(r,q.index,ta.value.trim(),note.value.trim());result.textContent='Saved to this interview. Your original answer is unchanged.';}catch(e){result.textContent=e.message;}finally{save.disabled=false;}};
    practice.append(select,prompt,ta,note,btn,save,result);
  }else practice.append(element('p','Complete an interview first.'));
  const gaps=r.skillGaps||[];
  practice.append(element('h3','Role skill gap checklist'));
  if(gaps.length){const list=element('ul');for(const gap of gaps.slice(0,10))list.append(element('li','Learn '+gap+' and build one small example you can explain.'));practice.append(list);}
  else practice.append(element('p','No unmatched requirements in this saved skill profile; verify practical competence.'));

  progress.replaceChildren(element('h2','Same-role progress'));
  if(reflect){progress.append(element('p','Regional practice is saved as answers and study notes. Compare content with earlier sessions in History.'));return;}
  const previous=DB.userSessions(APP.session?.id).filter(x=>x.id!==r.id&&x.jobTitle===r.jobTitle&&JSON.stringify(x.jobSkills)===JSON.stringify(r.jobSkills)&&typeof x.score==='number'&&x.language===r.language&&x.mode===r.mode&&x.rubricVersion===r.rubricVersion&&x.interviewPassed===r.interviewPassed&&new Date(x.ts||x.calculatedAt)<new Date(r.ts||r.calculatedAt));
  if(previous.length){
    const last=previous[0],diff=r.score-last.score;
    progress.append(element('strong',`Previous ${last.score}/100 → Current ${r.score}/100 (${diff>=0?'+':''}${diff})`),element('p','Compares the same role and outcome under the same rubric; question sets may differ.','portfolio-muted'));
    for(const x of [r,...previous.slice(0,4)].reverse()){
      const row=element('div',undefined,'progress-row'),bar=element('div',undefined,'progress-track'),fill=element('div',undefined,'progress-fill');
      fill.style.width=x.score+'%';bar.append(fill);row.append(element('span',new Date(x.ts||x.calculatedAt).toLocaleDateString()),bar,element('strong',x.score+'/100'));progress.append(row);
    }
  }else progress.append(element('p','Complete another session for this role with the same outcome to compare practice results.'));
}
async function deleteHistory(){
  if(!confirm('Delete every saved interview report for this account?'))return;
  try{await API.call('history/delete',{});DB.sessions=[];APP.lastResult=null;initHistory();showToast('Interview history deleted.','ok');}
  catch(e){showToast(e.message,'err');}
}
