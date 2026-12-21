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
  assert.equal(await page.locator('.key').evaluateAll(keys=>keys.every(k=>k.tabIndex===0)),true);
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
  assert.equal(await page.locator('.key').evaluateAll(keys=>keys.every(k=>k.tabIndex===0)),true);
  await remote(10009);assert.equal(await value(),'0');
  await page.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Left',bubbles:true,cancelable:true})));
  assert.equal(await page.locator('.selected').getAttribute('data-key'),'.');
  await page.keyboard.press('Tab');assert.equal(await page.locator('.selected').getAttribute('data-key'),'=');
  await page.locator('[data-key="7"]').click();await page.locator('[data-key="+"]').click();await page.locator('[data-key="3"]').click();await page.locator('[data-key="="]').click();assert.equal(await value(),'10');
  await page.keyboard.press('Escape');
  await page.locator('[data-key="7"]').dblclick();assert.equal(await value(),'77');
  await page.mouse.wheel(0,1000);
  await page.evaluate(()=>{window.scrollTo(200,200);document.querySelector('.keypad').scrollTop=500});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.deepEqual(await page.evaluate(()=>[window.scrollX,window.scrollY]),[0,0]);
  for(const size of [{width:1920,height:1080},{width:1280,height:720},{width:1280,height:580},{width:960,height:540},{width:640,height:360},{width:390,height:600},{width:390,height:844}]){
   await page.setViewportSize(size);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),true);
   assert.equal(await page.locator('.key').evaluateAll(keys=>keys.every(key=>{const r=key.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})),true);
  }
  await page.keyboard.press('Escape');
  await page.locator('[data-key="4"]').focus();
  assert.equal(await page.locator('.selected').getAttribute('data-key'),'4');
  await page.locator(':focus').evaluate(button=>button.click());
  await page.locator('[data-key="+"]').focus();await page.locator(':focus').evaluate(button=>button.click());
  await page.locator('[data-key="5"]').focus();await page.locator(':focus').evaluate(button=>button.click());
  await page.locator('[data-key="="]').focus();await page.locator(':focus').evaluate(button=>button.click());
  assert.equal(await value(),'9');
  assert.equal(await page.locator('.selected').getAttribute('data-key'),'=');
  await page.setViewportSize({width:1280,height:720});await page.screenshot({path:'screenshot.png'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
test('spoken numbers, cheer, input methods and unavailable audio',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Native=window.AudioContext;window.tones=[];window.spoken=[];window.clips={};
   const NativeAudio=window.Audio;
   window.Audio=function(src){const audio=new NativeAudio(src);window.clips[src]=audio;audio.addEventListener('playing',()=>window.spoken.push(src));return audio};
   window.AudioContext=function(){const ctx=new Native();const create=ctx.createOscillator.bind(ctx);
    ctx.createOscillator=function(){const osc=create(),start=osc.start.bind(osc);osc.start=function(time){window.tones.push(osc.frequency.value);return start(time)};return osc};return ctx};
  });
  await page.goto('http://127.0.0.1:3000');
  assert.equal(await page.evaluate(()=>window.spoken.length),0);
  await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>window.spoken.length),0);
  await page.keyboard.press('Enter');await page.waitForFunction(()=>window.spoken.includes('assets/numbers/8.wav?v=2'));
  await page.keyboard.type('3');await page.waitForFunction(()=>window.spoken.includes('assets/numbers/3.wav?v=2'));
  assert.equal(await page.evaluate(()=>window.clips['assets/numbers/8.wav?v=2'].paused),true);
  for(let digit=0;digit<10;digit++){
   const source='assets/numbers/'+digit+'.wav?v=2';
   const count=await page.evaluate(source=>window.spoken.filter(s=>s===source).length,source);
   await page.locator('[data-key="'+digit+'"]').click();
   await page.waitForFunction(({source,count})=>window.spoken.filter(s=>s===source).length>count,{source,count});
   assert.equal(await page.evaluate(source=>window.clips[source].duration>0.2,source),true);
  }
  const symbols={'+':'plus','-':'minus','*':'times','/':'divide','percent':'percent','sign':'sign','.':'point','clear':'clear','delete':'erase','=':'equals'};
  for(const [key,name] of Object.entries(symbols)){
   const source='assets/symbols/'+name+'.wav';
   const count=await page.evaluate(source=>window.spoken.filter(s=>s===source).length,source);
   await page.locator('[data-key="'+key+'"]').click();
   await page.waitForFunction(({source,count})=>window.spoken.filter(s=>s===source).length>count,{source,count});
   assert.equal(await page.evaluate(source=>window.clips[source].duration>0.2,source),true);
  }
  await page.locator('[data-key="clear"]').click();
  assert.equal(await page.evaluate(()=>window.tones.length),0);
  await page.keyboard.type('1+2=');await page.waitForFunction(()=>window.spoken.includes('assets/symbols/equals.wav'));
  assert.equal(await page.locator('#result').innerText(),'3');
  assert.equal(await page.evaluate(()=>Object.values(window.clips).filter(a=>!a.paused).length<=1),true);
  await page.locator('[data-key="="]').focus();await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>window.clips['assets/symbols/equals.wav'].currentTime<0.5),true);
  assert.deepEqual(errors,[]);
  const fallback=await browser.newPage();await fallback.addInitScript(()=>{
   window.fallbackTones=0;const Native=window.AudioContext;
   window.Audio=function(){return {preload:'',volume:1,currentTime:0,pause(){},play(){return Promise.reject(new Error('Playback blocked'))}}};
   window.AudioContext=function(){const ctx=new Native(),create=ctx.createOscillator.bind(ctx);ctx.createOscillator=function(){window.fallbackTones++;return create()};return ctx};
  });
  await fallback.goto('http://127.0.0.1:3000');await fallback.keyboard.type('5');await fallback.waitForFunction(()=>window.fallbackTones>0);assert.equal(await fallback.locator('#result').innerText(),'5');
  const silent=await browser.newPage();await silent.addInitScript(()=>{window.Audio=undefined;window.AudioContext=undefined;window.webkitAudioContext=undefined});
  await silent.goto('http://127.0.0.1:3000');await silent.keyboard.type('2+3=');assert.equal(await silent.locator('#result').innerText(),'5');
 }finally{await browser.close()}
});
