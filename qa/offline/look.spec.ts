import {test,expect} from './preview';
test('visual checks',async({page})=>{
 await page.addInitScript(()=>sessionStorage.setItem('gemcc3.intro','1'));
 for(const width of [1440,390,768,360,320,1024]){
  await page.setViewportSize({width,height:width>800?900:800});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1050);
  await page.screenshot({path:'../../work/full'+width+'.jpg',fullPage:true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await page.getByLabel('Next featured property').click({timeout:2000});
  await expect(page.locator('.hero__caption a')).toHaveAttribute('href','/properties/city-condo');
  await page.getByLabel('Previous featured property').click();
  await expect(page.locator('.hero__caption a')).toHaveAttribute('href','/properties/upper-balulang');
 }
})
