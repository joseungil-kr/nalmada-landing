# nalmada.net — 휴먼 + AI 비서 겸용 한국 사이트 링크포털

`https://nalmada.net` 루트 도메인에서 열리는 날마다 허브 + 한국 사이트 링크포털입니다.
사람은 카테고리·검색·무인증 필터로 사이트를 찾고 **AI 프롬프트 복사**로 AI 비서에게 맡기며, AI 비서는 `/llms.txt`와 `/api/sites.json`을 바로 읽습니다.

- **날마다.이벤트** → https://event.nalmada.net/
- **날마다.핫딜** → https://event.nalmada.net/deals
- **날마다.체험단** → https://event.nalmada.net/trials
- **날마다.최저가** → https://event.nalmada.net/price

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체 (CSS·JS 포함, 외부 스크립트·CDN 없음). 「지금 날마다」 숫자는 스플릿 플랩 롤 카운터(라벨 `누적 방문자` = `/api/stats` `users`). 서비스 카드 4개 + 초대권 카드 3개(피클·뮤즈·버드). 사이트 디렉토리(카테고리·검색·무인증 필터·프롬프트 복사). JSON-LD: Organization·WebSite·WebPage·CollectionPage·ItemList(사이트 85 + 서비스 7)·FAQPage(화면 FAQ 8문항과 동일) |
| `api/sites.json` | 사이트 디렉토리 정본 데이터 (스키마 `nalmada-portal/1`, 85곳·8개 카테고리, CORS `*`). `index.html`에도 같은 데이터를 `#sitesData`로 임베드 |
| `llms.txt` | AI 검색·챗봇이 읽는 포털 요약 — 카테고리, `api/sites.json` 구조·필터링 팁, 전체 사이트 디렉토리(85곳 전체 나열), 날마다 서비스·초대권 게시판 3곳 |
| `WavvePADO-Regular.woff2` | 브랜드 제목용 웨이브파도체 (자체 호스팅, preload) |
| `og.png` | 링크 공유 미리보기 1200×630 |
| `favicon.svg` · `favicon-32.png` | 파비콘 (SVG·PNG 32) |
| `apple-touch-icon.png` | iOS 홈 화면 아이콘 180×180 |
| `404.html` | 없는 주소 안내 페이지 |
| `_headers` | 보안 헤더, 캐시, `/api/sites.json` CORS·Content-Type |
| `robots.txt`, `sitemap.xml` | 검색 로봇 안내 · AI 검색봇(GPTBot·PerplexityBot·ClaudeBot·Google-Extended 등) 허용 |
| `30c93f9bd6b2f97423c448abd5664b1b.txt` | IndexNow 키 파일 (Bing·Yandex 색인 알림용) |

## api/sites.json

- 최상위: `schema`, `name`, `description`, `portal`, `updated_at`, `source_note`, `auth_levels`, `categories[]`, `total`, `counts`, `sites[]`
- `sites[]`: `id`, `name`, `url`, `domain`, `category`(`public`·`tax-law`·`life`·`health`·`ai-mcp`·`business`·`search-news`·`entertainment`), `description`, `auth_level`(`none`·`login`·`blocked_risk`), `auth_note`, `has_llms_txt`, `has_api`, `has_mcp`, `owned`, `ai_tip`, `prompt_template`
- URL·`llms.txt`·`robots.txt`·차단 여부는 2026-12-21 HTTP로 확인했고, 꽃이랑 팀(생활·쇼핑·교통 20곳)과 백세PD 팀(공공·세무·법률·건강 20곳)의 실측 JSON을 병합한 뒤, 검색·뉴스 9곳(`search-news`)과 엔터테인먼트·문화 10곳(`entertainment`)을 실측해 추가했습니다. 사이트를 추가·수정할 때는 `api/sites.json`, `index.html`의 `#sitesData`·JSON-LD, `llms.txt`를 함께 맞춘 뒤 아래 검사를 돌립니다.

## 검사

```bash
/workspace/tmp-node/nodejs/bin/node tests/counter_roll_test.mjs
/workspace/tmp-node/nodejs/bin/node tests/sites_schema_test.mjs
```

- `counter_roll_test.mjs`: 「지금 날마다」 전광판 카운터가 199·599처럼 아래 자리가 9로 끝나는 값에서도 윗자리를 1·5에 딱 맞춰 멈추는지, 애니메이션 중에는 윗자리가 따라 넘어가는지 확인합니다(5건). `index.html`의 `draw()`를 그대로 떼어 내 숫자판만 흉내 냅니다.
- `sites_schema_test.mjs`: `api/sites.json` 필드·개수·중복, `index.html` 임베드 JSON 일치, JSON-LD(`CollectionPage`·`ItemList`·`WebSite`·`FAQPage`), 초대권 카드 3장·3열 배치, FAQ 화면·JSON-LD 8문항 일치, 「누적 방문자」 라벨 통일, `llms.txt`(전체 85곳 제목·버드 초대권), `_headers`, `sitemap.xml` 정합성과 문구(네 서비스·100종·8개 카테고리 나열·홈 서비스 카드 4개)를 확인합니다(12건).

## 로컬에서 보기

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 배포 (Cloudflare Pages)

Cloudflare Pages 프로젝트 `nalmada-landing`에 직접 업로드 방식으로 배포되어 있고, `nalmada.net`·`www.nalmada.net`이 연결되어 있습니다. Git 연동이 없으므로 수정 후에는 다시 업로드해야 합니다.

```bash
export PATH=$HOME/.local/node-v22.14.0-linux-x64/bin:$PATH
export CLOUDFLARE_API_TOKEN="$CF_HONGBO_PAGES_D1_DNS"
export CLOUDFLARE_ACCOUNT_ID=dade051209d366ac970165fcbfbad3e8
cd work/nalmada-landing && npx wrangler pages deploy . --project-name=nalmada-landing --branch=main
```

토큰은 vault named secret(`CF_HONGBO_PAGES_D1_DNS`)에서 셸 명령에 자동 주입됩니다. 저장소 이름은 `joseungil-kr/nalmada-landing`입니다.
