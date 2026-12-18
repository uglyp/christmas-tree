function makeCompanionArt(){
  const density=3;
  const parts=[];
  const ivory='#fffaec', ink='#49323e', furLine='#997d77', roseLine='#924b62';
  const grain=surface(96);
  const grainContext=grain.getContext('2d');
  const pencil=randomSequence(241224);
  for(let fleck=0;fleck<1700;fleck++){
    grainContext.fillStyle=fleck%3?'rgba(98,66,72,.054)':'rgba(255,255,245,.18)';
    grainContext.fillRect(pencil()*96,pencil()*96,.7+pencil()*1.7,1+pencil()*1.9);
  }
  function cut(left,top,width,height,draw){
    const image=surface(width*density,height*density);
    const brush=image.getContext('2d');
    brush.scale(density,density);
    brush.translate(-left,-top);
    brush.lineCap='round';
    brush.lineJoin='round';
    draw(brush);
    brush.setTransform(1,0,0,1,0,0);
    brush.globalCompositeOperation='source-atop';
    brush.fillStyle=brush.createPattern(grain,'repeat');
    brush.fillRect(0,0,image.width,image.height);
    parts.push(image);
    return {image,width,height,cx:left+width/2,cy:top+height/2};
  }
  function shape(brush,outline,fill,stroke,width=1.45){
    const path=new Path2D(outline);
    if(fill){brush.fillStyle=fill;brush.fill(path)}
    if(stroke){brush.strokeStyle=stroke;brush.lineWidth=width;brush.stroke(path)}
  }
  function line(brush,outline,stroke,width=1){
    shape(brush,outline,null,stroke,width);
  }
  function oval(brush,horizontal,vertical,rx,ry,fill,angle=0){
    brush.beginPath();
    brush.ellipse(horizontal,vertical,rx,ry,angle,0,TAU);
    brush.fillStyle=fill;
    brush.fill();
  }
  function wash(brush,horizontal,vertical,radius,light,middle,edge){
    const paint=brush.createRadialGradient(horizontal,vertical,0,horizontal,vertical,radius);
    paint.addColorStop(0,light);
    paint.addColorStop(.67,middle);
    paint.addColorStop(1,edge);
    return paint;
  }
  const cream=(brush,horizontal,vertical,radius)=>wash(brush,horizontal,vertical,radius,'#fffdf2','#f3e5d2','#c8b7bb');
  const plush=(brush,horizontal,vertical,radius)=>wash(brush,horizontal,vertical,radius,'#fff9e9','#eddfc9','#c5b2ae');
  const pink=(brush,horizontal,vertical,radius)=>wash(brush,horizontal,vertical,radius,'#ffc2ca','#f096a8','#c36a89');
  const silk=(brush,horizontal,vertical,radius)=>wash(brush,horizontal,vertical,radius,'#ffcfce','#f78e9f','#cd5d7d');

  function eyes(distance,rx,ry,color,shine,slant=0){
    const width=Math.ceil(distance+rx+2)*2;
    const height=Math.ceil(ry+abs(slant)+2)*2;
    return cut(-width/2,-height/2,width,height,brush=>{
      for(const side of [-1,1]){
        const horizontal=side*distance,vertical=side*slant;
        oval(brush,horizontal,vertical,rx,ry,color);
        if(shine){
          oval(brush,horizontal-rx*.28,vertical-ry*.36,rx*.29,rx*.33,'#fff8e8');
          oval(brush,horizontal+rx*.39,vertical+ry*.46,rx*.14,rx*.12,'#cfaa99');
        }
      }
    });
  }
  function bow(white){
    const edge=white?'#bf899b':'#9b4862';
    return cut(-25,-16,50,35,brush=>{
      if(white){
        shape(brush,'M-2 1 Q-8 11 -17 13 L-12 17 Q-5 13 1 6 Q9 15 15 15 L18 10 Q10 8 5 1Z','#edb4c5',edge,1);
      }
      for(const side of [-1,1]){
        brush.save();brush.scale(side,1);
        const fill=white?cream(brush,12,-9,28):silk(brush,12,-9,27);
        shape(brush,'M2 -3 C9 -9 17 -17 21 -13 C25 -9 23 4 21 10 C18 15 10 11 2 4Z',fill,edge,1.55);
        shape(brush,'M5 1 Q14 -4 17 -1 Q14 4 6 3Z',white?'#e0cad2':'#d86c85');
        line(brush,'M10 -6 Q16 -11 19 -10',white?'#fffdf4':'#ffd1cb',1.45);
        brush.restore();
      }
      if(white){
        oval(brush,0,0,6.6,7.1,'#ba698c');
        oval(brush,-.3,-.6,5.4,5.6,'#f4adc5');
        shape(brush,'M0 -4 L3.8 -.6 1 4 -3 2 -3.7 -1Z','#fae5e7','#d39cb2',.65);
        oval(brush,-1.3,-1.8,1.2,1.1,'#fffef5');
      }else{
        shape(brush,'M-5 -5 Q0 -9 5 -4 Q8 1 4 6 Q-2 9 -5 4 Q-7 0 -5 -5Z',silk(brush,-2,-4,12),edge,1.7);
      }
    });
  }

  const kitty={
    bow:bow(false),
    eyes:eyes(15.7,2.95,4,'#382d35',false),
    head:cut(-53,-72,106,75,brush=>{
      shape(brush,'M-38 -40 C-40 -49 -40 -65 -36 -68 Q-31 -71 -16 -59 Q-3 -62 12 -59 Q27 -70 33 -69 C37 -66 38 -50 36 -42 C41 -33 43 -18 36 -10 C29 -2 15 1 -1 0 C-20 1 -33 -2 -39 -11 C-45 -20 -42 -33 -38 -40Z',cream(brush,12,-47,68),ink,2.25);
      shape(brush,'M-40 -28 Q-41 -12 -23 -7 Q-2 0 20 -5 Q4 2 -13 -2 Q-38 -2 -40 -17Z','#b7a2b337');
      line(brush,'M-37 -47 Q-38 -59 -35 -65 M15 -57 Q26 -65 31 -66','#fffbed',2);
      line(brush,'M-31 -6 Q-19 -1 -8 -2','#d9bcc2',1);
      shape(brush,'M-3 -15 C-3 -19 6 -20 7 -15 C7 -11 -2 -10 -3 -15Z','#f4c35e',ink,1.55);
      line(brush,'M-40 -28 Q-47 -31 -51 -31 M-39 -21 Q-47 -22 -50 -20 M-37 -15 Q-44 -13 -48 -9 M37 -28 Q44 -32 51 -32 M39 -21 Q47 -23 50 -21 M37 -16 Q45 -14 49 -10',ink,2.05);
    }),
    dress:cut(-27,-45,55,49,brush=>{
      shape(brush,'M-14 -42 Q-3 -45 12 -41 Q21 -32 22 -19 L25 -2 Q11 4 -2 2 Q-17 3 -25 -1 Q-23 -24 -14 -42Z',silk(brush,7,-34,48),ink,1.8);
      shape(brush,'M-11 -41 Q-1 -44 9 -40 Q9 -31 1 -30 Q-9 -30 -11 -41Z','#ffcdc5',ink,1.25);
      line(brush,'M-20 -4 Q-1 1 21 -4','#ffcec7',1.4);
      line(brush,'M-16 -25 Q-20 -18 -20 -12 M13 -27 Q17 -19 17 -13','#cd7084',1.05);
      shape(brush,'M-13 -16 Q-10 -20 -7 -16 Q-4 -19 -2 -16 Q-1 -12 -7 -8 Q-13 -12 -13 -16Z','#ffd5cd','#d87c8e',.75);
    }),
    foot:cut(-12,-9,25,18,brush=>{
      shape(brush,'M-10 -5 Q-5 -10 6 -6 Q12 -3 11 3 Q9 9 -3 7 Q-13 7 -10 -5Z',cream(brush,4,-5,20),ink,1.65);
    }),
    arm:cut(-9,-7,19,32,brush=>{
      shape(brush,'M-6 -3 Q-2 -8 4 -4 Q9 1 8 11 C9 19 6 24 0 23 Q-8 22 -7 14Z',cream(brush,2,5,21),ink,1.6);
      shape(brush,'M-6 -3 Q-1 -9 5 -4 L8 5 Q4 10 -7 7Z','#f7adae',ink,1.3);
    }),
    parcel:cut(-22,-33,44,36,brush=>{
      shape(brush,'M-19 -25 L11 -28 19 -23 18 -2 9 1 -18 -2Z','#ba617d','#724656',1.35);
      shape(brush,'M-18 -25 L10 -24 9 1 -18 -2Z','#d98395');
      shape(brush,'M-4 -24 L2 -24 1 0 -5 -1Z','#f3c48e');
      shape(brush,'M-20 -27 L10 -30 20 -26 11 -23Z','#f3b1ac','#885569',1);
      shape(brush,'M-20 -27 L11 -24 20 -26 20 -21 11 -18 -20 -21Z','#d88594','#895060',1);
      shape(brush,'M-4 -29 L1 -29 6 -25 5 -19 -1 -19 0 -24Z','#ffdb9d');
      line(brush,'M-16 -7 l2 1 m4 -8 l1 1 m14 8 l1 -1 M-16 -16 l1 -1','#fbd2bd',1.8);
    }),
    knot:cut(-17,-12,37,25,brush=>{
      shape(brush,'M0 -1 C-11 -17 -21 -8 -13 -3 Q-8 0 -1 1 Q-9 3 -10 10 L-6 8 -4 11 Q-4 5 1 2 Q7 7 16 5 L19 2 Q10 5 3 0 C20 0 20 -13 12 -10 Q5 -8 0 -1Z','#f8cf90','#9e6b68',.95);
      line(brush,'M-2 -1 Q-10 -8 -13 -6 M3 -1 Q12 -8 14 -7','#aa7770',1.25);
      oval(brush,0,0,3,2.4,'#fff0bd');
    })
  };

  function rabbitEar(side){
    return cut(side<0?-26:-7,-7,33,76,brush=>{
      brush.scale(side,1);
      shape(brush,'M-4 1 C-1 -7 6 -5 9 1 C16 12 13 24 19 39 C23 50 26 61 19 65 Q10 72 5 63 C-1 53 3 40 1 27 Q-3 12 -4 1Z',plush(brush,1,15,56),furLine,1.5);
      shape(brush,'M4 7 C12 18 8 31 15 46 Q20 59 16 62 C10 65 9 54 8 44 Q8 26 4 7Z','#dbc9bd');
      line(brush,'M5 12 Q9 24 9 31 M12 48 l1 5 m1 3 1 3','#f8edda',1.4);
      line(brush,'M19 52 l1 3 m0 2 1 2 M5 37 l0 3','#bfa99f',.85);
    });
  }
  const bunny={
    farEar:rabbitEar(1), nearEar:rabbitEar(-1),
    eyes:eyes(11,2.15,2.65,'#3c332f',true,-.9),
    body:cut(-28,-46,58,54,brush=>{
      shape(brush,'M-18 -31 C-21 -39 -12 -45 -2 -43 C14 -46 21 -35 20 -22 Q23 -12 24 -4 C25 7 7 8 -2 6 C-19 9 -26 1 -24 -10 Q-23 -21 -18 -31Z',plush(brush,-7,-29,48),furLine,1.5);
      shape(brush,'M18 -15 Q23 -23 26 -17 Q31 -17 27 -12 Q31 -6 23 -4 L21 -3',cream(brush,23,-15,13),furLine,1);
      line(brush,'M-17 -24 l-2 4 m2 -1 -1 3 M13 -9 l2 -3 m0 5 2 -3 M-7 2 l3 1','#c9b6a8',.85);
    }),
    head:cut(-32,-56,63,58,brush=>{
      shape(brush,'M-27 -25 C-26 -39 -18 -50 -8 -51 L-8 -53 -3 -52 Q0 -56 3 -52 C18 -53 26 -41 28 -28 C31 -16 25 -6 14 -2 C3 3 -13 0 -21 -5 C-29 -10 -31 -17 -27 -25Z',plush(brush,-8,-35,48),furLine,1.55);
      shape(brush,'M-14 -13 C-16 -21 -6 -23 0 -19 C5 -22 13 -17 11 -12 Q8 -3 -1 -4 Q-10 -3 -14 -13Z',cream(brush,-4,-17,17));
      shape(brush,'M-6 -16 Q-3 -19 1 -17 Q5 -17 4 -14 Q2 -11 -1 -11 Q-6 -13 -6 -16Z','#b69080','#886d62',.85);
      line(brush,'M-1 -11 l0 3 Q-4 -5 -7 -8 M-1 -8 Q2 -5 5 -8','#765c54',1.15);
      line(brush,'M-20 -25 l-2 2 m4 -1 -2 2 M17 -22 l2 1 m-3 1 2 2 M-13 -41 l2 -2 m1 1 2 -2','#d9c7b6',.95);
      line(brush,'M-23 -31 Q-21 -39 -16 -43 M13 -45 l3 2','#fffbee',1.6);
    }),
    foot:cut(-13,-14,26,25,brush=>{
      shape(brush,'M-10 -6 C-10 -13 0 -15 6 -10 C13 -6 14 5 7 8 C-1 13 -12 7 -10 -6Z',plush(brush,-3,-6,19),furLine,1.35);
      line(brush,'M-6 -6 l1 -2 m3 1 1 -2 M4 4 l2 -1','#d2bdac',1);
    }),
    paw:cut(-8,-22,17,30,brush=>{
      shape(brush,'M-5 4 C-9 -2 -8 -14 -4 -19 C0 -24 7 -20 8 -15 Q9 -9 5 1 Q2 9 -5 4Z',plush(brush,-2,-13,23),furLine,1.35);
      line(brush,'M-4 -12 l1 -3 m2 2 1 -3','#fff6e5',1.3);
    }),
    letter:cut(-18,-13,36,27,brush=>{
      shape(brush,'M-16 -9 L15 -11 17 9 -15 12Z','#fae7ce','#9b726a',1.25);
      line(brush,'M-14 10 L-3 0 M15 8 L5 0','#b88d80',1.05);
      shape(brush,'M-16 -9 L0 2 15 -11Z','#fff4df','#bd9687',1);
      shape(brush,'M-5 -1 Q-6 -4 -2 -5 Q0 -6 2 -5 Q6 -5 6 -1 Q8 3 4 5 Q1 7 -2 5 Q-6 5 -5 -1Z','#bf6479','#975267',.85);
      shape(brush,'M-3 -1 Q-3 -3 -1 -3 L.5 -1.8 Q3 -4 4 -1.5 Q4 1 .5 3 Q-3 1 -3 -1Z','#f6b6b2');
    })
  };

  function hoodEar(side){
    return cut(side<0?-31:-9,-8,40,58,brush=>{
      brush.scale(side,1);
      shape(brush,'M-6 2 Q-2 -9 8 -3 C16 4 17 18 23 28 C28 38 28 45 20 47 C11 50 6 39 4 29 Q2 19 -2 15 Q-9 8 -6 2Z',pink(brush,5,5,43),roseLine,1.6);
      line(brush,'M8 2 Q14 8 15 15 M16 41 Q20 47 24 42','#ffd1d2',1.5);
      line(brush,'M8 23 l1 3 m2 -1 1 3 M21 31 l2 3','#cf8095',.95);
    });
  }
  const melody={
    bow:bow(true),farEar:hoodEar(1),nearEar:hoodEar(-1),
    eyes:eyes(13,2.85,4.15,'#533239',true),
    hood:cut(-40,-62,80,66,brush=>{
      shape(brush,'M-37 -29 C-37 -46 -22 -59 -3 -59 C17 -61 34 -48 37 -32 C43 -15 33 0 7 1 Q-15 5 -30 -4 Q-41 -12 -37 -29Z',pink(brush,-12,-43,64),roseLine,1.7);
      shape(brush,'M-31 -19 C-30 -30 -17 -36 -5 -34 Q-1 -33 3 -34 C18 -35 30 -27 31 -17 C33 -6 21 -1 3 -1 C-16 1 -32 -4 -31 -19Z',cream(brush,-9,-23,48),'#c18391',1.15);
      for(const side of [-1,1]){
        oval(brush,side*21,-11.5,5.4,3.1,'#f2c1bf',side*-.18);
        line(brush,'M'+(side*21-1)+' -12 l-1 1.5 m4 -1.8 -1 1.5','#e8a7aa',.7);
      }
      oval(brush,-.8,-13,3.4,2.35,'#eeb54f');
      line(brush,'M-4 -8 Q-.5 -4 3 -8','#724654',1.45);
      line(brush,'M-30 -35 l2 -4 m1 1 2 -3 M21 -43 l3 2 m-2 0 2 2 M-32 -25 l1 -2','#ffd0cd',1.4);
    }),
    dress:cut(-29,-44,58,49,brush=>{
      shape(brush,'M-13 -40 Q0 -45 12 -39 Q14 -28 17 -23 Q21 -14 27 -5 Q21 3 4 1 Q-9 5 -26 -2 Q-20 -11 -17 -22Z',silk(brush,-6,-33,49),roseLine,1.5);
      shape(brush,'M-24 -10 Q-16 -6 -11 -8 Q-4 -5 3 -8 Q11 -5 23 -11 L27 -5 Q24 -2 20 -3 Q18 1 14 -1 Q11 3 6 1 Q2 5 -2 2 Q-8 5 -12 2 Q-17 4 -20 0 Q-26 2 -27 -2Z',cream(brush,0,-9,36),'#b68395',1);
      line(brush,'M-17 -15 l4 -6 M18 -16 l-4 -5 M-22 -6 l2 1 m7 1 2 .5 m8 .2 2 -.2 m8 -.7 2 -.5 m5 -2 2 -.7','#d5a4af',1.2);
      shape(brush,'M-14 -39 Q-4 -42 0 -37 Q6 -43 14 -38 Q14 -28 5 -29 L0 -34 Q-4 -25 -11 -30Z',ivory,'#b47d8b',1.05);
      oval(brush,0,-32,2.9,3,'#eab0c7');
      oval(brush,-.6,-33,1.1,1,'#fff4de');
    }),
    shoe:cut(-12,-11,25,20,brush=>{
      shape(brush,'M-9 -5 Q-6 -12 3 -9 Q11 -9 11 2 Q9 8 -4 7 Q-13 6 -9 -5Z',cream(brush,-1,-8,18),'#976776',1.35);
      shape(brush,'M-10 -1 Q0 3 10 -2 L11 2 Q7 9 -6 6 Q-10 5 -10 -1Z','#e99aaf','#a97889',.9);
    }),
    paw:cut(-8,-6,17,28,brush=>{
      shape(brush,'M-5 -3 Q0 -8 5 -2 L7 10 Q9 18 2 20 Q-6 21 -7 13Z',cream(brush,-2,4,19),'#a07580',1.35);
    }),
    stick:cut(-40,-30,49,41,brush=>{
      line(brush,'M5 6 L-37 -27','#976977',3.15);
      line(brush,'M4.5 5 L-37 -27','#f6d8b6',1.5);
    }),
    wheel:cut(-22,-22,44,44,brush=>{
      const petals=['#f7bdc1','#f8e5d8','#e9a1b6','#fff0db'];
      for(const color of petals){
        shape(brush,'M0 0 C-6 -9 -14 -14 -18 -12 Q-12 -23 2 -19 Q9 -15 4 -6Z',color,'#a86f83',1);
        shape(brush,'M0 0 Q-1 -13 2 -19 Q9 -15 4 -6Z','#d28fa6');
        line(brush,'M-12 -15 Q-6 -19 -1 -18','#ffeddf',1.15);
        brush.rotate(TAU/4);
      }
      oval(brush,0,0,3.65,3.65,'#9f6d77');
      oval(brush,-.15,-.35,2.9,2.9,'#f2cb8c');
      oval(brush,-1,-1.3,1,1,'#fff5d8');
    })
  };
  const shadow=cut(-40,-9,80,18,brush=>{
    brush.scale(1,.2);
    const shade=brush.createRadialGradient(0,0,1,0,0,39);
    shade.addColorStop(0,'rgba(36,22,48,.82)');
    shade.addColorStop(.48,'rgba(44,28,60,.55)');
    shade.addColorStop(1,'rgba(51,37,69,0)');
    oval(brush,0,0,39,39,shade);
  });
  return {kitty,bunny,melody,shadow,parts};
}
