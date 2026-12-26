/* ============================================================
   APP STATE
   ============================================================ */
const APP = {
  page: 'landing',
  session: null,
  resume: null, // { filename, rawText, skills: [] }
  iv: {
    jobTitle: '', jobCompany: '', jobId: null, jobSkills: [], jobDiff: 3,
    questions: [], currentQ: 0,
    answers: [], transcripts: [],
    scores: [], timer: null, timeLeft: 120,
    roundPlan: [], roundIndex: 0, roundQuestionIndex: 0, roundTimeLeft: 0,
    roundStartedAt: null, roundResults: [], interviewStartedAt: null,
    passed: true, stoppedAtRound: null, finished: false,
    isRecording: false, recognition: null,
    camStream: null, tts: null
  },
  lastResult: null
};

/* File parsing; PDF bytes stay in the browser. */

async function extractPDFText(file) {
  if (/\.txt$/i.test(file.name)) return await file.text();
  if (!window.pdfjsLib) throw new Error('PDF.js could not load. Use a TXT resume or reconnect.');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await window.pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  try {
    let text='';
    for(let i=1;i<=pdf.numPages;i++){
      const page=await pdf.getPage(i), content=await page.getTextContent();
      text+=content.items.map(x=>x.str).join(' ')+'\n';
    }
    return text;
  } finally { await pdf.destroy(); }
}
let pdfjsGlobal=window.pdfjsLib;
function extractSkillsFromText(rawText){
  // Avoid ambiguous one-letter words and common prose "go"; explicit skill review remains necessary.
  const ambiguous=new Set(['r','go','c','shell','swift','rust','ruby','spring','scala','dart','assembly','communication','presentation']);
  const found=[...new Set([...SKILL_LIST,...JOBS_DB.flatMap(j=>j.skills)])].filter(skill=>!ambiguous.has(skill)&&Engine.mentions(rawText,skill));
  return [...new Map(found.map(skill=>[Engine.canon(skill),prettifySkill(skill)])).values()];
}

