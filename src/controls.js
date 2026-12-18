let previous=0, raf=0;
function requestFrame(){
  if(!raf)raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=0;
  const dt=previous?min((now-previous)*.001,.1):0;
  previous=now;
  effectTime+=dt;
  if(!state.paused)state.time+=dt;
  if(!state.paused&&!state.drag){
    state.angle+=dt*(.136+state.speed);
    state.speed*=exp(-3.6*dt);
    state.tilt*=exp(-2.38*dt);
  }
  paint();
  if(!state.paused||effectTime<effectEnd)requestFrame();
  else previous=0;
}
function replay(){
  if(!canWish())return;
  state.start=state.time;
  if(state.paused)togglePause();
  firstSound();
  echoWish();
}
function togglePause(sync=true){
  state.paused=!state.paused;
  if(sync)pauseSound();
  updatePause();
  previous=0;
  if(state.paused){cancelAnimationFrame(raf);raf=0}
  else requestFrame();
}
function updatePause(){
  const button=$('pause');
  button.setAttribute('aria-label',button.title=state.paused?'播放动画':'暂停动画');
  button.innerHTML=state.paused?'<svg viewBox="0 0 24 24"><path d="M6 4v16l13-8Z" stroke="none" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="2.6"/></svg>';
}
function bind(){
  $('pause').onclick=()=>togglePause();
  $('music').onclick=()=>sound(!audioState.on,true);
  $('wish').onclick=replay;
  document.querySelectorAll('.swatch').forEach((el,i)=>el.onclick=()=>{
    setTheme(i);preferences.set('theme',i);paint();
  });
  const stage=$('stage');
  for(const button of $('companions').querySelectorAll('button')){
    button.onclick=event=>{if(event.detail===0)playCompanionEffect(button.id)};
  }
  stage.onpointerdown=e=>{
    if(!e.isPrimary||state.drag||e.button!==0)return;
    const actor=e.target.closest('#companions button')?.id;
    stage.setPointerCapture(e.pointerId);
    const point=scenePoint(e.clientX,e.clientY);
    const star=atCrown(point.x,point.y);
    const press=state.drag={started:performance.now(),held:false,x:e.clientX,y:e.clientY,star,actor,
      slop:e.pointerType==='touch'?12:5,id:e.pointerId,turn:state.angle,moved:false,last:e.clientX,stamp:e.timeStamp};
    state.speed=0;
    if(!actor&&canWish())press.timer=setTimeout(()=>{
      if(state.drag!==press||press.moved||!canWish())return;
      press.held=true;
      visit();
    },HOLD_MS);
  };
  stage.oncontextmenu=e=>e.preventDefault();
  stage.onpointermove=e=>{
    const d=state.drag;
    if(!d){if(e.target===canvas)sprinkle(e);return}
    if(d.id!==e.pointerId||d.held)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moved&&Math.hypot(dx,dy)<=d.slop)return;
    clearTimeout(d.timer);
    d.moved=true;
    sprinkle(e);
    const factor=5/min(stageWidth,stageHeight);
    state.angle=d.turn+dx*factor;
    state.tilt=Math.max(-.14,Math.min(.14,dy/stageHeight*.4));
    const speed=(e.clientX-d.last)*factor*1000/max(8,e.timeStamp-d.stamp);
    state.speed=Math.max(-3,Math.min(3,speed));
    d.last=e.clientX;d.stamp=e.timeStamp;
    if(state.paused)paint();
  };
  stage.onlostpointercapture=stage.onpointercancel=e=>{
    if(state.drag?.id!==e.pointerId)return;
    clearTimeout(state.drag.timer);
    state.drag=null;
  };
  stage.onpointerup=e=>{
    const d=state.drag;
    if(!d||d.id!==e.pointerId)return;
    clearTimeout(d.timer);
    state.drag=null;
    if(!d.moved&&!d.held&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<=d.slop){
      if(d.actor)playCompanionEffect(d.actor);
      else if(d.star)visit();
      else{
        const point=scenePoint(e.clientX,e.clientY);
        replay();
        playTapEffect(point);
      }
    }
    else if(e.timeStamp-d.stamp>110)state.speed=0;
  };
  let pendingResize;
  function queueResize(){
    cancelAnimationFrame(pendingResize);
    pendingResize=requestAnimationFrame(()=>{
      const bounds=canvas.getBoundingClientRect();
      if(bounds.width!==stageWidth||bounds.height!==stageHeight){resize();paint()}
    });
  }
  new ResizeObserver(queueResize).observe(stage);
  addEventListener('resize',queueResize);
  canvas.onpointerleave=()=>{magic.over=false;canvas.style.cursor=''};
}
async function init(){
  await Promise.all([document.fonts.load('64px Christmas'),$('charms').decode(),...pictures.map(pic=>pic.decode())]);
  makeCharms();
  setTheme(state.theme);
  updatePause();
  showMusic();
  bind();
  toolbar();
  paint();
  if(!state.paused)requestFrame();
  state.active=true;
}

