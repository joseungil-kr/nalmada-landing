# nalmada.net 루트 히어로 페이지

`https://nalmada.net` 루트 도메인에서 열리는 한 장짜리 소개 페이지입니다. 세 서비스로 이동하는 카드만 둡니다.

- **날마다.이벤트** → https://event.nalmada.net/
- **날마다.핫딜** → https://event.nalmada.net/deals
- **날마다.체험단** → https://event.nalmada.net/trials

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체 (CSS·JS 포함, 외부 스크립트·CDN 없음). 「지금 날마다」 숫자는 스플릿 플랩 롤 카운터. JSON-LD: Organization·WebSite·WebPage·ItemList·FAQPage |
| `WavvePADO-Regular.woff2` | 브랜드 제목용 웨이브파도체 (자체 호스팅, preload) |
| `og.png` | 링크 공유 미리보기 1200×630 |
| `favicon.svg` · `favicon-32.png` | 파비콘 (SVG·PNG 32) |
| `apple-touch-icon.png` | iOS 홈 화면 아이콘 180×180 |
| `404.html` | 없는 주소 안내 페이지 |
| `robots.txt`, `sitemap.xml` | 검색 로봇 안내 · AI 검색봇(GPTBot·PerplexityBot·ClaudeBot·Google-Extended 등) 허용 |
| `llms.txt` | AI 검색·챗봇이 읽는 서비스 요약 (Markdown) |
| `30c93f9bd6b2f97423c448abd5664b1b.txt` | IndexNow 키 파일 (Bing·Yandex 색인 알림용) |

## 검사

```bash
/workspace/tmp-node/nodejs/bin/node tests/counter_roll_test.mjs
```

「지금 날마다」 전광판 카운터가 199·599처럼 아래 자리가 9로 끝나는 값에서도 윗자리를 1·5에 딱 맞춰 멈추는지, 애니메이션 중에는 윗자리가 따라 넘어가는지 확인합니다(5건). `index.html`의 `draw()`를 그대로 떼어 내 숫자판만 흉내 냅니다.

## 로컬에서 보기

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 배포 (Cloudflare Pages)

1. Cloudflare 대시보드 → Workers & Pages → Create → Pages → **Connect to Git** → 이 저장소 선택
2. Framework preset: **None**, Build command: *(비움)*, Build output directory: **/**
3. 배포 후 Settings → Custom domains → **nalmada.net** 추가 (zone이 같은 계정이면 프록시 레코드가 자동 생성됩니다)
4. `www`가 필요하면 `www.nalmada.net`도 같은 방식으로 추가

저장소 이름은 `joseungil-kr/nalmada-landing`입니다.

## 배포

Cloudflare Pages 프로젝트 `nalmada-landing`에 직접 업로드 방식으로 배포되어 있고, `nalmada.net`·`www.nalmada.net`이 연결되어 있습니다. Git 연동이 없으므로 수정 후에는 다시 업로드해야 합니다(배포 명령과 계정 정보는 저장소 밖 비공개 메모에 둡니다).
