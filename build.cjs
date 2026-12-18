'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace('<link rel="stylesheet" href="src/styles.css">',()=>'<style>'+fs.readFileSync(path.join(root,'src/styles.css'),'utf8')+'</style>');
html=html.replace(/<script src="(src\/[a-z]+\.js)"><\/script>/g,(_,file)=>{
  let script=fs.readFileSync(path.join(root,file),'utf8');
  script=script
    .replace(/assets\/backgrounds\/video[1-6]\.jpg/g,asset=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(root,asset)).toString('base64'))
    .replace(/assets\/audio\/sword-swing-sound\.mp3/g,'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'assets/audio/sword-swing-sound.mp3')).toString('base64'))
    .replace(/assets\/audio\/video-pickup\.mp3/g,'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'assets/audio/video-pickup.mp3')).toString('base64'));
  return '<script>\n'+script.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
fs.writeFileSync(path.join(root,'PLAY.html'),html);
console.log('Built PLAY.html: '+Buffer.byteLength(html)+' bytes');
