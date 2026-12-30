import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
const html=read('game.html','utf8')
const module=html.match(/<script type="module">([\s\S]*?)<\/script>/)
const name='play-'+createHash('sha256').update(module[1]).digest('hex').slice(0,14)+'.js'
write('dist/client/assets/'+name,module[1])
const page=html.replace(module[0],'<script type="module" src="/assets/'+name+'"></script>').replace('<html lang="en">','<html lang="en" data-playtest>')
write('dist/server/index.js','const page='+JSON.stringify(page)+';\n'+read('worker/index.js','utf8'))
