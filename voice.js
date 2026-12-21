(function(){
'use strict';
var map=window.CalculatorVoiceData||{},context=null,buffer=null,gain=null;
var sources=[],sequence=0,pending=null,failed=false,player=null;
try{
 var AudioContext=window.AudioContext||window.webkitAudioContext;
 if(AudioContext){context=new AudioContext();gain=context.createGain();gain.gain.value=0.65;gain.connect(context.destination)}
}catch(e){context=null}
function cancel(){
 sequence++;pending=null;
 sources.forEach(function(source){try{source.stop();source.disconnect()}catch(e){}});sources=[];
 if(player){player.onended=null;try{player.pause()}catch(e){}}
 return sequence;
}
function fallback(keys,token){
 if(token!==sequence||!keys.length)return;
 try{
  if(!player)player=new window.Audio();
  var key=keys[0],entry=map[key];if(!entry)return;
  player.volume=0.65;player.src=entry.file;
  player.onended=function(){fallback(keys.slice(1),token)};
  var playing=player.play();if(playing&&playing.catch)playing.catch(function(){});
 }catch(e){}
}
function schedule(keys,token){
 if(token!==sequence)return;
 if(!context||failed){fallback(keys,token);return}
 if(!buffer){pending={keys:keys,token:token};return}
 function start(){
  if(token!==sequence||context.state!=='running')return;
  var time=context.currentTime+0.008;
  keys.forEach(function(key){
   var entry=map[key];if(!entry)return;
   var source=context.createBufferSource();source.buffer=buffer;source.connect(gain);
   source.onended=function(){source.disconnect();var i=sources.indexOf(source);if(i>=0)sources.splice(i,1)};
   source.start(time,entry.start,entry.duration);sources.push(source);
   time+=entry.duration+0.025;
  });
 }
 try{
  if(context.state==='suspended'){
   var resumed=context.resume();if(resumed&&resumed.then)resumed.then(start,function(){if(token===sequence)fallback(keys,token)});else start();
  }else start();
 }catch(e){fallback(keys,token)}
}
function play(keys){
 var token=cancel();
 // Unlock the context during the actual user gesture, even while loading.
 if(context&&context.state==='suspended')try{var r=context.resume();if(r&&r.catch)r.catch(function(){})}catch(e){}
 schedule(keys,token);
}
function ready(decoded){buffer=decoded;if(pending){var job=pending;pending=null;schedule(job.keys,job.token)}}
function unavailable(){failed=true;if(pending){var job=pending;pending=null;fallback(job.keys,job.token)}}
if(context){
 try{
  var request=new XMLHttpRequest();request.open('GET','assets/voice.wav?v=1',true);request.responseType='arraybuffer';
  request.onload=function(){
   if(request.status<200||request.status>=300){unavailable();return}
   try{var decoded=context.decodeAudioData(request.response,ready,unavailable);if(decoded&&decoded.catch)decoded.catch(function(){})}catch(e){unavailable()}
  };
  request.onerror=unavailable;request.timeout=15000;request.ontimeout=unavailable;request.send();
 }catch(e){unavailable()}
}
function integerWords(digits){
 var scales=['','thousand','million','billion','trillion','quadrillion','quintillion'];
 var groups=[],parts=[];
 for(var end=digits.length;end>0;end-=3)groups.unshift(Number(digits.slice(Math.max(0,end-3),end)));
 groups.forEach(function(n,index){
  if(!n)return;
  if(n>=100){parts.push(String(Math.floor(n/100)),'hundred');n%=100}
  if(n>=20){parts.push(String(Math.floor(n/10)*10));n%=10}
  if(n>0)parts.push(String(n));
  var scale=scales[groups.length-index-1];if(scale)parts.push(scale);
 });
 return parts.length?parts:['0'];
}
function numberWords(value){
 var text=String(value),parts=[];
 if(text.charAt(0)==='-'){parts.push('-');text=text.slice(1)}
 var scientific=text.toLowerCase().split('e'),decimal=scientific[0].split('.');
 parts=parts.concat(integerWords(decimal[0]));
 if(decimal[1]){parts.push('.');parts=parts.concat(decimal[1].split(''))}
 if(scientific[1]){parts.push('power');parts=parts.concat(numberWords(String(Number(scientific[1]))))}
 return parts;
}
window.CalculatorVoice={
 play:play,
 answer:function(value){return Number.isFinite(Number(value))?['='].concat(numberWords(value)):['error']}
};
})();
