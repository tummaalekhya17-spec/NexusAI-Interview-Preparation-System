/* Controller integration with a small DOM stub; not a browser layout/media test. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map();
function el(id=''){
  if(id&&elements.has(id))return elements.get(id);
  const e={id,value:'',textContent:'',innerHTML:'',dataset:{},style:{},children:[],classList:{add(){},remove(){},toggle(){},contains(){return false;}},
    getContext(){return null},play(){return Promise.resolve()},appendChild(x){this.children.push(x)},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},after(){},setAttribute(){},insertBefore(){},scrollIntoView(){},remove(){},querySelector(){return el()},get parentElement(){return el()},get nextSibling(){return null}};
  if(id)elements.set(id,e);
  return e;
}
const document={getElementById:el,createElement:()=>el(),querySelector:()=>el(),querySelectorAll:()=>[],addEventListener(){}};
const window={print(){},scrollTo(){},speechSynthesis:{getVoices:()=>[{lang:'en-IN',name:'Test English'},{lang:'te-IN',name:'Test Telugu'}],addEventListener(){},cancel(){},resume(){},speak(u){window.lastSpoken=u.text;u.onstart?.();u.onend?.();}},pdfjsLib:null};
const c=vm.createContext({console,document,window,URL,Blob,Date,Option:function(t,v){this.value=v},clearInterval(){},setInterval(){return 1},setTimeout:(f)=>{f();return 1},clearTimeout(){},clearInterval(){},navigator:{},confirm:()=>true,SpeechSynthesisUtterance:function(t){this.text=t},fetch:async()=>({ok:true,json:async()=>({})})});
for(const file of ['catalog','engine','api','roles','engineering','coaches','adaptive','speech','app','semantic','feedback','reports','portfolio']){
 const source=fs.readFileSync(path.join(__dirname,'..','static','js',file+'.js'),'utf8');
 vm.runInContext(source,c,{filename:file+'.js'});
}
async function main(){
  await vm.runInContext(`
    (async()=>{
      if(similarity([1,0],[0,1])!==0||similarity([1,0],[1,0])!==1)throw Error('cosine');
      if(luminance([255,255,255,255])!==255||luminance([0,0,0,255])!==0)throw Error('lighting');
      if(rankRoles(['verilog','systemverilog','uvm','functional verification','rtl','modelsim','digital electronics'])[0].score!==100)throw Error('rank');
      APP.session={id:42,firstName:'Test',lastName:'Candidate',targetRole:'RTL Verification Engineer'};
      APP.resume={filename:'test.txt',skills:['Verilog','SystemVerilog','ModelSim']};
      let allocation=0;
      API.call=async(path)=>{if(path==='question-set'){allocation++;return {allocation,slot:(allocation*827+139)%4096};}throw Error('Unexpected API '+path);};
      for(const bank of ['managerial','hr']){
        const sets=new Set(),individual=new Set();
        for(let i=0;i<4096;i++){
          const qs=selectedBehavioral(bank,i,'RTL Verification Engineer',['Verilog','SystemVerilog']);
          if(qs.length!==3||new Set(qs.map(x=>x.q)).size!==3)throw Error('Invalid behavioral set');
          sets.add(qs.map(x=>x.id).join('|'));
          qs.forEach(x=>individual.add(x.id));
        }
        if(sets.size!==4096||individual.size!==48)throw Error(bank+' allocation diversity');
      }
      DB.saveSession=async(uid,r)=>{const saved={...r,id:DB.sessions.length+1,ts:new Date().toISOString()};DB.sessions.unshift(saved);return saved;};
      goTo('interview');if(APP.page!=='jobs'||field('jGrid').children.length!==JOBS_DB.length)throw Error('choose role first');
      field('jdTitle').value='Junior RTL';
      field('jdBody').value='Verilog, SystemVerilog, Python';
      extractJD();compareJD();
      if(Engine.matchSkills(APP.resume.skills,customJob.skills).score!==67)throw Error('posting');
      await startIV(-1);
      if(APP.iv.jobTitle!=='Junior RTL')throw Error('custom job');
      await startIV(14);
      if(APP.iv.roundPlan[1].pass!==65)throw new Error('wrong ECE threshold');
      if(APP.iv.questions.length!==1)throw new Error('missing question');
      let stopped=0;
      navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++}}],getVideoTracks:()=>[]})};
      await startWebcam();
      if(!APP.iv.camStream||field('cameraState').dataset.state!=='live'||field('wcamVideo').srcObject!==APP.iv.camStream)throw Error('Camera preview did not enable');
      toggleCamera();
      if(APP.iv.camStream||stopped!==1||field('cameraState').dataset.state!=='off'||field('wcamVideo').srcObject!==null)throw Error('Camera preview did not stop');
      navigator.mediaDevices.getUserMedia=async()=>{const e=Error('permission');e.name='NotAllowedError';throw e;};
      await startWebcam();
      if(field('cameraState').dataset.state!=='error'||!field('wcamOverlay').textContent.includes('Permission denied'))throw Error('Camera permission message missing');
      let resolveCamera;
      navigator.mediaDevices.getUserMedia=()=>new Promise(r=>resolveCamera=r);
      const pending=startWebcam();stopWebcam();
      resolveCamera({getTracks:()=>[{stop(){stopped++}}]});await pending;
      if(APP.iv.camStream||stopped!==2||field('cameraState').dataset.state!=='off')throw Error('Late camera stream not closed');
      skipQ();
      if(APP.iv.questions.at(-1).kind==='followup')throw Error('skip generated follow-up');
      field('ansTA').value='I do not know.';
      nextQ();
      if(APP.iv.questions.at(-1).kind==='followup')throw Error('weak answer generated follow-up');
      skipQ();
      await Promise.resolve();await Promise.resolve();
      if(!APP.lastResult||APP.lastResult.evidence.length!==3||APP.lastResult.interviewPassed!==false)throw new Error('skip gate failed');
      if(APP.lastResult.evidence[0].score!==0)throw new Error('skipped answer got credit');
      if(DB.sessions.length!==1||APP.page!=='results')throw new Error('report not saved/rendered');
      const feedback=APP.lastResult.feedback;
      if(feedback.version!==1||feedback.stats.substantive!==0||feedback.stats.asked!==3||feedback.focus.length!==3||!feedback.improvements.some(x=>x.title.includes('Complete')))throw Error('Weak answers feedback not generated');
      if(!feedback.focus.some(x=>x.observation.includes('No answer')))throw Error('Skipped answer feedback missing');
      if(field('fbItems').children.length<4)throw Error('Feedback UI did not render');
      printReport(false);
      if(!field('printout').children.some(x=>x.textContent.includes('Personalized feedback')))throw Error('Full PDF missing personal feedback');
      printReport(true);
      if(field('printout').children.some(x=>x.textContent.includes('Personalized feedback')))throw Error('Questions PDF includes feedback');
      await retryLastInterview();
      if(APP.iv.questions[0].q!==APP.lastResult.evidence[0].question)throw new Error('weak question not prioritized');
      const lastAllocation=APP.iv.assignment.allocation;
      // Synthetic answer fixtures exercise every round, not factual accuracy.
      await startIV(14);
      if(APP.iv.assignment.allocation===lastAllocation)throw Error('retry allocation reused');
      let followUps=0;
      for(let i=0;i<50&&!APP.iv.finished&&!APP.iv.closing;i++){
        const q=APP.iv.questions.at(-1);
        const answer=q.kw.join(' ')+ ' Here is a detailed example from a practical project where I implemented the solution and compared the expected result with measured output using a repeatable validation procedure and documented the outcome.';
        if(q.kind==='followup'){
          followUps++;
          if(q.depth>2||!q.parentQuestion||!Engine.mentions(APP.iv.evidence.at(-1).answer,q.anchor))throw Error('Invalid response-based follow-up');
        }
        field('ansTA').value=answer;
        nextQ();
      }
      if(!APP.iv.closing||APP.iv.finished||!followUps)throw Error('Closing Q&A or follow-ups missing');
      navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){stopped++}}],getVideoTracks:()=>[]});
      await startWebcam();
      if(!APP.iv.camStream)throw Error('Camera during closing unavailable');
      field('candidateQuestion').value='Is there training for freshers?';askInterviewer();
      if(!APP.iv.closingQA[0].reply.includes('development plan'))throw Error('No topical training reply');
      field('candidateQuestion').value='What is the salary?';askInterviewer();
      if(!APP.iv.closingQA[1].reply.includes('do not have a verified'))throw Error('Must not invent employer policy');
      finishClosing();
      await Promise.resolve();await Promise.resolve();
      if(APP.lastResult.roundResults.length!==4||!APP.lastResult.interviewPassed)throw new Error('all-pass path failed');
      if(APP.iv.camStream||field('cameraState').dataset.state!=='off')throw Error('Camera not released on finish');
      if(APP.lastResult.feedback.stats.substantive!==14||!APP.lastResult.feedback.strengths.some(x=>x.title==='Rounds cleared')||APP.lastResult.feedback.plan.length!==3)throw Error('Passed interview coaching missing');
      if(APP.lastResult.baseQuestionCount!==14||APP.lastResult.followUpCount!==followUps||APP.lastResult.closingQA.length!==2)throw new Error('expected fourteen main questions + adaptive follow-ups + Q&A');
      if(APP.lastResult.roundResults.some(x=>x.followUps>3&&x.round!=='Technical Round'))throw Error('follow-up limit');
      if(!APP.lastResult.evidence.some(x=>x.tag==='Resume Technical')||!APP.lastResult.evidence.some(x=>x.tag==='Testbench'))throw new Error('personalized ECE question missing');
      printReport(false);
      if(!field('printout').children.some(x=>x.textContent.includes('Candidate Q&A')))throw Error('missing Q&A report');
      printReport(true);
      if(field('printout').children.some(x=>x.textContent.includes('salary')))throw Error('candidate conversation in questions-only PDF');
      APP.iv.language='te-IN';APP.iv.coach='orbit';
      field('subjectBranch').value='Civil';field('subjectTitle').value=SUBJECTS.find(s=>s.branch==='Civil').title;
      await startSubject();
      if(APP.iv.mode!=='subject'||APP.iv.language!=='en-IN'||APP.iv.coach!=='nova')throw Error('English subject settings');
      if(APP.iv.roundPlan.length!==3||window.lastSpoken!==APP.iv.questions[0].q)throw Error('subject round plan and voice');
      APP.iv.isRecording=true;replayQuestion();if(APP.iv.isRecording||window.lastSpoken!==APP.iv.questions[0].q)throw Error('replay must stop recording');

      for(let i=0;i<30&&!APP.iv.finished;i++){const q=APP.iv.questions.at(-1);field('ansTA').value=q.kw.join(' ')+' Here is a detailed explanation of the practice topic, its purpose in the project, and a verification method with expected results. PRIVATE_ANSWER_MARKER';nextQ();}
      await Promise.resolve();await Promise.resolve();
      if(APP.lastResult.roundResults.length!==3)throw Error('three rounds not captured');
      if(APP.lastResult.assessment!=='rubric'||typeof APP.lastResult.score!=='number'||APP.lastResult.baseQuestionCount!==9||APP.lastResult.language!=='en-IN'||!APP.lastResult.interviewPassed)throw Error('English report');
      printReport(true);
      const printable=field('printout').children.flatMap(x=>[x.textContent,...x.children.map(y=>y.textContent)]).join(' ');
      if(printable.includes('PRIVATE_ANSWER_MARKER'))throw Error('question-only export includes answers');
      initHistory();if(field('histList').children.length!==3)throw Error('history missing');
      field('subjectDepth').value='quick';field('subjectBranch').value='custom';field('subjectTitle').value='custom';field('customSubject').value='Custom subject';field('subjectTopics').value='Testing';
      APP.resume=null;await startSubject();
      for(let i=0;i<20&&!APP.iv.finished;i++){field('ansTA').value='Testing is the principle of checking a design, finding a problem, validating input, output, result and application in a practical project.';nextQ();}
      await Promise.resolve();await Promise.resolve();
      if(new Set(APP.lastResult.evidence.filter(e=>e.kind!=='followup').map(e=>e.question)).size!==5)throw Error('repeated custom subject questions');
      const initialCall=API.call,initialVoices=window.speechSynthesis.getVoices;
      window.speechSynthesis.getVoices=()=>[{lang:'te-IN'}];
            field('testAudio').play=function(){this.onplaying();return Promise.resolve();};
      API.call=async(path,body)=>{if(path!=='speech'||body.language!=='en-IN')throw Error('invalid speech request');return {language:'en-US',wav:'mock-audio'};};
      testVoice();
      await Promise.resolve();await Promise.resolve();
      if(!field('voiceTestStatus').textContent.includes('Windows English voice')||field('testAudio').hidden)throw Error('English fallback not visible');
      cancelInterviewSpeech();API.call=initialCall;window.speechSynthesis.getVoices=initialVoices;


    })();
  `,c);
  console.log('Controller workflow passed: 4096×2 distinct sets, skip/weak answers, anchored follow-ups, four rounds, HR Q&A, separate reporting, targeted retry, English viva, PDF content, custom subject, history.');
}
main().catch(e=>{console.error(e);process.exit(1);});
