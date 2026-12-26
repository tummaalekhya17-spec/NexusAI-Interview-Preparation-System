// English browser speech first, with optional Windows-local WAV fallback.
// If audio is unavailable, the on-screen question and typed answers still work.
let speechTicket=0,speechAttempt=0,speechTimer=null,activeAudio=null;
function updateVoiceStatus(message,state,preview=false){
 const e=field(preview?'voiceTestStatus':'speechNotice');e.textContent=message;e.dataset.state=state;
}
function cancelInterviewSpeech(){
 speechTicket++;speechAttempt++;
 if(speechTimer!==null)window.clearTimeout?.(speechTimer);speechTimer=null;
 window.speechSynthesis?.cancel();
 if(activeAudio){activeAudio.onpause=null;activeAudio.onplaying=null;activeAudio.onended=null;activeAudio.onerror=null;activeAudio.pause?.();activeAudio.hidden=true;activeAudio.removeAttribute?.('src');activeAudio.load?.();activeAudio=null;}
 if(APP.page==='interview')setAvatarSpeaking(false);
}
function englishVoice(){
 const voices=window.speechSynthesis?.getVoices?.()||[];
 return voices.find(v=>String(v.lang).toLowerCase()==='en-in')||voices.find(v=>String(v.lang).toLowerCase().split('-')[0]==='en');
}
function speechOutput({text,preview=false,windowsOnly=false}){
 cancelInterviewSpeech();
 const ticket=speechTicket,current=()=>ticket===speechTicket;
 const show=(message,state='info')=>{if(current())updateVoiceStatus(message,state,preview);};
 const animate=value=>{if(!preview&&current()&&APP.page==='interview')setAvatarSpeaking(value);};
 let localTried=false;
 const fail=()=>{animate(false);show('Audio unavailable. Check your speaker volume or continue using the question text.','error');};
 function windowsVoice(){
  if(!current())return;
  if(localTried){fail();return;}
  localTried=true;speechAttempt++;window.speechSynthesis?.cancel();
  show('Preparing local English voice…');
  API.call('speech',{text,english:text,language:'en-IN'}).then(result=>{
   if(!current())return;
   if(!result.wav||String(result.language).toLowerCase().split('-')[0]!=='en')throw Error('English voice unavailable');
   const audio=field(preview?'testAudio':'interviewAudio');activeAudio=audio;
   audio.hidden=false;audio.src='data:audio/wav;base64,'+result.wav;
   const label='Windows English voice · '+result.language;
   audio.onplaying=()=>{if(current()){animate(true);show(label,'ok');}};
   audio.onended=()=>{if(current()){animate(false);show(label+' · Playback finished','ok');}};
   audio.onpause=()=>animate(false);audio.onerror=fail;
   show(label+' · If it does not start, press Play.','info');
   try{audio.play()?.catch(()=>show(label+' · Press Play to hear it.','info'));}
   catch(e){show(label+' · Press Play to hear it.','info');}
  }).catch(()=>{if(current())fail();});
 }
 function browserVoice(){
  if(!current())return;
  const synth=window.speechSynthesis,chosen=englishVoice();
  if(!synth||typeof SpeechSynthesisUtterance==='undefined'||(!chosen&&(synth.getVoices?.()||[]).length)){windowsVoice();return;}
  const attempt=++speechAttempt,valid=()=>current()&&attempt===speechAttempt;
  const clear=()=>{if(speechTimer!==null)window.clearTimeout?.(speechTimer);speechTimer=null;};
  const recover=()=>{if(!valid())return;clear();animate(false);speechAttempt++;windowsVoice();};
  const u=new SpeechSynthesisUtterance(text);u.lang=chosen?.lang||'en-IN';if(chosen)u.voice=chosen;
  u.volume=1;u.rate=.93;u.pitch=preview?1:APP.iv.coach==='orbit'?1.12:APP.iv.coach==='pixel'?1.2:1;
  const label='Browser English voice · '+u.lang;
  u.onstart=()=>{if(valid()){clear();animate(true);show(label,'ok');}};
  u.onend=()=>{if(valid()){clear();animate(false);show(label+' · Playback finished','ok');}};
  u.onerror=recover;show('Starting voice…');
  try{synth.resume?.();speechTimer=window.setTimeout?.(recover,4500)??null;synth.speak(u);}catch(e){recover();}
 }
 if(windowsOnly)windowsVoice();else browserVoice();
}
function avatarSpeak(text,english=text,windowsOnly=false){speechOutput({text,windowsOnly});}
function testVoice(windowsOnly=false){
 speechOutput({text:'Hello! I am your NexusAI interview coach. Can you hear me?',preview:true,windowsOnly});
}
