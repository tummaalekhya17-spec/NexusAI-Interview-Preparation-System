// Curated engineering viva bank. Technical names remain in English.
const SUBJECTS = [
 ['CSE / IT','Data Structures','array,linked list,stack,queue,complexity',[
 ['Compare arrays and linked lists for random access and insertion.','array|linked list|index|pointer|complexity'],
 ['Explain stack and queue operations with one application of each.','lifo|fifo|push|pop|enqueue|dequeue']]],
 ['CSE / IT','Database Management','sql,database normalization,transaction,index',[
 ['Explain primary keys, foreign keys and referential integrity.','primary key|foreign key|relationship|unique'],
 ['Why do we normalize relational database tables?','redundancy|dependency|normalization|anomaly']]],
 ['CSE / IT','Operating Systems','process,thread,scheduling,virtual memory',[
 ['Compare processes and threads, including memory sharing.','process|thread|address space|context switch'],
 ['What is a deadlock? Explain its necessary conditions.','mutual exclusion|hold and wait|no preemption|circular wait']]],
 ['CSE / IT','Computer Networks','tcp,udp,dns,routing',[
 ['Compare TCP and UDP using a suitable application for each.','connection|reliability|packet|latency'],
 ['What happens when you enter a web address in a browser?','dns|ip|http|request|response']]],
 ['AI / Data','Machine Learning','machine learning,classification,regression,validation',[
 ['Compare supervised classification and regression.','label|class|continuous|prediction'],
 ['Explain overfitting and how validation helps detect it.','training|validation|generalization|overfitting']]],
 ['ECE','Digital Electronics','digital electronics,flip-flop,fsm,verilog',[
 ['Compare combinational and sequential logic circuits.','input|clock|memory|flip-flop'],
 ['Explain a finite-state machine with a traffic signal example.','state|transition|clock|reset|output']]],
 ['ECE','Communication Systems','modulation,sampling,antenna,signal processing',[
 ['Explain why modulation is used and compare AM and FM.','carrier|amplitude|frequency|bandwidth'],
 ['State the sampling theorem and explain aliasing.','sampling frequency|nyquist|aliasing|filter']]],
 ['ECE','Embedded Systems','embedded c,microcontroller,interrupt,i2c',[
 ['Compare polling with interrupt-driven input on a microcontroller.','polling|interrupt|latency|handler'],
 ['Compare UART, SPI and I2C for peripheral communication.','serial|clock|address|uart|spi|i2c']]],
 ['ECE','Digital Signal Processing','dsp,fir,iir,fft',[
 ['Compare FIR and IIR digital filters.','impulse response|feedback|stability|phase'],
 ['How is the FFT related to the DFT, and why is it useful?','frequency|transform|complexity|spectrum']]],
 ['ECE','Analog Electronics','op-amp,diode,transistor,feedback',[
 ['Explain an inverting op-amp amplifier and its gain.','negative feedback|virtual ground|resistor|gain'],
 ['Why is biasing important in a transistor amplifier?','bias|operating point|active region|distortion']]],
 ['EEE','Electrical Machines','transformer,induction motor,synchronous motor,efficiency',[
 ['Explain the operating principle of a transformer.','electromagnetic induction|flux|primary|secondary'],
 ['What is slip in an induction motor and why does it exist?','synchronous speed|rotor|slip|torque']]],
 ['EEE','Power Systems','power systems,power factor,protection systems,transmission',[
 ['Why is power transmitted at high voltage over long distances?','current|loss|resistance|voltage'],
 ['Explain power factor and why it matters in AC systems.','real power|apparent power|reactive power|current']]],
 ['EEE','Power Electronics','power electronics,rectifier,inverter,pwm',[
 ['Compare rectifiers, inverters and DC-DC converters.','ac|dc|conversion|switching'],
 ['Explain pulse-width modulation in a power converter.','pwm|duty cycle|switching|voltage']]],
 ['EEE','Control Systems','control systems,feedback,pid,stability',[
 ['Compare open-loop and closed-loop control.','reference|feedback|error|output'],
 ['Explain proportional, integral and derivative action in a PID controller.','proportional|integral|derivative|error']]],
 ['Mechanical','Thermodynamics','thermodynamics,entropy,heat engine,efficiency',[
 ['State the first law of thermodynamics for a closed system.','energy|heat|work|internal energy'],
 ['What is entropy and how does it relate to the second law?','entropy|irreversible|isolated system']]],
 ['Mechanical','Strength of Materials','stress,strain,beam,young modulus',[
 ['Explain the difference between stress and strain.','force|area|deformation|strain'],
 ['State Hooke’s law and explain its limitation.','elastic|stress|strain|young']]],
 ['Mechanical','Manufacturing and Design','manufacturing,cad,cnc,tolerance',[
 ['Compare casting, forging and machining.','material|shape|tool|deformation'],
 ['Explain why tolerances and fits matter in mechanical design.','tolerance|clearance|interference|assembly']]],
 ['Civil','Structural Engineering','structural analysis,concrete,steel,load',[
 ['Compare dead loads and live loads in buildings.','dead load|live load|weight|occupancy'],
 ['Why is steel reinforcement used in concrete members?','tension|compression|reinforcement|bond']]],
 ['Civil','Geotechnical Engineering','soil,foundation,bearing capacity,compaction',[
 ['Explain the difference between soil compaction and consolidation.','air|water|pressure|time'],
 ['What factors determine the choice of shallow or deep foundation?','bearing capacity|settlement|load|soil']]],
 ['Civil','Transportation and Surveying','surveying,transportation engineering,pavement',[
 ['Compare flexible and rigid pavement.','asphalt|concrete|load|layer'],
 ['Explain leveling in surveying and why benchmarks matter.','elevation|benchmark|level|reference']]],
 ['Chemical','Process Engineering','mass balance,heat transfer,reaction engineering,process control',[
 ['Explain a steady-state material balance around a process unit.','input|output|generation|accumulation'],
 ['Compare conduction, convection and radiation heat transfer.','conduction|convection|radiation|temperature']]],
 ['Industrial','Industrial Engineering','lean manufacturing,six sigma,quality control,operations research',[
 ['What is the purpose of lean manufacturing?','waste|flow|value|improvement'],
 ['Explain how a control chart helps monitor process quality.','variation|control limit|process|sample']]],
 ['Instrumentation','Measurement and Instrumentation','sensor,calibration,instrumentation,plc',[
 ['Compare accuracy and precision in measurement.','accuracy|precision|error|repeatability'],
 ['Explain how a sensor is calibrated against a reference.','reference|measurement|error|calibration']]],
 ['Aerospace','Aerodynamics','aerodynamics,lift,drag,airfoil',[
 ['Explain lift and drag acting on an aircraft wing.','lift|drag|pressure|airflow'],
 ['What is angle of attack and what causes stall?','angle of attack|flow separation|lift|stall']]],
 ['Biomedical','Biomedical Instrumentation','biosignal,ecg,sensor,signal processing',[
 ['What does an ECG measure and why can noise affect it?','electrical|heart|electrode|noise'],
 ['Why are isolation and electrical safety important in patient-connected instruments?','isolation|leakage current|patient|safety']]],
 ['Biotechnology','Bioprocess Engineering','bioreactor,fermentation,enzymes,sterilization',[
 ['Explain the purpose of a bioreactor and the conditions it controls.','temperature|ph|oxygen|bioreactor'],
 ['What is an enzyme and how does temperature affect activity?','enzyme|substrate|temperature|denaturation']]],
 ['Materials / Metallurgy','Materials Science','microstructure,heat treatment,alloy,corrosion',[
 ['How does microstructure influence mechanical properties?','grain|phase|strength|microstructure'],
 ['Compare annealing and quenching of metals.','heat treatment|cooling|hardness|ductility']]],
 ['Environmental','Environmental Engineering','water treatment,waste management,water quality,pollution',[
 ['Explain primary and secondary wastewater treatment.','solids|biological|sedimentation|microorganism'],
 ['What is the difference between BOD and COD?','biochemical|chemical|oxygen|organic']]],
 ['Agricultural','Agricultural Engineering','irrigation,soil moisture,farm machinery,water management',[
 ['Compare drip and sprinkler irrigation.','water|efficiency|distribution|evaporation'],
 ['Why is soil moisture measurement important for irrigation scheduling?','soil moisture|root|water|scheduling']]],
 ['Mining','Mining Engineering','mine planning,rock mechanics,mine ventilation,safety',[
 ['Compare surface mining and underground mining.','depth|overburden|access|cost'],
 ['Why are rock mass properties important in mine design?','stability|stress|fracture|support']]],
 ['Petroleum','Reservoir Engineering','reservoir engineering,porosity,permeability,fluid flow',[
 ['Differentiate porosity and permeability in a reservoir rock.','pore|flow|porosity|permeability'],
 ['Explain why reservoir pressure changes during production.','pressure|fluid|production|depletion']]],
 ['Marine','Marine Engineering','marine propulsion,buoyancy,ship stability,fluid mechanics',[
 ['Explain buoyancy and its relationship to displacement.','buoyancy|density|displacement|archimedes'],
 ['Why does the center of gravity affect ship stability?','center of gravity|buoyancy|stability|moment']]],
 ['Textile','Textile Engineering','fiber,yarn,weaving,quality control',[
 ['Compare natural and synthetic fibers.','natural|synthetic|strength|absorption'],
 ['Explain the difference between weaving and knitting.','warp|weft|loop|fabric']]],
 ['Automobile','Automotive Engineering','automotive engineering,engine,braking,electric vehicle',[
 ['Compare combustion engine and electric vehicle powertrains.','engine|motor|battery|transmission'],
 ['What is the function of ABS in a braking system?','wheel|lock|sensor|brake']]],
 ['Mechatronics','Robotics and Mechatronics','robotics,control systems,actuator,sensor',[
 ['Compare sensors and actuators in a robotic system.','input|output|measurement|motion'],
 ['Explain forward and inverse kinematics in robotics.','joint|position|orientation|kinematics']]]
].map(([branch,title,skills,items])=>({branch,title,skills:skills.split(','),questions:items.map(([q,kw])=>({q,kw:kw.split('|'),tag:title}))}));

