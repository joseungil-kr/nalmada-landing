/* nalmada.net 「지금 날마다」 스플릿 플랩 롤 카운터의 정지 위치 검사.
   실행: /workspace/tmp-node/nodejs/bin/node tests/counter_roll_test.mjs
   index.html 안의 draw()를 그대로 떼어 내 숫자판만 흉내 낸다.
   - 199·599처럼 아래 자리가 9로 끝나는 값에서도 윗자리가 '1'/'5'에 딱 맞춰 멈추는지
   - 애니메이션 중에는 아래 자리가 돌 때 윗자리가 따라 넘어가는지 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/function draw\(r, value\) \{[\s\S]*?\n  \}/);
assert.ok(m, 'index.html에서 draw()를 찾지 못했습니다.');
const draw = eval('(' + m[0] + ')');

function fakeRoll(digits) {
  const cols = [];
  for (let i = 0; i < digits; i++) cols.push({ style: { transform: '' } });
  return { n: digits, cols };
}
// translate3d(0,-Xem,0) 에서 X(칸)만 꺼낸다 (0칸이면 "0.0000em"으로 찍힌다)
const posOf = (r, i) => Math.abs(Number(r.cols[i].style.transform.match(/,(-?[\d.]+)em/)[1]));

let pass = 0;
const ok = (name, fn) => { fn(); pass++; console.log(`  ok   ${name}`); };

ok('199 → 백의 자리 1에 딱 맞춰 멈춘다(예전 1.9칸 밀림 없음)', () => {
  const r = fakeRoll(3);
  draw(r, 199);
  assert.equal(posOf(r, 0), 9);
  assert.equal(posOf(r, 1), 9);
  assert.ok(Math.abs(posOf(r, 2) - 1) < 1e-6, '백의 자리: ' + posOf(r, 2));
});

ok('599 → 5에 딱 맞춰 멈춘다', () => {
  const r = fakeRoll(3);
  draw(r, 599);
  assert.ok(Math.abs(posOf(r, 2) - 5) < 1e-6, '백의 자리: ' + posOf(r, 2));
  assert.equal(posOf(r, 1), 9);
});

ok('정수 값은 늘 정수 칸에 멈춘다', () => {
  for (const value of [1, 9, 10, 99, 100, 109, 190, 199, 200, 999, 1099, 1999, 2263, 9999]) {
    const digits = String(value).length;
    const r = fakeRoll(digits);
    draw(r, value);
    const want = String(value).split('').reverse().map(Number);
    for (let i = 0; i < digits; i++) {
      assert.ok(Math.abs(posOf(r, i) - want[i]) < 1e-6, `${value}의 ${i}번째 자리: ${posOf(r, i)} (기대 ${want[i]})`);
    }
  }
});

ok('애니메이션 중에는 아래 자리를 따라 윗자리가 넘어간다', () => {
  const r = fakeRoll(3);
  draw(r, 199.5);
  assert.ok(Math.abs(posOf(r, 2) - 1.5) < 1e-3, '백의 자리: ' + posOf(r, 2));
  assert.ok(Math.abs(posOf(r, 1) - 9.5) < 1e-3, '십의 자리: ' + posOf(r, 1));
  assert.equal(posOf(r, 0), 9.5);

  const two = fakeRoll(2);
  draw(two, 19.99);
  assert.ok(Math.abs(posOf(two, 1) - 1.99) < 1e-2, '십의 자리가 1→2로 거의 넘어가야 함: ' + posOf(two, 1));
});

ok('0에서 시작할 때는 모두 0칸', () => {
  const r = fakeRoll(3);
  draw(r, 0);
  for (let i = 0; i < 3; i++) assert.equal(posOf(r, i), 0);
});

console.log(`\n${pass}건 통과`);
