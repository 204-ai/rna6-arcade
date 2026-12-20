// Optional, dependency-free single file for offline play.
import {readFileSync as read, writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const deck=read('deck.js','utf8')
const ids=runInNewContext(deck+';Object.keys(deck)')
if(ids.length<6||ids.some(id=>!/^[a-z0-9]$/.test(id)))throw Error('Use six or more single-character keys')
const assets=Object.fromEntries([...ids,'cover'].map(k=>[k,'data:image/jpeg;base64,'+read('images/'+k+'.jpg').toString('base64')]))
const html=read('index.html','utf8')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css','utf8')+'</style>')
  .replace('<script src="deck.js"></script><script src="game.js"></script>',()=>'<script>const embedded='+JSON.stringify(assets)+'</script><script>'+deck+'</script><script>'+read('game.js','utf8')+'</script>')
writeFileSync('../Real-or-RNA-VI.html',html)
