# nalmada.net 루트 히어로 페이지

`https://nalmada.net` 루트 도메인에서 열리는 한 장짜리 소개 페이지입니다. 세 서비스로 이동하는 카드만 둡니다.

- **날마다.이벤트** → https://event.nalmada.net/
- **날마다.핫딜** → https://event.nalmada.net/deals
- **날마다.체험단** → https://event.nalmada.net/trials

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체 (CSS 포함, 외부 스크립트·CDN 없음) |
| `WavvePADO-Regular.woff2` | 브랜드 제목용 웨이브파도체 (자체 호스팅) |
| `og.png` | 링크 공유 미리보기 1200×630 |
| `favicon.svg` | 파비콘 |
| `404.html` | 없는 주소 안내 페이지 |
| `robots.txt`, `sitemap.xml` | 검색 로봇 안내 |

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

## 실제 배포 상태 (2026-12-09)

- Cloudflare Pages 프로젝트 `nalmada-landing` → https://nalmada-landing.pages.dev
- 커스텀 도메인: `nalmada.net`, `www.nalmada.net` (프록시 CNAME → `nalmada-landing.pages.dev`)
- 프로젝트는 Git 연동 없이 **직접 업로드** 방식이라, 수정 후에는 다시 배포해야 합니다:

```powershell
$env:CLOUDFLARE_API_TOKEN = (Get-Content C:\v6-tools\.cf_token -Raw).Trim()
$env:CLOUDFLARE_ACCOUNT_ID = "dade051209d366ac970165fcbfbad3e8"
npx --yes wrangler@3 pages deploy . --project-name=nalmada-landing --branch=main
```
