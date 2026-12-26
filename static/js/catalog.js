
/* ============================================================
   SKILL MASTER LIST — 350+ SKILLS
   ============================================================ */
const SKILL_MASTER = [
  // Languages
  'javascript','python','java','c++','c#','typescript','go','golang','rust','swift','kotlin','ruby','php','r','matlab','scala','perl','dart','elixir','haskell','lua','shell','bash','powershell','sql','html','css','xml','json','yaml',
  // Frontend
  'react','react.js','reactjs','vue','vue.js','vuejs','angular','angularjs','svelte','next.js','nextjs','nuxt','gatsby','jquery','redux','mobx','zustand','tailwind','bootstrap','sass','scss','less','webpack','vite','rollup','babel','html5','css3','typescript','graphql','rest api','rest apis','websocket','websockets','progressive web app','pwa',
  // Backend
  'node.js','nodejs','express','express.js','django','flask','fastapi','spring','spring boot','laravel','rails','ruby on rails','asp.net','.net','nestjs','nest.js','gin','fiber','actix','phoenix',
  // Databases
  'mysql','postgresql','postgres','mongodb','redis','sqlite','oracle','sql server','cassandra','dynamodb','elasticsearch','neo4j','firebase','supabase','planetscale','cockroachdb','mariadb','couchdb',
  // Cloud & DevOps
  'aws','azure','gcp','google cloud','docker','kubernetes','k8s','terraform','ansible','jenkins','github actions','gitlab ci','circleci','travis ci','helm','prometheus','grafana','nginx','apache','linux','ubuntu','debian','centos','ci/cd','devops','sre','microservices','serverless','lambda',
  // Machine Learning & AI
  'machine learning','deep learning','neural networks','tensorflow','pytorch','keras','scikit-learn','sklearn','pandas','numpy','matplotlib','seaborn','nlp','natural language processing','computer vision','opencv','transformers','hugging face','bert','gpt','llm','large language models','reinforcement learning','supervised learning','unsupervised learning','random forest','gradient boosting','xgboost','lightgbm','feature engineering','data science','data analysis','data visualization','statistics','probability','linear algebra','calculus','regression','classification','clustering','time series','anomaly detection','recommendation systems','object detection','image classification','yolo','cnn','rnn','lstm','gan','autoencoder','transfer learning','model deployment','mlops','mlflow','airflow','dbt',
  // Mobile
  'react native','flutter','ios','android','swift','kotlin','mobile development','xamarin','ionic','cordova',
  // Electronics / ECE / VLSI / Embedded
  'verilog','systemverilog','vhdl','vlsi','rtl','rtl design','fpga','asic','soc','digital electronics',
  'analog electronics','embedded systems','embedded c','microcontrollers','microprocessor','8051','arm',
  'stm32','arduino','esp32','raspberry pi','embedded linux','uart','spi','i2c','can bus','pcb design',
  'altium','kicad','cadence','virtuoso','ltspice','spice','modelsim','vivado','quartus','synthesis',
  'functional verification','uvm','systemverilog assertions','dsp','digital signal processing',
  'signal processing','rf','radio frequency','antenna','microwave','communication systems','matlab','simulink',
  // Electrical / EEE
  'power systems','power electronics','electrical machines','electrical design','control systems',
  'plc','scada','industrial automation','electrical wiring','power distribution','switchgear',
  'protection systems','renewable energy','solar pv','wind energy','smart grid','pspice','etap',
  // Mechanical
  'mechanical design','cad','solidworks','autocad','catia','ansys','creo','nx cad','manufacturing',
  'production engineering','cnc','cam','3d modeling','3d printing','thermodynamics','fluid mechanics',
  'heat transfer','automotive','automotive engineering','robotics','mechatronics','gd&t','quality control',
  // Civil
  'structural analysis','structural design','staad pro','etabs','revit','civil 3d','construction',
  'construction management','site engineering','quantity surveying','estimation','surveying',
  'geotechnical engineering','transportation engineering','highway engineering','environmental engineering',
  'water resources','autocad civil','building information modeling','bim',
  // Chemical
  'chemical engineering','process engineering','chemical process','process simulation','aspen plus',
  'aspen hysys','p&id','process control','reaction engineering','mass transfer','heat transfer',
  'fluid mechanics','thermodynamics','process safety','hazop','chemical plant','quality assurance',
  // Industrial / Operations
  'industrial engineering','operations research','lean manufacturing','six sigma','supply chain',
  'inventory management','logistics','procurement','warehouse management','operations management',
  'process improvement','time study','work study','quality management','iso 9001',
  // Business / Analytics
  'business analysis','business intelligence','financial analysis','accounting','finance','marketing',
  'human resources','hr analytics','sales','crm','power bi','tableau','excel','advanced excel',
  'communication','presentation','stakeholder management',
  // Security
  'cybersecurity','penetration testing','ethical hacking','network security','ssl','tls','oauth','jwt','authentication','authorization','firewalls','siem','vulnerability assessment','encryption','cryptography','owasp',
  // Tools & Practices
  'git','github','gitlab','bitbucket','jira','confluence','agile','scrum','kanban','tdd','bdd','unit testing','integration testing','e2e testing','jest','mocha','chai','cypress','selenium','postman','swagger','api design','system design','distributed systems','data structures','algorithms','oop','functional programming','design patterns','solid principles','microservices architecture','event driven','message queues','kafka','rabbitmq','grpc','graphql','rest','soap','ux','ui','figma','sketch','adobe xd','photoshop','illustrator','product management','project management',
  // Soft Skills
  'communication','teamwork','leadership','problem solving','critical thinking','adaptability','time management','collaboration','mentoring','public speaking','presentation','negotiation','empathy','creativity','analytical thinking',
  // Data Engineering
  'spark','hadoop','hive','presto','dbt','airflow','kafka','flink','snowflake','databricks','etl','data pipelines','data warehouse','data lake','power bi','tableau','looker','metabase','excel','google analytics','mixpanel'
].map(s => s.toLowerCase().trim());

