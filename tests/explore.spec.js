import {test,expect} from '@playwright/test';
test('explore city and ride, zoom, return to overview',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('#fallback')).toHaveClass(/hidden/);
 await expect(page.getByRole('button',{name:'Start riding'})).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__chipCity?.mode)).toBe('map');
 await page.getByRole('button',{name:'Start riding'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__chipCity.mode)).toBe('ride');
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');
 await expect.poll(()=>page.evaluate(()=>window.__chipCity.progress)).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Zoom in'}).click();await expect.poll(()=>page.evaluate(()=>window.__chipCity.zoom)).toBeGreaterThan(1);
 await page.getByRole('button',{name:'Take me there'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__chipCity.target)).not.toBeNull();
 await page.getByRole('button',{name:'City overview'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__chipCity.mode)).toBe('map');
 expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
});