function prettifySkill(s) {
  const map = {
    'javascript': 'JavaScript', 'python': 'Python', 'java': 'Java',
    'typescript': 'TypeScript', 'react': 'React', 'react.js': 'React.js',
    'reactjs': 'React', 'vue': 'Vue.js', 'vue.js': 'Vue.js',
    'angular': 'Angular', 'node.js': 'Node.js', 'nodejs': 'Node.js',
    'express': 'Express', 'express.js': 'Express.js', 'next.js': 'Next.js',
    'nextjs': 'Next.js', 'django': 'Django', 'flask': 'Flask',
    'fastapi': 'FastAPI', 'go': 'Go', 'golang': 'Go',
    'rust': 'Rust', 'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL',
    'mongodb': 'MongoDB', 'mysql': 'MySQL', 'redis': 'Redis',
    'aws': 'AWS', 'azure': 'Azure', 'gcp': 'GCP',
    'docker': 'Docker', 'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes',
    'git': 'Git', 'linux': 'Linux', 'tensorflow': 'TensorFlow',
    'pytorch': 'PyTorch', 'machine learning': 'Machine Learning',
    'deep learning': 'Deep Learning', 'nlp': 'NLP',
    'natural language processing': 'NLP',
    'computer vision': 'Computer Vision', 'sql': 'SQL',
    'html': 'HTML', 'html5': 'HTML5', 'css': 'CSS', 'css3': 'CSS3',
    'tailwind': 'Tailwind CSS', 'graphql': 'GraphQL',
    'rest api': 'REST API', 'rest apis': 'REST APIs',
    'c++': 'C++', 'c#': 'C#', 'r': 'R', 'swift': 'Swift',
    'kotlin': 'Kotlin', 'ruby': 'Ruby', 'php': 'PHP',
    'scala': 'Scala', 'agile': 'Agile', 'scrum': 'Scrum',
    'figma': 'Figma', 'pandas': 'Pandas', 'numpy': 'NumPy',
    'spark': 'Apache Spark', 'kafka': 'Kafka', 'airflow': 'Airflow',
    'llm': 'LLM', 'transformers': 'Transformers',
    'microservices': 'Microservices', 'ci/cd': 'CI/CD',
    'system design': 'System Design', 'data structures': 'Data Structures',
    'algorithms': 'Algorithms', 'react native': 'React Native',
    'flutter': 'Flutter', 'spring': 'Spring', 'spring boot': 'Spring Boot'
  };
  return map[s] || s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function getSkillGaps(userSkills,jobSkills){return Engine.matchSkills(userSkills,jobSkills).missing.map(prettifySkill);}

function dzOver(e) { e.preventDefault(); document.getElementById('dz').classList.add('dov'); }
function dzLeave() { document.getElementById('dz').classList.remove('dov'); }
function dzDrop(e) { e.preventDefault(); dzLeave(); const f = e.dataTransfer.files[0]; if (f) processFile(f); }
function onFileSelect(e) { const f = e.target.files[0]; if (f) processFile(f); }

async function processFile(file){
  if (!APP.session){goTo('login');return;}
  if (!/\.(pdf|txt)$/i.test(file.name)||file.size>10*1024*1024){showToast('Choose a PDF or TXT file up to 10 MB.','err');return;}
  showProgress(true); setProgress(10,'Extracting text...');
  try{
    const rawText=await extractPDFText(file);
    if(!rawText||rawText.trim().length<20)throw new Error('No readable text. Use a text-based PDF or TXT file; OCR is not included.');
    setProgress(60,'Matching skills...');
    const skills=extractSkillsFromText(rawText);
    await API.call('resume',{filename:file.name,skills});
    APP.resume={filename:file.name,rawText,skills};
    setProgress(100,'Saved skill profile'); renderSkills(skills,rawText);
    showToast(skills.length+' skill terms detected. Verify them against your experience.','ok');
  }catch(e){showToast(e.message,'err');}
  finally{showProgress(false);}
}

function renderSkills(skills, rawText) {
  const top=rankRoles(skills)[0];
  const gaps=top?.score?top.missing.map(prettifySkill):[];
  document.getElementById('gapRole').textContent=top?.score?'To review for '+top.title:'No matching role yet';
  document.getElementById('reviewSkills').value=skills.join(', ');
  document.getElementById('mCount').textContent = skills.length;
  document.getElementById('msCount').textContent = gaps.length;

  const mc = document.getElementById('mChips');
  const msc = document.getElementById('msChips');
  mc.innerHTML = ''; msc.innerHTML = '';

  if (skills.length === 0) {
    mc.innerHTML = '<div class="no-skill">No skills detected. Try uploading a more detailed resume.</div>';
  } else {
    skills.forEach((s, i) => {
      const c = document.createElement('div');
      c.className = 'chip cm'; c.style.animationDelay = (i * 0.04) + 's'; c.textContent = s;
      mc.appendChild(c);
    });
  }

  gaps.forEach((s, i) => {
    const c = document.createElement('div');
    c.className = 'chip co'; c.style.animationDelay = (i * 0.04) + 's'; c.textContent = s;
    msc.appendChild(c);
  });

  // Raw text preview
  const prev = document.getElementById('rawTextPreview');
  prev.style.display = 'block';
  prev.textContent = rawText ? 'Extracted text preview: ' + rawText.slice(0,400).replace(/\s+/g,' ')+'…' : 'Saved skill profile. Re-upload the resume to view source text.';

  // Update drop zone
  document.getElementById('dzi').textContent = '✅';
  document.getElementById('dzt').textContent = APP.resume.filename;
  document.getElementById('dzs').textContent = skills.length + ' skills found · Click to reupload';

  document.getElementById('skSec').classList.add('show');
  setTimeout(() => {
    const sec = document.getElementById('skSec');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 250);
}

async function saveReviewedSkills(){
  if(!APP.resume)return;
  const values=document.getElementById('reviewSkills').value.split(',').map(x=>x.trim()).filter(Boolean);
  const skills=[...new Map(values.map(x=>[Engine.canon(x),x])).values()];
  if(skills.length>1000||skills.some(x=>x.length>120)){showToast('Skill list is too long.','err');return;}
  try{await API.call('resume',{filename:APP.resume.filename,skills});APP.resume={...APP.resume,skills};renderSkills(skills,APP.resume.rawText||'');showToast('Reviewed skill profile saved.','ok');}
  catch(e){showToast(e.message,'err');}
}
function showProgress(show) { document.getElementById('upr').classList.toggle('show', show); }
function setProgress(pct, label) {
  document.getElementById('pbf').style.width = pct + '%';
  document.getElementById('plbl').textContent = label;
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============================================================
   JOBS — REAL DYNAMIC RANKING
   ============================================================ */
let openingInterview=false;
async function reserveQuestionSet(){
 const result=await API.call('question-set',{});
 if(!Number.isSafeInteger(result.allocation)||!Number.isInteger(result.slot)||result.slot<0||result.slot>=4096)throw Error('Could not assign a question set.');
 return result;
}
async function startIV(jobId) {
  const job = jobId===-2?subjectJob:jobId===-1?customJob:JOBS_DB.find(j => j.id===jobId);
  if (!job) {
    showToast('Could not load the selected job. Please try again.', 'err');
    return;
  }

  if(openingInterview||!APP.session)return;
  const owner=APP.session.id,page=APP.page;
  let assignment=null;
  openingInterview=true;
  try{
    if(job.id!==-2)assignment=await reserveQuestionSet();
  }catch(e){showToast('Unable to prepare interview: '+e.message,'err');return;}
  finally{openingInterview=false;}
  if(APP.session?.id!==owner||APP.page!==page)return;
  APP.iv.assignment=assignment;
  // Preserve the exact role + company selected from the recommendation card.
  configureCoach();
  APP.iv.subjectDepth=job.id===-2?(job.depth||'full'):null;
  APP.iv.branch=job.dept;APP.iv.mode=job.id===-2?'subject':'role';APP.iv.subjectBank=job.id===-2?subjectQuestions(job):[];
  APP.iv.jobId = job.id;
  APP.iv.jobTitle = job.title;
  APP.iv.jobDiff = Number(job.diff || 3);
  APP.iv.jobCompany = job.company;
  APP.iv.jobSkills = [...job.skills];
  APP.iv.retryPool = [];

  // Navigate only after the interview state is fully prepared.
  goTo('interview',true);
}

/* ============================================================
   WEBCAM (REAL)
   ============================================================ */
function cameraUI(state,message){
  const status=field('cameraState'),button=field('cameraSwitch'),overlay=field('wcamOverlay');
  status.dataset.state=state;status.textContent=state==='live'?'Live preview':state==='pending'?'Requesting permission…':state==='error'?'Camera unavailable':'Camera off';
  button.textContent=state==='live'?'Turn camera off':state==='pending'?'Cancel request':'Enable camera';
  button.setAttribute('aria-pressed',state==='live'?'true':'false');
  overlay.classList.toggle('hidden',state==='live');overlay.textContent=message||'Camera off · optional preview';
}
async function startWebcam(){
  const iv=APP.iv,video=field('wcamVideo');if(iv.camStream||iv.camPending||APP.page!=='interview'||iv.finished)return;
  const ticket=iv.cameraRequest=(iv.cameraRequest||0)+1;iv.camPending=true;cameraUI('pending','Allow camera access when your browser asks.');
  let stream=null;
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw Error('Camera unavailable. Use localhost or HTTPS.');
    stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:false});
    if(APP.page!=='interview'||iv.finished||ticket!==iv.cameraRequest){stream.getTracks().forEach(t=>t.stop());return;}
    iv.camStream=stream;video.srcObject=stream;video.muted=true;
    if(video.play)await video.play();
    if(APP.page!=='interview'||iv.finished||ticket!==iv.cameraRequest){stream.getTracks().forEach(t=>t.stop());return;}
    iv.camPending=false;cameraUI('live');monitorLight(video);
    for(const track of stream.getVideoTracks?.()||[])track.addEventListener?.('ended',()=>{if(iv.camStream===stream){stopWebcam();cameraUI('error','Camera disconnected. Enable it again to retry.');}});
  }catch(e){
    stream?.getTracks().forEach(t=>t.stop());
    if(ticket!==iv.cameraRequest)return;
    iv.camPending=false;iv.camStream=null;video.srcObject=null;
    cameraUI('error',e?.name==='NotAllowedError'?'Permission denied. Allow camera access in Chrome and try again.':'Could not start camera. Close other camera apps or continue with typed answers.');
  }
}
function toggleCamera(){if(APP.iv.camStream||APP.iv.camPending)stopWebcam();else startWebcam();}
function stopWebcam(){
  const iv=APP.iv;clearInterval(iv.lightTimer);field('lighting').textContent='';
  iv.cameraRequest=(iv.cameraRequest||0)+1;iv.camPending=false;
  const stream=iv.camStream;iv.camStream=null;stream?.getTracks().forEach(t=>t.stop());
  field('wcamVideo').srcObject=null;cameraUI('off');
}

