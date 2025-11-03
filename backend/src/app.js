const express = require('express');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const filesRoutes = require('./routes/file');

const app = express();
app.use(helmet());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// CORS 설정 (env 기반)
const corsOrigins = (process.env.CORS_ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
app.use(cors({ origin: corsOrigins }));

// 로그 디렉토리 준비
const LOG_DIR = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

// access log (morgan)
const accessLogStream = fs.createWriteStream(path.join(LOG_DIR, 'access.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream }));

// 라우트
app.use('/auth', authRoutes);
app.use('/files', filesRoutes);

// 헬스체크
app.get('/health', (req, res) => res.json({ ok: true }));

// 에러 핸들러: 에러 로그 남기고 500 반환
app.use((err, req, res, next) => {
  const errLog = path.join(LOG_DIR, 'error.log');
  const line = `${new Date().toISOString()} ${req.ip} ${req.method} ${req.originalUrl} ${err.stack}\n`;
  fs.appendFileSync(errLog, line);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

module.exports = app;