// Deduplicate
const SKILL_LIST = [...new Set(SKILL_MASTER)];

/* ============================================================
   JOBS DATABASE
   ============================================================ */
const JOBS_DB = [
  // CSE / IT
  { id:1,  dept:'CSE / IT', icon:'🏢', company:'Practice scenario', title:'Full Stack Engineer', skills:['javascript','react','node.js','postgresql','typescript','aws','rest api'], diff:3, type:'Remote', desc:'Build payments infrastructure used by millions.' },
  { id:2,  dept:'CSE / IT', icon:'🚀', company:'Practice scenario', title:'Frontend Developer', skills:['react','next.js','typescript','css','html','webpack','performance optimization'], diff:2, type:'Remote', desc:'Craft exceptional web experiences.' },
  { id:3,  dept:'AI / ML', icon:'🤖', company:'Practice scenario', title:'Machine Learning Engineer', skills:['python','pytorch','machine learning','deep learning','transformers','llm','nlp'], diff:5, type:'Hybrid', desc:'Build and evaluate production AI systems.' },
  { id:4,  dept:'CSE / IT', icon:'☁️', company:'Practice scenario', title:'Backend Engineer', skills:['go','distributed systems','kubernetes','grpc','linux','rest api'], diff:4, type:'Remote', desc:'Scale reliable backend infrastructure.' },
  { id:5,  dept:'AI / Data', icon:'📊', company:'Practice scenario', title:'Data Scientist', skills:['python','spark','sql','machine learning','statistics','pandas','data analysis'], diff:3, type:'Hybrid', desc:'Turn data into measurable business insights.' },
  { id:6,  dept:'Design / IT', icon:'🎨', company:'Practice scenario', title:'UX Engineer', skills:['react','css','html','typescript','ux','figma','design patterns'], diff:3, type:'Remote', desc:'Bridge product design and engineering.' },
  { id:7,  dept:'Cybersecurity', icon:'🔒', company:'Practice scenario', title:'Security Engineer', skills:['cybersecurity','python','network security','linux','encryption','kubernetes','aws'], diff:4, type:'Remote', desc:'Protect systems from advanced threats.' },
  { id:8,  dept:'CSE / IT', icon:'📱', company:'Practice scenario', title:'Mobile Developer', skills:['react native','javascript','ios','android','redux','rest api','typescript'], diff:3, type:'Remote', desc:'Build scalable mobile experiences.' },

  // ECE
  { id:9,  dept:'ECE', icon:'📡', company:'Practice scenario', title:'Embedded Systems Engineer', skills:['embedded systems','embedded c','arm','microcontrollers','uart','spi','i2c','c'], diff:4, type:'Hybrid', desc:'Develop firmware and embedded products.' },
  { id:10, dept:'ECE', icon:'🔬', company:'Practice scenario', title:'VLSI Design Engineer', skills:['vlsi','verilog','rtl design','digital electronics','asic','systemverilog','linux'], diff:5, type:'Hybrid', desc:'Design and verify next-generation digital ICs.' },
  { id:11, dept:'ECE', icon:'🧩', company:'Practice scenario', title:'FPGA Design Engineer', skills:['fpga','verilog','vhdl','rtl','vivado','digital electronics','systemverilog'], diff:5, type:'Hybrid', desc:'Develop high-performance FPGA solutions.' },
  { id:12, dept:'ECE', icon:'📶', company:'Practice scenario', title:'RF Engineer', skills:['rf','radio frequency','antenna','microwave','communication systems','matlab','signal processing'], diff:4, type:'On-site', desc:'Design and optimize wireless communication systems.' },
  { id:13, dept:'ECE', icon:'🛠️', company:'Practice scenario', title:'Embedded IoT Engineer', skills:['embedded systems','c','python','arduino','esp32','iot','mqtt','embedded linux'], diff:4, type:'Hybrid', desc:'Connect intelligent embedded devices to real-world systems.' },
  { id:14, dept:'ECE', icon:'📐', company:'Practice scenario', title:'RTL Verification Engineer', skills:['systemverilog','uvm','functional verification','rtl','verilog','modelsim','digital electronics'], diff:5, type:'Hybrid', desc:'Verify complex digital designs before silicon.' },

  // EEE
  { id:15, dept:'EEE', icon:'⚡', company:'Practice scenario', title:'Power Systems Engineer', skills:['power systems','power distribution','protection systems','electrical machines','etap','matlab'], diff:4, type:'On-site', desc:'Design and analyze modern electrical power networks.' },
  { id:16, dept:'EEE', icon:'🔌', company:'Practice scenario', title:'Electrical Design Engineer', skills:['electrical design','autocad','power electronics','switchgear','electrical machines','control systems'], diff:3, type:'Hybrid', desc:'Create reliable electrical systems and designs.' },
  { id:17, dept:'EEE', icon:'⚙️', company:'Practice scenario', title:'Control Systems Engineer', skills:['control systems','plc','scada','industrial automation','matlab','simulink','electrical design'], diff:4, type:'On-site', desc:'Automate industrial processes and control systems.' },
  { id:18, dept:'EEE', icon:'☀️', company:'Practice scenario', title:'Renewable Energy Engineer', skills:['renewable energy','solar pv','wind energy','power electronics','power systems','matlab'], diff:3, type:'Hybrid', desc:'Work on sustainable power generation projects.' },

  // Mechanical
  { id:19, dept:'Mechanical', icon:'⚙️', company:'Practice scenario', title:'Mechanical Design Engineer', skills:['mechanical design','solidworks','autocad','catia','gd&t','3d modeling'], diff:3, type:'On-site', desc:'Design and improve mechanical components and assemblies.' },
  { id:20, dept:'Mechanical', icon:'🏭', company:'Practice scenario', title:'Manufacturing Engineer', skills:['manufacturing','cnc','cam','lean manufacturing','quality control','six sigma','production engineering'], diff:4, type:'On-site', desc:'Optimize manufacturing processes and production quality.' },
  { id:21, dept:'Mechanical', icon:'🤖', company:'Practice scenario', title:'Robotics Engineer', skills:['robotics','mechatronics','python','c++','control systems','matlab','embedded systems'], diff:5, type:'Hybrid', desc:'Develop intelligent robotic systems and automation.' },
  { id:22, dept:'Mechanical', icon:'🚗', company:'Practice scenario', title:'Automotive Engineer', skills:['automotive','automotive engineering','thermodynamics','solidworks','catia','manufacturing'], diff:4, type:'On-site', desc:'Engineer components and systems for modern vehicles.' },

  // Civil
  { id:23, dept:'Civil', icon:'🏗️', company:'Practice scenario', title:'Structural Engineer', skills:['structural analysis','structural design','staad pro','etabs','autocad','revit'], diff:4, type:'On-site', desc:'Design safe and efficient structural systems.' },
  { id:24, dept:'Civil', icon:'🏢', company:'Practice scenario', title:'Construction Engineer', skills:['construction','construction management','site engineering','quantity surveying','estimation','autocad'], diff:3, type:'On-site', desc:'Coordinate engineering and construction activities.' },
  { id:25, dept:'Civil', icon:'🛣️', company:'Practice scenario', title:'Transportation Engineer', skills:['transportation engineering','highway engineering','civil 3d','autocad','surveying','matlab'], diff:4, type:'Hybrid', desc:'Plan and analyze transportation infrastructure.' },
  { id:26, dept:'Civil', icon:'🌱', company:'Practice scenario', title:'Environmental Engineer', skills:['environmental engineering','water resources','quality control','autocad','data analysis','statistics'], diff:3, type:'Hybrid', desc:'Develop sustainable environmental and water solutions.' },

  // Chemical
  { id:27, dept:'Chemical', icon:'🧪', company:'Practice scenario', title:'Process Engineer', skills:['chemical engineering','process engineering','aspen plus','process control','mass transfer','thermodynamics'], diff:4, type:'On-site', desc:'Optimize chemical and industrial processes.' },
  { id:28, dept:'Chemical', icon:'⚗️', company:'Practice scenario', title:'Chemical Process Engineer', skills:['chemical process','aspen hysys','p&id','reaction engineering','heat transfer','process safety'], diff:4, type:'On-site', desc:'Design and improve safe chemical production processes.' },
  { id:29, dept:'Chemical', icon:'🧯', company:'Practice scenario', title:'Process Safety Engineer', skills:['process safety','hazop','chemical engineering','p&id','process control','quality assurance'], diff:4, type:'Hybrid', desc:'Improve safety and risk management in process plants.' },

  // Industrial / Operations
  { id:30, dept:'Industrial', icon:'📦', company:'Practice scenario', title:'Supply Chain Analyst', skills:['supply chain','logistics','inventory management','excel','power bi','data analysis'], diff:3, type:'Hybrid', desc:'Use data to improve supply-chain performance.' },
  { id:31, dept:'Industrial', icon:'📈', company:'Practice scenario', title:'Industrial Engineer', skills:['industrial engineering','lean manufacturing','six sigma','operations research','process improvement','quality management'], diff:4, type:'On-site', desc:'Improve productivity, quality and operational efficiency.' },

  // Business / Management
  { id:32, dept:'Business', icon:'💼', company:'Practice scenario', title:'Business Analyst', skills:['business analysis','sql','excel','power bi','data analysis','stakeholder management','presentation'], diff:3, type:'Hybrid', desc:'Translate business problems into data-driven solutions.' },
  { id:33, dept:'Business', icon:'📊', company:'Practice scenario', title:'Financial Analyst', skills:['financial analysis','finance','accounting','excel','data analysis','presentation'], diff:3, type:'Hybrid', desc:'Analyze financial data and support business decisions.' }
];

