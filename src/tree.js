// 松枝、灯珠和挂饰都以三维坐标保存，投影时按前后次序绘制。
let foliage, baubles, starsGold;
const foliagePoints=[],gems=[],glitter=[],garland=[],orbit=[];
const rng=randomSequence(20261225);
const vary=()=>rng()-.5;
function pineBrush(leaf,index){
  return sprite(112,g=>{
    const rand=randomSequence(260+index);
    const angle=(index%3-1)*.55;
    g.rotate(angle);
    gradient(g,.88,[[0,leaf[0]+'fa'],[.5,leaf[0]+'ac'],[.94,leaf[0]+'00']]);
    g.lineCap='round';
    const stroke=(x,y,xx,yy,col,size)=>{
      g.strokeStyle=col;g.lineWidth=size;
      g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();
    };
    for(let j=-3;j<=3;j++){
      const vx=j*.245,vy=.88-abs(j)*.17;
      const bx=0,by=-.58;
      stroke(bx,by,vx,vy,leaf[0],.054);
      for(let i=0;i<45;i++){
        const p=rand();
        const x=mix(bx,vx,p),y=mix(by,vy,p);
        const dir=(rand()>.5?1:-1);
        const dx=dir*(.055+.19*rand())*(1.12-.43*p);
        const dy=.23*rand()-.055;
        const k=rand()+p*.29+index*.041;
        const col=k<.73?0:k<1?1:k<1.32?2:k<1.52?3:4;
        stroke(x,y,x+dx+vx*.17,y+dy,leaf[col],.015+rand()*.021);
      }
    }
  });
}
function ballBrush(col,index){
  return sprite(128,g=>{
    const r=.75;
    const rand=randomSequence(923+index);
    const cap=g.createLinearGradient(-.153,0,.153,0);
    cap.addColorStop(0,'#884115');cap.addColorStop(.39,'#fff7cb');cap.addColorStop(1,'#996b35');
    g.lineWidth=.032;g.strokeStyle=cap;
    g.beginPath();g.arc(0,-.872,.084,0,TAU);g.stroke();
    g.fillStyle=cap;g.fillRect(-.155,-.87,.31,.215);
    g.beginPath();g.arc(0,0,r,0,TAU);g.clip();
    const glaze=g.createRadialGradient(-.28,-.32,.018,-.025,-.025,r+.04);
    glaze.addColorStop(0,'#fffdf4');glaze.addColorStop(.1,'#ffecca');
    glaze.addColorStop(.36,col);glaze.addColorStop(.85,col);glaze.addColorStop(1,'#ffffd7');
    g.fillStyle=glaze;g.fillRect(-1,-1,2,2);
    gradient(g,r,[[0,'#1d061208'],[.66,'#1d061235'],[.88,'#130b214e'],[1,'#ffffff20']]);
    const reflection=g.createLinearGradient(0,-r,0,r);
    reflection.addColorStop(0,'#fff7c563');reflection.addColorStop(.35,'#fff0a503');
    reflection.addColorStop(.48,'#fffcdc35');reflection.addColorStop(.52,'#2101225b');
    reflection.addColorStop(.74,'#19001596');reflection.addColorStop(.94,'#ffda682c');
    g.fillStyle=reflection;g.fillRect(-1,-1,2,2);
    g.fillStyle='#fffdf1';
    g.beginPath();g.ellipse(-.31,-.346,.178,.098,-.54,0,TAU);g.fill();
    g.fillStyle='#fffde695';
    g.beginPath();g.ellipse(.41,.29,.099,.044,-.97,0,TAU);g.fill();
    for(let i=0;i<95;i++){
      g.globalAlpha=.13+rand()*.67;
      g.fillRect(rand()*1.5-.75,rand()*1.5-.75,rand()*.022,.02);
    }
  });
}
function makeTreeSprites(){
  foliage=Array.from({length:9},(_,i)=>pineBrush(colors.leaf,i));
  baubles=colors.ornaments.map(ballBrush);
  starsGold=sprite(128,g=>{
    const points=[];
    for(let i=0;i<10;i++){
      const r=i%2?.414:.967;
      points.push([sin(i*TAU/10)*r,-cos(i*TAU/10)*r]);
    }
    for(let i=0;i<10;i++){
      g.fillStyle=i%2?colors.gold:colors.flame;
      g.beginPath();g.moveTo(0,0);g.lineTo(...points[i]);g.lineTo(...points[(i+1)%10]);g.fill();
    }
  });
}

