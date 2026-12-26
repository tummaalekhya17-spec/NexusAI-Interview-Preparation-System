// Original interview coach settings. New sessions are English-only.
// Legacy locale names are retained solely to display old saved reports.
const LANGUAGES={'en-IN':'English','te-IN':'తెలుగు · Telugu','hi-IN':'हिन्दी · Hindi','ta-IN':'தமிழ் · Tamil','kn-IN':'ಕನ್ನಡ · Kannada'};
const COACHES={nova:{name:'Nova',description:'Professional virtual interviewer'}};
function roundEvidence(iv,r){
 const rows=iv.evidence.filter(e=>e.roundIndex===iv.roundIndex),base=rows.filter(e=>e.kind!=='followup'),follow=rows.filter(e=>e.kind==='followup');
 return {...Engine.round(base,r.count,r.pass),followUps:follow.length,followUpScore:follow.length?Engine.mean(follow,'score'):null};
}
function initCoachSettings(){APP.iv.coach='nova';}
function configureCoach(){
 APP.iv.language='en-IN';
 APP.iv.coach='nova';
}
function showCoach(){
 // A retry of an older report uses the new professional avatar;
 // the original saved report and its original coach remain unchanged.
 APP.iv.coach='nova';
 field('avFace').dataset.coach='nova';field('coachName').textContent=COACHES.nova.name;
 field('coachLanguage').textContent='Professional interviewer · English';
}
function replayQuestion(windowsOnly=false){
 if(APP.iv.closing){if(APP.iv.lastClosingSpeech)avatarSpeak(APP.iv.lastClosingSpeech,APP.iv.lastClosingSpeech,windowsOnly);return;}
 const q=APP.iv.questions[APP.iv.currentQ];
 if(!q||APP.iv.finished||APP.iv.transition)return;
 if(APP.iv.isRecording){stopMic();showToast('Recording paused while the question plays.','info');}
 avatarSpeak(q.q,q.q,windowsOnly);
}
