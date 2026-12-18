const companionArt=makeCompanionArt();

function figureFrame(horizontal,vertical,size,angle=0){
  return {horizontal,vertical,size,angle,dx:size*cos(angle),dy:size*sin(angle)};
}
function joint(parent,horizontal,vertical,angle=0,size=1){
  return figureFrame(parent.horizontal+horizontal*parent.dx-vertical*parent.dy,
    parent.vertical+horizontal*parent.dy+vertical*parent.dx,parent.size*size,parent.angle+angle);
}
function figurePainter(blit){
  return (part,frame,stretchY=1)=>{
    const vertical=part.cy*stretchY;
    blit(part.image,frame.horizontal+part.cx*frame.dx-vertical*frame.dy,frame.vertical+part.cx*frame.dy+vertical*frame.dx,
      part.width*frame.size,part.height*frame.size*stretchY,frame.angle);
  };
}

function blinkAt(time,period){
  const phase=time%period;
  return 1-.88*smooth(.14,0,abs(phase-.18));
}
function ribbonTug(time){
  const phase=time%4.7;
  return smooth(.55,1.24,phase)*smooth(2.36,1.62,phase);
}
function drawKitty(draw,ground,time,look,greet=0){
  const art=companionArt.kitty;
  const tug=ribbonTug(time);
  const breath=sin(time*2.05);
  const torso=joint(ground,0,-8+breath*.65,.032+.06*tug-.065*look);
  draw(art.foot,joint(ground,-11,-6,-.13));
  draw(art.foot,joint(ground,12,-5,.09));
  draw(art.arm,joint(torso,-15,-34,.26+.20*tug));
  draw(art.dress,torso);
  const head=joint(torso,0,-35+1.8*tug,.035+.11*tug+.085*greet-.19*look);
  draw(art.head,head);
  draw(art.eyes,joint(head,2+.9*greet,-22-look*1.5),blinkAt(time+1,4.2));
  draw(art.bow,joint(head,22,-51,.32+.055*sin(time*3.1)*tug,.82));

  const box=joint(ground,38,-1);
  draw(art.parcel,box);
  draw(art.knot,joint(box,1,-28-2*tug,-.12-.24*tug,.92));
  draw(art.arm,joint(torso,15,-30,-1.08-.52*tug+.08*breath));
}

const hopLegDuration=4.6;
function rabbitStep(time){
  const leg=Math.floor(time/hopLegDuration);
  const age=time-leg*hopLegDuration;
  const direction=leg%2?-1:1;
  const first=clamp((age-.54)/.76);
  const second=clamp((age-1.59)/.72);
  const travel=(smooth(0,1,first)+smooth(0,1,second))/2;
  const crouchAt=start=>smooth(start-.26,start-.05,age)*smooth(start+.12,start-.05,age);
  const afterLanding=end=>smooth(end-.08,end+.10,age)*smooth(end+.32,end+.10,age);
  return {
    position:direction>0?travel:1-travel,
    facing:direction*(1-2*smooth(3.7,4.55,age)),
    height:4*(18*first*(1-first)+13*second*(1-second)),
    swing:sin(TAU*first)+.82*sin(TAU*second),
    crouch:crouchAt(.54)+crouchAt(1.59)+afterLanding(1.30)+afterLanding(2.31)
  };
}
function drawBunny(draw,ground,time,look,step){
  const art=companionArt.bunny;
  const breath=sin(time*2.45+.4);
  const body=joint(ground,step.facing*step.height*.07,-6-step.height+2.7*step.crouch,
    step.facing*(step.swing*.075+.018));
  draw(art.body,body);
  const footY=-5-step.height;
  draw(art.foot,joint(ground,14-step.swing*3,footY,-.37-step.swing*.32));
  draw(art.foot,joint(ground,-13+step.swing*2,footY+.5,.44+step.swing*.38));
  const peek=(1+sin(time*1.7))/2;
  const head=joint(body,1.3*step.facing,-33+breath*.6,-.07*peek+.06*step.facing+.11*look);
  const droop=.16*step.swing*step.facing;
  draw(art.farEar,joint(head,19,-39,-.16+droop+.035*sin(time*2.4)));
  draw(art.head,head);
  draw(art.eyes,joint(head,step.facing*1.7,-24-look),blinkAt(time+.49,3.85));
  draw(art.nearEar,joint(head,-22,-39,.20+droop-.05*sin(time*2.4-.5)));
  const lift=4*peek+4*look+2*step.swing;
  draw(art.letter,joint(body,-.4,-24-lift,-.12+.09*step.swing,1.13));
  draw(art.paw,joint(body,-17,-12-lift,.19+.06*peek));
  draw(art.paw,joint(body,17,-12-lift,-.19-.05*peek));
}

function drawMelody(draw,ground,time,look,spin,greet=0){
  const art=companionArt.melody;
  const breeze=(1+sin(time*1.72-.72))/2;
  const lift=breeze*.67+.55*look+.28*greet;
  const body=joint(ground,0,-8-.9*breeze,-.025-.035*breeze);
  draw(art.shoe,joint(ground,-11,-6,-.13));
  draw(art.shoe,joint(ground,11,-6.5,.12));
  draw(art.paw,joint(body,13,-31,-.30-.13*breeze));
  draw(art.dress,body);
  const head=joint(body,0,-35,-.05-.048*breeze+.11*look-.07*greet);
  const flutter=.065*sin(time*2.9);
  draw(art.farEar,joint(head,29,-44,-.09-flutter-.13*lift));
  draw(art.nearEar,joint(head,-29,-43,-.12+flutter+.08*lift));
  draw(art.hood,head);
  draw(art.eyes,joint(head,-2,-17.8-look),blinkAt(time+2.8,4.55));
  draw(art.bow,joint(head,-3,-52,-.09+.045*breeze,.96));

  const arm=joint(body,-14,-29,.81+.69*lift);
  const palm=joint(arm,0,15);
  const handle=figureFrame(palm.horizontal,palm.vertical,palm.size,-.23+.14*lift);
  const hub=joint(handle,-37,-27);
  draw(art.stick,handle);
  draw(art.paw,arm);
  draw(art.wheel,joint(hub,0,0,spin,.9));
  return hub;
}

