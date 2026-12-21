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
test('cached speech, spoken answers and audio fallback',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();const errors=[],audioRequests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('.wav'))audioRequests.push(r.url())});
  await page.addInitScript(()=>{
   window.played=[];const Native=window.AudioContext;
   window.AudioContext=function(){const ctx=new Native(),create=ctx.createBufferSource.bind(ctx);
    ctx.createBufferSource=function(){const source=create(),start=source.start.bind(source);
     source.start=function(time,offset,duration){const key=Object.keys(window.CalculatorVoiceData).find(k=>Math.abs(window.CalculatorVoiceData[k].start-offset)<0.0001);window.played.push(key);return start(time,offset,duration)};return source};return ctx};
  });
  await page.goto('http://127.0.0.1:3000');
  await page.keyboard.press('ArrowRight');assert.deepEqual(await page.evaluate(()=>window.played),[]);
  await page.keyboard.press('Enter');await page.waitForFunction(()=>window.played.includes('8'));
  await page.keyboard.type('3');await page.waitForFunction(()=>window.played.includes('3'));
  for(let digit=0;digit<10;digit++){await page.locator('[data-key="'+digit+'"]').click();assert.equal(await page.evaluate(()=>window.played.at(-1)),String(digit))}
  for(const key of ['+','-','*','/','percent','sign','.','clear','delete']){await page.locator('[data-key="'+key+'"]').click();assert.equal(await page.evaluate(()=>window.played.at(-1)),key)}
  await page.keyboard.press('Escape');await page.keyboard.type('15+10');await page.evaluate(()=>window.played=[]);await page.keyboard.type('=');
  assert.equal(await page.locator('#result').innerText(),'25');
  await page.waitForFunction(()=>window.played.length===3);
  assert.deepEqual(await page.evaluate(()=>window.played),['=','20','5']);
  assert.deepEqual(await page.evaluate(()=>CalculatorVoice.answer('-1203.04')),['=','-','1','thousand','2','hundred','3','.','0','4']);
  assert.deepEqual(await page.evaluate(()=>CalculatorVoice.answer('1.2e-7')),['=','1','.','2','power','-','7']);
  assert.deepEqual(await page.evaluate(()=>CalculatorVoice.answer('Error')),['error']);
  await page.keyboard.press('Escape');await page.keyboard.type('9/0');await page.evaluate(()=>window.played=[]);await page.keyboard.type('=');
  assert.deepEqual(await page.evaluate(()=>window.played),['error']);
  assert.equal(audioRequests.length,1);assert.equal(audioRequests[0].includes('assets/voice.wav'),true);assert.deepEqual(errors,[]);
  const fallback=await browser.newPage();await fallback.addInitScript(()=>{window.AudioContext=undefined;window.webkitAudioContext=undefined;window.spoken=[];const Native=window.Audio;window.Audio=function(){const a=new Native();a.addEventListener('playing',()=>window.spoken.push(a.src));return a}});
  await fallback.goto('http://127.0.0.1:3000');await fallback.keyboard.type('7');await fallback.waitForFunction(()=>window.spoken.some(s=>s.includes('numbers/7.wav')));
  const silent=await browser.newPage();await silent.addInitScript(()=>{window.Audio=undefined;window.AudioContext=undefined;window.webkitAudioContext=undefined});
  await silent.goto('http://127.0.0.1:3000');await silent.keyboard.type('2+3=');assert.equal(await silent.locator('#result').innerText(),'5');
 }finally{await browser.close()}
});
test('calculator percentages: increases, discounts, fractions and chained calculations',async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000');
  const cases=[['50%','0.5'],['200+10%=','220'],['200-10%=','180'],['200*10%=','20'],['200/10%=','2000'],['100+50%=','150'],['100-100%=','0'],['80+12.5%=','90'],['200+100+10%=','330'],['200+100*10%=','210'],['200+10%+10%=','242'],['0+10%=','0'],['200-150%=','−100'],['200+10%*2=','240'],['50%+1=','1.5'],['200+20=%*100=','220']];
  for(const [input,expected] of cases){await page.keyboard.press('Escape');await page.keyboard.type(input);assert.equal(await page.locator('#result').innerText(),expected,input)}
  await page.keyboard.press('Escape');await page.keyboard.type('200+10%5=');assert.equal(await page.locator('#result').innerText(),'205');
  await page.keyboard.press('Escape');await page.keyboard.type('200');
  await page.locator('[data-key="+"]').click();await page.keyboard.type('10');await page.locator('[data-key="percent"]').click();
  assert.equal(await page.locator('#result').innerText(),'20');
  for(let i=0;i<4;i++)await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  assert.equal(await page.locator('#result').innerText(),'220');
  await page.keyboard.press('Escape');await page.keyboard.type('5/0+10%');assert.equal(await page.locator('#result').innerText(),'Error');
  await page.keyboard.type('2+3=');assert.equal(await page.locator('#result').innerText(),'5');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