const radius=y=>.422*pow(max(.001,y),.89);
function polar(r,angle,y,sz,k,seed){
  return {x:r*sin(angle),y,z:r*cos(angle),sz,k,seed,depth:0,u:0,v:0};
}
// 按弧长取样，避免心形凹口与尖端因参数曲线减速而过度曝光。
const heartArc=[0];
function heartCurve(u){
  return [.431*pow(sin(u),3),-.027*(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u))];
}
for(let i=1;i<=720;i++){
  const [x,y]=heartCurve(i*TAU/720);
  const [a,b]=heartCurve((i-1)*TAU/720);
  heartArc.push(heartArc[i-1]+Math.hypot(x-a,y-b));
}
function heartSlice(n){
  const distance=n*heartArc[720];
  let lo=0,hi=720;
  while(hi-lo>1){
    const middle=(lo+hi)>>1;
    if(heartArc[middle]<distance)lo=middle;else hi=middle;
  }
  return heartCurve(TAU*(lo+(distance-heartArc[lo])/(heartArc[hi]-heartArc[lo]))/720);
}
function addSpark(r,a,y,sz,k,force=0){
  const seed=rng();
  const p=polar(r,a,y,sz,k,seed);
  p.depthFactor=1/(2*radius(y)+.033);
  p.brightness=.45+.305*smooth(0,.38,y);
  // 心形由一组立体截面组成，轮廓处的星点会更密。
  const [u,v]=heartSlice(rng());
  const reach=.981-.62*pow(rng(),2.93);
  p.hx=reach*u+vary()*.025;
  p.hy=.438+reach*v+vary()*.025;
  p.hz=vary()*.42*sqrt(1-reach*reach);
  p.ax=vary()*1.23;p.ay=vary()*1.04;p.az=vary();
  p.force=force;
  p.silk=garland.length>0;
  glitter.push(p);
}
function grow(){
  for(let layer=0;layer<17;layer++){
    const y=.055+pow(layer/16,1.16)*.89;
    const branches=7+Math.floor(18*y);
    const offset=rng()*TAU;
    for(let n=0;n<branches;n++){
      const az=(n+.37*vary())*TAU/branches+offset;
      const arm=radius(y)*(layer%2?.72:.925)*(.93+.19*rng());
      const tip=y+vary()*(.018+.034*y);
      const rise=.023+.131*y;
      const steps=6+Math.floor(10*y);
      for(let j=0;j<steps;j++){
        const t=(j+rng()*.5)/steps;
        const a=az+vary()*.065;
        const r=arm*(.1+.9*t);
        const level=tip-rise*(1-t)**1.36+(.018+.027*y)*sin(t*3.33);
        const width=(.013+.055*y)*(1.1-.39*t);
        for(let fork=-1;fork<=1;fork++){
          const bend=fork*(1-t)*.28;
          const b=a+bend+vary()*.052;
          const h=level+vary()*width*.61;
          const d=width*(.85+.78*rng());
          const hue=3*min(2,Math.floor((t+.42*rng())*1.85))+fork+1;
          foliagePoints.push(polar(r,b,h,d,hue,rng()));
          const amount=1+Math.floor(rng()*2.35);
          for(let f=0;f<amount;f++){
            const k=rng(), size=.0012+.0041*pow(rng(),3);
            addSpark(r+width*rng()*.7,b+vary()*.15,h+vary()*width,size,k>.56?3:k>.28?0:2);
          }
        }
      }
      // 挂球位于松枝外缘，疏密随分层而变化。
      if(layer>=2 && rng()<.61){
        const k=rng(),col=k<.4?0:k<.74?1:2;
        gems.push(polar(arm*1.017,az,tip+vary()*.038,(.023+.031*rng())*(.64+.42*y),col,rng()));
      }
      for(let l=0;l<3;l++){
        const k=rng();
        addSpark(arm*(.72+.33*rng()),az+vary()*.26,tip+vary()*.063,.0046+rng()**2*.008,
          k<.5?0:k<.85?1:3,1);
      }
    }
  }
  // 多股交错的金色细丝形成螺旋，灯珠沿灯带流动。
  for(let i=0;i<=640;i++){
    const q=i/640;
    const y=.032+.884*q;
    const r=radius(y)*1.067+.013;
    const a=TAU*(q*3.93-.26);
    const p=polar(r,a,y,1,0,q);
    garland.push(p);
    for(let j=0;j<4;j++){
      addSpark(r+vary()*.026,a+vary()*.112,y+vary()*(.018+r*.051),
        .0018+.0045*rng()**2,rng()>.74?1:0,j===0&&i%6===0?2:0);
    }
  }
  for(let i=0;i<460;i++){
    const a=rng()*TAU,y=rng();
    orbit.push(polar(radius(y)+.017+pow(rng(),2)*.155,a,y,.0017+.0048*pow(rng(),3),i%3,rng()));
  }
}
grow();
const solid=foliagePoints.concat(gems);
for(const point of gems)point.ball=true;
for(const point of solid)point.depthFactor=1/(2*radius(point.y)+.022);