/* ============================================================
   SPEECH-TO-TEXT (REAL — Web Speech API)
   ============================================================ */
let recognition = null;
let sttBuffer = '';

function initSTT() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    document.getElementById('recHint').textContent = 'Speech API not supported in this browser. Use Chrome.';
    return false;
  }
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = APP.iv.language || 'en-IN';

  recognition.onresult = (e) => {
    if(!APP.iv.isRecording || APP.page!=='interview') return;
    let interim = '';
    let final = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    if (final) sttBuffer = (sttBuffer + final).slice(0,3500);
    const display = (sttBuffer + interim).slice(0,3500);
    document.getElementById('sttText').textContent = display || 'Listening...';
    document.getElementById('ansTA').value = display;
  };

  recognition.onerror = (e) => {
    if (e.error !== 'no-speech') {
      showToast('Speech error: ' + e.error, 'warn');
      stopMic();
    }
  };

  recognition.onend = () => {
    if (APP.iv.isRecording) {
      try { recognition.start(); } catch(e) {}
    }
  };

  return true;
}

function toggleMic() {
  if (!APP.iv.isRecording) startMic();
  else stopMic();
}

function startMic() {
  if (APP.iv.finished || APP.iv.transition || !initSTT()) return;
  cancelInterviewSpeech();
  updateVoiceStatus('Question audio paused while recording.','info');
  APP.iv.micStart=Date.now();
  document.getElementById('sttPanel').classList.add('show');
  document.getElementById('sttText').textContent = 'Listening...';
  try {
    recognition.start();
    APP.iv.isRecording = true;
    document.getElementById('rbtn').classList.add('recording');
    document.getElementById('rbtn').textContent = '⏹';
    document.getElementById('recStat').textContent = 'Recording — speak now';
    document.getElementById('recHint').textContent = 'Real Web Speech API active';
    setAvatarSpeaking(false);
  } catch (e) {
    showToast('Mic error: ' + e.message, 'err');
  }
}

function stopMic() {
  if(APP.iv.isRecording && APP.iv.micStart) APP.iv.micSeconds=(APP.iv.micSeconds||0)+(Date.now()-APP.iv.micStart)/1000;
  APP.iv.micStart=null;
  APP.iv.isRecording = false;
  if (recognition) { try { recognition.stop(); } catch(e) {} }
  document.getElementById('rbtn').classList.remove('recording');
  document.getElementById('rbtn').textContent = '🎤';
  document.getElementById('recStat').textContent = 'Click to Record';
  document.getElementById('recHint').textContent = 'Web Speech API · Real microphone';
}

/* ============================================================
   TTS AVATAR (REAL — SpeechSynthesis)
   ============================================================ */
function setAvatarSpeaking(speaking) {
  field('avFace').classList.toggle('talking',speaking);
  field('avFace').classList.toggle('listening',!speaking&&!APP.iv.closing);
  const wf = document.getElementById('wf');
  const st = document.getElementById('avStat');
  if (speaking) { wf.classList.remove('idle'); st.textContent = APP.iv.closing?'Responding…':'Speaking…'; }
  else { wf.classList.add('idle'); st.textContent = APP.iv.closing?'Ready for your question':'Listening · ready for your answer'; }
}

/* ============================================================
   INTERVIEW ENGINE
   ============================================================ */
function getInterviewPlan(job) {
  if(APP.iv.mode==='subject')return {rounds:APP.iv.subjectDepth==='quick'?
    [{name:'Quick Subject Viva',short:'Technical',bank:'technical',subjectStage:'quick',count:5,pass:60}]:
    [{name:'Fundamentals',short:'Core concepts',bank:'technical',subjectStage:'fundamentals',count:3,pass:60},
     {name:'Practical Applications',short:'Applied knowledge',bank:'technical',subjectStage:'applications',count:3,pass:60},
     {name:'Troubleshooting & Verification',short:'Problem solving',bank:'technical',subjectStage:'troubleshooting',count:3,pass:60}]};
  const title = String(job?.title || APP.iv?.jobTitle || '').toLowerCase();
  const role = title;
  const technical = /embedded|vlsi|electronics|ece|firmware|hardware|verification|rtl|fpga|asic/.test(role)
    ? {name:'Technical Round',short:'Technical',bank:'technical',count:5,pass:65}
    : {name:'Technical Round',short:'Technical',bank:'technical',count:5,pass:60};

  // The process is intentionally role-aware. GD is included only for roles where
  // communication, business interaction, sales, support or management are central.
  const needsGD = /sales|marketing|business|management|hr|human resource|consult|customer|support|analyst|trainee|graduate/.test(role);
  const rounds = [
    {name:'Introduction & Resume Round',short:'Intro + Resume',bank:'intro',count:3,pass:60},
    technical,
    {name:'Managerial Round',short:'Managerial',bank:'managerial',count:3,pass:60}
  ];
  if (needsGD) rounds.push({name:'Group Discussion',short:'GD',bank:'gd',count:1,pass:60});
  rounds.push({name:'HR Round',short:'HR',bank:'hr',count:3,pass:60});
  return {rounds};
}

