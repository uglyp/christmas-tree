const letters=[
  {
    id:'bunny',
    message:'邦尼兔的耳朵那么长，\n正好替我听你说晚安。\n至于抱抱，等见面的时候，\n我想亲自给你。'
  },
  {
    id:'melody',
    message:'我请美乐蒂帮个忙，\n把树上最亮的星星留给你。\n你负责许愿，\n我陪你一个一个实现。'
  },
  {
    id:'kitty',
    message:'我请 Hello Kitty 帮礼物系上蝴蝶结。\n她问，礼物有多大呀？\n我想了想，大概要装得下\n以后每一个和你一起的冬天。'
  }
];

function showLetter(index){
  const letter=letters[index];
  drawPortrait(letter.id);
  $('message').textContent=letter.message;
  $('senders').querySelectorAll('button').forEach((button,number)=>{
    button.setAttribute('aria-pressed',number===index);
  });
  if(!$('letter').open)$('letter').showModal();
}

const letterTargets={};
function setupLetters(){
  const tabs=$('senders').querySelectorAll('button');
  letters.forEach(({id},index)=>{
    const button=$(id);
    letterTargets[id]=button;
    button.onpointerdown=event=>{
      if(event.isPrimary&&event.button===0)button.setPointerCapture(event.pointerId);
    };
    button.onclick=tabs[index].onclick=()=>showLetter(index);
  });
  $('close-letter').onclick=()=>$('letter').close();
}

function placeLetterButton(id,left,top,right,bottom){
  const button=letterTargets[id];
  const pixels=innerHeight/H;
  const width=max(44,(right-left)*pixels),height=max(44,(bottom-top)*pixels);
  const horizontal=innerWidth/2+(left+right)*.5*pixels-width/2;
  const vertical=(top+bottom)*.5*pixels-height/2;
  button.style.width=width.toFixed(2)+'px';
  button.style.height=height.toFixed(2)+'px';
  button.style.transform='translate('+horizontal.toFixed(2)+'px,'+vertical.toFixed(2)+'px)';
}
