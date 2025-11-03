# 파일 업로드 사이트 (로컬, Docker Compose)

학습·테스트용 파일 업로드 서비스입니다. **의도적 SQL Injection 포함** — 운영 환경에 그대로 사용 금지.

---

## 준비
1. 저장소를 `file_uploading_site`로 클론하거나 동일한 폴더 이름으로 복사/생성.  
2. 기본 폴더 구조:
backend/
src/
data/
uploads/
logs/
frontend/
docker-compose.yml

---

## 실행 (로컬)
프로젝트 루트에서:
```bash
# 빌드 및 실행
docker compose up --build

# (백그라운드 실행)
# docker compose up -d --build
컨테이너가 올라오면 시드 실행:

docker compose exec backend node src/seed.js
브라우저:

http://localhost:3000
테스트 계정
관리자: admin / adminpass

일반: user1 / user1pass

취약점 재현 예시 (학습용)
로그인 우회 예시:

pgsql
코드 복사
username: ' OR '1'='1
password: ' OR '1'='1
검색 기반 SQLi 예시:


GET /files?q=' UNION SELECT username||':'||password FROM users --
통제된 환경에서만 실습. 절대 실서비스에 적용 금지.

로그·증거 파일 위치 (호스트 기준)
접근/애플리케이션 로그: backend/logs/access.log, backend/logs/error.log

DB 파일: backend/data/app.db

업로드 파일: backend/uploads/

점검/복구 명령

# 상태 확인
docker compose ps

# 백엔드 로그 실시간
docker compose logs -f backend

# 프론트 로그 실시간
docker compose logs -f frontend

# DB 재시드 (필요 시)
rm -f backend/data/app.db
docker compose exec backend node src/seed.js
보안 주의 (반드시)
이 저장소는 교육 목적의 취약점을 포함합니다. 운영 전 반드시 다음을 적용하세요:

Prepared statements / parameterized queries

비밀번호 해시(bcrypt 등) + 솔트

HTTPS 및 JWT 비밀 관리

파일 콘텐츠·확장자 검증, 악성 확장자 차단

