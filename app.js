(function(){
'use strict';
var tokens=[], current='0', fresh=false, waiting=false, replaceEntry=false;
var keys=[['Clear','clear','utility'],['⌫','delete','utility'],['%','percent','utility'],['÷','/','operator'],['7','7',''],['8','8',''],['9','9',''],['×','*','operator'],['4','4',''],['5','5',''],['6','6',''],['−','-','operator'],['1','1',''],['2','2',''],['3','3',''],['+','+','operator'],['±','sign','utility'],['0','0',''],['.','.',''],['=','=','equals']];
var result=document.getElementById('result'),expression=document.getElementById('expression');
function pretty(s){return String(s).replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−')}
function format(n){var s=String(n);if(s.length>14&&Number.isFinite(Number(s)))return Number(s).toPrecision(10).replace(/\.?0+(?=e|$)/,'');return s}
function render(){result.textContent=pretty(format(current));result.style.fontSize=current.length>13?'clamp(32px, 5vh, 60px)':'';expression.textContent=tokens.length?pretty(tokens.join(' ')):'\u00a0'}
function calculate(parts){var nums=[Number(parts[0])],ops=[];for(var i=1;i<parts.length;i+=2){var op=parts[i],n=Number(parts[i+1]);if(op==='*'||op==='/'){var a=nums.pop();if(op==='/'&&n===0)throw Error('Zero');nums.push(op==='*'?a*n:a/n)}else{ops.push(op);nums.push(n)}}var v=nums[0];for(var j=0;j<ops.length;j++)v=ops[j]==='+'?v+nums[j+1]:v-nums[j+1];if(!Number.isFinite(v))throw Error('Overflow');return Number(v.toPrecision(12))}
function percent(){
 try{
  var amount=Number(current)/100;
  var operator=tokens[tokens.length-1];
  // For a percentage increase or discount, use the value on the left.
  // Multiplication and division use the ordinary fraction instead.
  if(operator==='+'||operator==='-')amount=calculate(tokens.slice(0,-1))*amount;
  if(!Number.isFinite(amount))throw Error('Overflow');
  current=String(Number(amount.toPrecision(12)));
  waiting=false;replaceEntry=true;
 }catch(e){current='Error';tokens=[];fresh=true;waiting=false;replaceEntry=false}
}
function update(key){if(current==='Error'&&key!=='clear'){current='0';tokens=[];fresh=false;waiting=false}if(/^\d$/.test(key)||key==='.'){if(replaceEntry){current='0';replaceEntry=false}if(fresh){current='0';tokens=[];fresh=false;waiting=false}waiting=false;if(key==='.'&&current.indexOf('.')!==-1)return;if(current.replace('-','').length>=14)return;current=key==='.'?current+'.':current==='0'?key:current+key}else if(key==='clear'){current='0';tokens=[];fresh=false;waiting=false;replaceEntry=false}else if(key==='delete'){replaceEntry=false;if(fresh){tokens=[];fresh=false}current=current.length>1?current.slice(0,-1):'0';if(current==='-')current='0'}else if(key==='sign'){if(Number(current)!==0)current=current.charAt(0)==='-'?current.slice(1):'-'+current}else if(key==='percent'){percent()}else if(['+','-','*','/'].indexOf(key)!==-1){if(fresh){tokens=[];fresh=false}if(waiting){tokens[tokens.length-1]=key}else{tokens.push(current,key)}current='0';waiting=true;replaceEntry=false}else if(key==='='){if(!tokens.length)return;var parts=tokens.concat(current),label=pretty(parts.join(' '));try{current=String(calculate(parts));expression.textContent=label+' =';tokens=[];fresh=true;replaceEntry=false;render();expression.textContent=label+' =';return}catch(e){current='Error';tokens=[];fresh=true}}render()}
function act(key){
 update(key);
 // Update the display before starting audio work.
 if(key==='=')window.CalculatorVoice.play(window.CalculatorVoice.answer(current));
 else window.CalculatorVoice.play([key]);
}
var keypad=document.getElementById('keypad');keys.forEach(function(k,index){var b=document.createElement('button');b.className='key '+k[2];b.textContent=k[0];b.dataset.key=k[1];b.setAttribute('aria-label',({'clear':'All clear','sign':'Change sign','percent':'Percent','delete':'Delete last digit','/':'Divide','*':'Multiply','-':'Subtract','+':'Add','=':'Equals'})[k[1]]||k[0]);var label=({'clear':'','delete':'Erase','percent':'','/':'Divide','*':'Times','-':'Minus','+':'Plus','=':'Answer','sign':''})[k[1]];if(label){var hint=document.createElement('small');hint.textContent=label;b.appendChild(hint)}b.onclick=function(){select(index);act(k[1])};b.onfocus=function(){select(index,false)};keypad.appendChild(b)});
var buttons=Array.prototype.slice.call(keypad.children),selected=4,highlighted=-1;
// Keep every button focusable for TV browser Link/Direction Browsing.
function select(index,focus){
 selected=index;
 if(highlighted!==selected){
  if(highlighted>=0)buttons[highlighted].classList.remove('selected');
  buttons[selected].classList.add('selected');highlighted=selected;
 }
 if(focus!==false&&document.activeElement!==buttons[selected]){
  try{buttons[selected].focus({preventScroll:true})}catch(e){buttons[selected].focus()}
 }
}
function normalizeKey(e){var code=e.keyCode||e.which;var codes={13:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',8:'Backspace',10009:'Backspace',27:'Escape'};if(codes[code])return codes[code];if(code>=48&&code<=57&&!e.shiftKey&&(!e.key||e.key==='Unidentified'))return String(code-48);if(code>=96&&code<=105)return String(code-96);var aliases={Left:'ArrowLeft',Right:'ArrowRight',Up:'ArrowUp',Down:'ArrowDown',Select:'Enter',Accept:'Enter',OK:'Enter',Return:'Enter'};return aliases[e.key]||e.key||''}
function move(key){var row=Math.floor(selected/4),col=selected%4;if(key==='ArrowLeft')col=Math.max(0,col-1);if(key==='ArrowRight')col=Math.min(3,col+1);if(key==='ArrowUp')row=Math.max(0,row-1);if(key==='ArrowDown')row=Math.min(4,row+1);select(row*4+col)}
window.addEventListener('keydown',function(e){var key=normalizeKey(e);if(key.indexOf('Arrow')===0){e.preventDefault();e.stopPropagation();move(key);return}if(key==='Enter'||key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat){select(selected);act(keys[selected][1])}return}if(key==='Tab'){e.preventDefault();select((selected+(e.shiftKey?-1:1)+buttons.length)%buttons.length);return}if(/^\d$/.test(key)||['.','+','-','*','/','%','='].indexOf(key)!==-1){e.preventDefault();act(key==='%'?'percent':key)}else if(key==='Backspace'||key==='Delete'){e.preventDefault();act('delete')}else if(key==='Escape'||key==='c'||key==='C'){e.preventDefault();act('clear')}},true);
// Prevent page-level zoom, selection, and middle-click autoscroll without
// suppressing ordinary clicks (two fast presses must still enter two digits).
document.addEventListener('dblclick',function(e){e.preventDefault()},true);
document.addEventListener('mousedown',function(e){if(e.button===1)e.preventDefault()},true);
document.addEventListener('auxclick',function(e){if(e.button===1)e.preventDefault()},true);
document.addEventListener('dragstart',function(e){e.preventDefault()},true);
window.addEventListener('wheel',function(e){if(e.cancelable&&!e.ctrlKey)e.preventDefault()},{passive:false});
window.addEventListener('keydown',function(e){if(['PageUp','PageDown','Home','End'].indexOf(e.key)!==-1)e.preventDefault()},true);
window.addEventListener('focus',function(){select(selected)});
document.addEventListener('visibilitychange',function(){if(!document.hidden)select(selected)});
select(selected);render();
})();
