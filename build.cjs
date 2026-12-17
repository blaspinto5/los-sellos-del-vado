const fs=require('node:fs'),read=f=>fs.readFileSync('src/'+f,'utf8');
const code=['sim','land','play','render'].map(f=>read(f+'.js')).join('\n');
new Function(code);
fs.writeFileSync('Jugar.html',read('layout.html').replace('<!--CODE-->',()=>'<script>\n'+code+'\n</script>'));