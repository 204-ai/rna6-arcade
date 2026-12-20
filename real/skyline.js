// One low-resolution city painting per title layout. No render loop.
function skyline(canvas){
  const w=Math.round(300*canvas.clientWidth/canvas.clientHeight),h=300
  if(!w||canvas.width===w&&canvas.height===h)return
  canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d')
  let seed=204
  function rand(n){seed=(1664525*seed+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
  function line(x,y,u,v,c){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))))
    for(let i=0;i<=steps;i++)box(x+(u-x)*i/steps,y+(v-y)*i/steps,1,1,c)
  }
  function gradient(y,end,colors){
    const ramp=g.createLinearGradient(0,y,0,end)
    colors.forEach((c,i)=>ramp.addColorStop(i/(colors.length-1),c))
    return ramp
  }
  const sea=201,sun=Math.round(w*.73),r=Math.min(32,Math.round(w*.12))
  box(0,0,w,sea,gradient(0,sea,['#120d2a','#29174d','#673583','#db518f','#ff9965']))
  const glow=g.createRadialGradient(sun,180,0,sun,180,104)
  glow.addColorStop(0,'#ffb261');glow.addColorStop(1,'#ff796000')
  box(0,75,w,126,glow)
  for(let i=0;i<w*.46;i++){
    const x=rand(w),y=rand(123)
    box(x,y,1,1,'#ffedcd88')
    if(i%18===0){box(x-1,y,3,1,'#ffd3b9');box(x,y-2,1,5,'#ffcfad')}
  }
  for(let j=-r;j<=r;j++){
    const a=Math.round(Math.sqrt(r*r-j*j))
    if(j<4||j%5!==0)box(sun-a,175+j,2*a,1,j<0?'#fff1a7':'#ffd280')
  }
  for(let i=0;i<w/6;i++){
    const x=rand(w+20)-20,y=108+rand(75)
    if(y<148&&x>w*.2&&x<w*.77)continue
    const l=7+rand(29)
    box(x,y,l,1,'#ffab9466');box(x+5,y-1,l*.44,1,'#ffad9266')
    if(i%3===0)box(x-4,y+2,9,1,'#ffdbab88')
  }
  for(let k=0;k<3;k++)for(let x=0;x<w;x++){
    const y=182+k*6+5*Math.sin(x/37+k*2)+2*Math.cos(x/12)+rand(2)
    box(x,y,1,sea-y,['#b85a79','#8a406c','#602e61'][k])
    if(k===2&&rand(6)===0)box(x,y+3,1,1,'#ffac72')
  }
  box(0,sea,w,h-sea,gradient(sea,246,['#b94786','#592461','#210f32','#150b21']))
  for(let i=0;i<w*2;i++){
    const y=rand(38),x=rand(w)
    box(x,sea+y,1+rand(7),1,Math.abs(x-sun)<r*.6+rand(10)?'#ffb471aa':'#f386b844')
  }
  // Twin towers, cross bracing, road deck and suspension hangers.
  const ink='#301337',a=Math.floor(w*.53),b=Math.floor(w*.88),span=b-a
  const tower=Math.min(43,Math.floor(span*.45)),deck=187
  for(let x=0;x<w;x++){
    const t=((x-a)%span+span)%span/span
    const y=Math.round(deck-tower+4*(tower-4)*t*(1-t))
    box(x,y,1,1,ink)
    if((x-a)%4===0)box(x,y,1,deck-y,ink)
  }
  box(0,deck,w,3,ink);box(0,deck,w,1,'#6a2548')
  for(const x of [a,b]){
    const y=deck-tower-2
    for(const d of [-3,2]){box(x+d,y,2,sea-y,ink);box(x+d,y-1,1,1,'#fff2a1')}
    for(let t=y+1;t<deck-3;t+=8){
      line(x-2,t,x+3,t+7,ink);line(x+3,t,x-2,t+7,ink)
    }
    box(x-4,sea-2,9,3,ink)
  }
  for(let x=0;x<w;x+=9)box(x,deck,2,1,'#ffdc98')
  // Stepped hills, tiled roofs, chimneys, lit windows and balconies.
  for(let row=0;row<3;row++){
    for(let x=-8;x<w;){
      const size=8+row*6+rand(12),p=(x+size/2)/w
      const y=Math.floor(212+row*14-75*Math.max(0,1-p*1.95)-44*Math.max(0,(p-.8)*5)-rand(12))
      const face=['#78305a','#421c48','#281234'][row]
      box(x,y,size,270-y,face)
      box(x,y,size*.28,270-y,'#180d2a66')
      const roof=['#ab445c','#8c3355','#682348'][row]
      for(let j=0;j<4;j++)box(x+j-1,y-j,size+2-j*2,1,j===3?'#eb785c':roof)
      box(x+3,y-6,2,4,face)
      for(let z=x+2;z<x+size-2;z+=4+row)for(let f=y+3;f<238;f+=7){
        box(z,f,2+row,4,rand(4)?'#20102f':['#ffaf62','#f87574','#ffd67e'][rand(3)])
        if(row&&rand(3)===0)box(z-1,f+3,4+row,1,ink)
      }
      x+=size
    }
    if(!row){
      const x=Math.floor(w*.14)
      for(const d of [-8,6]){
        box(x+d,133,6,36,ink)
        for(let j=0;j<4;j++)box(x+d+j,132-j,7-j*2,1,ink)
        box(x+d+3,125,1,6,ink);box(x+d+2,127,3,1,ink)
        box(x+d+2,136,2,4,'#ffbd79')
      }
      for(let j=0;j<6;j++)box(x-3+j,146-j,10-2*j,2,ink)
      box(x-3,146,10,26,ink)
    }
  }
  box(0,205,w,95,gradient(205,259,['#160b2300','#160b23e8','#160b23']))
}
