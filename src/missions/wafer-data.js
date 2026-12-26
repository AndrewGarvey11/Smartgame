// Original synthetic examples for a fictional inspection exercise, not actual fab rules.
export const CLASSIFICATIONS = Object.freeze([
  { id:'defect', label:'Possible defect', detail:'An unexpected feature is worth flagging for review.' },
  { id:'benign', label:'Likely expected or harmless', detail:'The evidence matches the design or suggests an image artifact.' },
  { id:'more', label:'Need more evidence', detail:'The information is incomplete or unreliable.' }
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

// Each distractor explanation is scenario-specific. These are teaching judgments
// for the supplied fictional evidence, not absolute manufacturing rules.
const ALTERNATIVES=Object.freeze({
 particle:{benign:'The reference has no speck and the repeat image shows it at the same location. We do not have evidence that it is an expected feature or a lighting artifact.',more:'A further check may identify the cause, but the persistent unexpected speck is already enough evidence to flag a possible issue.'},
 scratch:{benign:'The reference does not contain the line. It crosses repeating features and persists in another image; there is no supporting evidence that it is expected.',more:'We still need qualified follow-up to determine the cause, but the visible, persistent mismatch is enough to flag a possible defect now.'},
 bridge:{benign:'The reference depicts separate tracks, while the sample shows a connection. That disagreement is not an expected feature in this exercise.',more:'We cannot establish the electrical effect from a drawing, but the repeated connection is enough evidence to flag a possible pattern problem.'},
 fiducial:{defect:'The cross agrees with the design reference and is identified as a planned mark. The supplied evidence does not show an unexpected feature.',more:'The reference and the design notes both explain this mark. The current evidence supports an expected feature; another check is not the best first classification here.'},
 glare:{defect:'The bright area changes with the simulated lighting and the alternate image reveals the expected pattern. The evidence here does not point to a persistent physical mismatch.',more:'The alternate view supplies the missing information and supports a lighting artifact in this exercise. In practice, additional checks may still be appropriate.'},
 repeat:{defect:'The notches repeat in exactly the locations shown in the reference. The supplied evidence does not indicate damage or an unexpected pattern.',more:'The repeated reference and sample patterns agree. No ambiguity about this particular notch is shown in this exercise.'},
 blur:{defect:'The image is too blurry to identify an actual mismatch. Flag the uncertainty and obtain a clearer view before classifying it as a possible flaw.',benign:'A blurry image does not establish that the feature matches the design or is an imaging artifact. Calling it harmless would be a guess.'},
 crop:{defect:'Part of the region is missing, so the image does not reveal enough to identify an unexpected feature.',benign:'The missing portion could contain an important difference. There is not enough evidence to call this region an expected feature.'},
 shift:{defect:'The two images may not represent the same location. A difference caused by misalignment is not yet evidence of a physical flaw.',benign:'We cannot conclude the sample matches the reference while the location information is incomplete. First verify a valid comparison.'}
});
export function explainChoices(c){
 return CLASSIFICATIONS.map(option=>({...option,correct:option.id===c.answer,explanation:option.id===c.answer?c.explanation:ALTERNATIVES[c.id][option.id]}));
}
