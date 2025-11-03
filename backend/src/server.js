require('dotenv').config();
const app = require('./app');
const http = require('http');
const port = process.env.PORT || 8080;

const server = http.createServer(app);
server.listen(port, '0.0.0.0', () => {
  console.log(`Backend listening on port ${port}`);
});
