// 画面以千分之一屏高为一个单位，横坐标原点位于正中。
const $ = id => document.getElementById(id);
const canvas = $('scene');
const renderer=createRenderer(canvas);
const stamp=renderer.stamp;
const TAU = 2*Math.PI;
const {sin,cos,pow,sqrt,abs,min,max,exp} = Math;
const clamp = v => max(0,min(1,v));
const mix = (a,b,t) => a+(b-a)*t;
function smooth(a,b,t){
  const p = clamp((t-a)/(b-a));
  return p*p*(3-2*p);
}
function randomSequence(seed){
  return () => {
    seed = Math.imul(1664525, seed)+1013904223|0;
    return (seed>>>0)/4294967296;
  };
}
function surface(w,h=w){
  const el = document.createElement('canvas');
  el.width = Math.ceil(w);
  el.height = Math.ceil(h);
  return el;
}
function sprite(size,draw){
  const el = surface(size);
  const g = el.getContext('2d');
  g.translate(size/2,size/2);
  g.scale(size/2,size/2);
  draw(g);
  return el;
}
function gradient(g,r,stops){
  const col = g.createRadialGradient(0,0,0,0,0,r);
  for(const [t,color] of stops) col.addColorStop(t,color);
  g.fillStyle = col;
  g.fillRect(-r,-r,2*r,2*r);
}
function halo(color){
  return sprite(160,g=>gradient(g,1,[[0,color],[.065,color+'e0'],[.18,color+'83'],[.39,color+'3d'],[.63,color+'17'],[1,color+'00']]));
}
function starSprite(color){
  return sprite(144,g=>{
    gradient(g,1,[[0,'#fff8e5'],[.03,color+'ee'],[.19,color+'47'],[.58,color+'0b'],[1,color+'00']]);
    g.fillStyle='#fffcf2';
    g.beginPath();
    for(let i=0;i<4;i++) {
      g.lineTo(0,-1);
      g.quadraticCurveTo(.035,-.043,1,0);
      g.rotate(TAU/4);
    }
    g.fill();
  });
}
const palettes = [
  {gold:'#ffe1a2', flame:'#ff891b', ice:'#91ecff', fog:'#15bfae', sky:'#58c9ff', cast:'none',
    leaf:['#031f23','#06463e','#0b705c','#3b9b87','#acdfbf'], light:['#ffae37','#fff1c4','#ffdd9d','#84eac7'],
    ornaments:['#edac38','#c72338','#fbe5ae'], heart:'#ff5f56'},
  {gold:'#ffe6d2',flame:'#ff8798', ice:'#ffd2f9',fog:'#ed639e',sky:'#ad93ff',cast:'hue-rotate(37deg) saturate(1.18)',
    leaf:['#331635','#6a224d','#ac446e','#e98a9d','#ffe6e8'],light:['#ff96ac','#ffedcd','#ffcb9c','#eca4d3'],
    ornaments:['#ffb895','#db3259','#ed9abc'],heart:'#ff88b6'},
  {gold:'#ddf7ff',flame:'#55b2ff',ice:'#c3f3ff',fog:'#338aff',sky:'#9a9dff',cast:'hue-rotate(12deg) saturate(1.35)',
    leaf:['#112963','#205299','#468dd2','#76c5f0','#c0edff'],light:['#61ceff','#f2fbff','#e7dcff','#aefafa'],
    ornaments:['#5d9fff','#d6f2ff','#9f93ff'],heart:'#a4bcff'}
];
const pictures = landscape.map(src=>{const im = new Image(); im.src=src; return im;});
const whiteGlow=halo('#d7ebff'),snowStar=starSprite('#acdfff');
const dot=sprite(24,g=>gradient(g,1,[[0,'#fff'],[.46,'#f8feff'],[.82,'#e2f2ff88'],[1,'#d8eaff00']]));
const trail=surface(256,8);
{
  const g=trail.getContext('2d');
  const fill=g.createLinearGradient(0,0,256,0);
  fill.addColorStop(0,'#fff4d8');
  fill.addColorStop(1,'#dbefff00');
  g.fillStyle=fill;g.beginPath();g.moveTo(0,1);g.lineTo(256,4);g.lineTo(0,7);g.fill();
}
function silk(color){
  const image=surface(32,32);
  const g=image.getContext('2d');
  const col=g.createLinearGradient(0,0,0,32);
  col.addColorStop(0,color+'00');
  col.addColorStop(.5,color);
  col.addColorStop(1,color+'00');
  g.fillStyle=col;g.fillRect(0,0,32,32);
  return image;
}
const nightSky=surface(2),aurora=surface(2),lettering=surface(2);
// 收到的贺卡使用随文件保存的祝福和配色，不影响收件人自己的设置。
const cardData=document.documentElement.dataset;
const preferences = {
  read(key){
    if(cardData.text)return cardData[key];
    try{return localStorage.getItem('noel:'+key)}catch{return null}
  },
  set(key,value){
    if(cardData.text){cardData[key]=value;return}
    try{localStorage.setItem('noel:'+key,value)}catch{}
  }
};
const defaultText = '想和你一起，看每一年的初雪';
const savedText=preferences.read('text');
const useSavedText=cardData.text||preferences.read('custom');
const state = {
  theme:Number(preferences.read('theme')??1), text:useSavedText&&savedText?savedText:defaultText,
  time:0, angle:0, speed:0, tilt:0, drag:null, paused:matchMedia('(prefers-reduced-motion: reduce)').matches,
  start:-100, active:false, recording:false
};
let W,H=1000,unit,scale,topY,baseY,crownY,captionY,poemY,narrow,colors,lights;
let stageWidth,stageHeight;
function scenePoint(clientX,clientY){
  const bounds=canvas.getBoundingClientRect();
  return {x:((clientX-bounds.left)/bounds.width-.5)*W,y:(clientY-bounds.top)/bounds.height*H};
}
const random=randomSequence(231225);
const stars=Array.from({length:640},()=>[random(),random(),random(),random()*TAU]);
const snow=Array.from({length:450},()=>[random(),random(),random()**2,random()*TAU,random()]);
const dust=Array.from({length:1450},()=>[random(),random(),random(),random()*TAU]);
function makeSky(){
  nightSky.width = canvas.width;
  nightSky.height = canvas.height;
  const g=nightSky.getContext('2d');
  g.scale(unit,unit);
  g.filter=colors.cast;
  g.drawImage(pictures[W<1110?1:0],0,0,W,H);
  g.filter='none';
  g.translate(W/2,0);
  g.globalCompositeOperation='lighter';
  const bloom=(image,x,y,w,h,opacity)=>{
    g.globalAlpha=opacity;
    g.drawImage(image,x-w/2,y-h/2,w,h);
  };
  bloom(lights.mist,0,424,scale*1.85,scale*1.65,.19);
  bloom(lights.blue,0,618,W*1.5,290,.085);
  bloom(lights.amber,0,baseY-40,scale*1.04,265,.105);
  if(state.theme===1){
    bloom(lights.mist,-.092*W,519,1.13*W,526,.32);
    bloom(lights.lamp[2],.18*W,597,.79*W,155,.14);
    bloom(lights.mist,.22*W,616,1.09*W,460,.28);
    bloom(lights.blue,-.24*W,262,1.3*W,590,.12);
  }
  hangLights(g);
  // 把极光绘成有褶皱的半透明光幕，逐帧做缓慢的横向飘移。
  aurora.width=Math.ceil(W*1.32);
  aurora.height=700;
  const a=aurora.getContext('2d');
  for(let x=0;x<aurora.width;x++){
    const p=x/aurora.width;
    const y=233+sin(p*7.6+.3)*75+sin(p*17-1.5)*50+sin(p*33)*11;
    const gain=.47+.22*sin(39*p)+.105*sin(173*p)+.092*sin(247*p)+.04*sin(631*p)+.04*random();
    const spread=250+76*cos(15*p)+12*sin(101*p);
    const col=a.createLinearGradient(x,y-spread,x,y+116);
    col.addColorStop(0,colors.sky+'00');
    col.addColorStop(.42,colors.sky+'55');
    col.addColorStop(.65,colors.fog+'ad');
    col.addColorStop(.74,colors.fog+'b1');
    col.addColorStop(.8,colors.fog+'52');
    col.addColorStop(1,colors.fog+'00');
    a.fillStyle=col;
    a.globalAlpha=gain;
    a.fillRect(x,0,1,680);
  }
}
function sky(t){
  renderer.lights(false);
  stamp(nightSky,0,500,W,1,1000);
  renderer.lights(true);
  stamp(aurora,W*.035*sin(.067*t),319+16*sin(.22*t),W*1.36+186,.32+.056*sin(t*.33),700,0,-.22+.054*sin(t*.1));
  stamp(aurora,-.052*W*cos(.081*t),413,1.46*W,.105,420);
  const count=min(stars.length,Math.round(W*.34));
  for(let i=0;i<count;i++){
    const [u,v,k,p]=stars[i],x=(u-.5)*W,y=610*v;
    const b=(.59+.35*sin(t*(.68+k)+p))*(1-smooth(360,590,y));
    stamp(dot,x,y,1.2+2.5*k**3,b);
    if(k>.94)stamp(snowStar,x,y,10+13*sin(t+p)**4,b*.95);
  }
  // 流星尾迹由同一条路径上的历史位置构成。
  for(let i=0;i<2;i++){
    const t0=(t+2.4+i*6.5)%15;
    if(t0>1.54)continue;
    const x=W*(i?.03:.455)-t0*min(340,W*.27),y=38+i*114+t0*123;
    const dx=min(160,W*.125),dy=-59,alpha=smooth(0,.36,t0)*smooth(1.54,.81,t0);
    stamp(trail,x+dx/2,y+dy/2,Math.hypot(dx,dy),alpha*.91,2.25,Math.atan2(dy,dx));
    stamp(lights.spark,x,y,21,alpha);
  }
}

