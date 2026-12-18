// 让树顶本身成为入口，长按时从指尖向内汇聚一圈星尘。
const magic={flying:-100,trail:[],bursts:[],lastDust:-2,over:false,hint:''};
const sceneRng=randomSequence(70126);
function makeMagicSprites(){
  const wave=sprite(196,g=>{
    g.beginPath();g.arc(0,0,.94,0,TAU);
    g.strokeStyle=colors.gold;g.lineWidth=.013;g.stroke();
  });
  const goldGlow=halo('#ffa01d');
  const reindeer=[];
  for(let frame=0;frame<16;frame++)reindeer.push(drawDeer(TAU*frame/16));
  return {wave,goldGlow,sleigh:drawSleigh(),reindeer};
}

function drawDeer(phase){
  return sprite(140,g=>{
    const ink='#341827';
    g.lineJoin='round';g.lineCap='round';
    function line(pts,width,color){
      g.lineWidth=width;
      g.strokeStyle=color;
      g.beginPath();
      for(const p of pts)g.lineTo(...p);
      g.stroke();
    }
    // 四肢关节的摆幅略有相位差，表现腾跃和收蹄。
    for(let i=0;i<4;i++){
      const front=i<2;
      const sweep=sin(phase+(i%2)*1.14+(front?0:Math.PI*.67));
      const x=front?.19:-.38;
      const knee=x+.184*sweep+(front?.13:-.04);
      const hoof=knee+.166*sweep+(front?.065:-.13);
      const level=.53+.14*cos(phase+i%2);
      const limb=[[x,.07],[knee,.35-.05*abs(sweep)],[hoof,level],[hoof+.074,level+.036]];
      line(limb,.094,'#ffe3ac');
      line(limb,.057,ink);
    }
    const body=new Path2D('M-.51 0Q-.61 -.05 -.72 -.16Q-.69 .07 -.51 .13C-.4 .37 .01 .23 .24 .24Q.44 .15 .51 -.27Q.77 -.24 .82 -.34L.62 -.43Q.61 -.55 .42 -.53L.3 -.68Q.23 -.53 .32 -.43L.06 -.095C-.17 -.08 -.39 -.25 -.51 0Z');
    g.fillStyle=ink;g.lineWidth=.043;g.strokeStyle='#ffeac0';
    g.stroke(body);g.fill(body);
    line([[.44,-.46],[.38,-.65],[.19,-.77],[.12,-.89]],.035,'#ffda80');
    line([[.39,-.6],[.24,-.58],[.06,-.72]],.039,'#ffda80');
    line([[.26,-.73],[.27,-.91]],.031,'#ffda80');
    line([[.37,-.66],[.49,-.83]],.032,'#ffda80');
    line([[.23,-.26],[.47,-.15]],.081,'#e12b24');
    g.fillStyle='#fff4ca';g.beginPath();g.arc(.551,-.404,.027,0,TAU);g.fill();
    g.beginPath();g.arc(.405,-.11,.045,0,TAU);g.fill();
    g.fillStyle='#ff5741';g.beginPath();g.arc(.826,-.345,.064,0,TAU);g.fill();
  });
}
function drawSleigh(){
  return sprite(208,g=>{
    g.lineJoin='round';
    g.lineCap='round';
    function path(data,color,outline='#ffe0a0',width=.028){
      const p=new Path2D(data);
      if(color){g.fillStyle=color;g.fill(p)}
      if(width){g.strokeStyle=outline;g.lineWidth=width;g.stroke(p)}
    }
    path('M-.77 .15Q-.99 -.11 -.67 -.36L-.67 -.53L-.44 -.53L-.54 -.4Q-.19 -.35 -.15 -.02L-.21 .24Z','#83263a');
    path('M-.71 -.43L-.51 -.43',null,'#fff1ae',.049);
    path('M-.55 .28L-.44 .54M.41 .28L.55 .54M-.94 .55H.58Q1 .55 .88 .28Q.79 .19 .738 .28',null,'#ffdc7f',.054);
    path('M-.29 .16Q-.34 -.37 .03 -.41Q.18 -.35 .26 -.17L.52 -.26L.57 -.13L.25 .12Z','#b22638');
    path('M.02 -.49L.25 -.455L.321 -.36L.26 -.33L.31 -.24Q.16 -.056 .023 -.165L-.096 -.32Z','#fff2d8');
    path('M-.23 -.49Q.02 -1.01 .242 -.46L-.1 -.428Q-.21 -.73 -.36 -.5Z','#ce1d36');
    path('M-.14 -.45L.24 -.486',null,'#fff9e3',.07);
    path('M-.9 -.124Q-.51 .235 -.08 .031Q.13 .18 .51 .028Q.605 -.185 .81 -.064Q.701 .415 .234 .423H-.492Q-.769 .323 -.9 -.124Z','#b82132','#ffe6a2',.052);
    path('M-.725 .095Q-.13 .44 .687 .091',null,'#ffd765',.034);
    g.fillStyle='#fff9da';
    for(const [x,y,r] of [[-.37,-.48,.065],[.546,-.227,.045],[-.23,.21,.047],[.197,.213,.047]]){
      g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    }
  });
}

