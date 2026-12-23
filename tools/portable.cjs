// Empacota o jogo sem servidor nem dependências externas. Execute com Node.js.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const uri = name => {
  const mime = name.endsWith('.ttf') ? 'font/ttf' : 'image/webp';
  return 'data:'+mime+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64');
};
const assets = Object.fromEntries(fs.readdirSync(path.join(root,'art'))
  .filter(name=>name.endsWith('.webp')).map(name=>[name.slice(0,-5),uri('art/'+name)]));
const css=read('src/style.css').replace(/url\('\.\.\/(art\/[^']+)'\)/g,(_,file)=>"url('"+uri(file)+"')");
const html=read('index.html')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+css+'</style>')
  .replace(/src="art\/(\w+)\.webp"/g,(_,name)=>'src="'+assets[name]+'"')
  .replace(/<script src="(src\/\w+\.js)"><\/script>/g,(_,file)=>{
    let source=read(file);
    if(file==='src/render.js'){
      const used=Object.fromEntries(Object.entries(assets).filter(([key])=>!['duelo','ruptura'].includes(key)));
      source=source.replace('  const image = path => {',()=> '  const embeddedArt = '+JSON.stringify(used)+';\n  const image = path => {')
        .replace("img.src = 'art/' + path + '.webp';", 'img.src = embeddedArt[path];');
    }
    return '<script>\n'+source+'\n</script>';
  })
  .replace('</body>',()=>'<!--\n'+read('art/fonts/OFL.txt')+'\n-->\n</body>');
if (/src="(?:src|art)\/|url\('\.\.\/art|img\.src = 'art\//.test(html)) throw new Error('Recurso externo sem conversão');
const out=process.argv[2] || path.join(root,'Ruptura.html');
fs.writeFileSync(out,html);
console.log('Jogo pronto em',out);