function buildRoundQuestion(round, role, resumeText, previousAnswer) {
  if(APP.iv.mode==='subject')return subjectQuestion(round,APP.iv);
  if(round.bank==='managerial'||round.bank==='hr'){
    const slot=APP.iv.assignment?.slot;
    if(!Number.isInteger(slot))throw Error('Missing interview question set');
    return {...selectedBehavioral(round.bank,slot,role,APP.iv.jobSkills)[APP.iv.roundQuestionIndex]};
  }
  const roleSkills = APP.iv.jobSkills || [];
  let pool = [];
  if (round.bank === 'technical') {
    const exact=APP.iv.mode==='subject'?(APP.iv.subjectBank||[]):Object.hasOwn(Q_BANK,role)?Q_BANK[role]:[];
    const profile=APP.resume?.skills||[];
    const overlap=Engine.matchSkills(profile,roleSkills);
    const matched=overlap.matched[0]||profile[0];
    const contextual=matched?{tag:'Resume Technical',q:`Your resume lists ${matched}. Describe how you applied this skill, your own contribution, and a result or test.`,kw:[matched,'project','implemented','result','test']}:null;
    const gap=overlap.missing[0]||roleSkills[0];
    const roleQuestion=gap?{tag:'Role Technical',q:`How would you apply ${gap} in the ${role} role? Explain an approach and how you would test the result.`,kw:[gap,'approach','design','test','result']}:null;
    // Interleave resume evidence and role requirements with actual domain questions.
    pool=APP.iv.mode==='subject'?[...exact,roleQuestion,...(contextual?[contextual]:[])].filter(Boolean):[contextual,...exact.slice(0,2),roleQuestion,...exact.slice(2)].filter(Boolean);
    roleSkills.slice(1).forEach(skill=>pool.push({tag:'Role Technical',q:`For this role, explain ${skill} and how you would use and validate it in a project.`,kw:[skill,'project','application','testing','result']}));
    if(!pool.length)pool=Q_BANK.default;
    for(const focus of roleSkills.slice(0,3)){
      pool.push({tag:'Concept',q:'Explain the principle of '+focus+' and give one practical example.',kw:[focus,'principle','example','application']},{tag:'Troubleshooting',q:'Describe a problem involving '+focus+'. How would you isolate the cause and check your fix?',kw:[focus,'problem','cause','test','result']},
      {tag:'Trade-offs',q:'When would you choose an alternative to '+focus+'? Explain one trade-off.',kw:[focus,'alternative','trade-off','example']},
      {tag:'Verification',q:'What test cases would you prepare for a project that uses '+focus+'?',kw:[focus,'test','expected','input','result']});
    }
  } else {
    pool = (ROUND_BANK[round.bank] || ROUND_BANK.intro).map(q => ({...q}));
    if(round.bank==='intro')pool=[pool[0],...shuffleSeeded([...pool.slice(1),...INTRO_EXTRA],(APP.iv.assignment?.allocation||1)+19)];
    if(round.bank==='gd')pool=shuffleSeeded(pool,(APP.iv.assignment?.allocation||1)+37);
  }
  if(round.bank==='technical'&&pool.length>2){
    // Preserve the first resume/role question, then vary the remaining topics.
    pool=[...pool.slice(0,2),...shuffleSeeded(pool.slice(2),(APP.iv.assignment?.allocation||1)+73)];
  }
  const retry=(APP.iv.retryPool||[]).find(q=>q.roundName===round.name&&!APP.iv.askedQuestions.includes(q.q));
  if(retry) return {...retry};
  const unused = pool.filter(q => !APP.iv.askedQuestions?.includes(q.q));
  return (unused.length ? unused : pool)[0] || ROUND_BANK.intro[0];
}

function currentRound() { return APP.iv.roundPlan[APP.iv.roundIndex]; }

function updateRoundUI() {
  const r = currentRound();
  const active=APP.iv.questions[APP.iv.currentQ];
  const qNum=active?.roundIndex===APP.iv.roundIndex?active.baseNumber:Math.min(r?.count||1,APP.iv.roundQuestionIndex+1);
  const qTot = document.getElementById('qTot');
  if(qTot){ qTot.textContent = r?.count || '—'; qTot.classList.remove('adaptive-total'); }
  document.getElementById('qNum').textContent = qNum;
  document.getElementById('ipFill').style.width = r?.count ? Math.min(100,(APP.iv.roundQuestionIndex/r.count)*100) + '%' : '0%';
  const stage = document.getElementById('roundStageLabel');
  if(stage && r) stage.textContent = `ROUND ${APP.iv.roundIndex+1}`;
  const tag = document.getElementById('qTag');
  if(tag) tag.textContent = r ? `${r.name} · ${active?.kind==='followup'?'Follow-up '+active.depth:r.short}` : 'Question';
  let badge=document.getElementById('roundBadge');
  if(!badge && tag){ badge=document.createElement('div'); badge.id='roundBadge'; badge.style.cssText='margin-top:6px;font-size:.72rem;color:#7dd3fc;letter-spacing:.08em;text-transform:uppercase;font-weight:700;'; tag.parentElement.insertBefore(badge,tag.nextSibling); }
  renderRoundTrack();
  if(badge&&r) badge.textContent=`Round ${APP.iv.roundIndex+1} of ${APP.iv.roundPlan.length} · ${r.name} · ${r.count} main questions · Pass mark ${r.pass}%`;
}

function renderRoundTrack(){
 const iv=APP.iv,track=field('roundTrack');
 track.replaceChildren(...iv.roundPlan.map((r,i)=>{
  const box=document.createElement('div');box.className='round-step'+(i===iv.roundIndex?' active':i<iv.roundIndex?' done':'');
  const title=document.createElement('strong');title.textContent=(i+1)+'. '+r.name;
  const state=document.createElement('small');state.textContent=i===iv.roundIndex?'Current · '+r.count+' main questions':i<iv.roundIndex?'Complete':r.count+' main questions';
  box.append(title,state);return box;
 }));
}
function updateTimer(){const el=document.getElementById('timerD');if(el)el.textContent='NO TIME LIMIT';}
function startRoundTimer(){ APP.iv.roundStartedAt=Date.now(); updateTimer(); updateRoundUI(); }
function roundAnswerSlice(roundIndex){const iv=APP.iv,idx=iv.questions.map((q,i)=>q.roundIndex===roundIndex?i:-1).filter(i=>i>=0);return {indexes:idx,answers:idx.map(i=>iv.answers[i]||''),transcripts:idx.map(i=>iv.transcripts[i]||''),questions:idx.map(i=>iv.questions[i])};}
function calculateRoundScore(index){
  const iv=APP.iv, r=iv.roundPlan[index];
  return Engine.round(iv.evidence.filter(e=>e.roundIndex===index&&e.kind!=='followup'),r.count,r.pass).score;
}
function completeCurrentRound(){
  const iv=APP.iv,r=currentRound(); if(!r||iv.finished||iv.transition)return;
  iv.transition=true;cancelInterviewSpeech();
  const result=roundEvidence(iv,r);
  iv.roundResults.push({round:r.name,roundIndex:iv.roundIndex+1,passMark:r.pass,expectedQuestions:r.count,questions:r.count,...result});
  if(!result.passed){iv.passed=false;iv.stoppedAtRound=r.name;}
  if(r.bank==='hr'&&iv.mode==='role'){showClosingQA();return;}
  if(!result.passed){finishIV();return;}
  if(iv.roundIndex>=iv.roundPlan.length-1){finishIV();return;}
  iv.roundIndex++;iv.roundQuestionIndex=0;iv.roundStartedAt=null;iv.followUpsThisRound=0;iv.pendingFollowUp=null;
  showRoundTransition(iv.roundPlan[iv.roundIndex]);
}


