import {CLASSIFICATIONS,createRound,assessRound,HANDOFF} from './wafer-data.js';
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
 let round=createRound(),answers={},hints=new Set(),current=0,phase='inspect',results=[],handoff=null,awarded=false,stored=false;
 const badge=()=>awarded||!!readBadge();
 function inspection(){
   const c=round[current],n=current+1,done=Object.keys(answers).length;
   const next=round.findIndex((_,i)=>i>current&&!answers[i]);const nextAny=next<0?round.findIndex((_,i)=>!answers[i]):next;
   return `<section class="wd-brief"><div><p class="wd-overline">SENSOR FOR TOMORROW · TRAINING LAB</p><h2>What belongs on this wafer?</h2><p>Our mentor needs your help reviewing a fictional sensor wafer. Compare each numbered region, record your decision, and ask for more evidence if you are uncertain.</p></div><div class="wd-progress"><div><strong>${done} / 6</strong><span>regions classified</span></div><progress max="6" value="${done}" aria-label="Regions classified"></progress>${badge()?'<span class="wd-earned">✓ Detective badge earned</span>':''}</div></section>
   <div class="wd-workspace">
   <section class="wd-map-card" aria-labelledby="wd-map-title"><div class="wd-panel-top"><h3 id="wd-map-title">Wafer overview</h3><span>LOT CC-01 · SCHEMATIC</span></div>
    <div class="wd-wafer"><canvas id="wd-wafer-canvas" width="440" height="440" aria-hidden="true"></canvas>${spots.map(([x,y],i)=>`<button class="wd-hotspot ${current===i?'is-current':''} ${answers[i]?'is-done':''}" style="--x:${x}%;--y:${y}%" type="button" data-act="region" data-index="${i}" aria-label="Inspect region ${i+1}${answers[i]?', classified':''}" aria-pressed="${i===current}"><span>${i+1}</span>${answers[i]?'<small aria-hidden="true">✓</small>':''}</button>`).join('')}</div>
    <p class="wd-map-note">Select a numbered location. A check means you recorded a decision, not that it is correct.</p>
    <div class="wd-region-list" aria-label="Region list">${round.map((_,i)=>`<button type="button" data-act="region" data-index="${i}" class="${i===current?'is-current':''}" aria-label="Select region ${i+1}${answers[i]?', classified':''}" aria-pressed="${i===current}">${i+1}${answers[i]?' ✓':''}</button>`).join('')}</div>
   </section>
   <section class="wd-inspect-card" aria-labelledby="wd-case-title"><div class="wd-panel-top"><span class="wd-region-tag">REGION ${n} / 6</span><span>COMPARISON VIEW</span></div>
    <h3 id="wd-case-title" tabindex="-1">${c.title}</h3>
    <div class="wd-images"><figure><div class="wd-image-head"><span>Reference</span><small>Expected</small></div><canvas id="wd-reference" width="220" height="104" role="img" aria-label="Illustrative reference for region ${n}"></canvas></figure><figure><div class="wd-image-head"><span>Sample</span><small>Observed</small></div><canvas id="wd-sample" width="220" height="104" role="img" aria-label="Illustrative sample for region ${n}: ${c.observation}"></canvas></figure></div>
    <p class="wd-observation">${c.observation}</p>
    <button class="wd-hint wd-quiet" type="button" data-act="hint" aria-expanded="${hints.has(current)}" aria-controls="wd-hint-text">${hints.has(current)?'− Hide additional evidence':'+ Request additional evidence'}</button>
    <p id="wd-hint-text" class="wd-hint-text" ${hints.has(current)?'':'hidden'}>${c.hint}</p>
    <fieldset class="wd-decisions"><legend>What does the evidence support?</legend>${CLASSIFICATIONS.map((option,i)=>`<label class="wd-choice ${answers[current]===option.id?'is-selected':''}"><input type="radio" name="wd-decision" data-act="choice" value="${option.id}" ${answers[current]===option.id?'checked':''}><span class="wd-choice-copy"><strong>${option.label}</strong><small>${option.detail}</small></span><span class="wd-choice-icon" aria-hidden="true">${['!','✓','?'][i]}</span></label>`).join('')}</fieldset>
    <div class="wd-actions"><button type="button" class="wd-quiet" data-act="prev" ${current===0?'disabled':''}>Previous</button>${done===6?'<button type="button" class="wd-primary" data-act="submit">Submit report →</button>':`<button type="button" class="wd-primary" data-act="next" ${answers[current]&&nextAny!==-1?'':'disabled'}>Next region →</button>`}</div>
   </section></div>`;
 }
 function debrief(){
  const score=results.filter(r=>r.correct).length,choice=HANDOFF.find(x=>x.id===handoff);
  return `<section class="wd-results" aria-labelledby="wd-results-title">
    <div class="wd-results-hero"><div><p class="wd-overline">INSPECTION REPORT</p><h2 id="wd-results-title" tabindex="-1">Case review complete.</h2><p>${score===6?'You made six evidence-supported classifications.':'Review the reasoning behind each decision. Uncertainty is useful information, too.'}</p><p class="wd-score-note">Score reflects this fictional exercise, not manufacturing yield or job readiness.</p></div><div class="wd-score"><strong>${score}<span>/6</span></strong><span>supported decisions</span></div></div>
    <div class="wd-result-grid">${results.map(r=>`<article class="wd-result-item"><div class="wd-result-heading"><span class="wd-result-state ${r.correct?'correct':'review'}">${r.correct?'✓ Supported':'↻ Review'}</span><span>Region ${r.number}</span></div><h3>${r.case.title}</h3><p>Your choice: <strong>${displayAnswer(r.response)}</strong></p><p>Evidence supports: <strong>${displayAnswer(r.case.answer)}</strong></p><p class="wd-explanation">${r.case.explanation}</p></article>`).join('')}</div>
    <div class="wd-debrief"><section><h3>Explore the career</h3><p>Semiconductor processing technicians help operate equipment, inspect or test products, document observations and work with engineers. Mathematics, science and electronics are useful subjects; pathways include technical certificates, associate degrees and employer training.</p><p><a href="https://www.bls.gov/ooh/production/semiconductor-processing-technicians.htm" target="_blank" rel="noopener noreferrer">Career information · U.S. Bureau of Labor Statistics ↗</a></p><p class="wd-source"><a href="https://www.asml.com/en/technology/lithography-principles/measuring-accuracy" target="_blank" rel="noopener noreferrer">Learn about metrology and inspection ↗</a></p></section>
    <section><h3>Hand off your findings</h3><p>What should you pass to the next engineering team?</p><div class="wd-handoff" role="group" aria-label="Handoff question">${HANDOFF.map(item=>`<button type="button" data-act="handoff" data-id="${item.id}" aria-pressed="${handoff===item.id}" class="wd-handoff-option ${handoff===item.id?'is-selected':''}">${item.label}</button>`).join('')}</div>${choice?`<p class="wd-handoff-feedback" role="status">${choice.feedback}</p>`:''}</section></div>
    ${awarded?`<div class="wd-reward" role="status"><span class="wd-badge-icon" aria-hidden="true">◆</span><div><strong>Wafer Detective badge earned</strong><p>Skill exploration only · ${stored?'Saved on this browser.':'Available this session; local storage is unavailable.'}</p></div></div>`:''}
    <div class="wd-result-actions"><button class="wd-quiet" type="button" data-act="exit">Return to Chip City</button><button class="wd-primary" type="button" data-act="retry">Try a new wafer →</button></div>
  </section>`;
 }
 function render({focus}={}){
  body.innerHTML=phase==='inspect'?inspection():debrief();
  if(phase==='inspect'){drawWafer(body.querySelector('#wd-wafer-canvas'));drawEvidence(body.querySelector('#wd-reference'),round[current].kind,true);drawEvidence(body.querySelector('#wd-sample'),round[current].kind);}
  if(focus){const el=body.querySelector(focus);el?.focus({preventScroll:focus.includes('choice')||focus.includes('handoff')||focus.includes('hint')});}
 }
 function go(i){current=i;render({focus:'#wd-case-title'});}
 function close(){dialog.close();onClose();}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('change',e=>{
  const target=e.target;if(target.matches('[data-act=choice]')){answers[current]=target.value;render({focus:`[data-act=choice][value="${target.value}"]`});}
 });
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  switch(b.dataset.act){
   case 'exit':close();break;
   case 'region':go(Number(b.dataset.index));break;
   case 'hint':hints.has(current)?hints.delete(current):hints.add(current);render({focus:'[data-act=hint]'});break;
   case 'prev':go(Math.max(0,current-1));break;
   case 'next':{let i=round.findIndex((_,i)=>i>current&&!answers[i]);if(i===-1)i=round.findIndex((_,i)=>!answers[i]);if(i!==-1)go(i);break;}
   case 'submit':if(Object.keys(answers).length===round.length){results=assessRound(round,answers);phase='results';render({focus:'#wd-results-title'});dialog.scrollTop=0;}break;
   case 'handoff':{handoff=b.dataset.id;if(HANDOFF.find(x=>x.id===handoff)?.correct){awarded=true;stored=saveBadge(results.filter(r=>r.correct).length);}render({focus:`[data-act=handoff][data-id="${handoff}"]`});break;}
   case 'retry':round=createRound(round);answers={};hints=new Set();current=0;phase='inspect';results=[];handoff=null;awarded=false;stored=false;render({focus:'#wd-case-title'});dialog.scrollTop=0;break;
  }
 });
 return {open(){if(!dialog.open){render();dialog.showModal();dialog.scrollTop=0;dialog.querySelector('#wd-title')?.focus();}},isOpen:()=>dialog.open,close,completed:()=>badge()};
}
