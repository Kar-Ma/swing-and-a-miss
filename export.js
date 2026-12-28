import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
const js=readFileSync('dist/assets/'+readdirSync('dist/assets').find(f=>f.endsWith('.js')),'utf8')
const license=readFileSync('node_modules/three/LICENSE','utf8')
writeFileSync('../Swing and a Miss.html',html.replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/,()=>'<script type="module">/*'+license+'*/\n'+js+'</script>'))

const {build}=await import('vite')
const result=await build({configFile:false,build:{write:false,rollupOptions:{input:'motion.js'}}})
const viewer=result.output.find(x=>x.isEntry).code
writeFileSync('../Motion study.html',readFileSync('motion.html','utf8').replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/,()=>'<script type="module">/*'+license+'*/\n'+viewer+'</script>'))