function projectSolid(t,rotation,visibility){
  if(visibility<.008)return;
  const cs=cos(rotation),sn=sin(rotation);
  renderer.lights(false);
  for(const p of solid){
    p.depth=p.z*cs-p.x*sn;
    const view=1+p.depth*.102;
    p.u=(p.x*cs+p.z*sn)*view;
    p.v=p.y+p.depth*(.072+state.tilt);
  }
  solid.sort((a,b)=>a.depth-b.depth);
  for(const p of solid){
    const front=clamp(.5+p.depth*p.depthFactor);
    const d=p.sz*scale*(.9+front*.17);
    const x=p.u*scale, y=crownY+p.v*scale;
    if(p.ball){
      if(front<.31)continue;
      stamp(baubles[p.k],x,y,d,visibility*(.28+.72*front));
    }else{
      stamp(foliage[p.k],x,y,d,visibility*(.64+.35*front));
    }
  }
}
function ribbons(t,rotation,visibility,behind){
  if(visibility<.008)return;
  const cs=cos(rotation),sn=sin(rotation);
  renderer.lights(true);
  for(const p of garland){
    p.depth=p.z*cs-p.x*sn;
    p.u=(p.x*cs+p.z*sn)*(1+p.depth*.102)*scale;
    p.v=crownY+(p.y+p.depth*(.148+state.tilt))*scale;
    if(behind?p.depth>.006:p.depth<-.006)continue;
    p.flare=pow(.5+.5*cos(p.seed*18+t*.48),3)+.16*beat;
    const mask=behind?smooth(.006,-.006,p.depth):smooth(-.006,.006,p.depth);
    p.glow=mask*(.34+.66*smooth(-.083,.064,p.depth))*(.83+.17*p.flare);
  }
  for(let strand=-3;strand<=3;strand++){
    let lastX,lastY;
    for(const p of garland){
      if(behind?p.depth>.006:p.depth<-.006){lastX=undefined;continue}
      const swish=.48+.27*sin(44*p.seed+t*.30+strand*.76);
      const x=p.u+strand*(1.34+swish)*.0023*scale;
      const y=p.v+strand*(.58+swish)*.0037*scale;
      if(lastX!==undefined){
        const dx=x-lastX,dy=y-lastY,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
        const {flare,glow}=p;
        const opacity=visibility*glow*(strand===0?.94:.62);
        const centerX=(x+lastX)*.5,centerY=(y+lastY)*.5;
        stamp(strand%2?lights.threadHot:lights.thread,centerX,centerY,len+.72,opacity,scale*(strand===0?.0059:.003),angle);
        if(!strand)stamp(lights.threadHot,centerX,centerY,len+.9,visibility*glow*(.22+.32*flare),scale*.031,angle);
      }
      lastX=x;lastY=y;
    }
  }
}

// 每颗星只走自己灯带上的一小段。位置随场景时间连续变化，音符只改变亮度。
const ribbonStars=[[.18,.3],[.34,2.5],[.51,4.1],[.65,1.7],[.79,5.2],[.91,3.6]];
function ribbonStarPosition(home,phase,t){
  return (home+.009*sin(t*.37+phase))*(garland.length-1);
}
function ribbonStarlight(t,visibility){
  if(visibility<.01)return;
  for(const [home,phase] of ribbonStars){
    const index=ribbonStarPosition(home,phase,t);
    const a=garland[Math.floor(index)],b=garland[Math.floor(index)+1],fraction=index%1;
    const depth=mix(a.depth,b.depth,fraction);
    const alpha=visibility*smooth(-.008,.09,depth)*(.50+.13*sin(t*.71+phase)+.16*beat);
    const x=mix(a.u,b.u,fraction),y=mix(a.v,b.v,fraction);
    stamp(lights.lamp[1],x,y,scale*.115,alpha*.74);
    stamp(lights.spark,x,y,scale*.057,alpha);
  }
}

