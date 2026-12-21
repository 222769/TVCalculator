const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
test('calculator-only interface, arithmetic and remote compatibility',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000');await page.evaluate(()=>document.fonts.ready);
  const value=()=>page.locator('#result').innerText();
  assert.equal(await page.locator('button').count(),20);
  assert.equal(await page.locator('header,footer,.modal').count(),0);
  assert.equal(await page.locator('.selected').getAttribute('data-key'),'7');
  await page.keyboard.type('12+3*4=');assert.equal(await value(),'24');
  await page.keyboard.press('Escape');await page.keyboard.type('9/0=');assert.equal(await value(),'Error');
  await page.keyboard.press('Escape');await page.keyboard.type('1.5+2.25=');assert.equal(await value(),'3.75');
  await page.reload();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');assert.equal(await value(),'8');
  await page.keyboard.press('Backspace');assert.equal(await value(),'0');
  await page.reload();
  // Samsung-style legacy events can contain a truthy but unusable key string.
  const remote=code=>page.evaluate(code=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Unidentified',keyCode:code,which:code,bubbles:true,cancelable:true})),code);
  await page.locator('body').evaluate(el=>{el.tabIndex=-1;el.focus()});
  for(const code of [13,40,40,39,39,39,13,37,37,13,40,39,39,13])await remote(code);
  assert.equal(await value(),'9'); // 7 + 2, entirely by legacy arrows and OK.
  await remote(10009);assert.equal(await value(),'0');
  await page.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Left',bubbles:true,cancelable:true})));
  assert.equal(await page.locator('.selected').getAttribute('data-key'),'.');
  await page.keyboard.press('Tab');assert.equal(await page.locator('.selected').getAttribute('data-key'),'=');
  await page.locator('[data-key="7"]').click();await page.locator('[data-key="+"]').click();await page.locator('[data-key="3"]').click();await page.locator('[data-key="="]').click();assert.equal(await value(),'10');
  for(const size of [{width:1920,height:1080},{width:1280,height:720},{width:960,height:540},{width:390,height:844}]){
   await page.setViewportSize(size);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(size.width>650)assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),true);
  }
  await page.setViewportSize({width:1280,height:720});await page.screenshot({path:'screenshot.png'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
