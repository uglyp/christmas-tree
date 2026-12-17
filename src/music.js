// 音乐、交互和声和录制共用一条音频总线。仅在首次手势后建立音频设备。
const song = new Audio(songUrl);
song.loop=true;
song.preload='auto';
const audioState={ctx:null,bus:null,output:null,chosen:false,on:false,playing:false,token:0};
let beat=0, songPosition=0;
function ensureSound(){
  if(audioState.ctx)return;
  const ctx=new (window.AudioContext||window.webkitAudioContext)();
  const bus=ctx.createGain();
  const media=ctx.createMediaElementSource(song);
  const output=ctx.createMediaStreamDestination();
  media.connect(bus);
  bus.gain.value=0;
  bus.connect(ctx.destination);
  bus.connect(output);
  Object.assign(audioState,{ctx,bus,output});
}
function showMusic(){
  const active=audioState.on;
  const el=$('music');
  const label=active?'关闭音乐':'播放初雪来信';
  el.setAttribute('aria-pressed',active);
  el.setAttribute('aria-label',label);
  el.title=(active?'关闭音乐':'播放《初雪来信》')+' · M';
  el.classList.toggle('playing',active&&audioState.playing);
}
async function sound(enable,manual=false){
  const token=++audioState.token;
  audioState.chosen=true;
  audioState.on=enable;
  if(!enable){
    audioState.playing=false;
    song.pause();
    if(audioState.ctx)audioState.bus.gain.setTargetAtTime(0,audioState.ctx.currentTime,.018);
    showMusic();
    return;
  }
  try{
    ensureSound();
    audioState.bus.gain.setTargetAtTime(.82,audioState.ctx.currentTime,.04);
    if(manual && state.paused)togglePause(false);
    await Promise.all([audioState.ctx.resume(),song.play()]);
    if(token!==audioState.token)return;
    audioState.playing=true;
    showMusic();
    if(manual&&!state.recording)notice('正在播放《初雪来信》');
  }catch(error){
    if(token!==audioState.token || error.name==='AbortError')return;
    audioState.on=false;
    audioState.playing=false;
    showMusic();
    if(!state.recording)notice('轻点音符按钮开启音乐');
  }
}
function firstSound(){
  if(!audioState.chosen&&!state.paused)sound(true);
}
function pauseSound(){
  if(!audioState.on)return;
  if(state.paused){
    ++audioState.token;
    song.pause();
    audioState.playing=false;
    showMusic();
  }else sound(true);
}
function listenBeat(position){
  beat=0;
  if(!audioState.playing&&position===undefined)return;
  songPosition=position??song.currentTime;
  for(const [start,,power] of cues){
    const age=songPosition-start;
    if(age<0)break;
    if(age<1.4)beat=max(beat,power*exp(-age*3.86));
  }
}
// 轻点时用正在播放的和弦作一次柔和的回应，避免与旋律撞音。
function echoWish(flight=false){
  if(!audioState.on||!audioState.ctx)return;
  const {ctx,bus}=audioState;
  let notes=chords[0][1];
  for(const [at,tones] of chords){
    if(at>song.currentTime)break;
    notes=tones;
  }
  for(const k of (flight?[0,1,2]:[1,2])){
    const t=ctx.currentTime+.06+k*.14;
    const source=ctx.createOscillator(),gain=ctx.createGain();
    source.frequency.value=440*pow(2,(notes[k]-69)/12);
    source.connect(gain);gain.connect(bus);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.034,t+.054);
    gain.gain.exponentialRampToValueAtTime(.0001,t+1.6);
    source.start(t);source.stop(t+1.61);
  }
}
