function languageName(r){return LANGUAGES[r.language||'en-IN']||'English';}
function reviewAdvice(item,reflect=false){const c=coachAnswer(item,reflect);return c.action+' '+c.outline;}
function renderHistory(){
 if(!APP.session){goTo('login');return;}
 const sessions=DB.userSessions(APP.session.id),term=field('historySearch').value.trim().toLowerCase();
 const filtered=sessions.filter(s=>[s.jobTitle,s.branch,languageName(s),s.mode,s.ts].join(' ').toLowerCase().includes(term));
 const total=sessions.reduce((n,s)=>n+(s.evidence?.length||0),0),answered=sessions.reduce((n,s)=>n+(s.evidence||[]).filter(e=>e.answer?.trim()).length,0);
 field('historySummary').replaceChildren(element('p',sessions.length+' saved sessions · '+total+' questions collected · '+answered+' responses','history-count'));
 const rows=filtered.map(s=>{
  const card=element('article',undefined,'history-card'),hdr=element('div',undefined,'history-head'),head=element('div');
  head.append(element('h3',s.jobTitle),element('p',[new Date(s.ts||s.calculatedAt).toLocaleString(),s.branch,languageName(s),s.mode==='subject'?'Subject viva':'Role interview'].filter(Boolean).join(' · '),'hint'));
  hdr.append(head,element('strong',typeof s.score==='number'?s.score+'/100':'Review mode','history-score'));card.append(hdr);
  const count=(s.evidence||[]).length,low=(s.evidence||[]).filter(x=>!x.answer?.trim()||(typeof x.score==='number'&&x.score<70)).length;
  card.append(element('p',count+' asked'+(s.followUpCount?' · '+s.followUpCount+' follow-ups':'')+(s.closingQA?.length?' · '+s.closingQA.length+' candidate questions':'')+' · '+low+' to revisit · '+Object.keys(s.revisions||{}).length+' saved revisions','hint'));
  const buttons=element('div',undefined,'export-actions');
  for(const [label,action] of [['Open review',()=>{APP.lastResult=s;goTo('results');}],['Full report PDF',()=>printReport(false,s)],['Questions PDF',()=>printReport(true,s)]]){
   const b=element('button',label,label==='Open review'?'btn btn-primary':'btn btn-outline');b.onclick=action;buttons.append(b);
  }
  card.append(buttons);return card;
 });
 field('histList').replaceChildren(...rows);
 if(!rows.length)field('histList').textContent=sessions.length?'No matching sessions.':'No saved interviews. Finish or end an interview to collect questions and answers.';
}
function paperRoot(title){
 let paper=field('printout');
 if(!paper){paper=element('article');paper.id='printout';document.body.append(paper);}
 paper.replaceChildren(element('h1','NexusAI · '+title),element('p','Saved interview practice · '+new Date().toLocaleDateString()));return paper;
}
function printPaper(title){const old=document.title;document.title=title;try{window.print();}finally{document.title=old;}}
function questionSection(paper,x,i,r,only){
 const section=element('section',undefined,'print-question');
 section.append(element('h3',(i+1)+'. '+x.round+(x.kind==='followup'?' · Follow-up '+x.depth:'')+' · '+(x.displayQuestion||x.question)));
 if(x.displayQuestion&&x.displayQuestion!==x.question)section.append(element('p','English: '+x.question));
 if(!only){
  if(x.kind==='followup')section.append(element('p','Response-based topic: '+x.anchor+' · Scored separately'));
  const coaching=coachAnswer(x,r.assessment==='reflection');
  section.append(element('p','Original response: '+(x.answer||'Skipped')),
    element('p','Observed evidence: '+coaching.observation),
    element('p',typeof x.score==='number'?'Practice score: '+x.score+'/100 · Content '+x.content+' · Clarity '+x.textClarity:'Review mode · no numeric assessment'),
    element('p','Review guidance: '+reviewAdvice(x,r.assessment==='reflection')));
  if(typeof x.score==='number')section.append(element('p','Expected terms detected: '+(x.matched?.join(', ')||'None')),element('p','Expected terms to review: '+(x.missing?.join(', ')||'None')));
  const revised=r.revisions?.[i];if(revised)section.append(element('p','Saved revision: '+revised.answer),element('p',revised.note?'Study note: '+revised.note:''));
 }
 paper.append(section);
}
function printReport(only=false,r=APP.lastResult){
 if(!r)return;
 const paper=paperRoot(only?'Interview questions':'Performance report');
 paper.append(element('h2',r.jobTitle),element('p',[new Date(r.ts||r.calculatedAt).toLocaleString(),r.branch,languageName(r)].filter(Boolean).join(' · ')));
 if(!only){
  paper.append(element('p',typeof r.score==='number'?'Practice score '+r.score+'/100 · Rubric '+r.rubricVersion:'Regional practice · no numeric score'),
    element('p','Practice record; this does not certify correctness or suitability for employment.'),element('p','Skills to review: '+(r.skillGaps?.join(', ')||'None identified')),element('p',r.lighting||''));
  if(r.rubricVersion==='5.0')paper.append(element('p','Main questions: '+r.baseQuestionCount+' · Follow-ups: '+r.followUpCount+(typeof r.followUpScore==='number'?' · Follow-up practice average '+r.followUpScore+'/100':'')+'. Round qualification uses main questions only.'));
  for(const row of r.roundResults||[])paper.append(element('p',row.round+' · '+row.answered+'/'+row.expectedQuestions+' answered'+(typeof row.score==='number'?' · '+row.score+'/100':'') ));
  printCoachingFeedback(paper,r);
 }
 for(const [i,x] of (r.evidence||[]).entries())questionSection(paper,x,i,r,only);
 if(!only&&r.closingQA?.length){paper.append(element('h2','Candidate Q&A · Simulated guidance (not scored)'));for(const pair of r.closingQA)paper.append(element('p','You: '+pair.question),element('p','Interviewer: '+pair.reply));}
 if(!r.evidence?.length)paper.append(element('p','No questions captured.'));
 printPaper(only?'NexusAI_Interview_Questions':'NexusAI_Performance_Report');
}
function printQuestionLibrary(){
 const sessions=DB.userSessions(APP.session?.id);
 if(!sessions.length){showToast('Complete or end an interview first.','warn');return;}
 const paper=paperRoot('Question revision library');
 for(const r of sessions.slice().reverse()){
  paper.append(element('h2',r.jobTitle+' · '+new Date(r.ts||r.calculatedAt).toLocaleDateString()),element('p',languageName(r)));
  for(const [i,x] of (r.evidence||[]).entries())questionSection(paper,x,i,r,true);
 }
 printPaper('NexusAI_All_Asked_Questions');
}
async function saveRevision(r,index,answer,note){
 if(!r.id)throw Error('Save the original interview first.');
 const response=await API.call('interviews/revision',{id:r.id,index,answer,note});
 r.revisions=response.revisions;
 const saved=DB.sessions.find(x=>x.id===r.id);
 if(saved)saved.revisions=r.revisions;
}
