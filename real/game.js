'use strict'
// Preserve the clean offline page before a result or dialog enters the DOM.
const offline=typeof embedded!=='undefined'
const original=offline?document.documentElement.outerHTML:null
const $ = id => document.getElementById(id)
const stage=$('stage'), guide=$('guide')
const COUNT=6, LIMIT=12000
const points=r=>r.hit ? 1000-Math.floor(r.ms/15) : 0
const total=rows=>rows.reduce((n,r)=>n+points(r),0)
const seconds=ms=>(ms/1000).toFixed(2)+'s'
const label=photo=>photo?'Real':'RNA VI'
function challenge(hash){
  const [version,ids,times]=hash.slice(1).split('/')
  if(version!=='1'||ids?.length!==COUNT||new Set(ids).size!==COUNT||
      ![...ids].every(id=>Object.hasOwn(deck,id)))return null
  const splits=times?.split('.')
  if(splits?.length!==COUNT||splits.some(t=>!/^\d{1,5}$/.test(t)||+t>LIMIT*2))return null
  return {ids:[...ids],rows:splits.map(t=>({ms:Math.floor(+t/2),hit:+t%2===1}))}
}
function fragment(ids,rows){
  return '#1/'+ids.join('')+'/'+rows.map(r=>2*r.ms+Number(r.hit)).join('.')
}
function daily(date=new Date()){
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon'}).format(date)
  let seed=Number(day.replaceAll('-',''))
  const random=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const ids=drawDeck(random)
  return {ids,day}
}
function take(pool,count,random){
  if(pool.length<count)throw Error('Insufficient distinct shots')
  return Array.from({length:count},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
function drawDeck(random=Math.random,mode='daily'){
  const bridge=landmarks.find(pair=>pair.title==='Ponte 25 de Abril')
  const photoChance=mode==='replay'?1/3:.5
  const pick=pair=>pair.panorama?pair.keys[1]:pair.keys[random()<photoChance?0:1]
  if(mode==='opening'){
    const graca=landmarks.find(pair=>pair.title==='Miradouro da Graça')
    const hostel=landmarks.find(pair=>pair.title==='Mar dos Açores')
    const intro=[bridge,graca,hostel]
    const remaining=take(landmarks.filter(pair=>!intro.includes(pair)),COUNT-intro.length,random)
    const shots=remaining.map(pick)
    // Keep at least one real photo in the introductory game.
    if(shots.every((id,i)=>id===remaining[i].keys[1])){
      const [pair]=take(remaining.filter(pair=>!pair.panorama),1,random)
      shots[remaining.indexOf(pair)]=pair.keys[0]
    }
    return [...intro.map(pair=>pair.keys[1]),...shots]
  }
  const others=take(landmarks.filter(pair=>pair!==bridge),COUNT-1,random)
  return [bridge,...others].map(pick)
}
const source=id=>typeof embedded==='undefined'?'images/'+id+'.jpg':embedded[id]
const cache=new Map()
function load(id){
  if(!cache.has(id)){
    const image=new Image()
    image.src=source(id)
    cache.set(id,image.decode().then(()=>image).catch(err=>{cache.delete(id);throw err}))
  }
  return cache.get(id)
}
// Crop once. All seven subdivisions share the same origin and outer edges.
// A parent pixel is the average of its four children. Blend only the detail.
function prepareReveal(canvas,image){
  const ctx=canvas.getContext('2d',{alpha:false})
  const width=canvas.width,height=canvas.height,ratio=width/height
  const w=Math.min(image.width,image.height*ratio),h=w/ratio
  const levels=[]
  for(let n=0;n<=7;n++){
    const layer=document.createElement('canvas')
    layer.width=width>>n;layer.height=height>>n
    const c=layer.getContext('2d',{alpha:false})
    if(n)c.drawImage(levels[0],0,0,layer.width,layer.height)
    else c.drawImage(image,(image.width-w)/2,(image.height-h)/2,w,h,0,0,width,height)
    levels.unshift(layer)
  }
  ctx.imageSmoothingEnabled=false
  let done=false
  return elapsed=>{
    if(done)return
    const t=Math.min(1,elapsed/10000)*7,i=Math.floor(t),f=t-i
    ctx.drawImage(levels[i],0,0,width,height)
    if(i===7){done=true;return}
    ctx.globalAlpha=f*f*(3-2*f)
    ctx.drawImage(levels[i+1],0,0,width,height)
    ctx.globalAlpha=1
  }
}
let day,state,ids,rows,rival,start,raf,generation=0,audio,sound=false
function tone(f,delay=0){
  if(!sound)return
  const osc=audio.createOscillator(),gain=audio.createGain()
  const at=audio.currentTime+delay
  osc.frequency.value=f
  gain.gain.setValueAtTime(.055,at)
  gain.gain.exponentialRampToValueAtTime(.001,at+.17)
  osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.18)
}
$('sound').onclick=()=>{
  if(!audio)audio=new AudioContext()
  audio.resume();sound=!sound
  $('sound').setAttribute('aria-pressed',String(sound))
  $('waves').setAttribute('d',sound?'M16 9q3 3 0 6M19 6q6 6 0 12':'m16 10 5 5m0-5-5 5')
  tone(520)
}
$('help').onclick=()=>guide.showModal()
$('close').onclick=()=>guide.close()
function screen(mode,html){
  watchSky.disconnect()
  document.body.classList.toggle('title',mode==='title')
  generation++;cancelAnimationFrame(raf);state=mode
  $('help').disabled=mode==='playing'||mode==='loading'
  stage.innerHTML=html;window.scrollTo(0,0)
}
const watchSky=new ResizeObserver(entries=>{
  for(const entry of entries)if(entry.target.isConnected)skyline(entry.target)
})
function title(){
  const invite=challenge(location.hash||document.documentElement.dataset.invite||'')
  screen('title',`<section class="hero"><canvas id="city" aria-hidden="true"></canvas>
    <div class="marquee"><div class="arcade">ARCADE</div>
    <h1 aria-label="Real or RNA VI?"><span class="question">REAL <em>or</em></span><span class="brand">${$('logo').innerHTML}</span></h1>
    <p>${invite?'Beat '+total(invite.rows)+' points on the same six shots.':'Guess as each Lisbon scene comes into focus.'}</p></div>
    <div class="console">
    <div class="guess-guide" id="guess-guide"><span><kbd aria-label="Left arrow">←</kbd> Real photo</span><em>or</em><span>In-game shot <kbd aria-label="Right arrow">→</kbd></span></div>
    <div class="modes"><button class="btn" id="start" aria-describedby="guess-guide"><span>▶</span> ${invite?'Play challenge':'Quick play'}</button>
    <button class="btn" id="daily" aria-describedby="guess-guide">Daily Lisbon</button></div>
    <div class="meta">6 rounds <b>✦</b> 12s per shot</div><div class="more"></div></div></section>`)
  skyline($('city'));watchSky.observe($('city'))
  $('start').onclick=()=>play(invite)
  $('daily').onclick=()=>play(daily())
  if(location.protocol==='file:'){
    document.querySelector('.more').insertAdjacentHTML('beforeend','<button id="join">Enter challenge code</button>')
    $('join').onclick=()=>{
      const code=prompt('Paste a challenge code')
      if(code===null)return
      const friend=challenge(code.trim())
      if(friend)play(friend)
      else alert('This challenge code is incomplete or uses a different deck.')
    }
  }

}
// Shared challenges and Daily Lisbon must replay the same IDs for everyone.
const openingKey='rna-vi-opening-v1'
let openingSeen=false
try{openingSeen=localStorage.getItem(openingKey)==='1'}catch{}
function play(invite){
  day=invite?.day
  ids=invite?invite.ids:drawDeck(Math.random,openingSeen?'replay':'opening');rival=invite?.rows;rows=[]
  next()
}
async function next(){
  const index=rows.length
  if(index===COUNT)return results()
  screen('loading','<small role="status">Loading shot…</small>')
  const task=generation
  let img
  try{
    const pair=deck[ids[index]][3]
    if(pair&&!pair.panorama)await Promise.all([...pair.keys].map(load))
    img=await load(ids[index])
  }catch{
    if(task!==generation)return
    stage.innerHTML='<section><p>Couldn’t load this shot.</p><button id="retry" class="btn">Retry</button></section>'
    $('retry').onclick=next;return
  }
  if(task!==generation)return
  screen('playing',`<section class="round">
    <div class="row"><small>${day?"Daily":"Round"} 0${index+1} / 06</small><span class="stats" id="clock">0.00s</span><span class="stats" id="score">${total(rows)} PTS</span></div>
    <div class="frame"><canvas aria-label="Guess this Lisbon scene" width="1536" height="1152" id="shot"></canvas></div>
    <div id="controls"><div class="meter"><div id="fill"></div></div>
    <div class="actions"><button id="real" aria-keyshortcuts="ArrowLeft" class="btn alt"><kbd aria-hidden="true">←</kbd> Real photo</button><button id="rna" aria-keyshortcuts="ArrowRight" class="btn">In-game shot <kbd aria-hidden="true">→</kbd></button></div></div></section>`)
  const canvas=$('shot')
  const reveal=prepareReveal(canvas,img)
  let urgent=false
  function guess(value){
    if(state!=='playing')return
    const ms=Math.min(LIMIT,Math.floor(performance.now()-start))
    state='answer';cancelAnimationFrame(raf);$('help').disabled=false
    const [photo,caption]=deck[ids[index]],hit=ms<LIMIT&&value===photo
    const r={ms,hit};rows.push(r)
    tone(hit?554:247);tone(hit?831:165,.09)
    reveal(10000)
    $('score').textContent=total(rows)+' PTS';$('clock').textContent=seconds(ms)
    const id=ids[index],pair=deck[id][3]
    const frame=canvas.parentElement
    const outcome=hit?'hit':ms===LIMIT?'timeout':'miss'
    const verdict=hit?'Correct':ms===LIMIT?'Time’s up':'Wrong'
    const icon=hit?'✓':ms===LIMIT?'◷':'×'
    const round=frame.closest('.round')
    round.classList.remove('urgent')
    round.classList.add('revealed',outcome)
    frame.insertAdjacentHTML('beforebegin',`<div class="verdict" role="status" aria-atomic="true">
      <strong><span aria-hidden="true">${icon}</span> ${verdict}</strong>
      <span class="truth">${photo?'Real photo':'In-game shot'}</span>
      <b>+${points(r)} PTS</b></div>`)
    if(pair)splitView(frame,pair)
    frame.insertAdjacentHTML('beforeend',`<div class="flashcard" aria-hidden="true">
      <div class="stamp"><strong>${icon} ${verdict}</strong><b>+${points(r)} PTS</b></div></div>`)
    const flash=frame.lastElementChild
    flash.onanimationend=e=>{if(e.target===flash)flash.remove()}
    frame.onpointerdown=frame.onfocusin=()=>flash.remove()
    $('controls').innerHTML=`<div class="caption"><strong>${caption}</strong>
      <button id="enlarge">Full view ⤢</button></div>
      <p class="fact"></p>${pair?creditLine(pair.keys[0]):''}
      <div class="scoreline"><span>${ms===LIMIT?'No guess':'You · '+label(value)+' · '+seconds(ms)}</span>
      ${rival?'<span>Rival · '+points(rival[index])+' pts</span>':''}</div>
      <button class="btn" id="next" style="width:100%">${index===COUNT-1?'Compare scores':'Next shot'} <span>→</span></button>`
    document.querySelector('.fact').textContent=deck[id][2]
    $('enlarge').onclick=()=>inspect(id)
    $('next').onclick=next
  }
  function tick(){
    const elapsed=performance.now()-start
    if(elapsed>=LIMIT)return guess(null)
    if(!urgent&&elapsed>=LIMIT-3000){urgent=true;canvas.closest('.round').classList.add('urgent')}
    reveal(elapsed)
    $('clock').textContent=seconds(elapsed)
    $('fill').style.transform='scaleX('+(1-elapsed/LIMIT)+')'
    raf=requestAnimationFrame(tick)
  }
  $('real').onclick=()=>guess(true);$('rna').onclick=()=>guess(false)
  start=performance.now();tick()
}
function creditLine(id){
  const [photo,,,pair]=deck[id]
  if(pair?.panorama)return '<div class="byline"><a href="'+pair.url+'" target="_blank" rel="noopener">© Google · Explore the original Street View ↗</a></div>'
  if(!photo||!pair)return ''
  if(pair.field)return '<div class="byline">Lisbon field photo · '+pair.date+'</div>'
  return `<div class="byline">Photo © <a href="${pair.url}" target="_blank" rel="noopener">${pair.author}</a> · <a href="${pair.licenseURL}" target="_blank" rel="noopener">${pair.license}</a> · resized &amp; cropped for play</div>`
}
function splitView(el,pair,full=false,lazy=false){
  const [photo,render]=pair.keys
  const reference=pair.panorama
    ? '<iframe title="A Mata · Google Street View, April 2026" tabindex="-1" referrerpolicy="strict-origin-when-cross-origin"></iframe>'
    : '<img alt="Photo" draggable="false">'
  const [before,after]=['Photo','RNA VI']
  el.innerHTML=`<div class="split">
    <img alt="${after}" draggable="false">${reference}
    <div class="rule"><span>‹　›</span></div>
    <input type="range" min="0" max="100" value="50" aria-label="${pair.title} · compare ${before} on left with ${after} on right">
    <div class="labels"><button>${before}</button><button>${after}</button></div>
    <div class="drag">Drag to compare</div></div>`
  const wrap=el.firstChild,slider=wrap.querySelector('input')
  const [right,left]=wrap.children
  if(lazy)left.loading=right.loading="lazy"
  if(full){
    const aspect=pair.size[0]/pair.size[1]
    wrap.style.aspectRatio=aspect
    wrap.style.maxWidth=68*aspect+'svh'
    wrap.style.marginInline='auto'
  }
  right.src=source(render);left.src=pair.panorama||source(photo)
  const [photoBtn,gameBtn]=wrap.querySelectorAll('button')
  function move(value){
    slider.value=value
    wrap.style.setProperty('--pos',value+'%')
    slider.setAttribute('aria-valuetext',value+'% '+before)
    photoBtn.setAttribute('aria-pressed',String(value===100))
    gameBtn.setAttribute('aria-pressed',String(value===0))
    wrap.classList.toggle('solo',value===0||value===100)
    wrap.querySelector('.drag').hidden=value!==50
  }
  slider.oninput=()=>move(slider.valueAsNumber)
  photoBtn.onclick=()=>move(slider.valueAsNumber===100?50:100)
  gameBtn.onclick=()=>move(slider.valueAsNumber===0?50:0)
  move(50)
}
function inspect(id){
  const pair=deck[id][3]
  $('full').hidden=!!pair
  $('comparison').hidden=!pair
  if(pair)splitView($('comparison'),pair,true)
  else{
    $('full').src=source(id)
    $('full').alt=deck[id][1]
  }
  $('credit').textContent=deck[id][1]
  $('detail').textContent=deck[id][2]
  $('attribution').innerHTML=pair?creditLine(pair.keys[0]):''
  $('photo').showModal()
}
$('photo').onclick=e=>{if(e.target===$('photo')||e.target.id==='exitPhoto')$('photo').close()}
$('credits').innerHTML=landmarks.filter(pair=>!pair.field&&!pair.panorama).map(({author,file,date,url,license,licenseURL})=>
  `<li><a href="${url}" target="_blank" rel="noopener">${file}</a> © ${author}, ${date} · <a href="${licenseURL}" target="_blank" rel="noopener">${license}</a></li>`).join('')
function results(){
  if(!day&&!rival&&!openingSeen){
    openingSeen=true
    try{localStorage.setItem(openingKey,'1')}catch{}
  }
  resultsURL=location.href
  const score=total(rows),hits=rows.filter(r=>r.hit),diff=rival&&score-total(rival)
  const bestKey='rna-vi-best-v1'
  let best
  try{best=Math.max(score,Number(localStorage.getItem(bestKey)));localStorage.setItem(bestKey,best)}catch{}
  const split=r=>`<span class="${r.hit?'green':'red'}">${r.hit?'✓':'×'} ${r.ms===LIMIT?'OUT':seconds(r.ms)}<strong>${points(r)} pts</strong></span>`
  screen('results',`<section class="results">
    <small>${rival?(diff===0?'Tie':diff>0?'You win':'Rival wins')+' · Rival '+total(rival)+' pts':day?'Daily Lisbon · '+day:'Lisbon · Final score'}</small>
    <h2>${score} <b>pts</b></h2>
    <p>${hits.length}/6 correct ${hits.length?' · '+seconds(hits.reduce((n,r)=>n+r.ms,0)/hits.length)+' avg correct':''}${best!=null?' · Best '+best:''}</p>
    <div class="list"><div class="meta" style="margin-bottom:10px">Shots <span>You${rival?'　　 Rival':''}</span></div>
    ${ids.map((id,i)=>`<button class="item"><img alt="" src="${source(id)}"><div>${deck[id][1]}<strong>${label(deck[id][0])}</strong></div>${split(rows[i])}${rival?split(rival[i]):''}</button>`).join('')}</div>
    <div class="actions"><button class="btn" id="share">Challenge a friend</button><button class="btn alt" id="again">New game</button></div>
    <div class="more">${offline?'<button id="save">Save playable challenge ↓</button>':''}<button id="copy">Copy ${location.protocol==='file:'?'code':'link'}</button></div>
    <p id="notice" role="status"></p><button id="local">Pass device · same six →</button><a class="gallery-link" href="#showcase">Explore all comparisons ↗</a></section>`)
  document.querySelectorAll('.item').forEach((el,i)=>el.onclick=()=>inspect(ids[i]))
  $('again').onclick=()=>play(null)
  $('local').onclick=()=>play({ids,rows})
  const hash=fragment(ids,rows),url=location.href.split('#')[0]+hash
  const note=$('notice'),local=location.protocol==='file:'
  const text=local?hash:url
  function gameFile(){
    const html=original.replace(/^<html[^>]*>/,'<html lang="en" data-invite="'+hash+'">')
    return new File(['<!doctype html>',html],'Lisbon-'+score+'-points.html',{type:'text/html'})
  }
  if(offline)$('save').onclick=()=>{
    const file=gameFile(),link=document.createElement('a')
    link.href=URL.createObjectURL(file);link.download=file.name;link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  $('share').onclick=async()=>{
    const payload={title:document.title,text:'I scored '+score+' points on Real or RNA VI! '+hits.length+'/6 correct. Can you beat me?'}
    if(local&&offline)payload.files=[gameFile()]
    else if(!local)payload.url=url
    if(navigator.share&&(!local||payload.files&&navigator.canShare?.(payload))){
      try{await navigator.share(payload);return}
      catch(e){if(e.name==='AbortError')return}
    }
    await copy()
  }
  $('copy').onclick=copy
  async function copy(){
    try{
      await navigator.clipboard.writeText(text)
      note.textContent=text===hash?'Code copied. Use Enter challenge code on the title screen.':'Challenge link copied!'
    }catch{
      note.innerHTML='<input aria-label="Copy challenge" readonly style="width:100%">'
      note.firstChild.value=text;note.firstChild.select()
    }
  }
}
function showcase(){
  const priority=new Map([['qr',3],['uv',2],['59',1]])
  const ordered=[...landmarks].sort((a,b)=>(priority.get(b.keys)??0)-(priority.get(a.keys)??0))
  screen('showcase',`<section class="gallery">
    <div class="gallery-head"><div><small>RNA VI　✦　Lisbon showcase</small>
    <h2>Real <em>or</em> RNA VI?</h2></div>
    <button class="btn" id="copyGallery">Copy showcase link</button></div>
    <p>Drag to compare the photo on the left with RNA VI on the right. A Mata uses the same slider with Google Street View.</p>
    <div id="galleryNotice" role="status"></div>
    ${ordered.map((pair,i)=>`<article>
      <div class="row"><h3>${pair.title}</h3><small>${String(i+1).padStart(2,'0')} / ${String(ordered.length).padStart(2,'0')}</small></div>
      <div class="pair"></div><p>${pair.note}</p>${creditLine(pair.keys[0])}
    </article>`).join('')}
    <button class="btn" id="leaveGallery">Play Real or RNA VI →</button></section>`)
  stage.querySelectorAll('.pair').forEach((el,i)=>{
    const pair=ordered[i]
    splitView(el,pair,true,i>0)
  })
  $('leaveGallery').onclick=()=>$('home').click()
  $('copyGallery').onclick=async()=>{
    const link='https://204-ai.github.io/rna6-arcade/real/#showcase'
    const note=$('galleryNotice')
    try{
      await navigator.clipboard.writeText(link)
      note.textContent='Showcase link copied'
    }catch{
      note.innerHTML='<input aria-label="Showcase link" readonly>'
      note.firstChild.value=link
      note.firstChild.select()
    }
  }
}
function route(){
  if(location.hash==='#showcase')showcase()
  else if(state==='showcase'&&rows?.length===COUNT&&location.href===resultsURL)results()
  else title()
}
let resultsURL
$('home').onclick=()=>{
  if(state==='showcase'){resultsURL=null;location.hash='';return}
  if(!['loading','playing','answer'].includes(state)||confirm('Leave this game?'))title()
}
window.onhashchange=route
window.onkeydown=e=>{
  if(e.repeat||guide.open||$('photo').open||e.altKey||e.ctrlKey||e.metaKey)return
  if(state==='playing'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();$(e.key==='ArrowLeft'?'real':'rna').click()
  }else if(e.key==='Enter'&&document.activeElement===document.body){
    if(state==='title')$('start').click()
    if(state==='answer')$('next').click()
  }
}
route()
