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
test('button sounds start on interaction, cover input methods, and fail safely',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Native=window.AudioContext;window.tones=[];window.cheers=0;const NativeAudio=window.Audio;window.Audio=function(src){const audio=new NativeAudio(src);audio.addEventListener('playing',()=>window.cheers++);window.cheerAudio=audio;return audio};
   window.AudioContext=function(){const ctx=new Native();window.soundContext=ctx;
    const create=ctx.createOscillator.bind(ctx);
    ctx.createOscillator=function(){const osc=create(),start=osc.start.bind(osc);osc.start=function(time){window.tones.push(osc.frequency.value);return start(time)};return osc};return ctx};
  });
  await page.goto('http://127.0.0.1:3000');
  assert.equal(await page.evaluate(()=>window.tones.length),0);
  await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>window.tones.length),0);
  await page.keyboard.press('Enter');await page.waitForFunction(()=>window.tones.length===1);
  assert.equal(await page.evaluate(()=>window.soundContext.state),'running');
  await page.keyboard.type('3');assert.equal(await page.evaluate(()=>window.tones.length),2);
  await page.locator('[data-key="delete"]').click();assert.equal(await page.evaluate(()=>window.tones.length),3);
  await page.locator('[data-key="clear"]').click();assert.equal(await page.evaluate(()=>window.tones.length),5);
  await page.keyboard.type('1+2=');assert.equal(await page.evaluate(()=>window.tones.length),9);await page.waitForFunction(()=>window.cheers===1);assert.equal(await page.evaluate(()=>window.cheerAudio.duration>0.5),true);await page.locator('[data-key="="]').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>window.cheerAudio.currentTime<0.5),true);
  assert.equal(await page.locator('#result').innerText(),'3');assert.deepEqual(errors,[]);
  const silent=await browser.newPage();await silent.addInitScript(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined});
  await silent.goto('http://127.0.0.1:3000');await silent.keyboard.type('2+3=');assert.equal(await silent.locator('#result').innerText(),'5');
  const blocked=await browser.newPage();await blocked.addInitScript(()=>{window.AudioContext=function(){throw Error('Audio unavailable')}});
  await blocked.goto('http://127.0.0.1:3000');await blocked.keyboard.type('4+5=');assert.equal(await blocked.locator('#result').innerText(),'9');
 }finally{await browser.close()}
});
