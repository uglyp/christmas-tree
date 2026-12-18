// 三种回应直接画进场景，因此截图和录像也能保留它们。
let effectTime=0,effectEnd=0;
const effectStarts={kitty:-Infinity,bunny:-Infinity,melody:-Infinity};
const effectDuration={kitty:2.65,bunny:3.65,melody:2.8};
const tapLights=[];
let bunnyPosition=0,candlePosition=0;

function makeEffectSprites(){
  const heart=sprite(72,g=>{
    const path=new Path2D('M0 .86C-.18 .64-.9 .19-.88-.32C-.86-.88-.28-1 0-.53C.33-.98.9-.84.89-.3C.88 .15.3 .63 0 .86Z');
    const wash=g.createLinearGradient(-.35,-.77,.35,.72);
    wash.addColorStop(0,'#ffe6db');wash.addColorStop(.39,'#ff94ad');wash.addColorStop(1,'#e54b7a');
    g.fillStyle=wash;g.fill(path);g.lineWidth=.095;g.strokeStyle='#a94762';g.stroke(path);
    g.beginPath();g.ellipse(-.46,-.44,.18,.07,-.56,0,TAU);g.fillStyle='#fff6e5';g.fill();
  });
  const flame=sprite(72,g=>{
    const path=new Path2D('M.14-.96C.25-.33.78.06.67.55C.54 1.09-.46 1.08-.62.56C-.77.01-.22-.25.14-.96Z');
    const gold=g.createLinearGradient(0,-.88,0,.91);
    gold.addColorStop(0,'#fff6bc');gold.addColorStop(.60,'#ffc25c');gold.addColorStop(1,'#ee703b');
    g.fillStyle=gold;g.fill(path);
    g.fillStyle='#fff6cd';g.fill(new Path2D('M.08-.3C.18.05.44.3.35.54C.19.91-.32.8-.32.46C-.32.22-.09.03.08-.3Z'));
  });
  const wax=sprite(64,g=>{
    const ivory=g.createLinearGradient(-.77,0,.77,0);
    ivory.addColorStop(0,'#c68980');ivory.addColorStop(.23,'#ffe5c8');ivory.addColorStop(.55,'#fff1d9');ivory.addColorStop(1,'#dfa195');
    g.fillStyle=ivory;g.fill(new Path2D('M-.77-.68Q0-.98.77-.68L.77.73Q0 1.02-.77.75Z'));
    g.fillStyle='#fff4ce';g.fill(new Path2D('M-.75-.65Q0-.95.75-.65Q.58-.58.5-.23Q.4-.02.28-.26L.21-.51Q-.11-.35-.22-.12Q-.35.02-.42-.19L-.46-.48Z'));
    g.strokeStyle='#6e4134';g.lineWidth=.09;g.beginPath();g.moveTo(0,-.57);g.lineTo(-.06,-.93);g.stroke();
  });
  const petal=sprite(64,g=>{
    const path=new Path2D('M-.06.9C-.54.51-1-.22-.56-.71Q-.3-.97-.03-.57Q.28-1.05.58-.72C1-.22.58.45-.06.9Z');
    const blush=g.createLinearGradient(-.4,-.8,.29,.8);
    blush.addColorStop(0,'#fff9e9');blush.addColorStop(.54,'#ffd1db');blush.addColorStop(1,'#ef87ae');
    g.fillStyle=blush;g.fill(path);g.lineWidth=.075;g.strokeStyle='#c97b96';g.stroke(path);
    g.beginPath();g.moveTo(-.06,.82);g.quadraticCurveTo(.10,.04,.27,-.36);g.strokeStyle='#dc8eaa';g.stroke();
  });
  return {ribbonHeart:heart,flame,wax,petal};
}
function placeCompanionButton(id,left,top,right,bottom){
  const sx=stageWidth/W,sy=stageHeight/H;
  const width=max(44,(right-left)*sx),height=max(44,(bottom-top)*sy);
  const x=stageWidth/2+(left+right)*.5*sx-width/2;
  const y=(top+bottom)*.5*sy-height/2;
  const style=$(id).style;
  style.width=width.toFixed(2)+'px';style.height=height.toFixed(2)+'px';
  style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)';
}
function playCompanionEffect(id){
  if(id==='bunny')candlePosition=bunnyPosition;
  effectStarts[id]=effectTime;
  effectEnd=max(effectEnd,effectTime+effectDuration[id]);
  requestFrame();
}
function companionAge(id){return effectTime-effectStarts[id]}
function companionResponse(id){
  const age=companionAge(id);
  return smooth(0,.25,age)*smooth(1.8,.8,age);
}
function playTapEffect(point){
  if(tapLights.length>=5)tapLights.shift();
  tapLights.push({u:point.x/W,v:point.y/H,start:effectTime});
  effectEnd=max(effectEnd,effectTime+1.15);
  requestFrame();
}
function drawTapLights(){
  while(tapLights.length&&effectTime-tapLights[0].start>=1.15)tapLights.shift();
  const pixel=H/stageHeight;
  for(const {u,v,start} of tapLights){
    const t=(effectTime-start)/1.15,alpha=smooth(1,.48,t);
    const x=u*W,y=v*H;
    // 指尖的反馈立刻出现；在屏幕顶边时向下飘，避开裁切。
    const rise=(y<60*pixel?1:-1)*t*34*pixel;
    renderer.lights(true);
    stamp(lights.goldGlow,x,y,48*pixel,alpha*.77);
    renderer.lights(false);
    stamp(lights.flame,x,y-5*pixel,9*pixel,alpha,17*pixel,-.09*sin(t*11));
    stamp(lights.ribbonHeart,x+9*pixel*sin(t*3),y+rise-3*pixel,12*pixel,smooth(0,.14,t)*alpha,12*pixel,.14*sin(t*7));
  }
}
function companionEffects(knot,bunny,hub){
  bunnyPosition=bunny.horizontal/scale;
  const kittyAge=companionAge('kitty'),candleAge=companionAge('bunny'),gust=companionAge('melody');
  if(kittyAge<effectDuration.kitty){
    const s=knot.size,x=knot.horizontal,y=knot.vertical;
    renderer.lights(true);
    stamp(lights.heart,x,y,65*s,.83*exp(-kittyAge*2.4));
    renderer.lights(false);
    for(let i=0;i<8;i++){
      const p=(kittyAge-i*.12)/1.8;
      if(p<0||p>=1)continue;
      const sway=(10+8*cos(i*2.4))*sin(5*p+i)*p;
      const px=x+s*(p*(20+(i%3-1)*64)+sway),py=y-s*(8+p*(134+27*cos(i*2.2)));
      const width=s*(19+6*cos(i*2.3)**2)*(.85+.15*sin(p*Math.PI));
      stamp(lights.ribbonHeart,px,py,width,smooth(1,.6,p),width,.31*sin(4*p+i));
    }
  }
  if(candleAge<effectDuration.bunny){
    const s=bunny.size;
    for(const [i,offset] of [-52,48,70].entries()){
      const t=candleAge-i*.16;
      if(t<0)continue;
      const power=(.38+.62*smooth(0,.19,t))*smooth(3.3,2.29,t);
      const h=(i===1?29:21)*s;
      const x=scale*candlePosition+offset*s,y=bunny.vertical+(i===1?7:3)*s;
      const wiggle=sin(6*t+i)*.12+sin(11*t+i)*.04;
      const wick=y-h*.93;
      renderer.lights(true);
      stamp(lights.goldGlow,x,wick,73*s,power*(.78+wiggle*.4));
      stamp(lights.goldGlow,x,y+2*s,40*s,power*.74,5*s);
      renderer.lights(false);
      stamp(lights.wax,x,y-h/2,15*s,power,h);
      stamp(lights.flame,x+wiggle*s*2,wick-7*s,11*s,power,(17+wiggle*9)*s,wiggle);
    }
  }
  if(gust<effectDuration.melody){
    const s=hub.size,x=hub.horizontal,y=hub.vertical;
    renderer.lights(true);
    stamp(lights.lamp[1],x,y,64*s,exp(-gust*2.2)*.8);
    renderer.lights(false);
    for(let i=0;i<13;i++){
      const p=(gust-.067*i)/2;
      if(p<0||p>=1)continue;
      const phase=i*2.4+p*7,r=46*s*p;
      const px=x-s*(72+66*(i%4)/3)*p+cos(phase)*r;
      const py=y-s*(150-65*p)*p+sin(phase)*r*.75;
      const w=s*(16+4*sin(i)**2);
      stamp(lights.petal,px,py,w*(.5+.5*abs(cos(phase))),smooth(1,.63,p),w*1.32,phase*.8);
    }
  }
}
