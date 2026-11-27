// Node.js HTTP server for the Kubernetes activity
const http = require('http');
const os = require('os');

const PORT = 3000;
let requests = 0;

const server = http.createServer((req, res) => {
  requests += 1;
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(
    'Hello, Kubernetes!\n' +
    `Pod: ${os.hostname()}\n` +
    `Requests served by this pod: ${requests}\n`
  );
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
