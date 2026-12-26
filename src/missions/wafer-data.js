// Original synthetic examples for a fictional inspection exercise, not actual fab rules.
export const CLASSIFICATIONS = Object.freeze([
  { id:'defect', label:'Possible defect', detail:'Flag for qualified review.' },
  { id:'benign', label:'Likely benign artifact', detail:'Evidence suggests an expected feature or image artifact.' },
  { id:'more', label:'Need more evidence', detail:'Record the uncertainty and request another check.' }
]);
export const CASES = Object.freeze([
  {id:'particle',kind:'particle',answer:'defect',title:'Unfamiliar speck',observation:'A small, irregular speck appears in the sample; the matching reference region has no speck.',hint:'The speck stays in the same location on a second simulated image.',explanation:'A persistent, unexpected feature is worth flagging. It could be contamination or another physical anomaly, but the image cannot establish its cause.'},
  {id:'scratch',kind:'scratch',answer:'defect',title:'Line across the pattern',observation:'An irregular diagonal line crosses multiple repeated features, unlike the supplied reference.',hint:'A repeat image shows the line crossing the same features.',explanation:'A persistent unexpected line may indicate damage or a pattern problem. Flag it for further inspection rather than guessing the cause.'},
  {id:'bridge',kind:'bridge',answer:'defect',title:'Connected tracks',observation:'Two patterned tracks that are separate in the reference appear connected in the sample.',hint:'The simulated second view shows the same connection.',explanation:'The observed connection disagrees with the reference, so it warrants investigation. This drawing does not establish electrical behavior.'},
  {id:'fiducial',kind:'fiducial',answer:'benign',title:'Matching cross',observation:'A cross-shaped feature looks unusual, but the reference has a cross in precisely the same position.',hint:'The fictional design notes identify this cross as a planned reference mark.',explanation:'Here, the mark is expected by design. A surprising shape alone is not evidence of a defect.'},
  {id:'glare',kind:'glare',answer:'benign',title:'Bright patch',observation:'A bright patch covers part of the image; a second simulated view clearly shows the expected pattern underneath.',hint:'The bright patch shifts when the simulated lighting changes; the pattern remains unchanged.',explanation:'In this fictional example the alternate view supports a lighting artifact, not a confirmed physical flaw.'},
  {id:'repeat',kind:'repeat',answer:'benign',title:'Repeated notch',observation:'A small square notch appears in each repeating pattern, exactly where it appears in the reference.',hint:'Compare all the notches: every position matches the reference.',explanation:'Matching repeated geometry is an expected feature in this example. Matching the reference is useful evidence, not proof that a real wafer is defect-free.'},
  {id:'blur',kind:'blur',answer:'more',title:'Blurred detail',observation:'A potentially irregular feature is visible, but the simulated image is too blurred to distinguish its shape.',hint:'There is no sharper image in the evidence packet.',explanation:'The image quality is insufficient. Request a clearer observation before drawing a conclusion.'},
  {id:'crop',kind:'crop',answer:'more',title:'Incomplete view',observation:'Part of the candidate area is missing from the sample image. The reference is complete.',hint:'The missing area has not been imaged in this fictional inspection.',explanation:'Missing information cannot confirm or rule out a defect. Request complete evidence.'},
  {id:'shift',kind:'shift',answer:'more',title:'Misaligned comparison',observation:'The sample and reference appear shifted relative to one another. It is not clear whether they show the same location.',hint:'The coordinate record for this simulated image is incomplete.',explanation:'Check that both images represent the same location and alignment before interpreting differences.'}
]);
const shuffled=(items,random)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Two examples of each conclusion, normalized to six numbered areas.
export function createRound(previous=[],random=Math.random){
 const selected=CLASSIFICATIONS.flatMap(c=>{
   const pool=shuffled(CASES.filter(e=>e.answer===c.id),random);
   if(previous.length){const unseen=pool.find(e=>!previous.some(p=>p.id===e.id));if(unseen)return [unseen,pool.find(e=>e.id!==unseen.id)];}
   return pool.slice(0,2);
 });
 return shuffled(selected,random);
}
export function assessRound(round,answers){
 return round.map((c,i)=>({case:c,number:i+1,response:answers[i]||null,correct:answers[i]===c.answer}));
}
export const HANDOFF = Object.freeze([
 {id:'evidence',label:'Location, observation, classification and what still needs checking',feedback:'Yes. A useful report helps the next team find the evidence and understand what remains uncertain.',correct:true},
 {id:'score',label:'Only my game score',feedback:'A score is not a technical report. The next team needs locations, observations and unresolved questions.',correct:false},
 {id:'cause',label:'A definite cause for every unusual image',feedback:'Do not turn a guess into a fact. Record observed evidence and flag unclear cases for follow-up.',correct:false}
]);
