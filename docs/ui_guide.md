# UI 디자인 가이드

> 디자인 토큰의 진원지는 `src/app/globals.css` · `src/app/theme.css` · `src/components/ui/`. 이 문서는 그 결과를 한 장으로 모은 매뉴얼이다 — 충돌이 생기면 코드를 신뢰한다.

## 디자인 원칙

1. **장례·추모 메타포지만 무겁지 않게** — flat + glass. 묘비를 다루지만 우울한 검은색 일변도가 아니라 zinc 베이스 위에 violet/gold 포인트로 호흡을 준다.
2. **묘비/카드가 주인공** — 익명 플랫폼이므로 인물·아바타·실명을 강조하지 않는다. 카드와 패널이 화면 중심.
3. **다크 우선, 라이트는 보조** — `next-themes` + `.dark` 클래스 기반. 라이트 토큰도 정의돼 있지만 주요 화면은 다크 무드를 전제로 디자인한다.

## 안 하는 것 (BuryIt 안티패턴)

| 금지 | 이유 |
|------|------|
| gradient-text (배경 그라데이션 텍스트) | AI SaaS 랜딩 페이지의 클리셰 |
| "Powered by AI" 배지 | 사용자에게 가치 없는 장식 |
| 인디고/네온 그라디언트 | violet 브랜드와 충돌. 컬러 톤 흐려짐 |
| 모든 카드에 동일 radius | rounded-md/xl/2xl/full 은 위계 표현용 — 일괄 통일은 정보 평탄화 |
| 배경 gradient orb (blur-3xl 원형) | AI 랜딩 페이지 장식. BuryIt 어디에도 없음 |

## 의도된 패턴 (안티패턴 아님 — 사용처 명시)

| 패턴 | 사용처 | 이유 |
|------|--------|------|
| `backdrop-blur-xl` (glass) | FloatingDetailPanel · MobileTombstoneSheet · 헤더 | 지도 위에 정보를 띄울 때 배경 컨텍스트 유지 |
| brand violet + `shadow-brand/25` | 메인 CTA(Bury·Brand 버튼)만 | 행동 유도 한정 — 일반 카드에는 쓰지 않음 |
| `rounded-2xl` | 지도 패널 한정 (FloatingDetailPanel) | Card 는 `rounded-xl`, input 은 `rounded-md` 로 위계 분리 |

## 색상 (oklch)

다크 모드 기준 (라이트는 `globals.css:9-30`).

### 배경·전경
| 용도 | 변수 | 다크 값 |
|------|------|---------|
| 페이지 | `--background` | `oklch(0.145 0 0)` |
| 카드 | `--card` | `oklch(0.205 0 0)` |
| Primary | `--primary` | `oklch(0.922 0 0)` |
| Foreground | `--foreground` | `oklch(0.985 0 0)` |
| Border | `--border` | `oklch(1 0 0 / 10%)` |
| Ring (focus) | `--ring` | `oklch(0.627 0.265 303.9 / 50%)` (violet) |

### 브랜드 (도메인 시맨틱)
| 용도 | 변수 | 값 |
|------|------|-----|
| 메인 CTA | `--brand` | `oklch(0.627 0.265 303.9)` (violet) |
| 호버 | `--brand-hover` | `oklch(0.56 0.24 303.9)` |
| 해시태그·링크 | `--brand-secondary` | `oklch(0.78 0.15 196)` (cyan) |
| 승천(Ascended) | `--brand-gold` | `oklch(0.82 0.16 85)` |
| 헌화(Respect) | `--brand-respect` | `oklch(0.72 0.19 350)` (pink) |
| 위험 | `--destructive` | `oklch(0.704 0.191 22.216)` |

출처: `src/app/globals.css:9-102` + `src/app/theme.css`.

## 타이포그래피

| 폰트 | CSS 변수 | 용도 |
|------|---------|------|
| Inter | `--font-sans` | 본문·UI 기본 |
| Geist Mono | `--font-mono` | 코드·기술 텍스트 |
| Poppins 600 | `--font-poppins` | 로고 강조 |

출처: `src/lib/font.ts`.

자주 쓰는 클래스(상위 5):

| 용도 | 스타일 |
|------|--------|
| 본문/설명 | `text-sm text-foreground` |
| 라벨·메타 | `text-xs text-muted-foreground` |
| 섹션 제목 | `text-lg font-semibold` |
| 카드 제목 | `text-base font-medium` |
| 본문 가독 | `text-sm leading-relaxed` |

## 컴포넌트 (코드 인용)

