import {test,expect} from '@playwright/test';
import {createRound,assessRound,CASES,CLASSIFICATIONS,explainChoices} from '../src/missions/wafer-data.js';

test('balanced rounds, retry and case-specific explanations for every answer',()=>{
 const first=createRound([],()=>.5),second=createRound(first,()=>.5);
 for(const r of [first,second]){
   expect(r).toHaveLength(6);expect(new Set(r.map(c=>c.id)).size).toBe(6);
   for(const {id} of CLASSIFICATIONS)expect(r.filter(c=>c.answer===id)).toHaveLength(2);
 }
 expect(second.filter(c=>!first.some(f=>f.id===c.id))).toHaveLength(3);
 expect(assessRound(first,Object.fromEntries(first.map((c,i)=>[i,c.answer]))).every(x=>x.correct)).toBeTruthy();
 expect(assessRound(first,{}).every(x=>!x.correct)).toBeTruthy();
 for(const c of CASES){
   const choices=explainChoices(c);
   expect(choices).toHaveLength(3);expect(choices.filter(x=>x.correct)).toHaveLength(1);
   expect(choices.find(x=>x.correct).id).toBe(c.answer);
   expect(choices.every(x=>typeof x.explanation==='string'&&x.explanation.length>15)).toBeTruthy();
   expect(new Set(choices.map(x=>x.explanation)).size).toBe(3);
 }
});

test('brief, per-question immediate feedback, score, handoff, persistence and retry',async({page},testInfo)=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const mobile=testInfo.project.name==='mobile';
 const activate=async locator=>await (mobile?locator.tap():locator.click());
 await page.goto('/?mission=wafer-detective');
 const dialog=page.getByRole('dialog',{name:'Wafer Detective'});
 await expect(dialog).toBeVisible();
 await expect(page.getByRole('heading',{name:'Become a wafer detective.'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Why inspect a wafer?'})).toBeVisible();
 await expect(page.getByText('Learn immediately.',{exact:true})).toBeVisible();
 await page.screenshot({path:testInfo.outputPath('briefing.png')});
 await activate(page.getByRole('button',{name:'Start inspection · 6 regions'}));
 await expect(page.getByRole('heading',{name:'Inspect, classify, learn.'})).toBeVisible();
 await expect(page.locator('#wd-wafer-canvas')).toBeVisible();
 await expect(page.getByRole('button',{name:'Check answer'})).toBeDisabled();
 await expect(page.getByText('Additional inspection evidence',{exact:true})).toBeVisible();
 await page.locator('#wafer-detective').evaluate(el=>el.scrollTop=0);
 await page.screenshot({path:testInfo.outputPath('mission-overview.png')});
 const firstTitles=[];
 for(let i=1;i<=6;i++){
   const region=page.getByRole('button',{name:new RegExp('^Inspect region '+i+'(?:, reviewed)?$')});
   // Advance via the displayed next button, so the feedback-to-next flow is exercised.
   if(i===1)await activate(region);
   const title=await page.locator('#wd-case-title').textContent();firstTitles.push(title);
   const c=CASES.find(c=>c.title===title);expect(c).toBeTruthy();
   // Intentionally choose a wrong answer for the first region.
   const answer=i===1?CLASSIFICATIONS.find(x=>x.id!==c.answer).id:c.answer;
   const input=page.locator('input[name=wd-decision][value='+answer+']');
   if(mobile)await input.tap();else {await input.focus();await input.press('Space');}
   await expect(page.locator('progress')).toHaveAttribute('value',String(i-1));
   await expect(page.locator('.wd-feedback')).toHaveCount(0);
   await activate(page.getByRole('button',{name:'Check answer'}));
   await expect(page.locator('progress')).toHaveAttribute('value',String(i));
   await expect(page.locator('#wd-feedback-title')).toContainText('Best choice: '+CLASSIFICATIONS.find(x=>x.id===c.answer).label);
   await expect(page.locator('.wd-feedback .wd-explanation-card')).toHaveCount(3);
   await expect(page.locator('.wd-feedback .wd-explanation-card[data-correct=true]')).toHaveCount(1);
   await expect(page.locator('.wd-feedback .wd-explanation-card[data-correct=false]')).toHaveCount(2);
   for(const option of explainChoices(c))await expect(page.locator('.wd-feedback')).toContainText(option.explanation);
   await expect(page.getByRole('button',{name:'Check answer'})).toHaveCount(0);
   if(i===1){
      await expect(page.locator('#wd-feedback-title')).toContainText('Not quite.');
      await page.screenshot({path:testInfo.outputPath('immediate-feedback.png')});
      await activate(page.getByRole('button',{name:'Review mission purpose'}));
      await expect(page.getByRole('heading',{name:'Become a wafer detective.'})).toBeVisible();
      await activate(page.getByRole('button',{name:'Resume inspection'}));
      await expect(page.locator('#wd-feedback-title')).toContainText('Not quite.');
   }else await expect(page.locator('#wd-feedback-title')).toContainText('Correct!');
   if(i<6)await activate(page.getByRole('button',{name:'Next region →'}));
 }
 await expect(page.getByRole('button',{name:'View inspection report'})).toBeEnabled();
 await activate(page.getByRole('button',{name:'View inspection report'}));
 await expect(page.locator('.wd-score strong')).toHaveText('5/6');
 await expect(page.locator('.wd-result-state.review')).toHaveCount(1);
 await expect(page.locator('.wd-result-state.correct')).toHaveCount(5);
 await activate(page.getByRole('button',{name:'Only my game score'}));
 await expect(page.locator('#wd-handoff-feedback-title')).toContainText('Not quite.');
 await expect(page.locator('.wd-handoff-feedback .wd-explanation-card')).toHaveCount(3);
 await expect(page.locator('.wd-reward')).toHaveCount(0);
 await activate(page.getByRole('button',{name:'Location, observation, classification and what still needs checking'}));
 await expect(page.getByText('Wafer Detective badge earned',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('chipcity.wafer-detective.v1')))).toEqual({completed:true,bestScore:5});
 await page.screenshot({path:testInfo.outputPath('mission-badge.png')});
 await page.locator('#wafer-detective').evaluate(el=>el.scrollTop=0);
 await page.screenshot({path:testInfo.outputPath('mission-results.png')});
 await activate(page.getByRole('button',{name:'Try a new wafer →'}));
 await expect(page.locator('progress')).toHaveAttribute('value','0');
 const secondTitles=[];
 for(let i=1;i<=6;i++){await activate(page.getByRole('button',{name:'Inspect region '+i,exact:true}));secondTitles.push(await page.locator('#wd-case-title').textContent());}
 expect(secondTitles.filter(t=>!firstTitles.includes(t))).toHaveLength(3);
 await page.reload();await activate(page.getByRole('button',{name:'Start inspection · 6 regions'}));await expect(page.getByText('✓ Detective badge earned')).toBeVisible();
 const horizontal=await page.locator('.wd').evaluate(el=>el.scrollWidth>el.clientWidth);expect(horizontal).toBeFalsy();
 const btns=await page.locator('.wd button:visible').evaluateAll(bs=>bs.filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.textContent));expect(btns).toEqual([]);
 expect(errors).toEqual([]);
});