function showRoundTransition(r){
  const iv=APP.iv,g=document.getElementById('roundGate'), ticket=iv.runId;
  if(g){g.textContent='Previous round cleared. Next: '+r.name+' · '+r.count+' questions · '+r.pass+'% pass mark';g.classList.add('show');}
  setTimeout(()=>{if(iv.runId!==ticket||iv.finished||APP.page!=='interview')return;if(g)g.classList.remove('show');iv.transition=false;loadAdaptiveQuestion(true);},1200);
}


function initInterview(){
  if(!APP.session){goTo('login');return;}
  APP.iv.language='en-IN';
  const role=APP.iv.jobTitle, company=APP.iv.jobCompany||'Personalized AI Interview';
  document.getElementById('ivJobTitle').textContent=role; const ce=document.getElementById('ivCompany'); if(ce)ce.textContent=company;
  const plan=getInterviewPlan({title:role,diff:APP.iv.jobDiff||3});
  plan.rounds.forEach(r=>r.followLimit=APP.iv.mode==='subject'?2:({intro:2,technical:4,managerial:3,gd:1,hr:3}[r.bank]||2));
  APP.iv.roundPlan=plan.rounds; APP.iv.roundIndex=0; APP.iv.roundQuestionIndex=0; APP.iv.questions=[]; APP.iv.currentQ=0; APP.iv.answers=[]; APP.iv.transcripts=[]; APP.iv.scores=[]; APP.iv.askedQuestions=[]; APP.iv.roundResults=[]; APP.iv.passed=true; APP.iv.stoppedAtRound=null; APP.iv.finished=false; APP.iv.interviewStartedAt=Date.now(); APP.iv.roundTimeLeft=0; APP.iv.roundStartedAt=null; APP.iv.maxQuestions=plan.rounds.reduce((n,r)=>Math.max(n,r.count),0);
  clearInterval(APP.iv.timer);
  const qTot=document.getElementById('qTot'); if(qTot){qTot.textContent=plan.rounds[0].count;qTot.classList.remove('adaptive-total');}
  APP.iv.lightSamples=[];APP.iv.evidence=[];APP.iv.transition=false;APP.iv.runId=Date.now();APP.iv.micSeconds=0;APP.iv.followUpsThisRound=0;APP.iv.pendingFollowUp=null;APP.iv.closing=false;APP.iv.closingQA=[];APP.iv.lastClosingSpeech='';
  field('closingPanel').hidden=true;field('answerArea').hidden=false;field('mainActions').hidden=false;field('closingLog').replaceChildren();field('candidateQuestion').value='';field('askInterviewer').disabled=false;field('candidateQuestion').disabled=false;field('closingCount').textContent='0/3 questions asked';
  showCoach();field('recHint').textContent='Speech recognition · browser support varies';
  stopWebcam();loadAdaptiveQuestion(true);
}
function loadAdaptiveQuestion(first=false){
  const iv=APP.iv,r=currentRound(); if(!r||iv.finished||iv.transition)return;
  if(iv.closing)return;
  if(iv.roundQuestionIndex>=r.count&&!iv.pendingFollowUp){return completeCurrentRound();}
  if(!iv.roundStartedAt)startRoundTimer();
  const prev=iv.roundQuestionIndex>0?iv.answers[iv.answers.length-1]||'':'';
  const q=iv.pendingFollowUp||{...buildRoundQuestion(r,iv.jobTitle,APP.resume?.rawText||'',prev),kind:'base',baseNumber:iv.roundQuestionIndex+1};
  iv.pendingFollowUp=null;
  if(q.kind==='followup')iv.followUpsThisRound++;
  q.roundIndex=iv.roundIndex;q.roundName=r.name;
  field('questionContext').hidden=q.kind!=='followup';
  field('questionContext').textContent=q.kind==='followup'?'Based on your previous answer: '+q.anchor+' · Practice follow-up (separate from round score)':'';
  iv.questions.push(q); iv.currentQ=iv.questions.length-1; iv.askedQuestions.push(q.q); updateRoundUI();
  const questionPane=document.querySelector('#page-interview .iv-right');if(questionPane)questionPane.scrollTop=0;
  document.getElementById('qText').textContent=q.q;field('qText').setAttribute('lang',iv.language||'en-IN');field('ansTA').setAttribute('lang',iv.language||'en-IN'); document.getElementById('ansTA').value=''; document.getElementById('sttText').textContent='Speak to see your words appear here...'; document.getElementById('sttPanel').classList.remove('show'); if(iv.isRecording)stopMic(); sttBuffer=''; iv.micSeconds=0; updateTimer();
  avatarSpeak(q.q,q.q);
}
function companyNameSafe(){return APP.iv.jobCompany?APP.iv.jobCompany+' ':'';}
function captureCurrentAnswer(skip=false){
  const iv=APP.iv;
  if(iv.finished||iv.transition||iv.closing||iv.answers.length>=iv.questions.length)return false;
  if(iv.isRecording)stopMic();
  const a=skip?'':document.getElementById('ansTA').value.trim().slice(0,3500);
  const t=skip?'':sttBuffer.trim().slice(0,3500);
  const q=iv.questions[iv.currentQ];
  iv.answers.push(a);iv.transcripts.push(t);
  iv.evidence.push({...(Engine.evaluate(a,q,t,skip?0:iv.micSeconds||0)),roundIndex:iv.roundIndex,keywords:q.kw,kind:q.kind||'base',baseNumber:q.baseNumber,depth:q.depth||0,anchor:q.anchor||null,parentQuestion:q.parentQuestion||null});
  if(q.kind!=='followup')iv.roundQuestionIndex++;
  return true;
}
function nextQ(){
 const iv=APP.iv,q=iv.questions[iv.currentQ],r=currentRound();
 if(!captureCurrentAnswer())return;
 iv.pendingFollowUp=followUpFor(q,iv.evidence.at(-1),r,iv);
 loadAdaptiveQuestion(false);
}
function skipQ(){if(captureCurrentAnswer(true)){APP.iv.pendingFollowUp=null;showToast('Question skipped. Moving to the next topic.','warn');loadAdaptiveQuestion(false);}}
function endCurrentRound(){
  if(APP.iv.finished||APP.iv.transition)return;
  if(!confirm('End this round? Unanswered questions count as skipped.'))return;
  captureCurrentAnswer();APP.iv.pendingFollowUp=null;completeCurrentRound();
}
function endInterviewEarly(confirmed=false){
  const iv=APP.iv;if(iv.finished||iv.transition)return;
  if(!confirmed&&!confirm('End the interview and save your completed practice report?'))return;
  if(iv.closing){finishIV();return;}
  captureCurrentAnswer();
  iv.passed=false;iv.stoppedAtRound=currentRound()?.name||'Interview';
  const r=currentRound();if(r){const result=roundEvidence(iv,r);iv.roundResults.push({round:r.name,roundIndex:iv.roundIndex+1,passMark:r.pass,expectedQuestions:r.count,questions:r.count,...result,passed:false});}
  finishIV();
}
function showClosingQA(){
 const iv=APP.iv;iv.closing=true;iv.transition=false;iv.pendingFollowUp=null;cancelInterviewSpeech();
 if(iv.isRecording)stopMic();
 field('answerArea').hidden=true;field('mainActions').hidden=true;field('closingPanel').hidden=false;field('questionContext').hidden=true;
 field('qTag').textContent='HR · Candidate conversation';
 field('roundBadge').textContent='Closing Q&A · Optional · Not scored';
 field('qText').textContent='Do you have any questions for me before we finish?';
 field('qNum').textContent=currentRound().count;field('ipFill').style.width='100%';
 const questionPane=document.querySelector('#page-interview .iv-right');if(questionPane)questionPane.scrollTop=0;
 iv.lastClosingSpeech=field('qText').textContent;avatarSpeak(iv.lastClosingSpeech,iv.lastClosingSpeech);
}
function askInterviewer(){
 const iv=APP.iv;if(!iv.closing||iv.finished||iv.closingQA.length>=3)return;
 const question=field('candidateQuestion').value.trim().slice(0,500);
 if(!question){showToast('Type a question first, or finish the interview.','info');return;}
 const reply=answerCandidateQuestion(question,iv);
 iv.closingQA.push({question,reply});
 const item=element('article',undefined,'closing-exchange');
 item.append(element('p','You: '+question,'closing-candidate'),element('p','Interviewer: '+reply,'closing-reply'));
 field('closingLog').append(item);field('candidateQuestion').value='';
 field('closingCount').textContent=iv.closingQA.length+'/3 questions asked';
 if(iv.closingQA.length>=3){field('askInterviewer').disabled=true;field('candidateQuestion').disabled=true;}
 iv.lastClosingSpeech=reply;avatarSpeak(reply,reply);
}
function finishClosing(){if(APP.iv.closing&&!APP.iv.finished)finishIV();}
function cleanWords(text){return Engine.words(text);}
async function finishIV(){
  const iv=APP.iv;if(iv.finished)return;
  iv.finished=true;iv.transition=true;stopWebcam();if(iv.isRecording)stopMic();cancelInterviewSpeech();
  const e=iv.evidence, base=e.filter(x=>x.kind!=='followup'),follow=e.filter(x=>x.kind==='followup'),mean=key=>Engine.mean(base,key);
  const speechWords=e.reduce((n,x)=>n+x.speechWords,0), fillers=e.reduce((n,x)=>n+x.fillers,0);
  const spokenSeconds=e.reduce((n,x)=>n+x.spokenSeconds,0);
  const report={
    language:'en-IN',coach:iv.coach||'nova',branch:iv.branch||'',mode:iv.mode||'role',subjectDepth:iv.subjectDepth||null,assessment:'rubric',lighting:lightSummary(iv.lightSamples),rubricVersion:'5.0',jobTitle:iv.jobTitle,jobCompany:iv.jobCompany,
    jobSkills:iv.jobSkills,jobId:iv.jobId,interviewRounds:iv.roundPlan,roundResults:iv.roundResults,
    interviewPassed:iv.passed!==false,stoppedAtRound:iv.stoppedAtRound,questionCount:e.length,baseQuestionCount:base.length,followUpCount:follow.length,followUpScore:follow.length?Engine.mean(follow,'score'):null,questionAssignment:iv.assignment,closingQA:iv.closingQA||[],
    score:mean('score'),breakdown:{content:mean('content'),communication:mean('textClarity'),completion:mean('completion'),fillerCtrl:speechWords?Math.max(0,Math.round(100*(1-fillers/speechWords))):null},
    commDetail:{speechWords,fillerCount:fillers,wpm:speechWords&&spokenSeconds>=5?Math.round(speechWords/(spokenSeconds/60)):null,spokenSeconds},
    answers:iv.answers,transcripts:iv.transcripts,evidence:e,skillGaps:getSkillGaps(APP.resume?.skills||[],iv.jobSkills||[]),
    feedback:[],calculatedAt:new Date().toISOString()
  };
  report.feedback=buildCoachingFeedback(report);
  const owner=APP.session.id; APP.lastResult=report;
  try{const saved=await DB.saveSession(owner,report);if(APP.session?.id===owner){APP.lastResult=saved;showToast('Interview report saved.','ok');}}
  catch(err){showToast('Report is available now, but saving failed: '+err.message,'warn');}
  if(APP.session?.id===owner && APP.page==='interview')goTo('results');
}


