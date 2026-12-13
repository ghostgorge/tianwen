/* 天问 · 天文科普 —— 公共脚本：导航、星空背景、工具函数 */
{
const PAGES = [
  ['index.html', '首页'],
  ['solar.html', '太阳系'],
  ['stars.html', '恒星'],
  ['cosmos.html', '星系与宇宙'],
  ['sky.html', '观星指南'],
  ['explore.html', '探索史'],
  ['quiz.html', '小测验'],
  ['glossary.html', '名词表']
];
const here = (location.pathname.split('/').pop() || 'index.html');
const logo = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="6" fill="#ffd27a"/><ellipse cx="13" cy="13" rx="12" ry="4.2" fill="none" stroke="#4fd1c5" stroke-width="1.6" transform="rotate(-20 13 13)"/><circle cx="23" cy="9" r="1.6" fill="#ff6b8b"/></svg>';

const head = document.createElement('header');
head.className = 'top';
head.innerHTML = '<div class="wrap"><a class="logo" href="index.html">' + logo + '天问</a><nav class="main" aria-label="主导航">' +
  PAGES.map(([h, t]) => '<a href="' + h + '"' + (h === here ? ' class="on" aria-current="page"' : '') + '>' + t + '</a>').join('') +
  '</nav></div>';
document.body.prepend(head);
const on = head.querySelector('a.on');
if (on) on.scrollIntoView({block: 'nearest', inline: 'center'});

// 上一页 / 下一页
const i = PAGES.findIndex(p => p[0] === here);
const nx = document.querySelector('.next');
if (nx && i >= 0) {
  const prev = PAGES[i - 1], next = PAGES[i + 1];
  nx.innerHTML = (prev ? '<a href="' + prev[0] + '"><small>上一篇</small>← ' + prev[1] + '</a>' : '<span></span>') +
                 (next ? '<a href="' + next[0] + '"><small>下一篇</small>' + next[1] + ' →</a>' : '');
}

const foot = document.createElement('footer');
foot.className = 'foot';
foot.innerHTML = '<div class="wrap"><div><strong>天问 · 天文科普</strong><br>“遂古之初，谁传道之？上下未形，何由考之？”——屈原《天问》</div>' +
  '<div>数据主要参考 NASA、IAU、国家航天局、中国科学院等公开资料，数值随新发现会更新。内容更新于 2026 年 12 月。</div>' +
  '<div>站点源码：<a href="https://github.com/ghostgorge/tianwen">github.com/ghostgorge/tianwen</a><br>欢迎提 Issue 纠错或补充。</div></div>';
document.body.append(foot);

// 移动端表格标签
for (const t of document.querySelectorAll('table.stack')) {
  const hs = [...t.querySelectorAll('thead th')].map(h => h.textContent);
  for (const r of t.querySelectorAll('tbody tr')) [...r.cells].forEach((c, k) => c.dataset.l = hs[k] || '');
}

// 星空背景
const cv = document.createElement('canvas');
cv.id = 'sky';
cv.setAttribute('aria-hidden', 'true');
document.body.prepend(cv);
const g = cv.getContext('2d');
let stars = [];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * d; cv.height = innerHeight * d;
  g.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.round(innerWidth * innerHeight / 3800);
  stars = Array.from({length: n}, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() ** 3 * 1.6 + .3, p: Math.random() * 6.28, s: .5 + Math.random() * 1.5,
    c: ['#ffffff', '#cfe0ff', '#ffe9c4', '#ffd0d8'][Math.random() * 4 | 0]
  }));
  draw(0);
}
function draw(t) {
  g.clearRect(0, 0, innerWidth, innerHeight);
  const grd = g.createRadialGradient(innerWidth * .8, innerHeight * .1, 0, innerWidth * .8, innerHeight * .1, innerWidth * .7);
  grd.addColorStop(0, 'rgba(79,209,197,.07)'); grd.addColorStop(.5, 'rgba(255,107,139,.04)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, innerWidth, innerHeight);
  for (const s of stars) {
    g.globalAlpha = .45 + .55 * Math.abs(Math.sin(s.p + t / 1000 * s.s));
    g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
  }
  g.globalAlpha = 1;
}
addEventListener('resize', size);
size();
if (!still) { const loop = t => { draw(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

// 月相计算（以 2000-01-06 18:14 UTC 新月为起点）
window.moonPhase = function (date) {
  const syn = 29.530588853;
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
  const age = ((days % syn) + syn) % syn;
  const frac = (1 - Math.cos(age / syn * 2 * Math.PI)) / 2;
  const names = [[1.0, '新月'], [6.4, '蛾眉月'], [8.4, '上弦月'], [13.8, '盈凸月'], [15.8, '满月'], [21.1, '亏凸月'], [23.1, '下弦月'], [28.5, '残月'], [30, '新月']];
  const name = names.find(n => age < n[0])[1];
  return {age, frac, name, syn};
};
// 画月亮
window.drawMoon = function (ctx, cx, cy, r, age, syn) {
  const ph = age / syn; // 0 新月 .5 满月
  ctx.save();
  ctx.fillStyle = '#2a2450'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#f3ecd2';
  ctx.beginPath();
  const waxing = ph < .5;
  const k = Math.cos(ph * 2 * Math.PI); // 1 新月 -1 满月
  // 亮面半圆
  ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !waxing);
  // 晨昏线（椭圆）
  ctx.ellipse(cx, cy, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === waxing ? true : false);
  ctx.fill();
  ctx.restore();
};
}
