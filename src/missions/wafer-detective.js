import {CLASSIFICATIONS,createRound,assessRound,HANDOFF,explainChoices} from './wafer-data.js';
import {drawEvidence,drawWafer} from './wafer-art.js';
import './wafer-detective.css';

const KEY='chipcity.wafer-detective.v1';
const spots=[[32,27],[65,25],[23,54],[76,54],[40,76],[64,71]];
const displayAnswer=id=>CLASSIFICATIONS.find(c=>c.id===id)?.label||'Not classified';
const readBadge=()=>{try{const data=JSON.parse(localStorage.getItem(KEY));return data?.completed===true&&Number.isInteger(data.bestScore)?data:null}catch{return null}};
const saveBadge=score=>{const previous=readBadge();try{localStorage.setItem(KEY,JSON.stringify({completed:true,bestScore:Math.max(score,previous?.bestScore||0)}));return true}catch{return false}};

export function mountWaferDetective({onClose=()=>{}}={}){
 const dialog=document.createElement('dialog');
 dialog.id='wafer-detective';dialog.className='wd';dialog.setAttribute('aria-labelledby','wd-title');
 dialog.innerHTML=`<div class="wd-shell">
 <header class="wd-header">
   <div class="wd-brand"><span class="wd-logo" aria-hidden="true"><span></span></span><div><p>CHIP CITY <span> / </span> FABRICATION</p><h1 id="wd-title" tabindex="-1">Wafer Detective</h1></div></div>
   <button class="wd-quiet wd-exit" type="button" data-act="exit">← Back to city</button>
 </header>
 <div id="wd-body"></div>
 <footer class="wd-footer">Fictional inspection exercise · Synthetic illustrations, not actual wafer images or manufacturing instructions.</footer>
 </div>`;
 document.body.append(dialog);
 const body=dialog.querySelector('#wd-body');
 let round=createRound(),answers={},drafts={},current=0,phase='brief',results=[],handoff=null,awarded=false,stored=false;
 const badge=()=>awarded||!!readBadge();
 function briefing(){
   return `<section class="wd-mission-intro" aria-labelledby="wd-intro-title">
    <div class="wd-intro-copy">
     <p class="wd-overline">SENSOR FOR TOMORROW · YOUR FIRST MISSION</p>
     <h2 id="wd-intro-title" tabindex="-1">Become a wafer detective.</h2>
     <p class="wd-intro-lead">You are a quality-control trainee in Chip City's fictional semiconductor fabrication lab. Your team is making chips for a wearable sensor. Before the next stage, help the team decide which wafer regions need attention.</p>
     <div class="wd-why"><h3>Why inspect a wafer?</h3><p>A wafer is a thin disc of semiconductor material on which patterns for many chips are built. Inspecting those patterns helps teams identify possible problems early, avoid unnecessary rework, and make better decisions. A suspicious mark is not always a defect.</p></div>
     <h3>What you'll learn</h3>
     <ul class="wd-learning-goals"><li><strong>Compare</strong> a reference image (the expected pattern) with the sample (what was observed).</li><li><strong>Decide</strong> whether to flag a possible defect, recognize an expected or harmless feature, or request more evidence.</li><li><strong>Learn immediately.</strong> After every checked answer, see the best choice and why the two alternatives are less supported.</li></ul>
     <button type="button" data-act="start" class="wd-primary wd-start">${Object.keys(answers).length||Object.keys(drafts).length?'Resume inspection':'Start inspection · 6 regions'}</button>
     <p class="wd-intro-note">No countdown. You can revisit feedback and try a different wafer. This simulation uses simplified fictional images, not real manufacturing instructions.</p>
    </div>
    <aside class="wd-intro-visual" aria-label="Illustrative semiconductor wafer">
     <div class="wd-intro-visual-head"><strong>Wafer inspection station</strong><span>SIMULATION</span></div>
     <div class="wd-intro-wafer"><canvas id="wd-intro-canvas" width="440" height="440" aria-hidden="true"></canvas></div>
     <div class="wd-intro-legend"><span><i class="wd-dot flag"></i> Flag a possible defect</span><span><i class="wd-dot expected"></i> Expected / harmless</span><span><i class="wd-dot uncertain"></i> More evidence needed</span></div>
     <p>One wafer, six locations. Your job is to classify observations, not to prove a chip will work.</p>
    </aside>
   </section>`;
 }
 function feedback(c,answer){
   const right=answer===c.answer;
   return `<section class="wd-feedback ${right?'wd-feedback-right':'wd-feedback-review'}" aria-labelledby="wd-feedback-title">
     <span class="wd-feedback-status">${right?'✓ Your choice is supported':'↻ A learning opportunity'}</span>
     <h3 id="wd-feedback-title" tabindex="-1">${right?'Correct!':'Not quite.'} Best choice: ${displayAnswer(c.answer)}</h3>
     <p class="wd-your-answer">You chose: <strong>${displayAnswer(answer)}</strong></p>
     <h4>Why each choice fits or doesn't fit</h4>
     <div class="wd-choice-explanations">${explainChoices(c).sort((a,b)=>Number(b.correct)-Number(a.correct)).map(o=>`<article class="wd-explanation-card ${o.correct?'best':'alternative'}" data-correct="${o.correct}"><div><span class="wd-choice-result">${o.correct?'✓ Best answer':'× Less supported'}</span>${o.id===answer?'<span class="wd-picked">Your choice</span>':''}</div><strong>${o.label}</strong><p>${o.explanation}</p></article>`).join('')}</div>
     <p class="wd-learning-note">Takeaway: classify the evidence you have, not a cause you cannot prove.</p>
   </section>`;
 }
 function inspection(){
   const c=round[current],n=current+1,done=Object.keys(answers).length,checked=Object.hasOwn(answers,current),draft=drafts[current];
   const next=round.findIndex((_,i)=>i>current&&!answers[i]);const nextAny=next<0?round.findIndex((_,i)=>!answers[i]):next;
   const score=round.filter((c,i)=>answers[i]===c.answer).length;
   return `<section class="wd-brief"><div><p class="wd-overline">SENSOR FOR TOMORROW · TRAINING LAB</p><h2>Inspect, classify, learn.</h2><p>Compare the expected pattern with the observed sample. Choose the best supported conclusion, then check your answer for immediate feedback.</p><button type="button" data-act="brief" class="wd-brief-link">Review mission purpose</button></div><div class="wd-progress"><div><strong>${done} / 6</strong><span>regions reviewed</span></div><progress max="6" value="${done}" aria-label="Regions reviewed"></progress><p class="wd-live-score">${score} supported ${score===1?'decision':'decisions'} · ${done-score} to learn from</p>${badge()?'<span class="wd-earned">✓ Detective badge earned</span>':''}</div></section>
   <div class="wd-workspace">
   <section class="wd-map-card" aria-labelledby="wd-map-title"><div class="wd-panel-top"><h3 id="wd-map-title">Wafer overview</h3><span>LOT CC-01 · SCHEMATIC</span></div>
    <div class="wd-wafer"><canvas id="wd-wafer-canvas" width="440" height="440" aria-hidden="true"></canvas>${spots.map(([x,y],i)=>`<button class="wd-hotspot ${current===i?'is-current':''} ${answers[i]?'is-done':''}" style="--x:${x}%;--y:${y}%" type="button" data-act="region" data-index="${i}" aria-label="Inspect region ${i+1}${answers[i]?', reviewed':''}" aria-pressed="${i===current}"><span>${i+1}</span>${answers[i]?'<small aria-hidden="true">✓</small>':''}</button>`).join('')}</div>
    <p class="wd-map-note">Select a numbered location. A check means your answer has been checked, not necessarily answered correctly.</p>
    <div class="wd-region-list" aria-label="Region list">${round.map((_,i)=>`<button type="button" data-act="region" data-index="${i}" class="${i===current?'is-current':''}" aria-label="Select region ${i+1}${answers[i]?', reviewed':''}" aria-pressed="${i===current}">${i+1}${answers[i]?' ✓':''}</button>`).join('')}</div>
   </section>
   <section class="wd-inspect-card" aria-labelledby="wd-case-title"><div class="wd-panel-top"><span class="wd-region-tag">REGION ${n} / 6</span><span>${checked?'FEEDBACK AVAILABLE':'COMPARE THE IMAGES'}</span></div>
    <h3 id="wd-case-title" tabindex="-1">${c.title}</h3>
    <div class="wd-images"><figure><div class="wd-image-head"><span>Reference</span><small>Expected</small></div><canvas id="wd-reference" width="220" height="104" role="img" aria-label="Illustrative reference for region ${n}"></canvas></figure><figure><div class="wd-image-head"><span>Sample</span><small>Observed</small></div><canvas id="wd-sample" width="220" height="104" role="img" aria-label="Illustrative sample for region ${n}: ${c.observation}"></canvas></figure></div>
    <p class="wd-observation">${c.observation}</p>
    <div class="wd-evidence-note"><strong>Additional inspection evidence</strong><p>${c.hint}</p></div>
    ${checked?feedback(c,answers[current]):`<fieldset class="wd-decisions"><legend>What does the evidence support?</legend>${CLASSIFICATIONS.map((option,i)=>`<label class="wd-choice ${draft===option.id?'is-selected':''}"><input type="radio" name="wd-decision" data-act="choice" value="${option.id}" ${draft===option.id?'checked':''}><span class="wd-choice-copy"><strong>${option.label}</strong><small>${option.detail}</small></span><span class="wd-choice-icon" aria-hidden="true">${['!','✓','?'][i]}</span></label>`).join('')}</fieldset><p class="wd-check-note">Check your answer to see the reasoning for all three choices.</p>`}
    <div class="wd-actions"><button type="button" class="wd-quiet" data-act="prev" ${current===0?'disabled':''}>Previous</button>${!checked?`<button type="button" class="wd-primary" data-act="check" ${draft?'':'disabled'}>Check answer</button>`:done===6?'<button type="button" class="wd-primary" data-act="submit">View inspection report</button>':`<button type="button" class="wd-primary" data-act="next" ${nextAny!==-1?'':'disabled'}>Next region →</button>`}</div>
   </section></div>`;
 }
 function debrief(){
  const score=results.filter(r=>r.correct).length,choice=HANDOFF.find(x=>x.id===handoff);
  return `<section class="wd-results" aria-labelledby="wd-results-title">
    <div class="wd-results-hero"><div><p class="wd-overline">INSPECTION REPORT</p><h2 id="wd-results-title" tabindex="-1">Case review complete.</h2><p>${score===6?'You made six evidence-supported classifications.':'Review the reasoning behind each decision. Uncertainty is useful information, too.'}</p><p class="wd-score-note">Score reflects this fictional exercise, not manufacturing yield or job readiness.</p></div><div class="wd-score"><strong>${score}<span>/6</span></strong><span>supported decisions</span></div></div>
    <div class="wd-result-grid">${results.map(r=>`<article class="wd-result-item"><div class="wd-result-heading"><span class="wd-result-state ${r.correct?'correct':'review'}">${r.correct?'✓ Supported':'↻ Review'}</span><span>Region ${r.number}</span></div><h3>${r.case.title}</h3><p>Your choice: <strong>${displayAnswer(r.response)}</strong></p><p>Evidence supports: <strong>${displayAnswer(r.case.answer)}</strong></p><p class="wd-explanation">${r.case.explanation}</p></article>`).join('')}</div>
    <div class="wd-debrief"><section><h3>Explore the career</h3><p>Semiconductor processing technicians help operate equipment, inspect or test products, document observations and work with engineers. Mathematics, science and electronics are useful subjects; pathways include technical certificates, associate degrees and employer training.</p><p><a href="https://www.bls.gov/ooh/production/semiconductor-processing-technicians.htm" target="_blank" rel="noopener noreferrer">Career information · U.S. Bureau of Labor Statistics ↗</a></p><p class="wd-source"><a href="https://www.asml.com/en/technology/lithography-principles/measuring-accuracy" target="_blank" rel="noopener noreferrer">Learn about metrology and inspection ↗</a></p></section>
    <section><h3>Hand off your findings</h3><p>What should you pass to the next engineering team?</p><div class="wd-handoff" role="group" aria-label="Handoff question">${HANDOFF.map(item=>`<button type="button" data-act="handoff" data-id="${item.id}" aria-pressed="${handoff===item.id}" class="wd-handoff-option ${handoff===item.id?'is-selected':''}">${item.label}</button>`).join('')}</div>${choice?`<div class="wd-handoff-feedback"><h4 tabindex="-1" id="wd-handoff-feedback-title">${choice.correct?'Correct!':'Not quite.'} Best answer: ${HANDOFF[0].label}</h4><div class="wd-choice-explanations">${HANDOFF.map(o=>`<article class="wd-explanation-card ${o.correct?'best':'alternative'}" data-correct="${o.correct}"><div><span class="wd-choice-result">${o.correct?'✓ Best answer':'× Less supported'}</span>${o.id===handoff?'<span class="wd-picked">Your choice</span>':''}</div><strong>${o.label}</strong><p>${o.feedback}</p></article>`).join('')}</div>${choice.correct?'':'<p>Try choosing the most useful handoff to earn your badge.</p>'}</div>`:''}</section></div>
    ${awarded?`<div class="wd-reward" role="status"><span class="wd-badge-icon" aria-hidden="true">◆</span><div><strong>Wafer Detective badge earned</strong><p>Skill exploration only · ${stored?'Saved on this browser.':'Available this session; local storage is unavailable.'}</p></div></div>`:''}
    <div class="wd-result-actions"><button class="wd-quiet" type="button" data-act="exit">Return to Chip City</button><button class="wd-primary" type="button" data-act="retry">Try a new wafer →</button></div>
  </section>`;
 }
 function render({focus}={}){
  body.innerHTML=phase==='brief'?briefing():phase==='inspect'?inspection():debrief();
  if(phase==='brief')drawWafer(body.querySelector('#wd-intro-canvas'));
  if(phase==='inspect'){drawWafer(body.querySelector('#wd-wafer-canvas'));drawEvidence(body.querySelector('#wd-reference'),round[current].kind,true);drawEvidence(body.querySelector('#wd-sample'),round[current].kind);}
  if(focus){const el=body.querySelector(focus);el?.focus({preventScroll:focus.includes('choice')||focus.includes('feedback')});if(focus.includes('feedback'))el?.closest('.wd-feedback, .wd-handoff-feedback')?.scrollIntoView({block:'start',behavior:'instant'});}
 }
 function go(i){current=i;render({focus:'#wd-case-title'});}
 function close(){dialog.close();onClose();}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('change',e=>{
  const target=e.target;if(target.matches('[data-act=choice]')&&!Object.hasOwn(answers,current)){drafts[current]=target.value;render({focus:`[data-act=choice][value="${target.value}"]`});}
 });
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  switch(b.dataset.act){
   case 'exit':close();break;
   case 'brief':phase='brief';render({focus:'#wd-intro-title'});dialog.scrollTop=0;break;
   case 'start':phase='inspect';render({focus:'#wd-case-title'});dialog.scrollTop=0;break;
   case 'check':if(!Object.hasOwn(answers,current)&&drafts[current]){answers[current]=drafts[current];render({focus:'#wd-feedback-title'});}break;
   case 'region':go(Number(b.dataset.index));break;
   case 'prev':go(Math.max(0,current-1));break;
   case 'next':{let i=round.findIndex((_,i)=>i>current&&!answers[i]);if(i===-1)i=round.findIndex((_,i)=>!answers[i]);if(i!==-1)go(i);break;}
   case 'submit':if(Object.keys(answers).length===round.length){results=assessRound(round,answers);phase='results';render({focus:'#wd-results-title'});dialog.scrollTop=0;}break;
   case 'handoff':{handoff=b.dataset.id;if(HANDOFF.find(x=>x.id===handoff)?.correct){awarded=true;stored=saveBadge(results.filter(r=>r.correct).length);}render({focus:'#wd-handoff-feedback-title'});break;}
   case 'retry':round=createRound(round);answers={};drafts={};current=0;phase='inspect';results=[];handoff=null;awarded=false;stored=false;render({focus:'#wd-case-title'});dialog.scrollTop=0;break;
  }
 });
 return {open(){if(!dialog.open){render();dialog.showModal();dialog.scrollTop=0;dialog.querySelector('#wd-title')?.focus();}},isOpen:()=>dialog.open,close,completed:()=>badge()};
}
