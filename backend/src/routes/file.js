const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const UPLOAD_DIR = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.random().toString(36).substring(2,8);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({ storage });

function verifyToken(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change-this');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// 파일 업로드: 토큰 필요, 업로드 후 files 테이블과 logs 테이블에 기록
router.post('/upload', verifyToken, upload.single('file'), (req, res) => {
  const f = req.file;
  if (!f) return res.status(400).json({ error: 'No file' });
  db.run(`INSERT INTO files(filename, storage_key, mime, size, uploader_id) VALUES (?, ?, ?, ?, ?)`,
    [f.originalname, f.filename, f.mimetype, f.size, req.user.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.run(`INSERT INTO logs(ip, user_agent, event_type, details) VALUES (?, ?, ?, ?)`,
        [req.ip, req.headers['user-agent'], 'UPLOAD', JSON.stringify({ file: f.originalname, stored: f.filename, uploader: req.user.username || req.user.id })]);
      res.json({ id: this.lastID });
    });
});

// 취약한 검색: filename LIKE 에 바로 q를 삽입함(의도적 SQLi 가능)
router.get('/', verifyToken, (req, res) => {
  const q = req.query.q || '';
  const sql = `SELECT id, filename, storage_key, mime, size, uploader_id, uploaded_at FROM files WHERE filename LIKE '%${q}%' ORDER BY uploaded_at DESC LIMIT 100`;
  db.all(sql, (err, rows) => {
    if (err) {
      db.run(`INSERT INTO logs(ip, user_agent, event_type, details) VALUES (?, ?, ?, ?)`,
        [req.ip, req.headers['user-agent'], 'SQL_ERROR', JSON.stringify({ sql, err: err.message })]);
      return res.status(500).json({ error: 'DB error', details: err.message });
    }
    res.json({ files: rows });
  });
});

// 파일 메타 조회 및 다운로드(관리자만 다운로드 허용 예시)
router.get('/:id', verifyToken, (req, res) => {
  const id = parseInt(req.params.id, 10);
  db.get('SELECT * FROM files WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Not found' });

    if (req.user.role !== 'admin') {
      db.run(`INSERT INTO logs(ip, user_agent, event_type, details) VALUES (?, ?, ?, ?)`,
        [req.ip, req.headers['user-agent'], 'DOWNLOAD_FORBIDDEN', JSON.stringify({ fileId: id, user: req.user.username || req.user.id })]);
      return res.status(403).json({ error: 'Forbidden' });
    }

    const filePath = path.join(UPLOAD_DIR, row.storage_key);
    res.download(filePath, row.filename, (err) => {
      // 다운로드 결과를 로그로 남김
      db.run(`INSERT INTO logs(ip, user_agent, event_type, details) VALUES (?, ?, ?, ?)`,
        [req.ip, req.headers['user-agent'], err ? 'DOWNLOAD_ERROR' : 'DOWNLOAD', JSON.stringify({ fileId: id, filename: row.filename, user: req.user.username || req.user.id, error: err ? err.message : null })]);
    });
  });
});

module.exports = router;
