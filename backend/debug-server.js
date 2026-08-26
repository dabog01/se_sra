const http = require('http');

const port = 4000; // usa 4000 SI y SOLO SI netstat dice que está libre

const server = http.createServer((req, res) => {
  console.log(`➡️  ${req.method} ${req.url}`);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(
    JSON.stringify({
      status: 'ok',
      url: req.url,
      method: req.method,
      ts: new Date().toISOString(),
    })
  );
});

server.listen(port, () => {
  console.log(`DEBUG HTTP server running on port ${port}`);
});
