let customJob=null;
const field=id=>document.getElementById(id);
function rankRoles(skills){
  return JOBS_DB.map(job=>({...job,...Engine.matchSkills(skills,job.skills)}))
    .sort((a,b)=>b.score-a.score||b.matched.length-a.matched.length||a.title.localeCompare(b.title));
}
function initJobs(){
  initCoachSettings();initSubjects();
  const select=field('branch');
  select.replaceChildren(new Option('All departments',''),...[...new Set(JOBS_DB.map(j=>j.dept))].sort().map(d=>new Option(d,d)));
  field('roleSearch').value='';
  field('jSub').textContent=APP.resume?.skills?.length?
    'Ranked by required skills found in your profile. These are practice templates, not live vacancies.':
    'Upload a resume for matching, or choose any practice role below.';
  field('jdResult').replaceChildren();
  drawRoles();
}
function drawRoles(){
  const term=field('roleSearch').value.trim().toLowerCase(),dept=field('branch').value;
  const jobs=rankRoles(APP.resume?.skills||[]).filter(j=>(!dept||dept===j.dept)&&[j.title,j.dept,...j.skills].join(' ').toLowerCase().includes(term));
  field('jGrid').replaceChildren(...jobs.map(roleCard));
  if(!jobs.length)field('jGrid').textContent='No templates found. Clear the search or change department.';
}
function roleCard(job){
  const card=element('article',undefined,'jcard'), has=APP.resume?.skills?.length;
  card.append(element('small',job.dept,'hint'),element('h2',job.title,'jt'));
  if(has){
    card.append(element('strong',job.score+'% coverage · '+job.matched.length+' of '+(job.matched.length+job.missing.length)+' skills','coverage'));
    const bar=element('progress');bar.max=100;bar.value=job.score;bar.setAttribute('aria-label','Skill coverage');card.append(bar);
  }
  for(const [label,skills,cls] of [[ 'Matched',job.matched,'detected'],[has?'Missing from profile':'Requirements',job.missing,'missing']]){
    if(!skills.length)continue;
    const group=element('div',undefined,'evidence-tags');group.append(element('strong',label));
    for(const skill of skills)group.append(element('span',job.id===-1?skill:prettifySkill(skill),cls));
    card.append(group);
  }
  const btn=element('button','Practise this role →','btn btn-primary btn-full');
  btn.onclick=()=>startIV(job.id);card.append(btn);return card;
}
function resetPosting(){
  customJob=null;
  for(const key of ['jdTitle','jdBody','jdSkills'])field(key).value='';
  field('jdResult').replaceChildren();
}
function extractJD(){
  field('jdSkills').value=extractSkillsFromText(field('jdBody').value).join(', ');
  field('jdResult').textContent='Verify the list above, then compare. Add any missing requirements manually.';
}
function compareJD(){
  const title=field('jdTitle').value.trim();
  const skills=[...new Map(field('jdSkills').value.split(',').map(x=>x.trim()).filter(Boolean).map(x=>[Engine.canon(x),x])).values()];
  if(!title||!skills.length||skills.length>30||skills.some(x=>x.length>65)){
    field('jdResult').textContent='Enter a title and 1–30 skills, each up to 65 characters.';return;
  }
  customJob={title,skills,id:-1,company:'Your posting',dept:'Your posting · reviewed requirements',diff:3};
  field('jdResult').replaceChildren(roleCard({...customJob,...Engine.matchSkills(APP.resume?.skills||[],skills)}));
}
function luminance(px){
  let total=0;
  for(let i=0;i<px.length;i+=4)total+=.2126*px[i]+.7152*px[i+1]+.0722*px[i+2];
  return Math.round(total/(px.length/4));
}
function lightSummary(samples){
  if(!samples?.length)return 'Lighting • No frames sampled';
  const low=samples.filter(n=>n<55).length,high=samples.filter(n=>n>210).length;
  return 'Lighting • '+samples.length+' frames sampled, '+low+' dark, '+high+' bright. Excluded from score.';
}
function monitorLight(video){
  const canvas=document.createElement('canvas');canvas.width=48;canvas.height=36;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  clearInterval(APP.iv.lightTimer);
  APP.iv.lightTimer=setInterval(()=>{
    if(!APP.iv.camStream||video.readyState<2||!ctx)return;
    ctx.drawImage(video,0,0,48,36);
    const value=luminance(ctx.getImageData(0,0,48,36).data);
    APP.iv.lightSamples.push(value);
    field('lighting').textContent=value<55?'Dark frame · add light':value>210?'Bright frame · reduce glare':'Lighting in range';
  },1500);
}