const NEW_ROLE_SPECS=[
 ['Instrumentation','Instrumentation Engineer','Measurement and Instrumentation'],
 ['Aerospace','Aerospace Engineer','Aerodynamics'],
 ['Biomedical','Biomedical Engineer','Biomedical Instrumentation'],
 ['Biotechnology','Bioprocess Engineer','Bioprocess Engineering'],
 ['Materials / Metallurgy','Materials Engineer','Materials Science'],
 ['Environmental','Environmental Systems Engineer','Environmental Engineering'],
 ['Agricultural','Agricultural Engineer','Agricultural Engineering'],
 ['Mining','Mining Engineer','Mining Engineering'],
 ['Petroleum','Reservoir Engineer','Reservoir Engineering'],
 ['Marine','Marine Engineer','Marine Engineering'],
 ['Textile','Textile Engineer','Textile Engineering'],
 ['Automobile','Vehicle Systems Engineer','Automotive Engineering'],
 ['Mechatronics','Mechatronics Engineer','Robotics and Mechatronics']
];
for(const [branch,title,subject] of NEW_ROLE_SPECS){
 const bank=SUBJECTS.find(s=>s.title===subject);
 JOBS_DB.push({id:100+JOBS_DB.length,dept:branch,title,skills:bank.skills,diff:3,company:'Practice scenario'});
 Q_BANK[title]=bank.questions;
}
const ROLE_SUBJECTS={
 'Power Electronics Engineer':'Power Electronics','Power Systems Engineer':'Power Systems',
 'Electrical Design Engineer':'Electrical Machines','Control Systems Engineer':'Control Systems',
 'Mechanical Design Engineer':'Strength of Materials','Manufacturing Engineer':'Manufacturing and Design',
 'Robotics Engineer':'Robotics and Mechatronics','Automotive Engineer':'Automotive Engineering',
 'Structural Engineer':'Structural Engineering','Construction Engineer':'Geotechnical Engineering',
 'Transportation Engineer':'Transportation and Surveying','Environmental Engineer':'Environmental Engineering',
 'Process Engineer':'Process Engineering','Chemical Engineer':'Process Engineering','Chemical Process Engineer':'Process Engineering','Process Safety Engineer':'Process Engineering','Renewable Energy Engineer':'Power Systems',
 'Industrial Engineer':'Industrial Engineering','Supply Chain Analyst':'Industrial Engineering',
 'Cybersecurity Analyst':'Computer Networks','Network Engineer':'Computer Networks'
};
for(const [role,subject] of Object.entries(ROLE_SUBJECTS)){
 if(!Q_BANK[role])Q_BANK[role]=SUBJECTS.find(s=>s.title===subject).questions;
}
let subjectJob=null;
function initSubjects(){
 const select=field('subjectBranch');
 select.replaceChildren(new Option('Choose branch',''),...[...new Set(SUBJECTS.map(s=>s.branch))].map(b=>new Option(b,b)),new Option('Other engineering branch','custom'));
 updateSubjectList();
}
function updateSubjectList(){
 const branch=field('subjectBranch').value;
 field('subjectTitle').replaceChildren(new Option('Choose subject',''),...SUBJECTS.filter(s=>s.branch===branch).map(s=>new Option(s.title,s.title)),new Option('Custom subject / topics','custom'));
 field('customSubject').hidden=true;field('subjectTopics').hidden=true;
}
function chooseSubject(){
 const custom=field('subjectTitle').value==='custom';
 field('customSubject').hidden=!custom;field('subjectTopics').hidden=!custom;
}
function startSubject(){
 const branch=field('subjectBranch').value,selected=field('subjectTitle').value;
 const s=SUBJECTS.find(x=>x.title===selected&&x.branch===branch);
 const title=s?.title||field('customSubject').value.trim();
 const skills=s?.skills||[...new Set(field('subjectTopics').value.split(',').map(x=>x.trim()).filter(Boolean))];
 if(!branch||!selected||!title||title.length>80||skills.length<1||skills.length>8||skills.some(x=>x.length>65)){
  showToast('Select branch and subject, or enter a subject name and 1–8 topics.','warn');return;
 }
 subjectJob={id:-2,title,dept:branch==='custom'?'Custom engineering':branch,skills,company:'Subject viva',diff:3,depth:field('subjectDepth').value==='quick'?'quick':'full',questions:s?.questions||[]};
 return startIV(-2);
}
function subjectQuestions(job){
 const s=SUBJECTS.find(x=>x.title===job.title&&x.branch===job.dept);
 return s?.questions||job.questions||[];
}