function tip(text){
  if(magic.hint===text)return;
  magic.hint=text;
  $('tip').textContent=text;
}
function launch(x,y,r,mode=0,delay=0){
  const particles=[];
  for(let i=0;i<98;i++){
    const angle=i*2.4;
    const speed=(.41+.71*sqrt(sceneRng()))*r;
    particles.push([cos(angle)*speed,sin(angle)*speed,.52+.48*sceneRng(),sceneRng()]);
  }
  magic.bursts.push({x,y,particles,mode,start:state.time+delay,r});
  if(magic.bursts.length>12)magic.bursts.shift();
}
function fireworks(t){
  renderer.lights(true);
  magic.bursts=magic.bursts.filter(b=>t-b.start<2.4);
  for(const b of magic.bursts){
    const age=t-b.start;
    if(age<0)continue;
    const glow=[lights.amber,lights.heart,lights.blue][b.mode];
    const flare=exp(-age*5);
    stamp(glow,b.x,b.y,b.r*2.3,flare);
    stamp(lights.spark,b.x,b.y,b.r*1.2,flare);
    stamp(lights.wave,b.x,b.y,b.r*2.12*(1-exp(-age*2.5)),.55*exp(-age*3.2));
    for(const [vx,vy,k,s] of b.particles){
      if(age>2.4*k)continue;
      const distance=1-exp(-age*2.6);
      const fall=b.r*.173*age*age;
      const x=b.x+vx*distance,y=b.y+vy*distance+fall;
      const power=smooth(2.25*k,.32,age)*(.74+.26*sin(39*s+t*(7+14*s)));
      const angle=Math.atan2(-vy*(1-distance)*2.6-b.r*.346*age,-vx);
      const time=.18+.09*k;
      const past=1-exp(-max(0,age-time)*2.6);
      const dx=vx*(past-distance),dy=vy*(past-distance)-b.r*.173*(age*age-max(0,age-time)**2);
      const length=Math.hypot(dx,dy);
      stamp(trail,x+dx*.5,y+dy*.5,length,power*.87,1.6+1.7*s,length?Math.atan2(dy,dx):angle);
      stamp(glow,x,y,12+16*s,power*.75);
      stamp(lights.dots[b.mode],x,y,2.6+2.5*k,power);
      if(s>.84)stamp(lights.spark,x,y,23*power,power*.87);
    }
  }
}
function visit(){
  if(!canWish())return;
  if(state.paused)togglePause();
  firstSound();
  magic.flying=state.time;
  magic.over=false;
  canvas.style.cursor='';
  echoWish(true);
  launch(-.31*W,233,min(125,W*.156),0,.45);
  launch(.294*W,297,min(139,W*.178),1,1.02);
  launch(-.285*W,398,min(110,W*.13),2,3.8);
  launch(.281*W,235,min(139,W*.164),0,5.9);
  launch(-.226*W,174,min(104,W*.146),1,6.17);
  launch(0,topY,min(211,W*.27),0,6.58);
}

