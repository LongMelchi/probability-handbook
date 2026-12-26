import {copyFileSync, mkdirSync, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync('vendor/fonts',{recursive:true})
function copy(src, name=src.split('/').at(-1)){
  copyFileSync('node_modules/'+src,'vendor/'+name)
}
for(const name of ['katex.min.js','katex.min.css','contrib/auto-render.min.js']) copy('katex/dist/'+name)
for(const name of readdirSync('node_modules/katex/dist/fonts')){
  if(name.endsWith('.woff2')) copy('katex/dist/fonts/'+name,'fonts/'+name)
}
copy('marked/marked.min.js')
copy('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2','mono.woff2')
copy('katex/LICENSE','KATEX-LICENSE.txt')
copy('marked/LICENSE.md','MARKED-LICENSE.md')
copy('@fontsource/jetbrains-mono/LICENSE','MONO-LICENSE.txt')
