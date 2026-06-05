# BuryIt API

NestJS + GraphQL + Prisma 기반 BuryIt 백엔드입니다.

## 주요 구현

- JWT 인증, 소셜 로그인, magic link 흐름
- 묘비, 댓글, 존중 표시, 신고, 장소, 검색 도메인 모듈
- Prisma schema/migration 기반 PostgreSQL 모델링
- pgvector 기반 유사 묘비 검색
- Redis 캐싱과 k6 부하테스트 결과 문서화
- R2/S3 compatible object storage 업로드

## 실행

```bash
pnpm install
cp .env.example .env
pnpm prisma:generate
pnpm start:dev
```

로컬 DB가 필요하면 Docker Compose 파일을 참고합니다.

```bash
pnpm docker:db
pnpm migrate:dev
pnpm seed
```