/* ============================================================
   INTERVIEW QUESTION BANK
   ============================================================ */
const Q_BANK = {
  default: [
    { tag:'Introduction', q:'Tell me about yourself and what draws you to this role.', kw:['experience','skills','background','passionate','motivated','worked'] },
    { tag:'Technical', q:'Explain how you would design a scalable, fault-tolerant system for millions of users.', kw:['load balancing','caching','database','microservices','scalability','redundancy','cdn'] },
    { tag:'Problem Solving', q:'Describe the most complex technical problem you solved. What was your approach?', kw:['analyzed','solution','debugging','refactored','optimized','resolved','implemented'] },
    { tag:'Behavioral', q:'Tell me about a time you had to quickly learn a new technology. How did you approach it?', kw:['documentation','practice','tutorials','applied','learned','project','deadline'] },
    { tag:'System Design', q:'Design a real-time notification system that can handle 1 million concurrent users.', kw:['websockets','kafka','queues','pub/sub','push notifications','database','scaling'] }
  ],
  'Machine Learning Engineer': [
    { tag:'ML Theory', q:'Explain the bias-variance tradeoff and how you would detect and fix each.', kw:['overfitting','underfitting','regularization','validation','cross-validation','training'] },
    { tag:'Deep Learning', q:'How would you approach training a large language model on a limited GPU budget?', kw:['fine-tuning','quantization','distillation','mixed precision','gradient checkpointing','lora'] },
    { tag:'MLOps', q:'Describe your ideal machine learning deployment pipeline from experiment to production.', kw:['mlflow','docker','monitoring','versioning','ci/cd','inference','metrics','drift'] },
    { tag:'Technical', q:'When would you choose a transformer architecture over an LSTM for NLP tasks?', kw:['attention','parallelization','context window','sequence length','memory','long-range'] },
    { tag:'Problem Solving', q:'You have a dataset with 40% missing values and high class imbalance. What is your strategy?', kw:['imputation','smote','oversampling','undersampling','feature engineering','weighted loss'] }
  ],
  'Data Scientist': [
    { tag:'Statistics', q:'Explain p-values, confidence intervals, and when a result is practically vs statistically significant.', kw:['null hypothesis','alpha','effect size','sample size','confidence interval','significance'] },
    { tag:'ML Models', q:'Compare random forests and gradient boosting. When would you choose each?', kw:['ensemble','trees','overfitting','feature importance','bagging','boosting','hyperparameters'] },
    { tag:'SQL', q:'How would you find the top 3 products by revenue in each category for the last 30 days?', kw:['rank','partition','window function','group by','having','subquery','cte'] },
    { tag:'Data Wrangling', q:'Your pipeline receives malformed JSON with inconsistent keys. How do you handle it robustly?', kw:['validation','schema','error handling','logging','try catch','fallback','cleaning'] },
    { tag:'Communication', q:'How would you explain a complex machine learning model\'s decision to a non-technical CEO?', kw:['simplified','metaphor','visual','business impact','accuracy','example','story'] }
  ],
  'Frontend Developer': [
    { tag:'React', q:'Explain the virtual DOM reconciliation algorithm and when you would use useMemo vs useCallback.', kw:['diffing','reconciliation','memoization','rerender','performance','dependency array','pure'] },
    { tag:'CSS', q:'How does CSS specificity work? Explain stacking contexts and z-index gotchas.', kw:['specificity','cascade','inheritance','stacking context','transform','opacity','position'] },
    { tag:'Performance', q:'Your React app has a 4-second initial load time. Walk me through your optimization process.', kw:['code splitting','lazy loading','bundle size','lighthouse','tree shaking','caching','cdn'] },
    { tag:'Architecture', q:'Design a scalable design system that can be used across 10 products with different brands.', kw:['tokens','theming','components','documentation','storybook','accessibility','variants'] },
    { tag:'Testing', q:'How would you write tests for a complex React component with async data fetching?', kw:['jest','testing library','mocking','async','await','render','user event','assertions'] }
  ],
  'Backend Developer': [
    { tag:'API Design', q:'Design a RESTful API for a multi-tenant SaaS application. What security measures would you include?', kw:['authentication','authorization','rate limiting','jwt','oauth','tenant isolation','versioning'] },
    { tag:'Database', q:'Your PostgreSQL query is taking 30 seconds. Walk me through your debugging process.', kw:['explain analyze','indexes','query plan','n+1','joins','caching','denormalization'] },
    { tag:'Architecture', q:'When would you choose microservices over a monolith? What are the trade-offs?', kw:['complexity','deployment','latency','communication','team size','scaling','service discovery'] },
    { tag:'Concurrency', q:'Explain race conditions and how you prevent them in a distributed system.', kw:['locks','transactions','optimistic locking','idempotency','saga pattern','eventual consistency'] },
    { tag:'System Design', q:'Design a URL shortener that handles 10,000 requests per second globally.', kw:['hashing','caching','cdn','database','load balancer','analytics','redirect'] }
  ]
};


