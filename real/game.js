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
function drawDeck(random=Math.random){
  const street=Object.keys(deck).filter(id=>!deck[id][3])
  const bridge=landmarks.find(pair=>pair.title==='Ponte 25 de Abril')
  const pick=pair=>pair.keys[Math.floor(random()*2)]
  const others=take(landmarks.filter(pair=>pair!==bridge),4,random).map(pick)
  return [pick(bridge),...take([...others,...take(street,1,random)],5,random)]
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
// Always sample a centred 4:3 crop for competitive rounds, including portrait phones.
const buffer=document.createElement('canvas')
function paint(canvas,image,columns){
  const ctx=canvas.getContext('2d'), ratio=canvas.width/canvas.height
  const w=Math.min(image.width,image.height*ratio),h=w/ratio
  buffer.width=columns;buffer.height=Math.round(columns/ratio)
  const tiny=buffer.getContext('2d')
  tiny.imageSmoothingQuality='high'
  tiny.drawImage(image,(image.width-w)/2,(image.height-h)/2,w,h,0,0,columns,buffer.height)
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(buffer,0,0,canvas.width,canvas.height)
}
let day,state,ids,rows,rival,start,raf,generation=0,audio,sound=false
function tone(f){
  if(!sound)return
  const osc=audio.createOscillator(),gain=audio.createGain()
  osc.frequency.value=f
  gain.gain.setValueAtTime(.055,audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17)
  osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.18)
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
  document.body.classList.toggle('title',mode==='title')
  generation++;cancelAnimationFrame(raf);state=mode
  $('help').disabled=mode==='playing'||mode==='loading'
  stage.innerHTML=html;window.scrollTo(0,0)
}
function title(){
  const invite=challenge(location.hash||document.documentElement.dataset.invite||'')
  screen('title',`<section class="hero">${$('poster').innerHTML}
  <div class="tag">Lisboa　 /　 Vol. 02</div>
  <h1 aria-label="Real or RNA VI?"><span class="question">REAL <em>or</em></span><span class="brand">${$('logo').innerHTML}</span></h1>
  <p>${invite?'A friend scored '+total(invite.rows)+' points. Can you beat them on the same six shots?':'Street photo or in-game shot? Call it before the pixels give it away.'}</p>
  <button class="btn" id="start">${invite?'Play challenge':'Start game'} <span>→</span></button>
  <div class="meta">6 rounds <b>✦</b> 12s per shot</div><div class="more"><button id="daily">Daily Lisbon ↗</button></div></section>`)
  $('start').onclick=()=>play(invite)
  $('daily').onclick=()=>play(daily())
  if(location.protocol==='file:'){
    $('daily').parentElement.insertAdjacentHTML('beforeend','<button id="join">Enter challenge code</button>')
    $('join').onclick=()=>{
      const code=prompt('Paste a challenge code')
      if(code===null)return
      const friend=challenge(code.trim())
      if(friend)play(friend)
      else alert('This challenge code is incomplete or uses a different deck.')
    }
  }

}
function play(invite){
  day=invite?.day
  ids=invite?invite.ids:drawDeck();rival=invite?.rows;rows=[]
  next()
}
async function next(){
  const index=rows.length
  if(index===COUNT)return results()
  screen('loading','<small role="status">Loading shot…</small>')
  const task=generation
  let img
  try{img=await load(ids[index])}catch{
    if(task!==generation)return
    stage.innerHTML='<section><p>Couldn’t load this shot.</p><button id="retry" class="btn">Retry</button></section>'
    $('retry').onclick=next;return
  }
  if(task!==generation)return
  screen('playing',`<section class="round">
    <div class="row"><small>${day?"Daily":"Round"} 0${index+1} / 06</small><span class="stats" id="clock">0.00s</span><span class="stats" id="score">${total(rows)} PTS</span></div>
    <div class="frame"><canvas aria-label="Guess this Lisbon scene" width="1200" height="900" id="shot"></canvas></div>
    <div id="controls"><div class="meter"><div id="fill"></div></div>
    <div class="actions"><button id="real" class="btn alt"><kbd>←</kbd> Real</button><button id="rna" class="btn">RNA VI <kbd>→</kbd></button></div></div></section>`)
  const canvas=$('shot')
  let last=0
  function guess(value){
    if(state!=='playing')return
    const ms=Math.min(LIMIT,Math.floor(performance.now()-start))
    state='answer';cancelAnimationFrame(raf);$('help').disabled=false
    const [photo,caption]=deck[ids[index]],hit=ms<LIMIT&&value===photo
    const r={ms,hit};rows.push(r);tone(hit?740:165)
    paint(canvas,img,canvas.width)
    $('score').textContent=total(rows)+' PTS';$('clock').textContent=seconds(ms)
    canvas.insertAdjacentHTML('afterend',`<div class="answer" role="status">
      <small class="${hit?'green':'red'}">${hit?'Correct':ms===LIMIT?'Time’s up':'Miss'} · +${points(r)} pts</small>
      <button id="enlarge" aria-label="View full shot">⤢</button><h2>${photo?'Real photo':'RNA VI'}</h2><p>${caption}</p></div>`)
    $('controls').innerHTML=`<p class="fact"></p><div class="scoreline"><span>${ms===LIMIT?'No guess':'You · '+label(value)+' · '+seconds(ms)}</span>
      ${rival?'<span>Rival · '+points(rival[index])+' pts</span>':''}</div>
      <button class="btn" id="next" style="width:100%">${index===COUNT-1?'Compare scores':'Next shot'} <span>→</span></button>`
    document.querySelector('.fact').textContent=deck[ids[index]][2]
    const id=ids[index]
    $('enlarge').onclick=()=>inspect(id)
    if(deck[id][3]){
      $('enlarge').textContent='Compare'
      $('enlarge').className='compare'
      $('enlarge').setAttribute('aria-label','Compare photo and game')
      document.querySelector('.fact').insertAdjacentHTML('afterend',creditLine(id))
    }
    $('next').onclick=next
  }
  function tick(){
    const elapsed=performance.now()-start
    if(elapsed>=LIMIT)return guess(null)
    const columns=elapsed>=10000?canvas.width:Math.round(9*(canvas.width/9)**(elapsed/10000))
    if(last!==columns){paint(canvas,img,columns);last=columns}
    $('clock').textContent=seconds(elapsed)
    $('fill').style.transform='scaleX('+(1-elapsed/LIMIT)+')'
    raf=requestAnimationFrame(tick)
  }
  $('real').onclick=()=>guess(true);$('rna').onclick=()=>guess(false)
  start=performance.now();tick()
}
function creditLine(id){
  const [photo,,,pair]=deck[id]
  if(!photo||!pair)return ''
  return `<div class="byline">Photo © <a href="${pair.url}" target="_blank" rel="noopener">${pair.author}</a> · <a href="${pair.licenseURL}" target="_blank" rel="noopener">${pair.license}</a> · resized &amp; cropped for play</div>`
}
function inspect(id){
  const photo=$('photo'), pair=deck[id][3]
  $('switch').hidden=!pair
  function show(key){
    $('full').src=source(key)
    $('full').alt=deck[key][1]
    $('credit').textContent=label(deck[key][0])+' · '+deck[key][1]
    $('detail').textContent=deck[key][2]
    $('attribution').innerHTML=creditLine(key)
    for(const button of $('switch').children)button.setAttribute('aria-pressed',String(button.value===key))
  }
  if(pair){
    for(const [j,button] of [...$('switch').children].entries()){
      button.value=pair.keys[j]
      button.onclick=()=>show(button.value)
    }
  }
  show(id)
  photo.showModal()
}
$('photo').onclick=e=>{if(e.target===$('photo')||e.target.id==='exitPhoto')$('photo').close()}
$('credits').innerHTML=landmarks.map(({author,file,date,url,license,licenseURL})=>
  `<li><a href="${url}" target="_blank" rel="noopener">${file}</a> © ${author}, ${date} · <a href="${licenseURL}" target="_blank" rel="noopener">${license}</a></li>`).join('')
function results(){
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
    <p id="notice" role="status"></p><button id="local">Pass device · same six →</button></section>`)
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
$('home').onclick=()=>{if(!['loading','playing','answer'].includes(state)||confirm('Leave this game?'))title()}
window.onhashchange=title
window.onkeydown=e=>{
  if(e.repeat||guide.open||$('photo').open||e.altKey||e.ctrlKey||e.metaKey)return
  if(state==='playing'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();$(e.key==='ArrowLeft'?'real':'rna').click()
  }else if(e.key==='Enter'&&document.activeElement===document.body){
    if(state==='title')$('start').click()
    if(state==='answer')$('next').click()
  }
}
title()
