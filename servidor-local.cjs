const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.resolve('dist');
const tipos = { '.html':'text/html; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
http.createServer((req, res) => {
  let nome;
  try { nome = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  const arquivo = path.resolve(raiz, '.' + (nome === '/' ? '/index.html' : nome));
  if (!arquivo.startsWith(raiz + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) { res.writeHead(404).end('Arquivo não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(arquivo)] || 'application/octet-stream' });
    res.end(dados);
  });
}).listen(4173, '127.0.0.1', () => console.log('ReservaLab: http://localhost:4173'));