function initResults() {
  const r = APP.lastResult;
  if (!r) {
    const sessions = DB.userSessions(APP.session?.id);
    if (sessions.length){APP.lastResult=sessions[0];renderResults(sessions[0]);}
    else { showToast('No result data. Complete an interview first.', 'warn'); goTo('dashboard'); }
    return;
  }
  renderResults(r);
}

function renderResults(r){
  const $=id=>document.getElementById(id);
  const reflect=r.assessment==='reflection';
  $('unsavedReport').hidden=!!r.id;
  $('rScore').textContent=reflect?r.evidence.filter(x=>x.meaningful).length:r.score;
  $('scoreUnit').textContent=reflect?'/'+r.evidence.length+' answered':'/100';
  $('rBadge').textContent=[r.jobCompany,r.jobTitle].filter(Boolean).join(' · ');
  $('rTitle').textContent=reflect?(r.stoppedAtRound?'Practice ended early':'Practice review'):r.interviewPassed?'Practice rounds cleared':'Stopped: '+(r.stoppedAtRound||'Interview');
  $('rDesc').textContent=reflect?'Regional language mode. Review your original answers and compare them with course material. No English rubric or qualification mark applied.':r.rubricVersion==='5.0'?'Overall score uses main questions only; follow-ups are reviewed separately. Missing main questions count as zero for round qualification. This is a practice heuristic, not a hiring decision.':'Overall is the average of submitted question scores. Unfinished rounds count missing questions as zero for qualification. This is a practice heuristic, not a hiring decision.';
  $('scFill').style.strokeDashoffset=408-((reflect?r.evidence.filter(x=>x.meaningful).length/Math.max(1,r.evidence.length):r.score/100)*408);
  const b=r.breakdown||{};
  $('b1').textContent=b.content??'—';$('b2').textContent=b.communication??'—';$('b3').textContent=b.fillerCtrl??'N/A';$('b4').textContent=b.completion??'—';
  const bars=reflect?[]:[['Concept coverage',b.content],['Text clarity proxy',b.communication],['Response completion',b.completion]];
  $('skillBarsEl').replaceChildren(...bars.map(([label,v])=>{
    const row=document.createElement('div');row.className='sbi';
    const t=document.createElement('div');t.className='sbt';t.textContent=label+': '+(v??'—')+'/100';
    const track=document.createElement('div');track.className='sbtrack';
    const fill=document.createElement('div');fill.className='sbfill str';fill.style.width=(v||0)+'%';track.append(fill);row.append(t,track);return row;
  }));
  if(reflect)$('skillBarsEl').textContent='No keyword-based score for regional language practice.';
  let rr=$('roundResultsEl');if(!rr){rr=document.createElement('div');rr.id='roundResultsEl';document.querySelector('.bgrid').after(rr);}
  rr.replaceChildren(...(r.roundResults||[]).map(x=>{const e=document.createElement('div');e.className='evidence-row';e.textContent=x.round+' · '+(reflect?'':x.score+'/100 · required '+x.passMark+'% · ')+x.answered+'/'+x.expectedQuestions+' answered'+(reflect?'':' · '+(x.passed?'Cleared':'Not cleared'))+(x.followUps?(' · '+x.followUps+' follow-ups'):'');return e;}));
  const cd=r.commDetail||{};
  $('speechAnalysis').replaceChildren(...[
    'Transcribed words: '+(cd.speechWords||0),
    'Filler phrases: '+(cd.speechWords&&!reflect?cd.fillerCount:'N/A'),
    'Estimated words/mic minute: '+(cd.wpm??'N/A'),
    r.lighting||'No lighting samples'
  ].map(t=>{const p=document.createElement('p');p.className='evidence-row';p.textContent=t;return p;}));
  renderCoachingFeedback(r);
  renderPortfolio(r);
}