function drawPortrait(id){
  const portrait=$('portrait');
  portrait.width=460;
  portrait.height=380;
  const brush=portrait.getContext('2d');
  brush.imageSmoothingQuality='high';
  const draw=figurePainter((image,horizontal,vertical,width,height,angle)=>{
    brush.save();
    brush.translate(horizontal,vertical);
    brush.rotate(angle);
    brush.drawImage(image,-width/2,-height/2,width,height);
    brush.restore();
  });
  if(id==='kitty')drawKitty(draw,figureFrame(210,356,2.94),1.4,0);
  if(id==='bunny')drawBunny(draw,figureFrame(230,338,3.38),3.4,0,rabbitStep(3.4));
  if(id==='melody')drawMelody(draw,figureFrame(282,339,2.65),1,.15,.36);
}

function figureOnIce(id,ground){
  const parts=[];
  const draw=figurePainter((image,horizontal,vertical,width,height,angle)=>{
    parts.push({image,horizontal,vertical,width,height,angle,sine:sin(angle),cosine:cos(angle)});
  });
  return {id,ground,parts,draw};
}

function reflectFigure({ground,parts}){
  const depth=.23;
  for(const {image,horizontal,vertical,width,height,sine,cosine} of parts){
    const distance=ground.vertical-vertical;
    const length=Math.hypot(cosine,depth*sine);
    const angle=Math.atan2(-depth*sine,cosine);
    const shear=(1-depth*depth)*sine*cosine/depth;
    const ink=mix(.21,.035,smooth(2,99,distance/ground.size));
    stamp(image,horizontal,ground.vertical+ground.size+distance*depth,width*length,ink,
      -height*depth/length,angle,shear);
  }
}

function paintFigure({id,parts}){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const {image,horizontal,vertical,width,height,angle,sine,cosine} of parts){
    stamp(image,horizontal,vertical,width,1,height,angle);
    const halfWidth=(abs(cosine)*width+abs(sine)*height)/2;
    const halfHeight=(abs(sine)*width+abs(cosine)*height)/2;
    left=min(left,horizontal-halfWidth);right=max(right,horizontal+halfWidth);
    top=min(top,vertical-halfHeight);bottom=max(bottom,vertical+halfHeight);
  }
  placeLetterButton(id,left,top,right,bottom);
}

function drawCompanions(time,wish,flight){
  const look=max(wish,.8*smooth(.6,2.1,flight)*smooth(7.6,5.8,flight));
  const compact=smooth(1.42,1.08,W/scale);
  const size=scale*(1-.105*compact);
  const kittyX=-min(scale*.50,W/2-scale*.145);
  const melodyX=min(scale*.48,W/2-scale*.155);
  const kitty=figureFrame(kittyX,baseY+.025*scale,size*.00228);
  const melody=figureFrame(melodyX,baseY-.009*scale,size*.00222);
  const step=rabbitStep(time);
  const start=mix(-.15,-.095,compact),end=mix(.104,.052,compact);
  const bunnyX=scale*mix(start,end,step.position);
  const iceDepth=scale*mix(.094,.110,step.position)+(captionY-baseY-113)*.37;
  const front=min(baseY+iceDepth,captionY-62);
  const bunny=figureFrame(bunnyX,front,size*.00230);
  const shadow=companionArt.shadow.image;

  const left=figureOnIce('kitty',kitty);
  const right=figureOnIce('melody',melody);
  const foreground=figureOnIce('bunny',bunny);
  const spin=2.9*time-1.15*cos(time*1.72-.72)+TAU*smooth(.25,4.85,time-state.start);
  const hub=drawMelody(right.draw,melody,time,look,spin,smooth(.62,1,step.position));
  drawKitty(left.draw,kitty,time,look,smooth(.37,0,step.position));
  drawBunny(foreground.draw,bunny,time,look,step);
  const figures=[right,left,foreground];
  renderer.lights(false);
  figures.forEach(reflectFigure);
  renderer.lights(true);
  for(const {ground} of figures){
    stamp(lights.lamp[1],ground.horizontal,ground.vertical,ground.size*116,.25,ground.size*19);
    stamp(lights.lamp[2],ground.horizontal+10*ground.size,ground.vertical+6*ground.size,ground.size*74,.32,ground.size*2.8);
  }
  renderer.lights(false);
  stamp(shadow,melody.horizontal,melody.vertical,melody.size*73,.84,melody.size*11);
  stamp(shadow,kitty.horizontal+16*kitty.size,kitty.vertical,kitty.size*112,.88,kitty.size*13);
  stamp(shadow,bunny.horizontal,bunny.vertical+1,bunny.size*(67-step.height*.47),
    .91-step.height*.018,bunny.size*(14-step.height*.18));

  figures.forEach(paintFigure);
  renderer.lights(true);
  stamp(lights.lamp[1],hub.horizontal,hub.vertical,melody.size*34,.18+.20*look);
  stamp(lights.spark,hub.horizontal,hub.vertical,melody.size*10,.55+.30*look);
}