function crown(t,fade){
  if(fade<.01)return;
  const sparkle=.87+.1*sin(t*2.34)+beat*.64;
  const d=scale*(.119+.004*sin(2.2*t)+beat*.012);
  const y=topY;
  renderer.lights(true);
  stamp(lights.amber,0,y,d*4.6,fade*sparkle*.58);
  stamp(lights.amber,0,y,d*1.87,fade*.76);
  stamp(lights.lamp[0],0,y,d*5.8,fade*.62,d*.044);
  stamp(lights.lamp[0],0,y,d*.034,fade*.72,d*3.3);
  for(let k=0;k<23;k++){
    const a=TAU*k/23+.12*sin(t*.58);
    const len=d*(.48+.38*cos(65*k+sin(t))**4);
    stamp(trail,len*.5*cos(a),y+len*.5*sin(a),len,.46*fade,k%3===0?1.58:.85,a);
  }
  renderer.lights(false);
  stamp(starsGold,0,y,d,fade);
  renderer.lights(true);
  stamp(lights.spark,0,y,d*.61,fade*.52);
  for(let i=0;i<26;i++){
    const a=i*1.85+t*.1, r=d*(.45+.53*sin(i*2.1)**2);
    stamp(lights.dots[0],sin(a)*r,y+cos(a)*r,1.7+2.3*cos(i)**2,fade*(.6+.39*sin(t*2+i)));
  }
}