function snowflakes(t,front){
  const count=min(snow.length,Math.round(135+W*.166));
  for(let i=0;i<count;i++){
    const [u,v,k,p,j]=snow[i];
    if((k>.66)!==front)continue;
    const x=(u-.5)*(W+110)+sin(p+t*(.29+.21*j))*(9+26*k)+19*sin(.34*t);
    const y=((v*1100+t*(12+51*k))%1100)-50;
    const intensity=(.39+.37*j+.15*sin(p+t))*(1-.67*smooth(665,870,y));
    const size=1.55+5.5*k;
    if(k>.925)stamp(whiteGlow,x,y,size*4.1,intensity*.62);
    else{
      stamp(dot,x,y,size,intensity);
      if(k>.68)stamp(whiteGlow,x,y,size*2.75,intensity*.24);
    }
  }
}
// 离焦的雪花沿画面边缘经过，中央留给树和祝福。
function bokeh(t,heart){
  renderer.lights(true);
  for(let i=0;i<min(94,25+W*.054);i++){
    const [u,v,k,p,j]=snow[i];
    const y=((v*1180+t*(18+24*j))%1180)-90;
    const side=i%2?-1:1;
    const x=side*W*(.19+.34*u)+27*sin(p+.41*t);
    const power=(.08+.14*k+.06*heart)*(.58+.42*cos(1.41*t+p));
    const size=(14+64*k)*(.89+.25*j);
    stamp(lights.lens[i%3],x,y,size,power);
    if(j>.62)stamp(lights.lamp[i%3],x,y,size*2,power*.5);
  }
}
function pool(t,pulse){
  const w=scale*.62;
  renderer.lights(true);
  stamp(lights.mist,0,baseY,2.2*w,.32,scale*.29);
  stamp(lights.amber,0,baseY,1.58*w,.38+ .11*pulse,scale*.146);
  for(let i=0;i<dust.length;i++){
    const [a,b,d,p]=dust[i];
    const phi=p+t*(.06+.085*d);
    const flare=.55+.42*sin(p*8+t*(1+d));
    if(i<470){
      const r=pow(b,1.6),x=(a-.5)*w*(1.43-r)*1.24;
      const y=baseY+scale*(.035+r*.32);
      const shimmer=sin(10*r-p+2*t)*2;
      stamp(d>.4?lights.amber:lights.blue,x+shimmer,y,4+d*34,flare*(1-r)*.28,1+d*2.6);
    }else{
      const r=(.42+.49*b**2+.2*d)*w;
      const x=r*cos(phi),y=baseY+sin(phi)*r*.108+(a-.5)*45*b;
      stamp(d>.74?lights.dots[0]:lights.dots[1],x,y,1.1+3.6*a**3,flare*(1-.69*b));
      if(a>.972)stamp(lights.spark,x,y,22*flare,.68*flare);
    }
  }
  for(let i=0;i<6;i++){
    const a=.192*t*(i%2?1:-1)+i*2.87;
    const r=w*(.62+i*.065+sin(i+t*.68)*.012);
    for(let j=0;j<128;j++){
      const t0=a+(2.4+i*.31)*j/128;
      const x=r*cos(t0),y=baseY+.108*r*sin(t0);
      const dx=-r*sin(t0),dy=.108*r*cos(t0);
      const length=Math.hypot(dx,dy)*(2.4+i*.31)/128;
      stamp(lights.thread,x,y,length+.78,.42*sin(j*Math.PI/128),1.42,Math.atan2(dy,dx));
    }
  }
}
function dedication(){
  const el=surface(768,320),g=el.getContext('2d');
  g.textAlign='center';
  g.font='186px Christmas, cursive';
  g.shadowColor=colors.heart;
  g.shadowBlur=24;
  const ink=g.createLinearGradient(0,70,0,260);
  ink.addColorStop(0,'#fffefa');
  ink.addColorStop(.69,colors.gold);
  ink.addColorStop(1,colors.flame);
  g.fillStyle=ink;
  g.fillText('For you',384,211,660);
  return el;
}
function makeTitle(){
  lettering.width=canvas.width;
  lettering.height=Math.ceil(unit*275);
  const g=lettering.getContext('2d');
  g.scale(unit,unit);
  g.translate(W/2,0);
  g.textAlign='center';
  g.textBaseline='alphabetic';
  const fontSize=min(94,W*.146);
  g.font=fontSize+'px Christmas, cursive';
  g.wordSpacing=fontSize*.125+'px';
  const title='Merry Christmas';
  const extent=g.measureText(title);
  const pos=119+(extent.actualBoundingBoxAscent-extent.actualBoundingBoxDescent)*.5;
  const color=g.createLinearGradient(0,69,0,174);
  color.addColorStop(0,'#ffffef');
  color.addColorStop(.53,colors.gold);
  color.addColorStop(1,colors.flame);
  g.fillStyle=color;
  g.shadowColor=colors.flame+'88';
  g.shadowBlur=15*unit;
  const maxWidth=min(W*.742,635);
  g.fillText(title,0,pos,maxWidth);
  g.shadowBlur=0;
  const half=min(maxWidth,extent.width)*.5;
  for(const s of [-1,1]){
    g.drawImage(lights.spark,s*(half+fontSize*.32)-16,112,32,32);
    g.drawImage(lights.spark,s*(half+fontSize*.51)-7,103,14,14);
  }
  g.wordSpacing='0px';
  const font=min(20,max(16,W*.033,12100/stageHeight));
  const characters=Array.from(state.text);
  const spaced=characters.length<19;
  g.font='400 '+font+'px "Songti SC","STSong","Noto Serif CJK SC","PingFang SC",serif';
  if('letterSpacing' in g) g.letterSpacing=(spaced?font*.26:font*.08)+'px';
  const width=min(W*.75,620);
  let lines=[state.text];
  if(g.measureText(state.text).width>width*1.23){
    const halfway=Math.ceil(characters.length/2);
    const split=characters.findIndex((char,index)=>abs(index-halfway)<=2&&/[，。！、？\s,.!]/.test(char));
    const stop=split<0?halfway:split+1;
    lines=[characters.slice(0,stop).join('').trim(),characters.slice(stop).join('').trim()];
  }
  const sw=min(width,max(...lines.map(line=>g.measureText(line).width)));
  const sy=poemY-captionY+119;
  g.fillStyle='#ffeccc';
  lines.forEach((line,index)=>{
    g.fillText(line,0,sy+font*(.38+(index-(lines.length-1)*.5)*1.4),width);
  });
  for(const s of [-1,1]){
    const x=s*(sw*.5+19);
    const len=min(W*.1,76);
    const line=g.createLinearGradient(x,sy,x+len*s,sy);
    line.addColorStop(0,colors.gold+'aa');line.addColorStop(1,colors.gold+'00');
    g.fillStyle=line;
    g.fillRect(x,sy,s*len,.85);
    g.save();g.translate(x,sy);g.rotate(Math.PI/4);g.fillStyle=colors.gold;
    g.fillRect(-2,-2,4,4);g.restore();
  }
}
function resize(){
  const {width:w,height:h}=canvas.getBoundingClientRect();
  if(!w||!h)return;
  stageWidth=w;
  stageHeight=h;
  const density=min(2.5,devicePixelRatio||1,sqrt(4700000/(w*h)));
  canvas.width=Math.round(w*density);
  canvas.height=Math.round(h*density);
  unit=canvas.height/H;
  W=canvas.width/unit;

  narrow=w<=510 && h>420;
  const extra=smooth(960,500,W);
  const bottomMargin=narrow?19+smooth(760,570,h)*27:0;
  baseY=689-bottomMargin-.38*max(0,512-W*.935);
  const headroom=narrow?max(102,87000/h):95;
  scale=min(544,W*.935,baseY-37-headroom);
  crownY=baseY-scale-19;
  topY=crownY-18;
  captionY=baseY+113+24*extra;
  poemY=captionY+min(86,max(65,W*.12));
  makeSky();
  makeTitle();
  renderer.resize([nightSky,aurora,lettering]);
}
function setTheme(index){
  state.theme=palettes[index]?index:0;
  colors=palettes[state.theme];
  document.documentElement.style.setProperty('--gold',colors.gold);
  lights={signature:dedication(),thread:silk(colors.gold),threadHot:silk(colors.flame),mist:halo(colors.fog),blue:halo(colors.sky),amber:halo(colors.flame),
    spark:starSprite(colors.gold),heart:halo(colors.heart),
    lens:[colors.flame,colors.gold,colors.ice].map(c=>sprite(96,g=>
      gradient(g,1,[[0,c+'7a'],[.44,c+'94'],[.61,c+'a4'],[.78,c+'2b'],[1,c+'00']]))),
    dots:colors.light.map(color=>sprite(24,g=>gradient(g,1,[[0,'#fff'],[.36,color],[.71,color+'de'],[1,color+'00']]))),
    wishDots:[colors.heart,colors.gold,colors.flame].map(color=>sprite(24,g=>gradient(g,1,[[0,'#fff3ec'],[.19,color],[.68,color+'ee'],[1,color+'00']]))),
    lamp:colors.light.map(halo)};
  makeTreeSprites();
  Object.assign(lights,makeMagicSprites(),makeEffectSprites());
  renderer.setSprites([whiteGlow,snowStar,dot,trail,...Object.values(lights).flat(),...foliage,...baubles,starsGold,...charms,...companionArt.parts]);
  document.querySelectorAll('.swatch').forEach((button,i)=>{
    button.setAttribute('aria-pressed',i===state.theme);
    if(i===state.theme)$('palette').textContent=button.getAttribute('aria-label');
  });
  resize();
}