let hideTimer;
function notice(message,sticky=false){
  clearTimeout(hideTimer);
  $('status').textContent=message;
  $('status').hidden=false;
  if(!sticky)hideTimer=setTimeout(()=>$('status').hidden=true,2400);
}
function toggleMenu(show){
  $('downloads').hidden=!show;
  $('save').setAttribute('aria-expanded',show);
}
function saveFile(blob,ext){
  if(!blob?.size){notice('没有取得画面，请再试一次');return}
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download='圣诞夜 · '+$('palette').textContent+'.'+ext;
  document.body.append(link);
  link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function saveCard(){
  toggleMenu(false);
  const doc=document.documentElement.cloneNode(true);
  doc.dataset.text=state.text;
  doc.dataset.theme=String(state.theme);
  doc.querySelector('body').classList.remove('clean');
  doc.querySelector('#scene').removeAttribute('style');
  doc.querySelector('#restore').hidden=true;
  doc.querySelector('#status').hidden=true;
  doc.querySelectorAll('button').forEach(el=>el.disabled=false);
  saveFile(new Blob(['<!doctype html>\n',doc.outerHTML],{type:'text/html;charset=utf-8'}),'html');
}
function capturePhoto(){
  toggleMenu(false);
  paint();
  canvas.toBlob(blob=>saveFile(blob,'png'),'image/png');
}
function recordMovie(){
  toggleMenu(false);
  if(state.recording)return;
  let stream,recorder,clock,stop;
  const paused=state.paused;
  let done=false;
  const release=()=>{
    clearInterval(clock);clearTimeout(stop);
    stream?.getTracks().forEach(track=>track.stop());
    state.recording=false;
    if(paused&&!state.paused)togglePause();
    for(const key of ['movie','pause','music'])$(key).disabled=false;
  };
  const fail=()=>{
    if(done)return;
    done=true;release();
    notice('录制失败，请尝试使用新版 Chrome 或 Edge');
  };
  try{
    stream=canvas.captureStream(30);
    if(audioState.on&&audioState.output){
      const track=audioState.output.stream.getAudioTracks()[0];
      if(track)stream.addTrack(track.clone());
    }
    const types=stream.getAudioTracks().length?
      ['video/mp4;codecs=avc1.640034,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm']:
      ['video/mp4','video/webm;codecs=vp9','video/webm'];
    const mimeType=types.find(type=>MediaRecorder.isTypeSupported(type));
    const parts=[];
    recorder=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:14000000,audioBitsPerSecond:192000});
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    recorder.onerror=fail;
    recorder.onstop=()=>{
      if(done)return;
      done=true;release();
      if(!parts.length){notice('没有取得视频，请重试');return}
      const format=recorder.mimeType||parts[0].type;
      saveFile(new Blob(parts,{type:format}),format.includes('mp4')?'mp4':'webm');
      notice('录制完成');
    };
    if(paused)togglePause();
    state.start=state.time+2.8;
    state.recording=true;
    for(const key of ['movie','pause','music'])$(key).disabled=true;
    recorder.start();
    const end=performance.now()+12000;
    const update=()=>notice('正在录制  ·  '+max(0,Math.ceil((end-performance.now())/1000))+' 秒',true);
    update();clock=setInterval(update,250);
    stop=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},12000);
  }catch{fail()}
}
function hideChrome(hide,showBack=false){
  document.body.classList.toggle('clean',hide);
  $('restore').hidden=!(hide&&showBack);
  toggleMenu(false);
  if(hide)canvas.focus();
}
async function fullView(){
  toggleMenu(false);
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{hideChrome(true,true)}
}
function toolbar(){
  const editor=$('editor');
  const field=$('greeting');
  $('cancel').onclick=()=>editor.close('cancel');
  $('edit').onclick=()=>{
    toggleMenu(false);editor.returnValue='';
    field.value=state.text;
    editor.showModal();
    field.select();
  };
  editor.querySelector('form').onsubmit=event=>{
    if(event.submitter?.value!=='apply')return;
    state.text=field.value.trim()||defaultText;
    preferences.set('text',state.text);
    preferences.set('custom',1);
    makeTitle();
    renderer.upload(lettering);
    paint();
    if(!state.recording&&!state.paused)replay();
  };
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close('cancel');
    });
  });
  $('save').onclick=()=>toggleMenu($('downloads').hidden);
  $('card').onclick=saveCard;
  $('photo').onclick=capturePhoto;
  $('movie').hidden=!canvas.captureStream||!window.MediaRecorder;
  $('movie').onclick=recordMovie;
  $('expand').onclick=fullView;
  $('restore').onclick=()=>hideChrome(false);
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('nav'))toggleMenu(false);
  });
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement;
    const label=full?'退出全屏':'全屏';
    $('expand').setAttribute('aria-label',label);
    $('expand').title=label+' · F';
    $('expand').querySelector('path').setAttribute('d',full?
      'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5':
      'M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4m0 6v4a1 1 0 0 1-1 1h-4m-6 0H5a1 1 0 0 1-1-1v-4');
  });
  addEventListener('keydown',e=>{
    if(editor.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'){toggleMenu(false);hideChrome(false)}
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();replay()}
    if(e.code==='KeyF')fullView();
    if(e.code==='KeyM'&&!state.recording)sound(!audioState.on,true);
    if(e.code==='KeyS')visit();
    if(e.code==='KeyH')hideChrome(!document.body.classList.contains('clean'));
  });
}
init();
