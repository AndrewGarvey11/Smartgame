import {test,expect} from '@playwright/test';
import {createRound,assessRound,CASES,CLASSIFICATIONS} from '../src/missions/wafer-data.js';

test('synthetic rounds cover all conclusions and retry changes cases',()=>{
 const first=createRound([],()=>.5),second=createRound(first,()=>.5);
 for(const r of [first,second]){
   expect(r).toHaveLength(6);expect(new Set(r.map(c=>c.id)).size).toBe(6);
   for(const {id} of CLASSIFICATIONS)expect(r.filter(c=>c.answer===id)).toHaveLength(2);
 }
 expect(second.filter(c=>!first.some(f=>f.id===c.id))).toHaveLength(3);
 expect(assessRound(first,Object.fromEntries(first.map((c,i)=>[i,c.answer]))).every(x=>x.correct)).toBeTruthy();
 expect(assessRound(first,{}).every(x=>!x.correct)).toBeTruthy();
});

test('inspect, classify, submit, hand off, persist and retry',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const mobile=testInfo.project.name==='mobile';
 const activate=async locator=>await (mobile?locator.tap():locator.click());
 await page.goto('/?mission=wafer-detective');
 const dialog=page.getByRole('dialog',{name:'Wafer Detective'});
 await expect(dialog).toBeVisible();
 await expect(page.getByRole('heading',{name:'What belongs on this wafer?'})).toBeVisible();
 await expect(page.locator('#wd-wafer-canvas')).toBeVisible();
 await expect(page.getByRole('button',{name:'Next region →'})).toBeDisabled();
 await activate(page.getByRole('button',{name:'Request additional evidence',exact:false}));
 await expect(page.locator('#wd-hint-text')).toBeVisible();
 await page.locator('#wd-title').focus();
 await page.screenshot({path:testInfo.outputPath('mission-overview.png'),fullPage:true});
 await activate(page.getByRole('button',{name:'Inspect region 1',exact:true}));
 await page.locator('#wd-case-title').scrollIntoViewIfNeeded();
 await page.screenshot({path:testInfo.outputPath('mission-evidence.png')});
 const firstTitles=[];
 for(let i=1;i<=6;i++){
   const region=page.getByRole('button',{name:new RegExp('^Inspect region '+i+'(?:, classified)?$')});
   await activate(region);
   const title=await page.locator('#wd-case-title').textContent();firstTitles.push(title);
   const c=CASES.find(c=>c.title===title);
   expect(c).toBeTruthy();
   // Intentionally misclassify only the first region to verify corrective feedback.
   const answer=i===1?CLASSIFICATIONS.find(x=>x.id!==c.answer).id:c.answer;
   const input=page.locator('input[name=wd-decision][value='+answer+']');
   if(mobile)await input.tap();else {await input.focus();await input.press('Space');}
   await expect(page.locator('progress')).toHaveAttribute('value',String(i));
 }
 await expect(page.getByRole('button',{name:'Submit report →'})).toBeEnabled();
 await activate(page.getByRole('button',{name:'Submit report →'}));
 await expect(page.locator('.wd-score strong')).toHaveText('5/6');
 await expect(page.locator('.wd-result-state.review')).toHaveCount(1);
 await expect(page.locator('.wd-result-state.correct')).toHaveCount(5);
 await activate(page.getByRole('button',{name:'Only my game score'}));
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
 await page.reload();await expect(page.getByText('✓ Detective badge earned')).toBeVisible();
 const horizontal=await page.locator('.wd').evaluate(el=>el.scrollWidth>el.clientWidth);expect(horizontal).toBeFalsy();
 const btns=await page.locator('.wd button:visible').evaluateAll(bs=>bs.filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.textContent));expect(btns).toEqual([]);
 expect(errors).toEqual([]);
});
