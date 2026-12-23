/* nalmada.net 포털 v1 — api/sites.json 스키마와 index.html·llms.txt·_headers 정합성 검사.
   실행: /workspace/tmp-node/nodejs/bin/node tests/sites_schema_test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

const data = JSON.parse(read('api/sites.json'));
const html = read('index.html');
const llms = read('llms.txt');
const headers = read('_headers');
const sitemap = read('sitemap.xml');

let pass = 0;
const ok = (name, fn) => { fn(); pass++; console.log(`  ok   ${name}`); };

const AUTH = ['none', 'login', 'blocked_risk'];
const REQUIRED_STR = ['id', 'name', 'url', 'domain', 'category', 'description', 'auth_level', 'auth_note', 'ai_tip', 'prompt_template'];
const REQUIRED_BOOL = ['has_llms_txt', 'has_api', 'has_mcp'];

ok('최상위 스키마·개수(40~100곳)와 카테고리 8종', () => {
  assert.equal(data.schema, 'nalmada-portal/1');
  assert.match(data.updated_at, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Array.isArray(data.sites));
  assert.ok(data.sites.length >= 40 && data.sites.length <= 100, 'site count: ' + data.sites.length);
  assert.equal(data.total, data.sites.length);
  assert.deepEqual(data.categories.map((c) => c.id), ['public', 'tax-law', 'life', 'health', 'ai-mcp', 'business', 'search-news', 'entertainment']);
  for (const c of data.categories) {
    assert.ok(c.name && c.description);
    assert.equal(c.count, data.sites.filter((s) => s.category === c.id).length, c.id + ' count');
    assert.equal(data.counts[c.id], c.count);
  }
});

ok('사이트 항목 필드·타입·중복 없음', () => {
  const ids = new Set(), domains = new Set();
  for (const s of data.sites) {
    for (const k of REQUIRED_STR) assert.ok(typeof s[k] === 'string' && s[k].length > 0, `${s.id}: ${k}`);
    for (const k of REQUIRED_BOOL) assert.equal(typeof s[k], 'boolean', `${s.id}: ${k}`);
    assert.ok(!ids.has(s.id), 'duplicate id ' + s.id);
    assert.ok(!domains.has(s.domain), 'duplicate domain ' + s.domain);
    ids.add(s.id); domains.add(s.domain);
    assert.match(s.url, /^https:\/\//, s.id + ' url');
    assert.ok(AUTH.includes(s.auth_level), s.id + ' auth_level ' + s.auth_level);
    assert.ok(data.categories.some((c) => c.id === s.category), s.id + ' category');
    assert.ok(s.prompt_template.length >= 20, s.id + ' prompt too short');
    assert.ok(s.description.endsWith('요.') || s.description.endsWith('요'), s.id + ' description tone');
  }
});

ok('승일 님 운영 사이트·대표 공공 사이트·두 팀 병합·신규 두 카테고리 사이트 수록', () => {
  const domains = new Set(data.sites.map((s) => s.domain));
  for (const d of ['event.nalmada.net', 'dongbiz.com', 'bohumcase.com', 'hongbo.interpiad.com', 'hopjelly.com',
    'haetsalzip.com', 'hanulgil.com', 'fwith.kr', 'interpiad.com',
    'gov.kr', 'hometax.go.kr', 'law.go.kr', 'data.go.kr', 'bizinfo.go.kr', 'k-startup.go.kr', 'work24.go.kr',
    'weather.go.kr', 'enuri.com', 'danawa.com', 'consumer.go.kr', 'korail.com', 'etk.srail.kr',
    'map.naver.com', 'map.kakao.com', 'nhis.or.kr', 'hira.or.kr',
    // 꽃이랑 팀(생활·쇼핑·교통)
    'shopping.naver.com', 'coupang.com', 'kurly.com', 'ssg.com', 'oliveyoung.co.kr', 'cjlogistics.com',
    'service.epost.go.kr', 'hanjin.com', 'kobus.co.kr', 'daangn.com', 'baemin.com',
    // 백세PD 팀(공공·세무·법률·건강)
    'korea.kr', 'smes.go.kr', 'kipris.or.kr', 'cont.insure.or.kr', 'portal.scourt.go.kr', 'ccourt.go.kr', 'klac.or.kr',
    // 검색·뉴스(2026-12-21 추가 실측)
    'naver.com', 'daum.net', 'google.com', 'bing.com', 'perplexity.ai', 'news.naver.com', 'yna.co.kr', 'mk.co.kr', 'hankyung.com',
    // 엔터테인먼트·문화(2026-12-21 추가 실측)
    'youtube.com', 'netflix.com', 'tving.com', 'wavve.com', 'comic.naver.com', 'melon.com',
    'cgv.co.kr', 'megabox.co.kr', 'nol.yanolja.com', 'ticket.yes24.com']) {
    assert.ok(domains.has(d), 'missing domain ' + d);
  }
});

ok('llms.txt·API·MCP 보유 수와 값이 근거(내 실측 + 두 팀 실측 + 신규 실측)와 맞음', () => {
  const count = (k) => data.sites.filter((s) => s[k]).length;
  assert.equal(count('has_llms_txt'), 13, 'llms.txt sites');
  assert.equal(count('has_mcp'), 4, 'mcp sites');
  const mcp = data.sites.filter((s) => s.has_mcp).map((s) => s.domain).sort();
  assert.deepEqual(mcp, ['event.nalmada.net', 'hongbo.interpiad.com', 'map.kakao.com', 'perplexity.ai']);
  for (const s of data.sites) {
    if (s.has_mcp) assert.ok(s.has_api, s.id + ' mcp implies api');
  }
  const blocked = data.sites.filter((s) => s.auth_level === 'blocked_risk').map((s) => s.domain).sort();
  assert.deepEqual(blocked, ['bing.com', 'cgv.co.kr', 'comic.naver.com', 'coupang.com', 'danawa.com', 'daum.net', 'google.com',
    'hankyung.com', 'kipris.or.kr', 'kobus.co.kr', 'map.kakao.com', 'map.naver.com', 'megabox.co.kr', 'melon.com', 'mk.co.kr',
    'naver.com', 'news.naver.com', 'nol.yanolja.com', 'oliveyoung.co.kr', 'perplexity.ai', 'service.epost.go.kr', 'shopping.naver.com',
    'smes.go.kr', 'ssg.com', 'ticket.yes24.com', 'wavve.com', 'yna.co.kr']);
  // 두 팀 실측으로 바로잡은 항목
  const byId = Object.fromEntries(data.sites.map((s) => [s.id, s]));
  assert.equal(byId.cjlogistics.has_llms_txt, true, 'CJ대한통운 llms.txt');
  assert.equal(byId.sbiz24.has_llms_txt, true, '소상공인24 llms.txt');
  assert.equal(byId['kakao-map'].has_mcp, true, '카카오맵 MCP');
  assert.equal(byId['scourt-portal'].url, 'https://portal.scourt.go.kr/', '사법정보공개포털 URL 정정');
  assert.ok(!byId['scourt-clis'], '옛 대법원 종합법률정보 id 제거');
  assert.ok(!byId.epost, '옛 우체국 id 제거(epost-parcel로 통일)');
  // 검색·뉴스·엔터테인먼트·문화 실측으로 추가한 항목
  assert.equal(byId.mk.has_llms_txt, true, '매일경제 llms.txt');
  assert.equal(byId.tving.has_llms_txt, true, '티빙 llms.txt');
  assert.equal(byId.perplexity.has_mcp, true, '퍼플렉시티 원격 MCP');
  assert.equal(byId['nol-ticket'].url, 'https://nol.yanolja.com/ticket', 'NOL 티켓 공식 리다이렉트 URL');
  assert.equal(byId['naver-news'].auth_level, 'blocked_risk', '네이버 뉴스 robots AI 봇 차단');
  assert.equal(byId.daum.has_api, true, '다음 검색 API(2027-04-02 종료 예정)');
  assert.equal(byId.bing.has_api, false, '빙 Search API 2025-08-11 종료');
  assert.equal(byId.youtube.auth_level, 'none', '유튜브 무인증');
  assert.equal(byId.netflix.auth_level, 'login', '넷플릭스 구독 로그인');
  assert.equal(byId['naver-webtoon'].domain, 'comic.naver.com', '네이버웹툰 도메인');
});

ok('index.html — 임베드 JSON이 sites.json과 같고 디렉토리 UI 요소가 있음', () => {
  const m = html.match(/<script type="application\/json" id="sitesData">([\s\S]*?)<\/script>/);
  assert.ok(m, 'sitesData script');
  assert.deepEqual(JSON.parse(m[1]), data);
  for (const id of ['directory', 'siteSearch', 'onlyNoAuth', 'catTabs', 'siteGrid', 'siteCount', 'siteEmpty', 'toast']) {
    assert.ok(html.includes(`id="${id}"`), 'missing #' + id);
  }
  assert.ok(html.includes('AI 프롬프트 복사'));
  assert.ok(html.includes('무인증만 보기'));
  assert.ok(html.includes('api/sites.json'));
  assert.ok(html.includes('https://nalmada.net/llms.txt'));
  assert.ok(html.includes('class="dash"'), '전광판 영역 유지');
  assert.ok(html.includes('function draw(r, value)'), '전광판 draw() 유지');
  for (const href of ['https://event.nalmada.net/invites', 'https://event.nalmada.net/muse-invites',
    'https://event.nalmada.net/bird-invites', 'https://event.nalmada.net/price',
    'https://event.nalmada.net/board', 'https://event.nalmada.net/trials', 'https://event.nalmada.net/deals']) {
    assert.ok(html.includes(href), '기존 서비스 링크 ' + href);
  }
});

ok('index.html — JSON-LD에 CollectionPage·ItemList·WebSite·FAQPage', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1);
  const ld = JSON.parse(blocks[0][1]);
  const types = ld['@graph'].map((n) => n['@type']);
  for (const t of ['WebSite', 'WebPage', 'CollectionPage', 'ItemList', 'FAQPage']) assert.ok(types.includes(t), 'ld ' + t);
  const siteList = ld['@graph'].find((n) => n['@type'] === 'ItemList' && n['@id'] === 'https://nalmada.net/#site-list');
  assert.ok(siteList);
  assert.equal(siteList.numberOfItems, data.sites.length);
  assert.equal(siteList.itemListElement.length, data.sites.length);
  assert.ok(siteList.itemListElement.every((it, i) => it.position === i + 1 && it.item.name && it.item.url));
  const faq = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 8, 'FAQPage 8문항');
});

ok('index.html — 초대권 카드 3장(피클·뮤즈·버드)과 데스크톱 3열·모바일 1열', () => {
  const block = html.match(/<ul class="services services--pair">([\s\S]*?)<\/ul>/);
  assert.ok(block, 'invite services block');
  const cards = [...block[1].matchAll(/<a class="card card--invite" href="([^"]+)">[\s\S]*?<h3 class="name">([^<]+)<\/h3>[\s\S]*?<span class="desc">([^<]+)<\/span>/g)];
  assert.equal(cards.length, 3, 'invite card count');
  assert.deepEqual(cards.map((c) => c[1]), [
    'https://event.nalmada.net/invites',
    'https://event.nalmada.net/muse-invites',
    'https://event.nalmada.net/bird-invites',
  ]);
  assert.deepEqual(cards.map((c) => c[2]), ['피클 초대권 공유', '뮤즈 초대권 공유', '버드 초대권 공유']);
  assert.ok(cards[2][3].includes('버드'), '버드 초대권 설명');
  assert.ok(html.includes('@media(min-width:720px){.services--pair{grid-template-columns:repeat(3,1fr)}}'), '초대권 3열');
  assert.ok(!html.includes('.services--pair{grid-template-columns:repeat(2,1fr)'), '초대권 2열 규칙 제거');
  assert.ok(html.includes('.services{display:grid;gap:12px;grid-template-columns:1fr;'), '모바일 1열');
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const svc = ld['@graph'].find((n) => n['@type'] === 'ItemList' && n['@id'] === 'https://nalmada.net/#service-list');
  assert.equal(svc.name, '날마다에서 바로 가는 일곱 곳');
  assert.equal(svc.numberOfItems, 7);
  assert.equal(svc.itemListElement.length, 7);
  assert.ok(svc.itemListElement.every((it, i) => it.position === i + 1));
  assert.deepEqual(svc.itemListElement[6].item, {
    '@type': 'WebSite',
    name: '버드 초대권 공유',
    url: 'https://event.nalmada.net/bird-invites',
    description: '네이버 버드 초대링크를 주고받고 대기 없이 무료로 시작하는 게시판입니다.',
  });
});

ok('FAQ 화면 8문항 = JSON-LD FAQPage 8문항(질문·답변 문구 동일)', () => {
  const strip = (t) => t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const section = html.match(/<section class="faq"[\s\S]*?<\/section>/);
  assert.ok(section, 'faq section');
  const view = [...section[0].matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
    .map((m) => ({ q: strip(m[1]), a: strip(m[2]) }));
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const faq = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
  const entities = faq.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer.text }));
  assert.equal(view.length, 8, '화면 FAQ 8문항');
  assert.equal(entities.length, 8, 'JSON-LD FAQ 8문항');
  assert.deepEqual(view, entities, 'FAQ 문항·답변 불일치');
  assert.equal(view[0].q, '날마다는 어떤 곳인가요?', '누락됐던 첫 문항');
});

ok('전광판·하단 통계 라벨이 「누적 방문자」로 통일(API users 기준)', () => {
  assert.ok(html.includes('<dt>누적 방문자</dt>'), '전광판 라벨');
  assert.ok(!html.includes('<dt>사용자</dt>'), '옛 사용자 라벨 없음');
  assert.ok(html.includes('setNum(document.getElementById(\'dashUsers\'), s.users, dur);'), '전광판 users 연결');
  assert.ok(html.includes("'오늘 방문자 ' + fmt(s.today) + '명 · 누적 방문자 ' + fmt(cumulative) + '명"), '하단 통계 라벨');
  assert.ok(html.includes("typeof s.users === 'number' ? s.users : s.total"), '하단 누적 방문자 = users');
  assert.ok(!html.includes("· 누적 ' + fmt(s.total)"), '옛 「누적」 라벨 없음');
});

ok('llms.txt — 포털 목적·카테고리·sites.json 구조·전체 85곳 나열', () => {
  assert.ok(llms.includes('api/sites.json'));
  assert.ok(llms.includes('auth_level'));
  assert.ok(llms.includes('has_mcp'));
  for (const c of data.categories) assert.ok(llms.includes(c.name), 'category ' + c.name);
  for (const s of data.sites) assert.ok(llms.includes(s.url), 'site url ' + s.url);
  assert.ok(llms.includes('https://event.nalmada.net/mcp'));
  assert.ok(llms.includes('https://hongbo.interpiad.com/mcp'));
  assert.ok(llms.includes('## 전체 사이트 디렉토리 (85곳)'), 'llms 전체 목록 제목');
  assert.ok(!llms.includes('대표 수록 사이트'), 'llms 옛 대표 제목 없음');
  assert.ok(llms.includes('https://event.nalmada.net/bird-invites'), 'llms 버드 초대권');
});

ok('문구 정합성 — 네 서비스·100종·8개 카테고리 나열 통일·홈 서비스 카드 4개', () => {
  const catList = data.categories.map((c) => c.name).join(', ');
  assert.ok(llms.includes('## 네 가지 서비스'), 'llms 네 가지 서비스');
  assert.ok(!llms.includes('세 가지 서비스') && !llms.includes('세 서비스'), 'llms 옛 "세 서비스" 없음');
  assert.ok(llms.includes('생필품 100종 최저가 기준선'), 'llms 100종 기준선');
  assert.ok(!llms.includes('10종 최저가'), 'llms 옛 10종 없음');
  assert.ok(llms.includes(`한국 사이트 85곳(${catList})`), 'llms 카테고리 나열');
  assert.ok(!llms.includes('공공·행정·세무·법률'), 'llms 붙여쓴 카테고리 나열 없음');
  assert.ok(!html.includes('세 서비스'), 'html 옛 "세 서비스" 없음');
  assert.ok(html.includes('날마다와 네 서비스'), 'html 네 서비스');
  assert.ok(!html.includes('공공·세무·생활·건강·사업·검색·뉴스·엔터테인먼트'), 'html 약칭 나열 없음');
  assert.ok(html.includes(`한국 사이트 85곳(${catList})`), 'html 카테고리 나열');
  const servicesBlock = html.match(/<ul class="services">([\s\S]*?)<\/ul>/);
  assert.ok(servicesBlock, 'services list');
  const cards = [...servicesBlock[1].matchAll(/<a class="card" href="([^"]+)">[\s\S]*?<h3 class="name">([^<]+)<\/h3>/g)];
  assert.deepEqual(cards.map((c) => c[2]), ['날마다.이벤트', '날마다.핫딜', '날마다.체험단', '날마다.최저가']);
  assert.deepEqual(cards.map((c) => c[1]), [
    'https://event.nalmada.net/', 'https://event.nalmada.net/deals', 'https://event.nalmada.net/trials', 'https://event.nalmada.net/price',
  ]);
  assert.ok(servicesBlock[1].includes('100종'), '최저가 카드 100종 안내');
  const svc = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
    .find((n) => n['@type'] === 'ItemList' && n['@id'] === 'https://nalmada.net/#service-list');
  assert.equal(svc.numberOfItems, 7, 'service-list 7');
  assert.equal(svc.itemListElement.find((it) => it.item.name === '날마다.최저가')?.item.url, 'https://event.nalmada.net/price');
  assert.equal(svc.itemListElement.find((it) => it.item.name === '버드 초대권 공유')?.item.url, 'https://event.nalmada.net/bird-invites');
});

ok('_headers — /api/sites.json CORS·Content-Type, sitemap lastmod', () => {
  const block = headers.split(/\n\s*\n/).find((b) => b.trim().startsWith('/api/sites.json'));
  assert.ok(block, '/api/sites.json block');
  assert.match(block, /Access-Control-Allow-Origin:\s*\*/);
  assert.match(block, /Content-Type:\s*application\/json;\s*charset=utf-8/i);
  assert.ok(headers.includes('/llms.txt'));
  assert.ok(sitemap.includes(`<lastmod>${data.updated_at}</lastmod>`));
});

console.log(`\n${pass}건 통과`);
