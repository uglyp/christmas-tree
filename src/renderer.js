// 统一的精灵绘制接口。静态纹理只上传一次，日常帧只更新位置、大小与亮度。
function createRenderer(target){
  const gl=target.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,depth:false,stencil:false});
  if(!gl){
    const ctx=target.getContext('2d',{alpha:false});
    return {
      resize(){ctx.setTransform(unit,0,0,unit,target.width/2,0)},
      setSprites(){},
      upload(){},
      lights(on){ctx.globalCompositeOperation=on?'lighter':'source-over'},
      stamp(el,x,y,w,a=1,h=w,r=0,k=0){
        if(a<.004||w<=0)return;
        ctx.globalAlpha=min(1,a);
        if(r||k||h<0){
          ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.transform(1,0,k,1,0,0);
          if(h<0)ctx.scale(1,-1);
          const height=abs(h);
          ctx.drawImage(el,-.5*w,-.5*height,w,height);ctx.restore();
        }else ctx.drawImage(el,x-w*.5,y-h*.5,w,h);
      },
      flush(){}
    };
  }
  const program=gl.createProgram();
  function attach(type,text){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec4 rect;
    layout(location=1) in vec4 uv;
    layout(location=2) in vec3 motion;
    uniform vec2 view;
    out vec2 coord;
    out float opacity;
    void main(){
      vec2 p=vec2(gl_VertexID & 1, gl_VertexID >> 1);
      coord=uv.xy+p*uv.zw;
      vec2 v=(p-.5)*rect.zw;
      v.x+=v.y*motion.z;
      float s=sin(motion.y), c=cos(motion.y);
      v=mat2(c,s,-s,c)*v+rect.xy;
      gl_Position=vec4(2.*v.x/view.x,1.-2.*v.y/view.y,0.,1.);
      opacity=motion.x;
    }`);
  attach(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec2 coord;
    in float opacity;
    uniform sampler2D atlas;
    out vec4 pixel;
    void main(){
      pixel=texture(atlas,coord)*opacity;
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const view=gl.getUniformLocation(program,'view');
  const stride=11, data=new Float32Array(16384*stride);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?3:4,gl.FLOAT,false,4*stride,i*16);
    gl.vertexAttribDivisor(i,1);
  }
  gl.enable(gl.BLEND);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  let cursor=0, current=null, additive;
  let sheet;
  function texture(image,mip=false){
    const tex=image.tex||gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    if(mip){
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,3);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return tex;
  }
  function flush(){
    if(!cursor)return;
    gl.bindTexture(gl.TEXTURE_2D,current);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,cursor);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,cursor/stride);
    cursor=0;
  }
  function setSprites(small){
    if(sheet)gl.deleteTexture(sheet);
    current=null;
    const atlas=surface(2048);
    const a=atlas.getContext('2d');
    let x=8,y=8,row=0;
    for(const image of [...small].sort((left,right)=>right.height-left.height)){
      if(x+image.width+8>atlas.width){y+=row+16;x=8;row=0}
      a.drawImage(image,x,y);
      image.uv=[x/atlas.width,y/atlas.height,image.width/atlas.width,image.height/atlas.height];
      x+=image.width+16;
      row=max(row,image.height);
    }
    sheet=texture(atlas,true);
    for(const image of small)image.tex=sheet;
  }
  function upload(image){
    image.tex=texture(image);
    image.uv=[0,0,1,1];
  }
  function resize(images){
    gl.viewport(0,0,target.width,target.height);
    gl.uniform2f(view,W,H);
    images.forEach(upload);
  }
  function blend(on){
    if(on===additive)return;
    flush();
    additive=on;
    gl.blendFunc(gl.ONE,on?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
  }
  function draw(image,x,y,w,a=1,h=w,angle=0,skew=0){
    if(a<.004||w<=0)return;
    if(current!==image.tex || cursor===data.length){flush();current=image.tex}
    const uv=image.uv;
    let i=cursor;
    data[i++]=x;data[i++]=y;data[i++]=w;data[i++]=h;
    data[i++]=uv[0];data[i++]=uv[1];data[i++]=uv[2];data[i++]=uv[3];
    data[i++]=min(a,1);data[i++]=angle;data[i++]=skew;
    cursor=i;
  }
  return {resize,setSprites,upload,lights:blend,stamp:draw,flush};
}
