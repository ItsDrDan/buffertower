/* node tools/build.js → ../index.html
   The page is three plain parts joined in order (no templating):
     src/0-page.html  head, CSS, markup, opens the main <script>
     src/1-core.js    the CORE block (no DOM; tools/check.js loads it in Node)
     src/2-ui.js      canvas, cards, modes, tour; closes </script></body></html>
   Edit the parts, never index.html. Then run tools/check.js. */
const fs=require('fs'),p=require('path'),S=p.join(__dirname,'src');
const out=['0-page.html','1-core.js','2-ui.js'].map(f=>fs.readFileSync(p.join(S,f),'utf8')).join('');
if(!out.includes('/*CORE-START*/')||!out.includes('/*CORE-END*/'))throw new Error('CORE markers missing');
fs.writeFileSync(p.join(__dirname,'..','index.html'),out);console.log('wrote index.html',out.length,'bytes');require('./make-vet.js');
