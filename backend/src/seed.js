const db = require('./db');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const uploads = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploads)) fs.mkdirSync(uploads, { recursive: true });

db.serialize(() => {
  const adminHash = bcrypt.hashSync('adminpass', 10);
  const userHash  = bcrypt.hashSync('user1pass', 10);

  db.run(
    `INSERT OR IGNORE INTO users(username, password, role, name)
     VALUES ('admin', ?, 'admin', 'Administrator')`,
    [adminHash]
  );
  db.run(
    `INSERT OR IGNORE INTO users(username, password, role, name)
     VALUES ('user1', ?, 'user', 'Normal User')`,
    [userHash]
  );

  const exampleStoryPath = path.join(uploads, 'example-story.json');
  if (!fs.existsSync(exampleStoryPath)) {
    fs.writeFileSync(
      exampleStoryPath,
      JSON.stringify({ title: "ECC의 비밀 - 미공개 시나리오", secret: "이곳에 결말이 있다." }, null, 2)
    );
  }
  const stat = fs.statSync(exampleStoryPath);

  db.run(
    `INSERT OR IGNORE INTO files(filename, storage_key, mime, size, uploader_id)
     VALUES ('story_secret.json', ?, 'application/json', ?, 1)`,
    [path.basename(exampleStoryPath), stat.size],
    (err) => { if (err) console.error('Seed files error:', err); }
  );

  console.log('Seed users/files done.');
});
