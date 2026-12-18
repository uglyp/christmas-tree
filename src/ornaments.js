const charms=[];
const ornaments=[];
for(const [level,count,offset] of [[.185,3,.1],[.34,4,.8],[.5,5,.62],[.671,6,.17],[.837,7,.49]]){
  for(let index=0;index<count;index++){
    const angle=offset+TAU*index/count;
    const kind=[0,3,2,0,2,3,0][(index+count)%7];
    ornaments.push({level,angle,kind,reach:radius(level)*.985});
  }
}

function makeCharms(){
  const strip=$('charms');
  const side=strip.naturalHeight;
  for(let index=0;index<4;index++){
    const tile=surface(side);
    const context=tile.getContext('2d');
    context.drawImage(strip,index*side,0,side,side,0,0,side,side);
    if(index===1){
      context.textAlign='center';
      context.fillStyle='#fffadf';
      context.shadowBlur=10;
      context.shadowColor='#8f0c3f';
      context.font='bold 122px "STKaiti","KaiTi","Songti SC","SimSun",serif';
      context.fillText('轩',side/2,side*.72);
    }
    charms.push(tile);
  }
}

function treeCharms(time,rotation,visibility){
  if(visibility<.01)return;
  renderer.lights(false);
  for(const {level,reach,angle,kind} of ornaments){
    const facing=cos(angle+rotation);
    if(facing<.24)continue;
    const depth=reach*facing;
    const horizontal=reach*sin(angle+rotation)*(1+depth*.102);
    const vertical=level+depth*(.072+state.tilt);
    const gap=Math.hypot(horizontal,vertical-.501);
    const opacity=visibility*smooth(.24,.55,facing)*smooth(.099,.148,gap);
    const size=scale*(kind===3?.071:.104)*(.8+.2*facing);
    const sway=.13*sin(angle+time*1.36)+.065*sin(angle+rotation);
    stamp(charms[kind],horizontal*scale,crownY+vertical*scale,size,opacity,size,sway);
  }
  const middle=crownY+scale*.501;
  const size=scale*(.186+.005*beat);
  stamp(charms[1],0,middle,size,visibility,size,.032*sin(time*1.25));
  renderer.lights(true);
  stamp(lights.spark,-size*.297,middle-size*.062,size*.44,visibility*(.53+.46*sin(time*2.3)));
}

function hangLights(context){
  const compact=W<900;
  const reach=min(W*.33,740);
  const size=compact?min(.8,W/715):1;
  const strand=part=>compact?105+29*sin(part*3.8)-28*part:125+62*sin(part*3.68)-103*part**3;
  const light=(image,horizontal,vertical,diameter,opacity)=>{
    context.globalAlpha=opacity;
    context.drawImage(image,horizontal-diameter/2,vertical-diameter/2,diameter,diameter);
  };
  context.save();
  context.globalCompositeOperation='source-over';
  context.imageSmoothingQuality='high';
  for(const side of [-1,1]){
    context.save();
    context.translate(side*W/2,0);
    context.scale(-side,1);
    const wire=context.createLinearGradient(0,0,reach,0);
    wire.addColorStop(0,colors.gold+'9f');
    wire.addColorStop(.69,colors.gold+'9f');
    wire.addColorStop(1,colors.gold+'00');
    context.strokeStyle=wire;
    context.lineWidth=1.15;
    const count=Math.ceil(reach/(size*18));
    for(let layer=0;layer<2;layer++){
      context.beginPath();
      for(let index=0;index<=count;index++){
        const part=index/count;
        const horizontal=reach*part;
        const vertical=strand(part)-layer*(22+18*cos(5*part))*size;
        context.lineTo(horizontal,vertical);
        const opacity=smooth(.99,.68,part)*(layer?.57:.9);
        light(dot,horizontal,vertical,(layer?3:4)*size,opacity);
        if(layer||index%2)continue;
        light(lights.lamp[0],horizontal,vertical,42*size,opacity*.92);
        light(lights.dots[1],horizontal,vertical,9*size,opacity);
        if(index%6===0)light(lights.spark,horizontal,vertical,25*size,opacity);
      }
      context.globalAlpha=layer?.45:.87;
      context.stroke();
    }
    const pendants=compact?[[.25,122,46],[.6,77,34]]:[[.16,70,37],[.438,127,60],[.72,62,33]];
    for(const [part,length,diameter] of pendants){
      const horizontal=reach*part;
      const start=strand(part);
      const bottom=start+size*length;
      context.beginPath();
      context.moveTo(horizontal,start);
      context.lineTo(horizontal,bottom);
      context.globalAlpha=.95;
      context.stroke();
      for(let level=start;level<bottom-14*size;level+=14*size){
        light(lights.dots[1],horizontal,level,5*size,.93);
      }
      const large=diameter>40;
      const width=size*diameter;
      light(lights.lamp[large?0:2],horizontal,bottom,width*2.95,.7);
      light(large?charms[3]:starsGold,horizontal,bottom,width,1);
      if(large)light(charms[0],horizontal,bottom-width*.48,width*.89,1);
      light(lights.spark,horizontal+width*.18,bottom-width*.11,width*.57,.9);
    }
    context.restore();
  }
  context.restore();
}
