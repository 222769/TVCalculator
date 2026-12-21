"""Rebuild the small, predecoded voice sprite from the bundled PCM clips."""
from pathlib import Path
import array,json,math,shutil,wave
root=Path(__file__).resolve().parents[1]
assets=root/'assets'
shutil.copyfile(assets/'speech/equals.wav',assets/'symbols/equals.wav')
files={str(n):f'numbers/{n}.wav' for n in range(10)}
files.update({'+':'symbols/plus.wav','-':'symbols/minus.wav','*':'symbols/times.wav','/':'symbols/divide.wav','percent':'symbols/percent.wav','sign':'symbols/sign.wav','.':'symbols/point.wav','clear':'symbols/clear.wav','delete':'symbols/erase.wav','=':'symbols/equals.wav'})
files.update({p.stem:str(p.relative_to(assets)) for p in (assets/'speech').glob('*.wav') if p.stem!='equals'})
rate=24000
sprite=array.array('h');mapping={}
for key,file in files.items():
 path=assets/file
 with wave.open(str(path)) as wav:
  assert wav.getframerate()==rate and wav.getnchannels()==1 and wav.getsampwidth()==2
  samples=array.array('h',wav.readframes(wav.getnframes()))
 # Remove model padding while preserving quiet consonants and edge fades.
 threshold=100
 active=[i for i,s in enumerate(samples) if abs(s)>threshold]
 if active:samples=samples[max(0,active[0]-int(rate*.02)):min(len(samples),active[-1]+int(rate*.035))]
 with wave.open(str(path),'wb') as wav:
  wav.setparams((1,2,rate,0,'NONE','not compressed'));wav.writeframes(samples.tobytes())
 sprite.extend([0]*int(rate*.03))
 mapping[key]={'start':len(sprite)/rate,'duration':len(samples)/rate,'file':'assets/'+file+'?v=3'}
 sprite.extend(samples)
with wave.open(str(assets/'voice.wav'),'wb') as wav:
 wav.setparams((1,2,rate,0,'NONE','not compressed'));wav.writeframes(sprite.tobytes())
(root/'voice-map.js').write_text('window.CalculatorVoiceData='+json.dumps(mapping,separators=(',',':'))+';\n')
print(len(mapping),'clips;',len(sprite)/rate,'seconds;',len(sprite)*2,'bytes')