function sleigh(t,age){
  if(age<0||age>8.6)return;
  const size=min(97,W*.135);
  const speed=(W+size*4.65)/7.1;
  const base=-W*.5-size*3.05+speed*(age-.36);
  const path=x=>114+.24*(topY-175)+166*(2*x/W)**2-29*sin(5*x/W)+8*cos(x*7/W);
  renderer.lights(true);
  for(let i=0;i<175;i++){
    const k=i/175, px=base-size*(.29+3.44*k),py=path(px)-.083*size;
    const y=py+size*(.042+.41*k)*sin(49*i+2*t);
    const f=(1-k)*(.68+.32*sin(i*5+t*3));
    stamp(lights.goldGlow,px,y,34,f*.42);
    stamp(lights.dots[i%2],px,y,2+3*cos(51*i)**2,f);
    if(i%11===0)stamp(lights.spark,px,y,16,f*.83);
  }
  const team=[];
  for(let i=0;i<4;i++){
    const x=base+size*[0,1.07,1.91,2.72][i];
    const y=path(x)+.065*size*sin(t*5-i*1.53);
    const angle=.77*Math.atan2(path(x+2)-path(x-2),4);
    stamp(lights.amber,x,y,1.67*size,.31);
    if(i){
      const last=team[i-1];
      const dx=x-last.x,dy=y-last.y;
      const ax=last.x+.2*dx,ay=last.y+.2*dy;
      const bx=x+.12*dx,by=y+.12*dy;
      const len=Math.hypot(ax-bx,ay-by);
      const dir=Math.atan2(by-ay,bx-ax);
      for(const shift of [0,4])stamp(lights.thread, (ax+bx)*.5,(ay+by)*.5+shift,len,.91,2.15,dir);
    }
    team.push({x,y,angle});
  }
  renderer.lights(false);
  for(let i=0;i<4;i++){
    const {x,y,angle}=team[i];
    const image=i?lights.reindeer[(Math.floor(t*26)+i*5)%16]:lights.sleigh;
    const d=size*(i?.834:1.164);
    stamp(image,x,y,d,1,d,angle);
  }
  const leader=team[3];
  renderer.lights(true);
  stamp(lights.heart,leader.x+size*.34*cos(leader.angle),leader.y+size*(.34*sin(leader.angle)-.134),size*.45,.99);
}
const HOLD_MS=780;
function canWish(){
  return !state.recording&&state.time-state.start>=6&&state.time-magic.flying>=8.6;
}
function atCrown(x,y){
  return canWish()&&Math.hypot(x,y-topY)<max(23*H/innerHeight,scale*.068);
}
function wishLights(t){
  const age=t-magic.flying;
  if(age<8.6)tip('把这场雪，送给你');
  else if(t-state.start<6)tip('轩，愿你的心愿都成真');
  else if(magic.over)tip('轻点树顶，唤来雪橇');
  else tip('点树许愿 · 点小伙伴拆信 · 长按唤来雪橇');
  if(!canWish())return;
  renderer.lights(true);
  const d=state.drag;
  if(magic.over)stamp(lights.amber,0,topY,.34*scale,.41+.12*sin(4*t));
  if(!d||d.moved||d.held)return;
  const k=clamp((performance.now()-d.started)/HOLD_MS);
  if(k<.1)return;
  const x=(d.x-innerWidth*.5)*H/innerHeight;
  const y=d.y*H/innerHeight;
  for(let i=0;i<90;i++){
    const phi=i*2.39996+3.14*k;
    const r=scale*(1-k)*(.04+.15*(i%19)/19);
    const px=x+r*cos(phi),py=y+r*sin(phi);
    const power=smooth(.1,.58,k)*(.62+.38*sin(i+9*k));
    stamp(lights.lamp[i%3],px,py,14,.45*power);
    stamp(lights.dots[i%3],px,py,3.6,power);
  }
}
function sprinkle(e){
  if(state.paused||state.recording||e.pointerType==='touch'&&!state.drag)return;
  const x=(e.clientX-innerWidth/2)*H/innerHeight;
  const y=e.clientY*H/innerHeight;
  if(!state.drag){
    magic.over=atCrown(x,y);
    canvas.style.cursor=magic.over?'pointer':'grab';
  }
  if(state.time-magic.lastDust<.012)return;
  magic.lastDust=state.time;
  for(let j=0;j<4;j++){
    magic.trail.push([x,y,(sceneRng()-.5)*62,sceneRng()*68,sceneRng(),state.time]);
  }
}
function pixieDust(t){
  renderer.lights(true);
  magic.trail=magic.trail.filter(p=>t-p[5]<1.26);
  for(const [x,y,vx,vy,k,time] of magic.trail){
    const age=t-time, px=x+vx*age,py=y-vy*age+age*age*58;
    const a=smooth(.71+.55*k,.02,age);
    stamp(lights.amber,px,py,7+17*k,a*.39);
    stamp(lights.dots[1],px,py,2+2.3*k,a);
    if(k>.83)stamp(lights.spark,px,py,22*a,a*.87);
  }
}
