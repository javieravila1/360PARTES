const fs = require('fs');
const path = require('path');

const src = path.resolve(__dirname, '..', 'web', 'dist');
const dest = path.resolve(__dirname, 'web-dist');

if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error('❌ No existe web/dist/index.html. Compila primero el frontend en web/ (npm run build).');
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log(`✅ web/dist copiado a ${dest}`);