function heartbeat(t){
  return .017*sin(t*4.17)+.008*sin(t*8.34-.61)+.024*beat;
}
// 两道暖光沿心形的等弧长采样点前进；签名在相遇时才出现。
const outline=Array.from({length:251},(_,i)=>heartSlice(.5-.5*i/250));
function intertwine(t,age,heart){
  if(age<.8||age>5.31)return;
  const progress=smooth(.8,3.02,age);
  const end=progress*250;
  const opacity=smooth(.8,1.59,age)*smooth(4.77,3.92,age);
  const stretch=scale*(1.04+heartbeat(t)*heart);
  const center=crownY+scale*.438;
  renderer.lights(true);
  for(const side of [-1,1]){
    let x=0,y=0;
    for(let i=0;i<=end;i++){
      const [u,v]=outline[i];
      const ripple=sin(t*3-i*.086)*.012;
      const xx=side*u*stretch*(1+ripple), yy=center+v*stretch*(1+ripple);
      if(i){
        const dx=xx-x,dy=yy-y;
        const len=Math.hypot(dx,dy),dir=Math.atan2(dy,dx);
        const w=opacity*(.33+.59*exp((i-end)*.039));
        stamp(lights.threadHot,(x+xx)*.5,(y+yy)*.5,len+.65,w*.35,scale*.019,dir);
        stamp(lights.thread,(x+xx)*.5,(y+yy)*.5,len+.61,w,scale*.0037,dir);
        if(i%3===0){
          const s=.5+.5*sin(t*3+side*i*.89);
          stamp(lights.dots[1],x+6*cos(i),y+11*sin(i),1.3+2.2*s,w*s*1.6);
        }
      }
      x=xx;y=yy;
    }
    const focus=opacity*smooth(3.4,2.56,age);
    stamp(lights.lamp[side<0?2:0],x,y,.21*scale,.85*focus);
    stamp(lights.spark,x,y,.086*scale,focus);
  }
  const signed=smooth(1.89,2.65,age)*smooth(4.52,3.93,age);
  const w=scale*.535*(1+.08*(1-signed));
  renderer.lights(false);
  stamp(lights.signature,0,center+.025*scale,w,signed,w*320/768,-.049);
}
function particles(t,rotation,elapsed,heart,spread){
  const cs=cos(rotation),sn=sin(rotation);
  const beat=1+heart*heartbeat(t);
  const hue=heart>.36;
  const flashAngle=.19*sin(elapsed*1.74)*heart;
  const spin=spread*(elapsed>3?1:-1)*1.15;
  const cf=cos(flashAngle),sf=sin(flashAngle);
  renderer.lights(true);
  if(heart>0)stamp(lights.heart,0,crownY+scale*.5,scale*1.6,heart*.21,scale*1.23);
  for(let i=0;i<glitter.length;i++){
    const p=glitter[i];
    let z=p.z*cs-p.x*sn;
    const depth=.5+z*p.depthFactor;
    if(depth<=.34&&!spread&&!heart)continue;
    const front=smooth(.34,.76,depth);
    let y=p.y+z*((p.silk?.148:.072)+state.tilt),x=(p.x*cs+p.z*sn)*(1+.102*z);
    if(spread>0 || heart>0){
      const drift=spread*(.32+.68*p.seed);
      const theta=spin*(1+p.seed);
      const px=x;
      x=mix(x,p.hx*cf+p.hz*sf,heart)*beat;
      y=mix(y,(p.hy-.5)*beat+.5,heart);
      x+=drift*(p.ax*cos(theta)+p.az*sin(theta)+px*.45);
      y+=drift*(p.ay+sin(p.seed*44+t)*.099);
    }
    const twinkle=p.silk?.74+.26*sin(118*p.seed+t*(.55+.46*p.seed)):
      .56+.44*sin(118*p.seed+t*(1.48+2.86*p.seed));
    const alpha=mix((.11+.84*front),.72,clamp(heart+spread));
    const edges=heart>0?smooth(.008,.13,abs(x)):1;
    const intensity=alpha*(.36+.64*twinkle)*mix(p.brightness,.53+.32*edges,heart);
    if(intensity<.084)continue;
    x*=scale;y=crownY+y*scale;
    const sz=scale*p.sz*(.76+.23*twinkle)*(1-.2*heart);
    const col=hue?(p.k===3?0:p.k%3):p.k;
    const glow=col===0||p.silk?lights.amber:lights.lamp[col];
    if(p.force){
      const power=p.force===2?.74:.57;
      const burst=pow(twinkle,8);
      stamp(hue?lights.heart:glow,x,y,sz*(7.9+burst*2),power*intensity);
      stamp(hue?lights.heart:glow,x,y,sz*2.96,intensity*.74);
      if(p.seed>.802)stamp(lights.spark,x,y,sz*(2.25+burst*4.2),intensity*(.21+.56*burst));
      if(p.seed<.07)stamp(hue?lights.heart:glow,x,y,sz*18,intensity*.32);
    }else if(p.sz>.0044){
      stamp(hue?lights.heart:glow,x,y,sz*4,intensity*.36);
    }
    stamp(hue?lights.wishDots[col]:lights.dots[col],x,y,sz*(p.force?1.12:1.05),intensity*(p.force?1.35:1.08));
  }
  for(const p of orbit){
    const a=t*(.09+p.seed*.135)+rotation*.54;
    const x=(p.x*cos(a)+p.z*sin(a))*(1+spread*.38);
    const y=crownY+scale*(p.y+sin(t*.64+p.seed*35)*.037);
    const intensity=.4+.38*sin(394*p.seed+t*2.2);
    const r=scale*p.sz;
    stamp(lights.dots[p.k],x*scale,y,r,intensity);
    if(p.seed>.94)stamp(lights.spark,x*scale,y,r*7,intensity);
  }
}
function paint(position){
  listenBeat(position);
  const {time:t,angle:rotation}=state;
  const flight=t-magic.flying;
  const pullback=smooth(.05,2.1,flight)*smooth(7.9,5.7,flight);
  const restScale=scale;
  // 驯鹿靠近时镜头向后退，树底保持在冰面的同一点。
  scale*=1-.145*pullback;
  crownY=baseY-scale-19;
  topY=crownY-18;
  const elapsed=t-state.start;
  const heart=smooth(.53,1.97,elapsed)*smooth(5.56,4.07,elapsed);
  const spread=sin(Math.PI*smooth(0,1.86,elapsed))+.84*sin(Math.PI*smooth(4.14,5.93,elapsed));
  const body=smooth(.62,.03,elapsed)+smooth(5.26,5.99,elapsed);
  sky(t);
  snowflakes(t,false);
  pool(t,heart);
  fireworks(t);
  ribbons(t,rotation,body,true);
  projectSolid(t,rotation,body);
  ribbons(t,rotation,body,false);
  ribbonStarlight(t,body);
  particles(t,rotation,elapsed,heart,spread<.0001?0:spread);
  treeCharms(t,rotation,body);
  intertwine(t,elapsed,heart);
  crown(t,body);
  wishLights(t);
  sleigh(t,t-magic.flying);
  drawCompanions(t,heart,flight);
  snowflakes(t,true);
  bokeh(t,heart);
  pixieDust(t);
  drawTapLights();
  renderer.lights(false);
  stamp(lettering,0,captionY+18.5,W,1,275);
  renderer.flush();
  scale=restScale;
  crownY=baseY-scale-19;
  topY=crownY-18;
}
