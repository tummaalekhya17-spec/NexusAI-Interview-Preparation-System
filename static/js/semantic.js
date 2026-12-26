// Optional, on-device semantic comparison. This deliberately does not affect round gates.
const references=[
  ['Explain a finite-state machine','A finite state machine has a finite set of states. Combinational logic uses inputs and the current state to compute the next state. A clocked register holds the state and reset selects a known initial state. Outputs can depend on state alone or on both state and inputs.'],
  ['Compare combinational','Combinational logic depends only on current inputs, as in an adder. Sequential logic stores state, for example a clocked flip-flop whose output depends on earlier inputs.'],
  ['Explain setup time','The input must be stable for a setup interval before the active clock edge and a hold interval after it. Violations can cause incorrect capture or metastability.'],
  ['How would you verify a traffic-light','In a testbench I would reset the controller, vary sensor inputs, and compare state sequences and timing with the specification. Assertions would check that conflicting signals never turn green together.'],
  ['Compare Flexbox','Flexbox arranges items along one main axis, a row or a column. Grid aligns both rows and columns. I would choose Flexbox for a navigation bar and Grid for a two-dimensional card layout.'],
  ['Explain semantic HTML','Semantic elements like main and nav communicate structure. A label associated with an input provides its accessible name for screen readers and makes the form control easier to activate.'],
  ['Trace a form submission','The browser submits an HTTP request to an API. The server validates the input, checks permissions, writes to a database and returns a response. The frontend shows the outcome.'],
  ['Compare polling','Polling repeatedly checks a peripheral status flag and can waste processor time. An interrupt signals an event and invokes a short handler. Frequent predictable events may suit polling while sporadic events often suit interrupts.']
];
let encoder;
function similarity(a,b){
  if(!a.length||a.length!==b.length)throw Error('Invalid vector size');
  let dot=0,aa=0,bb=0;
  for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]**2;bb+=b[i]**2;}
  if(!aa||!bb)throw Error('Empty embedding');
  return Math.max(-1,Math.min(1,dot/Math.sqrt(aa*bb)));
}
async function loadEncoder(){
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  return pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2',{quantized:true});
}
function semanticReview(item){
  const box=element('details',undefined,'evidence-detail');
  box.append(element('summary','Compare meaning with a reference answer'));
  const ref=element('textarea');ref.rows=4;ref.setAttribute('aria-label','Reference answer');
  ref.value=references.find(([prefix])=>item.question.startsWith(prefix))?.[1]||'';
  ref.placeholder='Paste a verified reference answer for this question.';
  const button=element('button','Compare meaning','btn btn-outline');
  const status=element('p','','hint');status.setAttribute('aria-live','polite');
  button.onclick=async()=>{
    if(!ref.value.trim()||!item.answer.trim()){status.textContent='Both answers are required.';return;}
    button.disabled=true;ref.disabled=true;status.textContent='Loading the language model. The first download may take a minute.';
    try{
      encoder??=loadEncoder();
      const model=await encoder;
      const vectors=await model([item.answer,ref.value.trim()],{pooling:'mean',normalize:true});
      const [a,b]=vectors.tolist();
      status.textContent='Cosine similarity: '+similarity(a,b).toFixed(2)+' (−1 to 1). Higher values suggest more similar wording or meaning. Incorrect answers can also be similar.';
    }catch(e){encoder=null;status.textContent='Model unavailable. Check internet access or compare the two answers manually. Your report is unchanged.';}
    finally{button.disabled=false;ref.disabled=false;}
  };
  box.append(element('p','Review or edit the reference below. This optional tool downloads a model and library, then compares text in your browser. Long answers may be truncated. It does not change your score.','hint'),ref,button,status);
  return box;
}