function initHistory(){renderHistory();}

function viewSession(idx) {
  const sessions = DB.userSessions(APP.session.id);
  APP.lastResult = sessions[idx];
  goTo('results');
}

/* ============================================================
   NAVIGATION
   ============================================================ */
const SIDEBAR_ITEMS = [
  { id:'dashboard', icon:'⊞', label:'Dashboard' },
  { id:'resume', icon:'📄', label:'Resume' },
  { id:'jobs', icon:'💼', label:'Practice roles' },

  { id:'history', icon:'📊', label:'History' }
];

function goTo(page,selected=false) {
  if(page==='interview'&&!selected)page='jobs';
  if(APP.page==='interview'&&page!=='interview'){
    if(!APP.iv.finished&&APP.iv.questions.length){if(!confirm('End this interview and save the practice report?'))return; if(APP.iv.transition)return; endInterviewEarly(true);return;}
    stopWebcam();if(APP.iv.isRecording)stopMic();cancelInterviewSpeech();
  }
  if(APP.page==='jobs'&&page!=='jobs')cancelInterviewSpeech();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (!el) return;
  el.classList.add('active');
  APP.page = page;

  const isApp = ['dashboard','resume','jobs','interview','results','history'].includes(page);
  document.getElementById('mobileHome').hidden=!isApp||page==='interview'||page==='dashboard';
  if(isApp&&!APP.session){goTo('login');return;}
  if(page==='resume'){if(APP.resume)renderSkills(APP.resume.skills,APP.resume.rawText||'');else{document.getElementById('skSec').classList.remove('show');document.getElementById('dzt').textContent='Drop your resume here';document.getElementById('dzs').textContent='PDF and TXT supported';document.getElementById('dzi').textContent='↑';}}
  document.getElementById('navLinks').style.display = isApp ? 'none' : '';
  document.getElementById('navActs').style.display = isApp ? 'none' : '';

  if (page === 'dashboard') initDashboard();
  if (page === 'jobs') initJobs();
  if (page === 'interview') initInterview();
  if (page === 'results') initResults();
  if (page === 'history') initHistory();

  updateSidebars(page);
  window.scrollTo(0, 0);
}