// Phase-specific English subject questions.
const SUBJECT_PROMPTS={
 'en-IN':{
  fundamentals:['Explain the principle of [topic] with a practical example.','What is the purpose of [topic], and why is it important in this subject?','Describe the key terms or building blocks of [topic].'],
  applications:['How would you apply [topic] in a real engineering project?','What steps would you follow to design or implement a solution using [topic]?','Which inputs, constraints and results would you consider when applying [topic]?'],
  troubleshooting:['What common problem might occur when using [topic], and how would you isolate the cause?','How would you test and verify a result involving [topic]?','Explain one limitation or trade-off of [topic] and how you would address it.']}
};
function subjectQuestion(round,iv){
 const stage=round.subjectStage||'quick',index=iv.roundQuestionIndex;
 {
  const retry=(iv.retryPool||[]).find(q=>q.roundName===round.name&&!iv.askedQuestions.includes(q.q));
  if(retry)return {...retry};
 }
 let phase=stage, slot=index;
 if(stage==='quick'){
   phase=['fundamentals','fundamentals','applications','troubleshooting','troubleshooting'][index];
   slot=[0,1,0,0,1][index];
 }
 if(phase==='fundamentals'&&index<(iv.subjectBank||[]).length){
  const exact=iv.subjectBank[index];if(!iv.askedQuestions.includes(exact.q))return {...exact};
 }
 const skills=iv.jobSkills||[];
 const topic=skills[(iv.roundIndex*3+index)%Math.max(1,skills.length)]||iv.jobTitle;
 const kw=[topic,...({fundamentals:['principle','example','purpose'],applications:['design','application','project','result'],troubleshooting:['cause','test','result','limitation']}[phase])];
 const en=SUBJECT_PROMPTS['en-IN'][phase][slot].replace('[topic]',topic);
 return {q:en,tag:round.short,kw};
}