const ROUND_BANK = {
  intro: [
    {tag:'Introduction', q:'Please introduce yourself and briefly walk me through the most relevant parts of your resume for this role.', kw:['introduction','education','skills','project','experience','role']},
    {tag:'Resume Deep Dive', q:'Choose one project, internship, or achievement from your resume. What was your specific contribution, and what result did you achieve?', kw:['project','contribution','responsibility','implemented','challenge','result']},
    {tag:'Motivation', q:'Why are you interested in this role, and how does your background prepare you for it?', kw:['interest','motivation','skills','background','career','role']},
    {tag:'Resume Verification', q:'Which skill on your resume are you most confident using, and can you give a practical example that demonstrates it?', kw:['skill','confident','example','project','practical','result']}
  ],
  managerial: [
    {tag:'Conflict Management', q:'Tell me about a time you disagreed with a teammate or senior. How did you handle the situation?', kw:['communication','listen','discussion','compromise','decision','team']},
    {tag:'Ownership', q:'Describe a situation where something went wrong in your project. What did you do, and what did you learn?', kw:['ownership','problem','action','solution','learned','improved']},
    {tag:'Prioritization', q:'If you have two important tasks with the same deadline, how would you decide what to do first?', kw:['priority','impact','deadline','risk','plan','stakeholder']},
    {tag:'Leadership', q:'How would you support a teammate who is struggling while still meeting your own deadline?', kw:['support','delegate','communicate','deadline','team','mentor']}
  ],
  gd: [
    {tag:'Group Discussion', q:'Group Discussion topic: Should companies prioritize AI skills over traditional domain expertise when hiring fresh graduates? Present a clear position, support it with examples, and acknowledge an opposing view.', kw:['ai','skills','domain','hiring','graduates','example','opposing','balance']},
    {tag:'Group Discussion', q:'Group Discussion topic: A team has limited time and budget. Should it prioritize product quality, speed of delivery, or cost reduction? Defend your choice and address one opposing argument.', kw:['quality','speed','cost','tradeoff','customer','risk','opposing','priority']}
  ],
  hr: [
    {tag:'Strengths', q:'What are your strongest qualities for this role, and what is one area you are actively improving?', kw:['strength','improve','feedback','learning','discipline','growth']},
    {tag:'Career Goals', q:'Where do you see yourself in the next three to five years, and how does this role fit into that plan?', kw:['career','growth','learning','responsibility','goal','role']},
    {tag:'Closing', q:'Do you have any questions for the interviewer about the role, team, expectations, or company?', kw:['role','team','learning','growth','company','expectation']}
  ]
};


