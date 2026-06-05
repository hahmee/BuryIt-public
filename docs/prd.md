# PRD: BuryIt

## 한 줄 정의

실패·흑역사·비밀을 익명으로 "묘비"에 묻고, 헌화로 위로받고, 극복했을 때 승천시키는 소셜 플랫폼.

## 목표

사람들이 안고 사는 후회·실패·비밀을 비공개로 묻거나 익명으로 공유해 의례적으로 떠나보낼 수 있는 공간을 제공한다. 회복 흐름은 `Bury → Respect → Ascend` — 묻기, 헌화·댓글, 승천(명예의 전당) 3단계.

## 사용자

세 가지 페르소나가 같은 화면을 다른 동기로 사용한다.

- **익명성 우선** — 신원이 묘비에 노출되지 않는다는 보장이 핵심. OAuth(Google/GitHub/Apple) 또는 매직 링크로 가입하지만, 묘비 자체는 익명. (`src/features/auth/`)
- **위치 기반 탐색** — Google Places POI 와 Mapbox 클러스터링으로 "내 동네/관심 지역" 의 묘비를 발견. (`src/features/map/`, `src/features/place/`)
- **카테고리·해시태그 공감** — 9개 카테고리(관계·실패·흑역사·후회·비밀·꿈·과거의 나·상실·기타)와 자유 해시태그로 비슷한 경험 모음. (`src/constants/categories.ts`)

## 핵심 기능

1. **Bury (묻기)** — 제목·시기·사연·이미지·카테고리·위치·묘비 스타일 9종 입력 후 R.I.P. 확정. AI 위로 메시지 동반. (`src/features/burial/`)
2. **Pay Respects (헌화·댓글)** — 묘비에 꽃을 놓고 익명 댓글로 추모. graphcache optimistic 으로 즉시 반영. (`src/features/tombstone/`)
3. **Graveyard (내 묘지)** — 사용자가 묻은 묘비 목록을 분위기 있게 모아 보여주는 개인 공간. (`src/features/graveyard/`)
4. **Feed (피드)** — Hot/Fresh/Random 정렬, 국가·해시태그 필터, pgvector 기반 유사 묘비 추천. (`src/features/feed/`)
5. **World Map (지도)** — Mapbox 네이티브 클러스터링, 뷰포트 쿼리, 핫스팟·근처 묘비 탐색. (`src/features/map/`)
6. **Ascend (승천)** — 극복한 이야기와 이미지를 추가해 묘비를 명예의 전당으로 승격. (`src/features/ascension/`)
7. **Hall of Fame (명예의 전당)** — 승천한 묘비 랭킹 — 회복의 공유 게시판. (`src/features/hall-of-fame/`)

## MVP 제외 사항

코드·문서에서 의도적으로 빠진 항목.

- **Playwright E2E** — 도입 결정 별도 ADR 대기. 현재는 Vitest unit/component + MSW 만. (`docs/testing-strategy.md`)
- **CSRF synchronizer 토큰** — SameSite 쿠키로 1차 방어, synchronizer 패턴은 백로그.
- **BFF 응답 가공·필드 변환** — `app/api/graphql` 은 인증 관심사(쿠키 첨부·refresh) 에 한정.
- **Explore URL 동기화** — 검색어·필터를 URL 에 노출하지 않고 페이지 이탈 시 휘발(의도). (`src/features/explore/`)

## 디자인 방향

- 다크 모드 우선, 라이트는 보조 (`next-themes` + `.dark` 클래스, oklch 색공간).
- 무채색 zinc 베이스 + 브랜드 violet(메인 CTA) · gold(승천) · pink(헌화) · cyan(해시태그) 포인트.
- 묘비/카드가 주인공 — 인물·아바타 강조 X, 글래스(blur) 패널로 묘비 위에 정보를 띄운다.
- 자세한 토큰·컴포넌트 클래스: `docs/ui_guide.md`.
