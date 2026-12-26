/* Evidence-linked coaching, not an LLM or factual correctness verifier.
   Every finding comes from the saved answer, rubric or completion record. */
function shortText(str,n=170){let s=String(str||'').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s;}
function answerIsMeaningful(e){return typeof e.meaningful==='boolean'?e.meaningful:Boolean(e.answer?.trim()&&String(e.answer).trim().split(/\s+/).length>=5);}
function usefulTerms(xs){return Array.isArray(xs)?[...new Set(xs.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim()))]:[];}
function answerOutline(item){
 const label=((item.round||'')+' '+(item.tag||'')+' '+(item.question||'')).toLowerCase();
 if(/managerial|group discussion|conflict|teamwork|leadership|deadline|prioriti|behavio|disagreement/.test(label))
   return 'Situation: briefly describe the real context → Task: your responsibility → Action: explain your decision and communication → Result: give the outcome and what you learned (STAR).';
 if(/introduction|resume|introduce yourself|education|tell me about yourself/.test(label))
   return 'Start with your education or current role → mention 1–2 relevant skills → describe a genuine project/internship and your own contribution → connect it to this role.';
 if(/hr round|career goal|strength|weakness|motivation|why.*role|why.*hire/.test(label))
   return 'Answer the question directly → give a genuine supporting example → connect it to the role → conclude with a realistic learning or career goal.';
 if(/test|verify|debug|troubleshoot|problem|error|failure/.test(label))
   return 'Identify the problem or requirement → explain your approach and reasoning → describe an input/test case and expected result → explain how you would confirm or improve it.';
 return 'Define the concept in your own words → explain how or why it works → give a concrete example or application → mention a limitation, trade-off or verification method if relevant.';
}
function coachAnswer(item,reflect=false){
 const a=String(item.answer||'').trim(),matched=usefulTerms(item.matched),missing=usefulTerms(item.missing),words=Number.isFinite(item.words)?item.words:(a?a.split(/\s+/).length:0);
 const outline=answerOutline(item);
 if(!a)return {observation:'No answer submitted. There is no response to assess.',action:'Review the question, recall the concept without notes, then try a complete response using the outline below.',outline};
 if(reflect)return {observation:'A response was saved for self-review. No reliable numeric English assessment was applied.',action:'Compare your explanation with a verified course reference; correct factual errors and add a concrete example.',outline};
 const notes=[];
 if(!answerIsMeaningful(item))notes.push('The response was very brief ('+words+' words) and did not meet the practice completion threshold.');
 else{
  notes.push(words+' words submitted.');
  if(matched.length)notes.push('The rubric detected '+matched.slice(0,4).join(', ')+'.');
  else notes.push('No expected concepts were recognized by the keyword rubric.');
  if(missing.length)notes.push('Some expected concepts were not detected.');
 }
 const actions=[];
 if(missing.length)actions.push('Review '+missing.slice(0,4).join(', ')+' and explain whichever concepts are relevant to the actual question—not just the keywords.');
 if(words<20||!answerIsMeaningful(item))actions.push('Expand the answer with your reasoning, a specific example and an outcome.');
 else if(Number.isFinite(item.textClarity)&&item.textClarity<60)actions.push('Use shorter, organized sentences and avoid repeating the same words.');
 if(!actions.length)actions.push('Strengthen the answer by giving a concrete result and checking the technical accuracy against a trusted reference.');
 return {observation:notes.join(' '),action:actions.join(' '),outline};
}
function buildCoachingFeedback(report){
 const r=report||{},reflect=r.assessment==='reflection',all=Array.isArray(r.evidence)?r.evidence:[];
 const main=all.map((q,index)=>({q,index})).filter(x=>x.q.kind!=='followup');
 const substantive=main.filter(x=>answerIsMeaningful(x.q));
 const blanks=main.filter(x=>!String(x.q.answer||'').trim()).length;
 const brief=main.filter(x=>String(x.q.answer||'').trim()&&!answerIsMeaningful(x.q)).length;
 const rounds=Array.isArray(r.roundResults)?r.roundResults:[];
 const planned=(Array.isArray(r.interviewRounds)?r.interviewRounds:[]).reduce((n,x)=>n+(Number(x.count)||0),0);
 const notAsked=planned?Math.max(0,planned-main.length):0;
 const failed=rounds.filter(x=>x.passed===false);
 const strengths=[],improvements=[];
 const passed=rounds.filter(x=>x.passed===true);
 if(!reflect&&passed.length)strengths.push({title:'Rounds cleared',detail:passed.map(x=>x.round+' ('+x.score+'/100)').join('; ')+'. Keep practising these areas.'});
 if(substantive.length){
  const detected=substantive.filter(x=>usefulTerms(x.q.matched).length).sort((a,b)=>(b.q.score||0)-(a.q.score||0));
  if(!reflect&&detected.length){const best=detected[0];strengths.push({title:'Concepts you mentioned',detail:'Q'+(best.index+1)+' ('+shortText(best.q.tag||best.q.round,45)+'): '+usefulTerms(best.q.matched).slice(0,5).join(', ')+'. This is evidence of terms used, not verified correctness.'});}
  if(substantive.length===main.length)strengths.push({title:'Consistent participation',detail:'You submitted substantive responses to all '+main.length+' main questions reached.'});
  else strengths.push({title:'Responses available for review',detail:substantive.length+' substantive main response'+(substantive.length===1?'':'s')+' saved. Build on these when revising.'});
 }
 if(!strengths.length)strengths.push({title:'More practice evidence needed',detail:'There are not enough substantive responses to identify a demonstrated strength. Start with one complete answer.'});
 if(!reflect&&failed.length){const x=failed[0];improvements.push({title:'Focus on '+x.round,detail:x.score+'/100 against a '+x.passMark+'% practice pass mark. '+x.answered+'/'+x.expectedQuestions+' main responses met the completion threshold. Revise this round first.'});}
 if(blanks||brief)improvements.push({title:'Complete the answers you started',detail:[blanks?blanks+' unanswered main question'+(blanks===1?'':'s'):'',brief?brief+' very brief response'+(brief===1?'':'s'):''].filter(Boolean).join(' and ')+'. Answer directly, explain your reasoning and give an example.'});
 if(notAsked)improvements.push({title:'Rounds or questions not reached',detail:notAsked+' planned main question'+(notAsked===1?' was':'s were')+' not reached. No assessment is available for these; retry to practise them.'});
 const counts=new Map();
 if(!reflect)for(const {q} of substantive)for(const term of usefulTerms(q.missing))counts.set(term,(counts.get(term)||0)+1);
 const topics=[...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6).map(([term,count])=>({term,count}));
 if(topics.length)improvements.push({title:'Expand concept coverage',detail:'Review '+topics.slice(0,3).map(t=>t.term).join(', ')+'. These were not detected in substantive answers; check whether the concepts are relevant and explain them with examples.'});
 if(substantive.length&&!reflect){
  const short=substantive.filter(x=>Number.isFinite(x.q.words)&&x.q.words<20).length;
  if(short)improvements.push({title:'Add depth to your explanation',detail:short+' substantive main answer'+(short===1?' was':'s were')+' under 20 words. Practise a definition, explanation, example and result.'});
  const repetitive=substantive.filter(x=>Number.isFinite(x.q.textClarity)&&x.q.textClarity<60).length;
  if(repetitive)improvements.push({title:'Organize ideas more clearly',detail:repetitive+' response'+(repetitive===1?' had':'s had')+' a low text-clarity proxy. Use a logical order, concrete examples and avoid repetitive wording.'});
 }
 const cd=r.commDetail||{};
 if(cd.speechWords>=20&&cd.fillerCount>0)improvements.push({title:'Review verbal fillers',detail:cd.fillerCount+' filler phrase'+(cd.fillerCount===1?' was':'s were')+' detected in '+cd.speechWords+' transcribed words. Practise pausing briefly instead of filling gaps.'});
 if(!improvements.length)improvements.push({title:'Practise deeper scenarios',detail:'Check the accuracy of your answers against course material, add real results and challenge yourself with a different question set.'});
 // Prioritize unattempted/low-scoring main questions. Supplement with follow-ups if useful.
 const candidates=all.map((q,index)=>({q,index})).filter(x=>!answerIsMeaningful(x.q)||(!reflect&&Number.isFinite(x.q.score)&&x.q.score<70));
 candidates.sort((a,b)=>(a.q.kind==='followup')-(b.q.kind==='followup')||((a.q.score??0)-(b.q.score??0))||a.index-b.index);
 const chosen=(candidates.length?candidates:main.slice().sort((a,b)=>(a.q.score??0)-(b.q.score??0))).slice(0,3);
 const focus=chosen.map(({q,index})=>({index,question:q.question||q.displayQuestion||'Practice question',round:q.round||'Practice',score:!reflect&&Number.isFinite(q.score)?q.score:null,...coachAnswer(q,reflect)}));
 const topicText=topics.length?topics.slice(0,3).map(x=>x.term).join(', '):'the relevant concepts in your priority questions';
 const plan=[
  {label:'Day 1',title:'Review your weakest answers',detail:focus.length?'Revisit '+focus.map(x=>'Q'+(x.index+1)).join(', ')+'. Read each question and attempt the answer before checking notes.':'Complete a short practice interview to collect at least one answer.'},
  {label:'Day 2',title:'Build a stronger explanation',detail:'Study '+topicText+'. Write a definition, explain the reasoning and prepare one example. Verify technical facts with your course material.'},
  {label:'Day 3',title:'Retry and compare',detail:'Practise the original questions in the revision lab, then start a fresh '+(r.mode==='subject'?'subject viva':'role interview')+'. Compare same-role reports and see whether coverage and completion improve.'}
 ];
 return {version:1,summary:reflect?'Review your saved responses and build a study plan.':failed.length?'Start with '+failed[0].round+'. Review the evidence below and try the round again.':main.length?'Review the answers you submitted, then use the priority questions and three-day plan to strengthen your next attempt.':'Complete a practice question to receive evidence-based feedback.',status:reflect?'Self-review':failed.length?'Needs practice':r.interviewPassed&&main.length?'Rounds cleared':'Practice review',stats:{substantive:substantive.length,asked:main.length,notAsked,priority:candidates.length},strengths:strengths.slice(0,3),improvements:improvements.slice(0,5),topics,focus,plan};
}
function feedbackFor(r){return r.feedback?.version===1?r.feedback:buildCoachingFeedback(r);}
function feedbackList(title,items,cls){
 const card=element('section',undefined,'coaching-card '+cls),list=element('ul',undefined,'coaching-list');
 card.append(element('h3',title));
 for(const x of items){const li=element('li');li.append(element('strong',x.title),element('p',x.detail));list.append(li);}
 card.append(list);return card;
}
function renderCoachingFeedback(r){
 const f=feedbackFor(r),root=field('fbItems');root.replaceChildren();
 const head=element('div',undefined,'coaching-head'),intro=element('div');
 intro.append(element('h2','Your personalized feedback'),element('p',f.summary));head.append(intro,element('span',f.status,'coaching-status'));root.append(head);
 const stats=element('div',undefined,'coaching-kpis');
 for(const [v,label] of [[f.stats.substantive+'/'+f.stats.asked,'Main responses completed'],[f.stats.notAsked,'Main questions not reached'],[f.stats.priority,'Questions to revisit']]){
  const k=element('div',undefined,'coaching-kpi');k.append(element('strong',String(v)),element('span',label));stats.append(k);
 }
 root.append(stats);
 const grid=element('div',undefined,'coaching-grid');grid.append(feedbackList('What went well',f.strengths,'good'),feedbackList('What to improve',f.improvements,'improve'));root.append(grid);
 if(f.topics.length){const section=element('div',undefined,'coaching-section'),tags=element('div',undefined,'coaching-topic-list');section.append(element('h3','Concepts to revise first'));for(const t of f.topics)tags.append(element('span',t.term+' · '+t.count+' '+(t.count===1?'answer':'answers'),'coaching-topic'));section.append(tags);root.append(section);}
 const focus=element('div',undefined,'coaching-section');focus.append(element('h3','Questions to practise next'));
 if(!f.focus.length)focus.append(element('p','No questions captured yet. Start another practice session.','hint'));
 for(const x of f.focus){
  const row=element('article',undefined,'coaching-focus');row.append(element('div','Q'+(x.index+1)+' · '+x.question,'coaching-focus-title'),element('p',x.round+(x.score!==null?' · '+x.score+'/100':''),'hint'),element('p',x.observation),element('p','Improve: '+x.action),element('p','Answer structure: '+x.outline));
  const b=element('button','Practise this answer','btn btn-outline');b.onclick=()=>openPracticeQuestion(x.index);row.append(b);focus.append(row);
 }
 root.append(focus);
 const plan=element('div',undefined,'coaching-section'),steps=element('div',undefined,'coaching-plan');plan.append(element('h3','Your 3-day improvement plan'));
 for(const x of f.plan){const row=element('div',undefined,'coaching-step'),body=element('div');body.append(element('strong',x.title),element('p',x.detail));row.append(element('span',x.label,'step-label'),body);steps.append(row);}
 plan.append(steps);root.append(plan,element('p','Feedback is based on response length, detected expected terms and recorded practice scores. It does not verify factual correctness, body language, confidence or hiring suitability.','coaching-note'));
}
function printCoachingFeedback(paper,r){
 const f=feedbackFor(r);paper.append(element('h2','Personalized feedback & improvement plan'),element('p',f.status+' · '+f.summary),element('p',f.stats.substantive+'/'+f.stats.asked+' main responses completed · '+f.stats.notAsked+' main questions not reached · '+f.stats.priority+' questions to revisit'));
 for(const [title,items] of [['What went well',f.strengths],['What to improve',f.improvements]]){paper.append(element('h3',title));for(const x of items)paper.append(element('p',x.title+': '+x.detail));}
 if(f.topics.length)paper.append(element('p','Concepts to revise: '+f.topics.map(x=>x.term+' ('+x.count+' answers)').join(', ')));
 for(const x of f.focus)paper.append(element('h3','Q'+(x.index+1)+' · '+x.question),element('p',x.observation),element('p','Improve: '+x.action),element('p','Answer structure: '+x.outline));
 paper.append(element('h3','3-day practice plan'));for(const x of f.plan)paper.append(element('p',x.label+' · '+x.title+': '+x.detail));
 paper.append(element('p','Rule-based practice coaching; concepts detected do not prove correctness.'));
}
if(typeof module!=='undefined')module.exports={buildCoachingFeedback,coachAnswer,answerOutline};