/* Original role-specific question banks for electronics graduates. */
Object.assign(Q_BANK,{
  'Embedded Systems Engineer':[
    {tag:'Microcontrollers',q:'Compare polling and interrupt-driven input on a microcontroller. When would you choose each?',kw:['polling','interrupt','latency','cpu','isr']},
    {tag:'Communication',q:'Compare UART, SPI and I2C for connecting a sensor to a microcontroller.',kw:['uart','spi','i2c','clock','address','serial']},
    {tag:'Debugging',q:'An embedded sensor returns inconsistent values. How would you debug it?',kw:['datasheet','power','timing','logic analyzer','calibration','test']},
    {tag:'Embedded C',q:'Explain why volatile is used for memory-mapped hardware registers in embedded C.',kw:['volatile','register','compiler','optimization','hardware']},
    {tag:'Timers',q:'How would you implement a periodic task without blocking other work?',kw:['timer','interrupt','state machine','non-blocking','period']}
  ],
  'VLSI Design Engineer':[
    {tag:'Digital Logic',q:'Compare combinational and sequential circuits with a practical example.',kw:['input','clock','memory','flip-flop','combinational','sequential']},
    {tag:'RTL Design',q:'Explain a finite-state machine and how you would represent it in synthesizable Verilog.',kw:['state','transition','clock','reset','next state','output']},
    {tag:'Timing',q:'Explain setup time, hold time and timing violations in synchronous logic.',kw:['setup','hold','clock','data','metastability','timing']},
    {tag:'Verification',q:'How would you verify a traffic-light controller implemented as an FSM?',kw:['testbench','reset','state','transition','assertion','simulation']},
    {tag:'Synthesis',q:'Describe how RTL is converted into gates and how you would check the result.',kw:['synthesis','netlist','constraints','timing','verification']}
  ],
  'RTL Verification Engineer':[
    {tag:'Testbench',q:'What are the main components of a self-checking Verilog or SystemVerilog testbench?',kw:['stimulus','monitor','scoreboard','expected','assertion','clock']},
    {tag:'Coverage',q:'Explain the difference between functional coverage and code coverage.',kw:['functional coverage','code coverage','scenario','bins','statement','verification']},
    {tag:'FSM',q:'How would you test legal and illegal transitions in a traffic-light controller FSM?',kw:['reset','transition','state','stimulus','assertion','expected']},
    {tag:'Simulation',q:'A simulation passes sometimes but fails with a different seed. How would you investigate?',kw:['seed','waveform','reproduce','race','logging','timing']},
    {tag:'Assertions',q:'Explain how an assertion can check that two conflicting traffic signals are never green together.',kw:['assertion','property','clock','mutual exclusion','signal']}
  ],
  'FPGA Design Engineer':[
    {tag:'FPGA Basics',q:'Explain the role of LUTs, flip-flops and block RAM in an FPGA.',kw:['lut','flip-flop','block ram','combinational','memory']},
    {tag:'Timing',q:'Explain clock constraints and how you would investigate a failed timing path.',kw:['clock','setup','hold','slack','constraints']},
    {tag:'RTL',q:'How would you design a counter with a synchronous reset?',kw:['clock','reset','counter','register','increment']},
    {tag:'Verification',q:'How do simulation and on-board validation differ?',kw:['testbench','simulation','hardware','waveform','debug']},
    {tag:'CDC',q:'Why can a signal crossing clock domains cause errors, and how could you reduce that risk?',kw:['clock domain','metastability','synchronizer','flip-flop','asynchronous']}
  ],
  'RF Engineer':[
    {tag:'Transmission Lines',q:'Why does impedance matching matter in a transmission line?',kw:['impedance','reflection','standing wave','power','load']},
    {tag:'Antennas',q:'Explain antenna gain, directivity and radiation pattern.',kw:['gain','directivity','radiation pattern','efficiency','direction']},
    {tag:'Signals',q:'What is bandwidth and how does it affect communication system design?',kw:['frequency','bandwidth','noise','data rate','signal']},
    {tag:'Microwave',q:'What do S-parameters describe in a microwave network?',kw:['reflection','transmission','port','scattering','frequency']},
    {tag:'Testing',q:'How could you investigate poor RF link performance?',kw:['signal strength','noise','interference','antenna','measurement']}
  ],
  'Embedded IoT Engineer':[
    {tag:'IoT',q:'Explain a sensor-to-cloud data flow for an IoT device.',kw:['sensor','microcontroller','network','protocol','cloud','data']},
    {tag:'Protocols',q:'Compare MQTT and HTTP for sensor data transmission.',kw:['mqtt','http','publish','subscribe','broker','latency']},
    {tag:'Embedded C',q:'How would you implement periodic sampling without blocking the controller?',kw:['timer','interrupt','buffer','sampling','state machine']},
    {tag:'Reliability',q:'What should an IoT device do when network connectivity is lost?',kw:['buffer','retry','timeout','reconnect','data']},
    {tag:'Security',q:'How would you protect device credentials and telemetry?',kw:['authentication','tls','credentials','encryption','update']}
  ]
});
// Entry-level web prompts complement the original advanced interview bank.
Q_BANK['Frontend Developer']=[
  {tag:'HTML',q:'Explain semantic HTML and why labels are important for accessible forms.',kw:['semantic','label','input','accessibility','screen reader']},
  {tag:'CSS',q:'Compare Flexbox and Grid and explain when each is useful.',kw:['flexbox','grid','row','column','layout','responsive']},
  {tag:'JavaScript',q:'Explain how an event listener updates a webpage after a button click.',kw:['event','listener','dom','function','click','element']},
  {tag:'API Integration',q:'How would you fetch and display JSON data while handling a failed request?',kw:['fetch','json','async','await','error','response']},
  {tag:'Debugging',q:'Describe how you would debug a form whose submit button does not work.',kw:['console','event','validation','network','debug']}
];
Q_BANK['Full Stack Engineer']=[
  {tag:'Architecture',q:'Trace a form submission from the browser to a backend and database, then back to the user.',kw:['request','api','validation','database','response','frontend']},
  {tag:'API',q:'Explain GET and POST with examples from an interview application.',kw:['get','post','request','response','json','server']},
  {tag:'Database',q:'What are a primary key and a foreign key? How would you model users and interviews?',kw:['primary key','foreign key','user','interview','relationship','table']},
  {tag:'Security',q:'Why should passwords be hashed with a salt instead of stored as plain text?',kw:['hash','salt','password','verification','database']},
  {tag:'Testing',q:'How would you test a resume upload and interview history flow?',kw:['validation','test case','input','expected','history','integration']}
];
Q_BANK['Backend Engineer']=Q_BANK['Full Stack Engineer'];