function updateSidebars(activePage) {
  if (!APP.session) return;
  const u = APP.session;
  const init = u.firstName[0].toUpperCase();
  const name = u.firstName + ' ' + u.lastName;

  for (let i = 0; i <= 4; i++) {
    const avEl = document.getElementById('av' + i);
    const unEl = document.getElementById('un' + i);
    if (avEl) avEl.textContent = init;
    if (unEl) unEl.textContent = name;

    const navEl = document.getElementById('sbnav' + i);
    if (navEl) {
      navEl.innerHTML = SIDEBAR_ITEMS.map(item => `
        <div class="si ${activePage === item.id ? 'active' : ''}" onclick="goTo('${item.id}')">
          <span class="sic">${item.icon}</span>${item.label}
        </div>
      `).join('');
    }
  }
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function initDashboard() {
  if (!APP.session) { goTo('login'); return; }
  const u = APP.session;
  const hr = new Date().getHours();
  const t = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('gtime').textContent = t.toUpperCase();
  document.getElementById('gname').textContent = t + ', ' + u.firstName + ' 👋';

  const sessions = DB.userSessions(u.id);
  const scored=sessions.filter(s=>typeof s.score==='number');const best=scored.length?Math.max(...scored.map(s=>s.score)):null;
  document.getElementById('ds-score').textContent = best !== null ? best + '%' : '—';
  document.getElementById('ds-ivs').textContent = sessions.length;

  const skillCount = APP.resume?.skills?.length ?? '—';
  document.getElementById('ds-sk').textContent = skillCount;

  const matches=JOBS_DB.map(j=>Engine.matchSkills(APP.resume?.skills||[],j.skills).score);
  document.getElementById('ds-match').textContent=APP.resume?Math.max(...matches)+'%':'—';
  if (APP.resume) {
    document.getElementById('rst-t').textContent = '✅ ' + APP.resume.filename;
    document.getElementById('rst-s').textContent = APP.resume.skills.length + ' skills extracted · Ready for interviews';
    document.querySelector('#rsc0 .btn-primary').textContent = 'Update Resume →';
  }else{document.getElementById('rst-t').textContent='Upload your resume';document.getElementById('rst-s').textContent='Add a skill profile to rank practice roles.';document.querySelector('#rsc0 .btn-primary').textContent='Upload Resume →';}
}

/* ============================================================
   AUTH
   ============================================================ */
function validatePassword(password){return{len:password.length>=8,upper:/[A-Z]/.test(password),lower:/[a-z]/.test(password),num:/[0-9]/.test(password),sym:/[^A-Za-z0-9]/.test(password)};}
function updatePasswordRules(){const p=document.getElementById('rpw');if(!p)return;const v=validatePassword(p.value),map={len:'prLen',upper:'prUpper',lower:'prLower',num:'prNum',sym:'prSym'};Object.entries(map).forEach(([k,id])=>{const e=document.getElementById(id);if(e){e.classList.toggle('ok',v[k]);}});}
async function handleLogin(e){
  e.preventDefault();
  try{adoptAccount(await API.call('login',{email:document.getElementById('lemail').value,password:document.getElementById('lpw').value}));goTo('dashboard');}
  catch(e){showToast(e.message,'err');}
}
async function handleRegister(e){
  e.preventDefault();
  const v=id=>document.getElementById(id).value;
  try{adoptAccount(await API.call('register',{firstName:v('rfn'),lastName:v('rln'),email:v('remail'),password:v('rpw')}));goTo('resume');}
  catch(e){showToast(e.message,'err');}
}
async function demoLogin(){
  try{adoptAccount(await API.call('demo',{}));
    if(!APP.resume){
      APP.resume={filename:'Sample resume (synthetic)',skills:['JavaScript','HTML','CSS','Python','SQL','Git','React','REST API']};
      await API.call('resume',APP.resume);
    }
    goTo('dashboard');showToast('Private demo workspace loaded.','ok');
  }catch(e){showToast(e.message,'err');}
}


async function retryLastInterview(){
  const r=APP.lastResult;if(!r)return;
  const job=r.jobId===-2?{id:-2,title:r.jobTitle,dept:r.branch,company:'Subject viva',skills:r.jobSkills,diff:3}:r.jobId===-1?{id:-1,title:r.jobTitle,company:'Your posting',skills:r.jobSkills,diff:3}:JOBS_DB.find(j=>j.id===r.jobId)||JOBS_DB.find(j=>j.title===r.jobTitle);
  if(!job){goTo('jobs');return;}
  if(openingInterview||!APP.session)return;
  const owner=APP.session.id,page=APP.page;
  openingInterview=true;
  let assignment=null;
  try{if(job.id!==-2)assignment=await reserveQuestionSet();}
  catch(e){showToast('Unable to prepare interview: '+e.message,'err');return;}
  finally{openingInterview=false;}
  if(APP.session?.id!==owner||APP.page!==page)return;
  APP.iv.assignment=assignment;
  if(r.language&&r.language!=='en-IN')showToast('Your original report is unchanged. This new practice will be in English.','info');
  APP.iv.language='en-IN';APP.iv.coach=r.coach||'nova';APP.iv.mode=r.mode||'role';APP.iv.subjectDepth=r.subjectDepth||(APP.iv.mode==='subject'?'quick':null);APP.iv.branch=r.branch||job.dept;APP.iv.subjectBank=subjectQuestions(job);
  APP.iv.jobId=job.id;APP.iv.jobTitle=job.title;APP.iv.jobCompany=job.company;APP.iv.jobSkills=[...job.skills];APP.iv.jobDiff=job.diff;
  APP.iv.retryPool=(r.evidence||[]).slice().sort((a,b)=>a.score-b.score).filter(e=>typeof e.score==='number'&&e.score<70&&e.kind!=='followup'&&!['Managerial Round','HR Round'].includes(e.round)).map(e=>({q:e.question,kw:e.keywords,tag:e.tag,roundName:e.round}));
  goTo('interview',true);
}
async function logout(){
  if(APP.page==='interview'&&!APP.iv.finished){showToast('End and save the interview before signing out.','warn');return;}
  try{await API.call('logout',{});}catch(e){showToast(e.message,'err');return;}
  stopWebcam();if(APP.iv.isRecording)stopMic();cancelInterviewSpeech();
  resetPosting();APP.session=null;APP.resume=null;APP.lastResult=null;APP.iv.jobId=null;APP.iv.retryPool=[];DB.sessions=[];goTo('landing');
}


function togglePw(id, btn) {
  const el = document.getElementById(id);
  el.type = el.type === 'password' ? 'text' : 'password';
  btn.textContent = el.type === 'password' ? '👁' : '🙈';
}

function showToast(msg, type = 'ok') {
  const wrap = document.getElementById('toastWrap');
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  const icons = { ok:'✅', err:'❌', warn:'⚠️', info:'ℹ️' };
  t.textContent=(icons[type]||'✅')+' '+msg;
  wrap.appendChild(t);
  setTimeout(() => { t.style.animation = 'ts .3s ease reverse'; setTimeout(() => t.remove(), 300); }, 3800);
}

function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function showLoad(txt = 'Processing...') { document.getElementById('loadTxt').textContent = txt; document.getElementById('loadOv').classList.add('show'); }
function hideLoad() { document.getElementById('loadOv').classList.remove('show'); }

// Init voices for TTS
window.speechSynthesis?.getVoices();
window.speechSynthesis?.addEventListener?.('voiceschanged', () => window.speechSynthesis.getVoices());

// PDF.js worker
if (window.pdfjsLib) { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; pdfjsGlobal = window.pdfjsLib; }

// Parallax
document.addEventListener('mousemove', e => {
  if (APP.page !== 'landing') return;
  const x = (e.clientX / innerWidth - .5) * 18, y = (e.clientY / innerHeight - .5) * 18;
  document.querySelector('.hero-visual')?.style && (document.querySelector('.hero-visual').style.transform = `translate(${x*.28}px,${y*.28}px)`);
});

document.addEventListener('DOMContentLoaded',async()=>{
  try{const data=await API.call('me');if(data.user){adoptAccount(data);goTo('dashboard');}}
  catch(e){showToast('Start the Python server to use accounts and history.','warn');}
});

let savingAgain=false;
async function retrySaveReport(){
 const r=APP.lastResult,uid=APP.session?.id;
 if(!r||r.id||!uid||savingAgain)return;
 savingAgain=true;
 try{const saved=await DB.saveSession(uid,r);if(APP.session?.id===uid&&APP.lastResult===r){APP.lastResult=saved;renderResults(saved);showToast('Report saved.','ok');}}
 catch(e){showToast('Still unable to save: '+e.message,'warn');}
 finally{savingAgain=false;}
}
if(window.addEventListener)window.addEventListener('beforeunload',e=>{
 if((APP.page==='interview'&&(!APP.iv.finished||!APP.lastResult?.id))||(APP.lastResult&&!APP.lastResult.id)){e.preventDefault();e.returnValue='';}
});
