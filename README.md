# UR Search

Google Maps bounds 기반으로 CityMobile 도쿄도 공실 방을 검색하는 개인용 앱입니다.

## Stack

- Frontend: Vue.js + TypeScript + Pinia
- Backend: Hono + TypeScript
- ORM: Prisma
- DB: PostgreSQL + PostGIS

## Local Setup

```bash
npm install
docker compose up -d
cp apps/api/.env.example apps/api/.env
npm run prisma:migrate
npm run dev:api
npm run dev:web
```

프론트에서 실제 Google Maps를 보려면 `apps/web/.env.local`에 API key를 설정합니다.

```text
VITE_GOOGLE_MAPS_API_KEY=...
```

API 기본 주소는 Vite proxy 기준으로 `/api`를 사용합니다.

## Docs

- [제품 사양](docs/product-spec.md)
- [DB 테이블 설계](docs/database-schema.md)
- [프론트엔드 레이어 규칙](docs/frontend-layer-rules.md)

## Manual Termux Deploy

Termux 안에 이 레포가 `~/ur-search`로 clone되어 있고 SSH 접속이 가능하다는 전제입니다.

Termux 최초 준비:

```bash
pkg update
pkg install git nodejs-lts postgresql openssh
npm install -g pm2
```

Termux에서 PostgreSQL을 직접 쓰는 경우:

```bash
initdb $PREFIX/var/lib/postgresql
pg_ctl -D $PREFIX/var/lib/postgresql start
createdb ur_search
```

PC에서 수동 배포:

```powershell
$env:TERMUX_HOST="<phone-ip>"
$env:TERMUX_PORT="8022"
$env:TERMUX_USER="<termux-user>"
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-termux.ps1
```

또는 Termux 안에서 직접:

```bash
cd ~/ur-search
chmod +x scripts/deploy-termux.sh
scripts/deploy-termux.sh
```

배포 스크립트는 운영용 migration 명령인 `npm run prisma:deploy`를 사용합니다.
