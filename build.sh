#!/bin/sh
# WYRZAK — régénère app.min.css / app.min.js à partir des sources puis met à jour le numéro de version
# dans les pages HTML (cache navigateur longue durée). À lancer après toute modification de
# charte.css, style.css ou main.js :   sh build.sh      (nécessite Node.js)
set -e
cat charte.css style.css > .all.css
npx --yes esbuild .all.css --minify --target=chrome100,safari15,firefox100 --outfile=app.min.css --log-level=warning
npx --yes esbuild main.js --minify --target=chrome100,safari15,firefox100 --outfile=app.min.js --log-level=warning
rm -f .all.css
V=$(node -e "const c=require('crypto'),f=require('fs');const h=x=>c.createHash('md5').update(f.readFileSync(x)).digest('hex').slice(0,8);process.stdout.write(h('app.min.css')+' '+h('app.min.js'))")
CSS=${V% *}; JS=${V#* }
node -e "
const fs=require('fs');
for (const f of fs.readdirSync('.').filter(n=>n.endsWith('.html'))) {
  let s=fs.readFileSync(f,'utf8');
  s=s.replace(/app\.min\.css\?v=[a-f0-9]+/g,'app.min.css?v=$CSS').replace(/app\.min\.js\?v=[a-f0-9]+/g,'app.min.js?v=$JS');
  fs.writeFileSync(f,s);
}"
echo "OK — css v=$CSS  js v=$JS"