### Button (`src/components/ui/button.tsx`)

```
base:    inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md
         text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50

default: bg-primary text-primary-foreground shadow-xs hover:bg-primary/90
brand:   rounded-full bg-brand text-brand-foreground font-semibold hover:bg-brand-hover
         shadow-sm shadow-brand/25
gold:    rounded-full bg-brand-gold text-zinc-900 font-semibold hover:bg-brand-gold/90
         shadow-sm shadow-brand-gold/25
outline: border bg-background shadow-xs hover:bg-accent dark:bg-input/30
icon-ghost: rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white bg-transparent

size default: h-9 px-4 py-2
size icon:    size-11 sm:size-9        (모바일 44px 최소 터치)
size pill:    h-11 px-6 py-3
```

### Card (`src/components/ui/card.tsx`)

```
bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm
```

### Input (`src/components/ui/input.tsx`)

```
flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs
focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
```

### Dialog (`src/components/ui/dialog.tsx`)

```
overlay: fixed inset-0 z-50 bg-black/50
content: bg-background fixed top-[50%] left-[50%] z-50 w-full max-w-[calc(100%-2rem)]
         rounded-lg border p-6 shadow-lg + animate-in/zoom-out-95
```

### 도메인 패턴 — FloatingDetailPanel (지도)

```
rounded-2xl border border-white/10 bg-zinc-900/95 shadow-2xl backdrop-blur-xl
```

### 도메인 패턴 — MobileTombstoneSheet (바텀시트)

```
시트:  rounded-t-xl border-t border-zinc-800 bg-zinc-900/95 backdrop-blur-xl lg:hidden
핸들:  h-1 w-8 rounded-full bg-zinc-600
```

## 레이아웃 (`src/components/layout/AppShell.tsx`)

- 헤더: `h-14` 고정.
- 데스크톱 사이드바: `w-64`, collapsed `w-16`. `sticky top-14 h-[calc(100vh-3.5rem)]`, `border-r border-zinc-800/50`. `(main)` 그룹의 parallel route `@sidebar` 를 그대로 렌더.
- 모바일 메뉴: `w-72`, 좌측 슬라이드 인. 백드롭 `bg-black/60 backdrop-blur-sm`.
- 본문: feature 별 자체 max-width — 일괄 컨테이너 강제하지 않음.

## Border radius / 간격

`--radius: 0.625rem` (10px) 기준. `--radius-{sm,md,lg,xl}` 은 ±2/4px 파생.

| 요소 | 클래스 |
|------|--------|
| 필 버튼 (Brand/Gold CTA) | `rounded-full` |
| Card | `rounded-xl` |
| 지도 Floating 패널 | `rounded-2xl` |
| Input·Button default | `rounded-md` |
| Dialog Content | `rounded-lg` |

## 애니메이션

라이브러리: **motion** 만 사용. gsap 은 설치돼 있으나 호출 0건. Tailwind `animate-*` + `tw-animate-css`.

실제 사용 패턴 5개:

1. 모바일 메뉴 좌측 슬라이드 — `initial={{ x: '-100%' }} animate={{ x: 0 }}`
2. 바텀시트 하단 슬라이드 — `initial={{ y: '100%' }}`
3. FloatingDetailPanel — fade + scale (`initial={{ opacity: 0, x: -20, scale: 0.95 }}`)
4. 헌화 꽃 5개 흩어짐 — 0.8s, opacity·scale·x/y
5. UserLocation pulse — `scale: [1, 1.8], opacity: [0.5, 0]`

기타: Dialog/Sheet/Popover 의 Tailwind `animate-in / fade-in / slide-in-from-* / zoom-in-95`. 테마 전환 reveal(`globals.css:195-211`)은 `clip-path: circle(...)` View Transition.

**금지**: orb blur-3xl 장식, 글로우 펄스, gradient-text. (안티패턴 표 참고)

## 아이콘

- **lucide-react** (주력) — 시스템·UI 아이콘. Dialog/Select/Checkbox 등.
- **@phosphor-icons/react** (보조) — 브랜드·도메인 아이콘 (Fire·Skull·Ghost·TrendUp·MagnifyingGlass).
- 기본 크기: `size-4` (16px). Button 의 `[&_svg:not([class*='size-'])]:size-4` 로 자동 적용.
- 로딩: `<Loader2 className='animate-spin' />`.
- 아이콘 컨테이너(둥근 배경 박스)로 감싸지 않는다 — 텍스트와 같은 라인 흐름에 둔다.
