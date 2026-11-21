// Windows localhost relay for ZAP's upstream proxy. Only the two local task ports are accepted.
import http from 'node:http';

const server = http.createServer((req, res) => {
  let target;
  try { target = new URL(req.url, `http://${req.headers.host}`); }
  catch { res.writeHead(400).end(); return; }
  if (target.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(target.hostname)
      || !['5173', '8000'].includes(target.port)) {
    res.writeHead(403).end('Only the local SQE frontend/backend are allowed'); return;
  }
  const headers = { ...req.headers, host: target.host };
  delete headers['proxy-connection'];
  const upstream = http.request({ hostname: '127.0.0.1', port: target.port,
    path: target.pathname + target.search, method: req.method, headers }, response => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on('error', error => { if (!res.headersSent) res.writeHead(502); res.end(error.message); });
  req.pipe(upstream);
});
server.listen(8091, '127.0.0.1', () => console.log('SQE local-only relay listening on 127.0.0.1:8091'));
