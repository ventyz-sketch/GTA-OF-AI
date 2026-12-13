// City Drive: общий сервер (необязательный). Один мир для всех, без комнат и кодов.
// Запуск: npm install && npm start   (порт берётся из переменной PORT, по умолчанию 8080)
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const MAX_PLAYERS = 32;
const players = new Set();

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end('City Drive server работает. Игроков онлайн: ' + players.size);
});
const wss = new WebSocketServer({ server });

const send = (ws, obj) => { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); };

function leave(ws) {
  if (!players.delete(ws)) return;
  for (const c of players) send(c, { t: 'left', id: ws.pid });
}

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    if (raw.length > 4096) return;
    let m; try { m = JSON.parse(raw); } catch { return; }

    if (m.t === 'join') {                               // вход в общий мир
      if (players.size >= MAX_PLAYERS) return send(ws, { t: 'full' });
      ws.pid = String(m.id || Math.random().toString(36).slice(2)).slice(0, 40);
      players.add(ws);
      return send(ws, { t: 'joined', players: players.size });
    }

    if (m.t === 's' && players.has(ws)) {               // состояние игрока: всем остальным
      m.id = ws.pid;
      const out = JSON.stringify(m);
      for (const c of players) if (c !== ws && c.readyState === 1) c.send(out);
    }
  });

  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

server.listen(PORT, () => console.log('City Drive server слушает порт ' + PORT));
