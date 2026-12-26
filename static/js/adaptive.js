// The backend assigns a unique combination index. Each category contains 16
// independently authored prompts. 16 × 16 × 16 = 4096 sets per behavioral round.
// Selected role/skill are rendered as plain text, not HTML.
const MANAGERIAL_BANK=[
 [
 ['Team conflict','Tell me about a disagreement in a team. How did you find common ground?','listen,discussion,compromise,team,decision'],
 ['Communication','A teammate misunderstands the requirement. How would you clarify it without blame?','clarify,communication,requirement,example,team'],
 ['Feedback','How would you respond when a senior criticizes your work on a project?','feedback,listen,improve,action,learning'],
 ['Coordination','Two team members are working on related tasks. How would you prevent duplication?','coordination,plan,communication,task,progress'],
 ['Collaboration','Describe how you would work with a teammate whose expertise is different from yours.','collaboration,expertise,communication,learning,team'],
 ['Listening','A teammate has an idea you do not agree with. How would you evaluate it fairly?','listen,evidence,criteria,discussion,decision'],
 ['Team support','A new teammate is struggling with a task involving [skill]. How would you help them?','support,explain,practice,deadline,team'],
 ['Conflict escalation','A technical disagreement remains unresolved after discussion. What would you do next?','escalate,evidence,discussion,manager,decision'],
 ['Remote teamwork','How would you keep a remote team informed about a problem that affects several members?','update,communication,documentation,impact,team'],
 ['Handover','You must hand over an unfinished project to another engineer. What information would you share?','documentation,status,risks,tests,requirements'],
 ['Cross-functional work','How would you explain a technical issue to a non-technical colleague?','simple,example,impact,clarity,feedback'],
 ['Accountability','How would you handle a teammate who repeatedly misses an agreed responsibility?','private,listen,expectation,plan,follow-up'],
 ['Inclusive discussion','During a meeting one team member is not given a chance to speak. How would you respond?','include,listen,respect,discussion,team'],
 ['Persuasion','Describe how you would persuade a team to consider a different design approach.','evidence,trade-off,benefit,discussion,decision'],
 ['Shared decision','If two proposed solutions are both reasonable, how would you help your team select one?','criteria,compare,risk,testing,decision'],
 ['Stakeholder communication','How would you explain a delay to a project supervisor while maintaining trust?','honest,reason,impact,plan,update']
 ],
 [
 ['Priorities','Two important tasks have the same deadline. How would you decide which to do first?','priority,impact,deadline,risk,plan'],
 ['Limited resources','Your [role] team has a limited budget. How would you choose what to complete first?','budget,priority,requirements,trade-off,value'],
 ['Changing requirements','A requirement changes midway through a project. What steps would you take?','impact,scope,communication,plan,approval'],
 ['Risk management','You identify a risk that could delay a project. How would you assess and reduce it?','risk,probability,impact,mitigation,monitor'],
 ['Decision making','How would you make a technical decision when information is incomplete?','assumptions,data,options,risk,validation'],
 ['Time management','An urgent task interrupts your planned work. How would you manage the schedule?','priority,deadline,plan,communicate,review'],
 ['Quality versus speed','Your team is behind schedule, but a quality check is failing. How would you respond?','quality,risk,test,deadline,communication'],
 ['Unexpected dependency','A dependency is unavailable and blocks your [skill] work. How would you proceed?','dependency,alternative,impact,notify,plan'],
 ['Delegation','You are coordinating a small team project. How would you assign responsibilities fairly?','skills,capacity,roles,deadline,check-in'],
 ['Resource conflict','Two teams need the same equipment or resource. How would you resolve the conflict?','availability,priority,schedule,communication,trade-off'],
 ['Estimation','Before accepting an unfamiliar engineering task, how would you estimate effort?','breakdown,assumptions,estimate,risk,review'],
 ['Escalation judgment','How do you decide when to solve an issue independently and when to ask for help?','attempt,impact,risk,time,escalate'],
 ['Experiment planning','You have time to test only two alternatives. How would you decide which tests matter most?','hypothesis,impact,criteria,test,evidence'],
 ['Planning under pressure','A deadline is moved earlier than expected. How would you revise the project plan?','scope,prioritize,resources,communication,quality'],
 ['Ethical decision','A shortcut could meet a deadline but violate a project standard. What would you do?','standard,integrity,risk,report,alternative'],
 ['Trade-offs','A technically strong solution is difficult for the team to maintain. How would you compare alternatives?','maintainability,complexity,cost,quality,choice']
 ],
 [
 ['Ownership','Tell me about a project problem you faced. What action did you take and what did you learn?','problem,action,solution,result,learned'],
 ['Learning from error','Describe a mistake in your work and what you changed to prevent a repeat.','mistake,cause,correction,learning,prevention'],
 ['Progress tracking','How would you track progress and communicate blockers during a week-long mini-project?','milestone,progress,blocker,update,plan'],
 ['Validation','A demo involving [skill] fails just before presentation. What would you do first and next?','debug,cause,test,backup,communicate'],
 ['Initiative','Give an example of a situation where you took initiative without being asked.','initiative,problem,action,result,learning'],
 ['Working independently','Your supervisor is unavailable when an issue arises. How would you act responsibly?','assess,document,safety,decision,inform'],
 ['Continuous improvement','How would you review a completed project to improve the next one?','review,feedback,metrics,lesson,improve'],
 ['Reliability','You realize a task cannot be completed as promised. How would you handle the commitment?','honesty,early,impact,plan,communication'],
 ['Problem diagnosis','A project output is inconsistent. How would you organize the investigation?','reproduce,data,cause,test,verify'],
 ['Documentation','How would you ensure another person can reproduce the outcome of your project?','documentation,steps,inputs,results,test'],
 ['Learning strategy','You are assigned a task using an unfamiliar [skill] tool. How would you learn and deliver it?','learn,documentation,practice,help,validate'],
 ['Decision review','After implementing a solution, what evidence would convince you that it worked?','criteria,test,measurement,result,evidence'],
 ['Responsible disclosure','You find an error in a result already shared with others. How would you correct it?','verify,inform,correction,impact,documentation'],
 ['Adapting to change','Describe how you would adjust if your first project approach proved impractical.','feedback,alternative,adapt,test,result'],
 ['Self-management','How would you maintain focus while working on several tasks over a long project?','plan,breakdown,priority,progress,review'],
 ['Delivery readiness','Before presenting a [role] project to a reviewer, what final checks would you perform?','requirements,test,documentation,risks,demo']
 ]
];
const HR_BANK=[
 [
 ['Role motivation','What attracts you to the [role] role, and how does it connect to your experience?','interest,skills,experience,role,learning'],
 ['Career choice','Why did you choose your engineering discipline, and why are you pursuing this role?','interest,education,engineering,career,role'],
 ['Work interests','Which type of engineering work interests you most, and why?','interest,project,skills,learning,role'],
 ['Career fit','What do you think a good day at work would look like for a beginner in [role]?','tasks,learning,team,contribution,quality'],
 ['Motivation','What motivates you when a task is challenging or unfamiliar?','challenge,learning,goal,persistence,result'],
 ['Contribution','What would you hope to contribute during your first months in this role?','contribution,skills,learning,team,responsibility'],
 ['Learning goals','Which aspect of [skill] would you like to develop further in your first job?','skill,learning,practice,goal,feedback'],
 ['Professional values','What professional values matter most to you when choosing a workplace?','integrity,respect,learning,quality,team'],
 ['Role expectations','What do you expect to learn from your first engineering position?','learning,mentorship,skills,experience,growth'],
 ['Industry curiosity','What recent trend in your field interests you, and why?','trend,technology,impact,learning,field'],
 ['Career decision','How would you decide between two entry-level roles with different learning opportunities?','learning,career,role,criteria,growth'],
 ['Personal motivation','Tell me what keeps you interested in learning technical skills after college.','curiosity,practice,goal,learning,discipline'],
 ['Project interest','Which of your projects best represents your interest in [role], and why?','project,contribution,interest,skills,result'],
 ['Work environment','What kind of team environment helps you do your best work?','team,communication,feedback,collaboration,respect'],
 ['Role awareness','What responsibilities do you expect a fresher in [role] to have?','responsibilities,learning,team,task,quality'],
 ['Fit and growth','How does this role fit your longer-term professional interests?','role,career,skills,growth,goals']
 ],
 [
 ['Strengths','What is one strength you can demonstrate through a specific example?','strength,example,action,result,feedback'],
 ['Development area','What skill are you currently improving, and what is your learning plan?','improve,practice,plan,progress,feedback'],
 ['Learning habits','How do you stay consistent while learning a difficult topic?','schedule,practice,resources,progress,discipline'],
 ['Feedback mindset','Describe a piece of feedback you received and how you used it.','feedback,action,improve,learning,result'],
 ['Achievement','What academic or project achievement are you most proud of, and why?','achievement,effort,contribution,result,learning'],
 ['Self-awareness','What does your experience so far tell you about how you work best?','experience,example,reflection,strength,improve'],
 ['Adaptability','Tell me how you handle a work environment that is new to you.','adapt,learn,observe,ask,feedback'],
 ['Resilience','Describe how you recover when a task does not go as planned.','challenge,reflection,action,learning,persistence'],
 ['Consistency','How do you balance long-term goals with daily responsibilities?','goal,plan,priorities,consistency,review'],
 ['Curiosity','Tell me about something you learned independently and how you applied it.','learn,resource,practice,application,result'],
 ['Professional growth','Where would you like your technical skills to be in three years?','skills,career,growth,learning,goal'],
 ['Confidence building','How are you building confidence in communicating your technical knowledge?','practice,explain,feedback,communication,improve'],
 ['Learning from failure','What has a past setback taught you about your approach to work?','setback,lesson,action,improvement,result'],
 ['Transferable skill','Which non-technical skill would help you succeed in [role]? Give an example.','skill,example,team,communication,result'],
 ['Self-discipline','What system do you use to stay organized when deadlines increase?','plan,priority,deadline,review,discipline'],
 ['Demonstrating skill','How would you demonstrate that you genuinely understand [skill] rather than only listing it?','project,explain,practice,test,evidence']
 ],
 [
 ['Professional readiness','How would you prepare for your first week at a new workplace?','prepare,learn,team,requirements,ask'],
 ['Mentorship','How would you make the most of guidance from a more experienced colleague?','listen,ask,practice,feedback,learn'],
 ['Work commitments','How do you communicate if you cannot meet a commitment?','honest,early,reason,plan,update'],
 ['Adaptation','What would you do if your assigned tasks differ from what you expected?','clarify,learn,adapt,communicate,responsibility'],
 ['Ethics','What would you do if asked to claim credit for work you did not complete?','integrity,honest,credit,communicate,respect'],
 ['Professional communication','How would you ask your manager for help without giving up on solving a problem?','attempt,context,question,support,learning'],
 ['Learning opportunity','If your first assignment is small and repetitive, how would you use it to grow?','quality,learn,improve,initiative,feedback'],
 ['Collaboration','How would you introduce yourself and build good working relationships in a new team?','introduce,respect,listen,communication,team'],
 ['Taking responsibility','How would you respond if you received a responsibility outside your comfort zone?','clarify,learn,plan,support,responsibility'],
 ['Availability','How would you discuss your availability and other commitments transparently during hiring?','availability,honest,commitment,communication,clarity'],
 ['Professional conduct','How would you maintain professionalism when you disagree with a workplace decision?','respect,discussion,feedback,decision,professional'],
 ['Workload','If your workload increases unexpectedly, how would you communicate and plan?','priority,deadline,capacity,communication,plan'],
 ['Future development','What kind of training or feedback would help you perform better as a fresher?','training,mentorship,feedback,skills,learning'],
 ['Quality mindset','What does accountability mean to you in an entry-level engineering job?','ownership,quality,commitment,report,integrity'],
 ['First assignment','What would you do when you finish your assigned work earlier than expected?','review,quality,inform,help,learn'],
 ['Career preparation','What have you done recently to prepare for a professional engineering career?','practice,learning,project,skills,preparation']
 ]
];
function selectedBehavioral(bank,slot,role,skills){
 const mapped=bank==='hr'?(slot*1171+523)%4096:slot;
 const groups=bank==='hr'?HR_BANK:MANAGERIAL_BANK;
 const terms=(skills||[]).filter(Boolean),skill=terms.length?terms[slot%terms.length]:'a new engineering tool';
 return groups.map((group,i)=>{
   const k=Math.floor(mapped/(16**i))%16;
   const [tag,q,kw]=group[k];
   return {id:bank+'-'+i+'-'+k,tag,q:q.replaceAll('[role]',role||'engineering').replaceAll('[skill]',skill),kw:kw.split(',').concat(q.includes('[skill]')?[skill]:[])};
 });
}
function shuffleSeeded(items,seed){
 const out=items.slice();let state=(Number(seed)||1)>>>0;
 for(let i=out.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
const INTRO_EXTRA=[
 {tag:'Project experience',q:'Describe the most relevant experience in your resume and your individual contribution.',kw:['project','experience','contribution','skill','result']},
 {tag:'Learning background',q:'Which engineering subject or tool has helped prepare you most for this role?',kw:['subject','skill','application','example','learning']},
 {tag:'Practical skills',q:'Explain a practical skill from your resume that you could demonstrate today.',kw:['skill','example','application','project','result']},
 {tag:'Accomplishment',q:'Tell me about an accomplishment from your education and what it taught you.',kw:['education','achievement','action','result','learning']},
 {tag:'Project evidence',q:'Walk me through one project from its problem statement to its final verification.',kw:['problem','design','implementation','test','result']},
 {tag:'Relevant internship',q:'What did you learn during a project or internship that would help you in this role?',kw:['internship','project','learning','skill','contribution']}
];
function followUpFor(q,e,r,iv){
 const depth=q.kind==='followup'?(q.depth||1):0;
 if(depth>=2||iv.followUpsThisRound>=r.followLimit||!e.answer?.trim()||!e.meaningful||e.words<12||e.content<30)return null;
 const useful=(iv.jobSkills||[]).filter(s=>Engine.mentions(e.answer,s));
 const matched=(e.matched||[]).filter(s=>Engine.mentions(e.answer,s));
 const candidates=[...new Set([...useful,...matched])].filter(s=>String(s).length>1);
 const anchor=candidates.find(s=>Engine.canon(s)!==Engine.canon(q.anchor||'')&&String(s).length>=4)||candidates[0];
 if(!anchor)return null;
 const role=iv.jobTitle||'this role';
 const bank=r.bank,technical=bank==='technical';
 const options=technical?
   [`You mentioned "${anchor}". What specific design choice would you make, and how would you verify it with a test?`,`You mentioned "${anchor}". What edge case could expose a problem, and what result would you expect?`]:
   bank==='managerial'?
   [`You mentioned "${anchor}". What specific action would you take, and how would you know it helped the team?`,`Building on your point about "${anchor}", what would you do differently if that approach failed?`]:
   bank==='hr'?
   [`You mentioned "${anchor}". Give an example showing how it prepares you for the ${role} role.`,`You referred to "${anchor}". How would you measure your progress in that area during your first months at work?`]:
   bank==='gd'?
   [`You mentioned "${anchor}". What is a reasonable opposing view, and how would you respond to it?`,`You mentioned "${anchor}". What evidence would change your position?`]:
   [`You mentioned "${anchor}". Can you describe your individual contribution and one result from a real example?`,`Building on "${anchor}", what would you improve if you did that work again?`];
 const text=options[depth];
 if(iv.askedQuestions.includes(text))return null;
 const kw=[anchor,...(technical?['design','test','result','verify']:bank==='gd'?['evidence','opposing','reason']:['example','action','result','learning'])];
 return {kind:'followup',depth:depth+1,anchor,parentQuestion:q.q,baseNumber:q.baseNumber,tag:'Follow-up · '+q.tag.replace(/^Follow-up · /,''),q:text,kw};
}
function answerCandidateQuestion(question,iv){
 const s=question.toLowerCase(),role=iv.jobTitle||'this role',skills=(iv.jobSkills||[]).slice(0,5).join(', ')||'the role fundamentals';
 if(/salary|stipend|pay|compensation|package|ctc|benefits|leave|shift|location|remote|hybrid|work from home|bond|visa|joining date|notice period/.test(s))
   return 'This is a simulated interview, so I do not have a verified employer policy or offer details. In a real interview, ask the recruiter for the written terms, including the applicable compensation, location, schedule or other conditions.';
 if(/training|mentor|learning|onboard|career|growth|promotion|development/.test(s))
   return `For this ${role} practice scenario, a typical early-career development plan would include learning the team workflow, developing relevant skills such as ${skills}, and requesting regular feedback. The actual training and advancement process depends on the employer.`;
 if(/responsibilit|daily|day.to.day|expect|work on|first (month|week|90 days)|project|task|tools|technolog/.test(s))
   return `In this practice scenario, the role emphasizes ${skills}. A useful first objective would be to understand requirements, complete a small supervised task, document your results and review your work. Ask the actual hiring team which responsibilities and tools are most important.`;
 if(/feedback|perform|evaluat|success|improve|score/.test(s))
   return 'In this practice interview, your report will show main-question scores, follow-up evidence, and topics to revisit. For a real role, ask how the team measures performance, how feedback is given, and what successful work looks like.';
 if(/team|culture|manager|collaborat|work environment/.test(s))
   return 'A collaborative engineering team often values clear communication, documented decisions, respectful feedback and accountability. I cannot speak for any particular employer, so ask the interviewer how their own team works.';
 if(/next step|result|select|hiring|timeline|process|offer|round/.test(s))
   return 'This is the closing conversation in your practice interview. Your personal report will be available when you finish. Actual hiring steps and timelines must be confirmed with the recruiter.';
 if(/company|organization|product|client/.test(s))
   return 'NexusAI is a practice simulator, not an actual employer representative. I do not have verified internal company information. During a real interview, ask about the organization’s projects, customers and the role of the team.';
 return `That is a useful topic to clarify in a real interview. I can offer general guidance about ${role} responsibilities, learning, teamwork, feedback and hiring expectations, but I cannot verify specific employer information. Ask the hiring team directly for the details relevant to your question.`;
}
