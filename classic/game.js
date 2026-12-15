/* 别加塞！· 中国城市第一人称通勤驾驶 — 纯前端小游戏，无依赖 */
(() => {
'use strict';

/* ---------- 基础工具 ---------- */
const W = 960, H = 600;
const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const pick = arr => arr[(Math.random() * arr.length) | 0];
const ri = n => (Math.random() * n) | 0;
const hash = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const FONT = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const escapeHtml = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');

let dpr = 1;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener('resize', resize);

function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function poly(pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); }

/* ---------- 中国城市档案 ---------- */
const CITIES = [
  {
    id:'beijing', name:'北京', region:'国贸 · 东三环早高峰', glyph:'🏙️', plate:'京A', lat:39.9042, lon:116.4074,
    tagline:'沿东三环驶过国贸楼群，远处能看到中国尊的剪影。',
    rule:'匝道口车流汇合，前车打灯准备切入时，先看相邻车道，再变道或轻刹留出距离。',
    fact:'北京城市副中心和中心城区之间有通勤轨道相连。',
    sky:['#8cc9f2','#ffe2a7'], sun:{x:770,y:44,r:64,c:'#ffd894'},
    ground:'#a8c58d', road:'#545c68', edge:'#fff0c9',
    bld:['#88a6c2','#a8b8c3','#7c93a8','#c0b29d'],
    tree:'round', night:false, landmark:'cctv', weather:'haze',
    mix:['sedan','sedan','sedan','taxi','van','bus'], taxi:'#347fc3', bus:'#f1cd43',
    colors:['#f7f3e8','#354253','#a8b3bf','#c74d4d','#3e789f','#c7d2d8'],
    cutRate:.30, speed:96, spawn:1.05, cue:1.5, goal:3.2, timer:72
  },
  {
    id:'shanghai', name:'上海', region:'陆家嘴 · 黄浦江沿线', glyph:'🌆', plate:'沪A', lat:31.2304, lon:121.4737,
    tagline:'沿黄浦江穿过陆家嘴，东方明珠和滨江绿地从窗边掠过。',
    rule:'高架入口车流密；遇到突然并线，先稳住方向，必要时减速让出安全距离。',
    fact:'上海拥有多条跨越黄浦江的桥梁和隧道。',
    sky:['#86d5e8','#ffe0b2'], sun:{x:180,y:65,r:52,c:'#ffd78c'},
    ground:'#9bc9ae', road:'#515b64', edge:'#f5ead1',
    bld:['#79a6bd','#88b9c5','#a7a69e','#6d8b9d'],
    tree:'round', night:false, landmark:'pearl', weather:'steam',
    mix:['sedan','sedan','taxi','taxi','van','bus'], taxi:'#42a5a5', bus:'#e5ca44',
    colors:['#eee9dd','#33404b','#a4b0b8','#d4544a','#4d7f9e','#d2d9d7'],
    cutRate:.34, speed:108, spawn:.95, cue:1.25, goal:3.4, timer:74
  },
  {
    id:'guangzhou', name:'广州', region:'珠江新城 · 花城大道', glyph:'🌉', plate:'粤A', lat:23.1291, lon:113.2644,
    tagline:'沿珠江新城驶过花城广场，广州塔映在开阔的天际线上。',
    rule:'快速路出口接主路；正常汇入留足空间，遇到突然切线再及时避让。',
    fact:'广州塔昵称“小蛮腰”，矗立在珠江新城对岸。',
    sky:['#7fc8ee','#ffe0a0'], sun:{x:790,y:46,r:66,c:'#ffe39a'},
    ground:'#a8c987', road:'#555c62', edge:'#fff1ce',
    bld:['#8eb3c2','#9ebfca','#7fa1b3','#c6b79e'],
    tree:'round', night:false, landmark:'canton', weather:'haze',
    mix:['sedan','sedan','taxi','van','bus','sedan'], taxi:'#39a9a1', bus:'#f0d247',
    colors:['#f4f0e8','#36434c','#9aaab4','#c9574f','#45799b','#d0d6ce'],
    cutRate:.37, speed:114, spawn:.90, cue:1.18, goal:3.5, timer:74
  },
  {
    id:'shenzhen', name:'深圳', region:'福田 · 深南大道', glyph:'🌇', plate:'粤B', lat:22.5431, lon:114.0579,
    tagline:'沿深南大道经过福田中心区，玻璃幕墙和街心绿地一路展开。',
    rule:'多车道车流切换频繁；保持车距，确认盲区后再变道，别跟着急切的车抢道。',
    fact:'深圳湾口岸连接深圳与香港，是重要的陆路口岸之一。',
    sky:['#77c9f0','#f6d4a4'], sun:{x:175,y:57,r:56,c:'#ffd892'},
    ground:'#9bc58b', road:'#4c5662', edge:'#fff0ca',
    bld:['#7398b9','#84adbf','#8b9eae','#b6b7b0'],
    tree:'round', night:false, landmark:'pingan', weather:'steam',
    mix:['sedan','sedan','taxi','van','bus','sedan'], taxi:'#42a798', bus:'#e8cd45',
    colors:['#f3efe6','#303e4b','#a4adb7','#bf504b','#3f7795','#d1d7d4'],
    cutRate:.40, speed:120, spawn:.84, cue:1.05, goal:3.6, timer:76
  },
  {
    id:'chengdu', name:'成都', region:'天府大道 · 双子塔片区', glyph:'🐼', plate:'川A', lat:30.5728, lon:104.0668,
    tagline:'天府大道两侧有绿荫与街巷，双子塔在远处逐渐靠近。',
    rule:'通勤车流节奏较缓；即使前车突然并线，也留出空间平稳通过，不急打方向。',
    fact:'成都有大熊猫繁育研究基地，也是熊猫生活的重要栖息地之一。',
    sky:['#91c9e4','#f5d6a4'], sun:{x:790,y:52,r:54,c:'#ffe1a0'},
    ground:'#abc58d', road:'#555b61', edge:'#f5e9cc',
    bld:['#869fa9','#a8b4a9','#8697a3','#c5b6a3'],
    tree:'round', night:false, landmark:'panda', weather:'petals',
    mix:['sedan','sedan','taxi','van','bus','sedan'], taxi:'#3c9a87', bus:'#e8d452',
    colors:['#f1eee5','#34404a','#a5b0b5','#c45c50','#4c7a92','#d7d8cd'],
    cutRate:.41, speed:118, spawn:.82, cue:1.08, goal:3.7, timer:78
  },
  {
    id:'chongqing', name:'重庆', region:'渝中 · 两路口立交', glyph:'🌁', plate:'渝A', lat:29.5630, lon:106.5516,
    tagline:'沿着山城立交起伏前行，跨江桥、坡道和吊脚楼层层错落。',
    rule:'坡道与立交入口较密；前车切入时先减速稳住车距，再寻找安全时机变道。',
    fact:'重庆因地形起伏和跨江道路，被称作山城。',
    sky:['#8ab8d3','#f2c59a'], sun:{x:780,y:54,r:50,c:'#ffd68b'},
    ground:'#879f87', road:'#4a535e', edge:'#ffe6bd',
    bld:['#7d8c9c','#a08e82','#76899a','#b39d85'],
    tree:'round', night:false, landmark:'hongya', weather:'steam',
    mix:['sedan','sedan','taxi','van','bus','sedan'], taxi:'#40a78d', bus:'#e9cb48',
    colors:['#eeeae1','#303b48','#9eaab4','#c6534e','#46799b','#d0d4cf'],
    cutRate:.44, speed:128, spawn:.78, cue:.92, goal:3.9, timer:80
  }
];

/* ---------- 存档 ---------- */
let progress = { unlocked:1, best:{}, stars:{}, endlessBest:0, bestOverall:0 };
try { Object.assign(progress, JSON.parse(localStorage.getItem('tg_progress_cn') || '{}')); } catch (e) {}
function save() { try { localStorage.setItem('tg_progress_cn', JSON.stringify(progress)); } catch (e) {} }

/* ---------- 音效 ---------- */
let AC = null, muted = false;
function ensureAudio() {
  if (muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
}
function tone(f, dur, type, vol, slide) {
  if (muted || !AC) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, AC.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), AC.currentTime + dur);
    g.gain.setValueAtTime(vol || .05, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur + .02);
  } catch (e) {}
}
function sfx(k) {
  if (muted) return; ensureAudio(); if (!AC) return;
  if (k === 'good') { tone(860, .11, 'triangle', .06); setTimeout(() => tone(1290, .16, 'triangle', .055), 80); }
  else if (k === 'bad') { tone(190, .26, 'sawtooth', .045, -80); }
  else if (k === 'city') { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .04), i * 90)); }
  else if (k === 'win') { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .22, 'triangle', .05), i * 110)); }
  else if (k === 'lose') { [440, 349, 262].forEach((f, i) => setTimeout(() => tone(f, .3, 'sine', .045), i * 150)); }
}
function toggleMute() {
  muted = !muted;
  $('muteBtn').textContent = muted ? '🔇' : '🔊';
  $('muteBtn').classList.toggle('off', muted);
  if (!muted) { ensureAudio(); tone(660, .1, 'triangle', .04); }
}

/* ---------- DOM / 界面 ---------- */
const overlay = $('overlay'), card = $('card'), toastEl = $('toast'), feedEl = $('feed');
let screen = 'title', helpFrom = 'title', pending = { i:0, endless:false }, toastTimer = null;

function toast(text, kind) {
  toastEl.textContent = text;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = 'toast'; }, 1500);
}
function showOverlay(html) { card.innerHTML = html; overlay.classList.remove('hidden'); }
function hideOverlay() { overlay.classList.add('hidden'); }

function cityChips() {
  return CITIES.map((c, i) => {
    const locked = i >= progress.unlocked;
    const st = '★'.repeat(progress.stars[i] || 0);
    return `<button class="chip ${locked ? 'locked' : ''}" ${locked ? 'disabled' : `data-city="${i}"`}>
      ${locked ? '🔒' : c.glyph} ${c.name} ${st ? `<span class="st">${st}</span>` : ''}</button>`;
  }).join('');
}
function showCommuteConsent() {
  screen = 'commute-consent';
  showOverlay(`
    <p class="eyebrow">OPTIONAL · 上班通勤模式</p>
    <div class="big-glyph">🚘</div>
    <h2>设置我的上班路</h2>
    <p class="lead">可用当前位置从六座中国城市中挑选相近的卡通路况，再填写一个公司或终点简称。</p>
    <div class="rule-box privacy-box">
      <b>定位用途：</b>只在本设备比较六座城市，选出最近的游戏场景。<br>
      <b>目的地：</b>由你自行填写，可写“公司”或园区简称，不必提供完整地址。<br>
      <b>数据处理：</b>游戏不会把位置或目的地发送到网络，也不会保存进存档；路线是卡通改编，不是精确导航。
    </div>
    <label class="consent-check"><input id="commuteConsent" type="checkbox"> 我同意点击后由浏览器请求一次当前位置，用于选择城市</label>
    <div class="btn-row">
      <button class="btn primary" data-act="locateCommute">同意并读取当前位置</button>
      <button class="btn" data-act="manualCommute">不使用定位，手动选城市</button>
      <button class="btn ghost" data-act="title">返回首页</button>
    </div>`);
}
function showCommuteSetup(cityIndex, located, notice = '') {
  screen = 'commute-setup';
  const options = CITIES.map((c, i) => `<option value="${i}" ${i === cityIndex ? 'selected' : ''}>${c.name} · ${c.region}</option>`).join('');
  showOverlay(`
    <p class="eyebrow">MY COMMUTE · 本机临时使用</p>
    <h2>选一段上班路</h2>
    ${notice ? `<p class="notice">${notice}</p>` : ''}
    <div class="form-field"><label for="commuteCity">卡通城市路况</label><select id="commuteCity">${options}</select></div>
    <div class="form-field"><label for="commuteDestination">公司或终点简称 <small>可选，不必填完整地址</small></label><input id="commuteDestination" type="text" maxlength="24" placeholder="例如：公司、科技园" autocomplete="off"></div>
    <p class="privacy-note">${located ? '已按当前位置推荐城市，你仍可手动更改。' : '未读取位置；你可以直接选择城市。'} 目的地只在本局显示，不写入存档。</p>
    <div class="btn-row"><button class="btn primary" data-act="startCommute">开始上路 →</button><button class="btn ghost" data-act="title">返回首页</button></div>`);
}
function nearestCityIndex(lat, lon) {
  let best = 0, bestD = Infinity;
  for (let i = 0; i < CITIES.length; i++) {
    const c = CITIES[i], p1 = lat * Math.PI / 180, p2 = c.lat * Math.PI / 180;
    const dp = (c.lat - lat) * Math.PI / 180, dl = (c.lon - lon) * Math.PI / 180;
    const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    const d = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
function requestCommuteLocation() {
  const consent = $('commuteConsent');
  if (!consent || !consent.checked) { toast('请先勾选定位同意，再继续', 'bad'); return; }
  if (!navigator.geolocation) { showCommuteSetup(0, false, '当前浏览器不支持定位，已切换为手动选城市。'); return; }
  toast('正在等待浏览器定位授权…', 'info');
  navigator.geolocation.getCurrentPosition(
    pos => { if (screen === 'commute-consent') showCommuteSetup(nearestCityIndex(pos.coords.latitude, pos.coords.longitude), true); },
    () => { if (screen === 'commute-consent') showCommuteSetup(0, false, '没有取得位置；你可以手动选择城市继续。'); },
    { enableHighAccuracy:false, timeout:10000, maximumAge:0 }
  );
}
function showTitle() {
  screen = 'title';
  showOverlay(`
    <p class="eyebrow">CHINA CITY DRIVE · 中国城市通勤</p>
    <div class="big-glyph">🚦</div>
    <h2>别加塞！</h2>
    <p class="lead">握住方向盘，沿着六座中国城市的街景开向目的地。<b>遇到加塞，稳住车距、安全礼让。</b><br>
    转向或减速避开危险切入，平安抵达就能拿到高分。</p>
    <div class="chips">${cityChips()}</div>
    <div class="btn-row">
      <button class="btn primary" data-act="start">开始通勤 →</button>
      <button class="btn" data-act="endless">🚌 中国城市连续通勤</button>
      <button class="btn commute-btn" data-act="commute">🚘 设置我的上班路</button>
      <button class="btn ghost" data-act="help">玩法手册</button>
    </div>
    <p style="margin:16px 0 0;font-size:11px;color:#91a3c0">
      最高分 ${progress.bestOverall || 0} · 最长通勤 ${progress.endlessBest || 0}</p>`);
}
function showBrief(i, endless) {
  screen = 'brief'; pending = { i, endless };
  const c = CITIES[i];
  showOverlay(`
    <p class="eyebrow">${endless ? 'ENDLESS COMMUTE' : `CITY ${String(i + 1).padStart(2, '0')} / 06`}</p>
    <div class="big-glyph">${c.glyph}</div>
    <h2>${c.name}</h2>
    <p class="lead">${c.region} · 驾驶员视角通勤驾驶</p>
    <div class="rule-box">
      <b>沿路风景：</b>${c.tagline}<br>
      <b>本段目标：</b>${endless ? '尽可能安全地开下去' : `安全行驶 ${c.goal.toFixed(1)} 公里 · ${c.timer} 秒内抵达`}<br>
      <b>路况提示：</b>${c.rule}<br>
      <b>操作：</b><span class="kb">A / D</span> 或 <span class="kb">← / →</span> 变道 · <span class="kb">按住 Space</span> 减速礼让
    </div>
    <p style="font-size:12px;color:#9fb2cf;margin:0">🌿 路上见闻：${c.fact}</p>
    <div class="btn-row">
      <button class="btn primary" data-act="go">开始上路 →</button>
      <button class="btn ghost" data-act="title">返回首页</button>
    </div>`);
}
function showHelp() {
  if (screen !== 'help') helpFrom = screen;
  screen = 'help';
  showOverlay(`
    <p class="eyebrow">DRIVER MANUAL · 驾驶手册</p>
    <h3>安全通过加塞路段</h3>
    <div class="cue-demo">
      <span><i class="dot" style="background:#ffb02e;color:#ffb02e"></i> 前车转向灯闪烁</span>
      <span><i class="dot" style="background:#ffd182;color:#ffd182"></i> 黄色「!」提醒</span>
      <span><i class="dot" style="background:#5bd6e8;color:#5bd6e8"></i> 预计并线轨迹</span>
    </div>
    <ul class="manual-list">
      <li>挡风玻璃里看到<b>前车打灯、出现黄色提醒与轨迹</b>时，它正准备切入相邻车道。</li>
      <li>按 <b>A/D</b> 或左右方向键平稳变道；手机上点屏幕下方的左右方向按钮。</li>
      <li><b>按住 Space 或“减速礼让”</b>能放慢车速；松开后恢复正常行驶。慢下来会花更多通勤时间。</li>
      <li>及时避开切入可增加安全积分；撞上加塞车辆会降低安全指数，连续碰撞可能导致行程失败。</li>
      <li>沿路可以看到各城市的地标、街树和街边建筑；路边景物会随行驶不断经过。</li>
      <li>“我的上班路”可选用一次定位推荐城市；位置需先勾选同意，目的地可只填简称。</li>
    </ul>
    <div class="rule-box" style="margin-bottom:0">
      <b>目标：</b>在倒计时结束前开完本段路程，并尽量避开危险切入。安全抵达、保持安全指数，都会计入通勤评价。
    </div>
    <div class="btn-row"><button class="btn primary" data-act="back">知道了</button></div>`);
}
function showResult(win) {
  screen = 'result';
  const c = G.city;
  let stars = 0;
  if (win && !G.endless && !G.route) {
    stars = 1 + (G.order >= 75 ? 1 : 0) + (G.collisions === 0 ? 1 : 0);
    progress.stars[G.cityIndex] = Math.max(progress.stars[G.cityIndex] || 0, stars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(CITIES.length, G.cityIndex + 2));
    progress.best[G.cityIndex] = Math.max(progress.best[G.cityIndex] || 0, G.score);
  }
  if (G.endless) progress.endlessBest = Math.max(progress.endlessBest, G.score);
  progress.bestOverall = Math.max(progress.bestOverall, Math.floor(G.score));
  save();
  sfx(win ? 'win' : 'lose');
  const next = G.cityIndex + 1;
  const routeDestination = G.route ? escapeHtml(G.route.destination) : '';
  showOverlay(`
    <p class="eyebrow">${G.route ? 'MY COMMUTE · 上班路通报' : G.endless ? 'CHINA CITY COMMUTE' : `CITY ${String(G.cityIndex + 1).padStart(2, '0')} · 通勤记录`}</p>
    <div class="big-glyph">${win ? '🏅' : '🚧'}</div>
    <h2>${G.endless ? '通勤仍在继续' : win ? '安全抵达' : '行程受阻'}</h2>
    ${!G.endless && !G.route && win ? `<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
    <p>${win
      ? (G.route ? `沿${c.name}的卡通街景顺利开到${routeDestination}，一路保持安全车距。` : G.endless ? '你继续驶过中国城市街景，寻找下一段平安路程。' : `已安全驶过${c.name}的这一段路，沿途风景还在前方。`)
      : (G.order <= 0 ? '安全指数过低：连续碰撞打断了行程。下次试着提前变道或减速礼让。' : '时间到，还没有抵达目的地。可以少按刹车，遇到切入车再及时礼让。')}</p>
    <div class="stats">
      <div class="stat"><b>${Math.floor(G.score)}</b><span>安全积分</span></div>
      <div class="stat"><b>${G.totalKm.toFixed(1)} km</b><span>行驶路程</span></div>
      <div class="stat"><b>${G.safeEvasions}</b><span>安全避让</span></div>
      <div class="stat"><b>${G.collisions}</b><span>碰撞次数</span></div>
    </div>
    <p style="font-size:12px;margin:0">
      <span class="tag">安全指数 ${Math.round(G.order)}</span>
      <span class="tag">安全避让 ${G.safeEvasions} 次</span>
      <span class="tag">碰撞 ${G.collisions} 次</span>
      ${G.route ? `<span class="tag">通勤目的地 ${routeDestination}</span>` : ''}
      ${G.endless ? `<span class="tag">经过 ${G.visited} 城</span><span class="tag">通勤 ${Math.round(G.realT)}s</span>` : ''}
    </p>
    <div class="btn-row">
      ${win && !G.route && !G.endless && next < CITIES.length ? `<button class="btn primary" data-act="next">下一城：${CITIES[next].name} →</button>` : ''}
      <button class="btn ${win ? '' : 'primary'}" data-act="retry">再来一次</button>
      <button class="btn ghost" data-act="title">回到首页</button>
    </div>`);
}
function showPause() {
  screen = 'paused';
  showOverlay(`
    <p class="eyebrow">PAUSED</p><div class="big-glyph">⏸️</div>
    <h3>暂停行程</h3><p>车辆与沿途风景已停下，随时继续。</p>
    <div class="btn-row">
      <button class="btn primary" data-act="resume">继续 (P)</button>
      <button class="btn" data-act="help">玩法手册</button>
      <button class="btn ghost" data-act="title">放弃本关</button>
    </div>`);
}

/* ---------- 状态机 ---------- */
let G = null;
const demo = { city:CITIES[0], t:0, cars:[], spawn:.4 };

function newGame(i, endless, route = null) {
  const c = CITIES[i];
  G = {
    cityIndex:i, city:c, endless, route:route ? { destination:route.destination || '公司' } : null, t:0, roadT:0, realT:0,
    timeLeft:endless ? Infinity : c.timer,
    score:0, order:100, combo:0,
    safeEvasions:0, collisions:0, routeKm:0, totalKm:0, playerLane:1, cameraShift:0, brakeHeld:false,
    steerLean:0, steerLeanLeft:0,
    cars:[], particles:[], floats:[], messages:[],
    spawnTimer:.4, lastViolator:-99, shake:0, flash:null,
    rotationT:0, intensity:1, visited:1, done:false
  };
}
function startLevel(i, endless, route = null) {
  ensureAudio();
  newGame(i, endless, route);
  screen = 'playing'; hideOverlay();
  feedEl.innerHTML = '';
  toast(`${route ? `${CITIES[i].name} · 上班路出发` : endless ? '中国城市通勤开始' : `${CITIES[i].name} · 安全驾驶开始`}`, 'info');
  updateHud();
}
function finish(win) {
  if (!G || G.done) return;
  G.done = true;
  showResult(win);
}
function pause() { if (screen === 'playing') { setBrake(false); showPause(); } }
function resume() { if (screen === 'paused') { screen = 'playing'; hideOverlay(); } }
function openHelp() {
  if (screen === 'playing') { setBrake(false); showPause(); }
  showHelp();
}

card.addEventListener('click', e => {
  const chip = e.target.closest('[data-city]');
  if (chip) { showBrief(+chip.dataset.city, false); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  ensureAudio();
  const a = b.dataset.act;
  if (a === 'start') showBrief(Math.min(progress.unlocked - 1, CITIES.length - 1), false);
  else if (a === 'endless') showBrief(0, true);
  else if (a === 'go') startLevel(pending.i, pending.endless);
  else if (a === 'next') showBrief(Math.min(G.cityIndex + 1, CITIES.length - 1), false);
  else if (a === 'retry') startLevel(G.cityIndex, G.endless, G.route);
  else if (a === 'commute') showCommuteConsent();
  else if (a === 'locateCommute') requestCommuteLocation();
  else if (a === 'manualCommute') showCommuteSetup(0, false);
  else if (a === 'startCommute') {
    const cityIndex = clamp(+$('commuteCity').value || 0, 0, CITIES.length - 1);
    const destination = ($('commuteDestination').value.trim() || '公司').slice(0, 24);
    startLevel(cityIndex, false, { destination });
  }
  else if (a === 'title') showTitle();
  else if (a === 'resume') resume();
  else if (a === 'help') showHelp();
  else if (a === 'back') { screen = helpFrom === 'paused' ? 'paused' : 'title'; helpFrom === 'paused' ? showPause() : showTitle(); }
});
$('muteBtn').addEventListener('click', toggleMute);
$('helpBtn').addEventListener('click', () => { if (screen !== 'help') openHelp(); else if (helpFrom === 'paused') showPause(); else showTitle(); });
$('pauseBtn').addEventListener('click', () => { if (screen === 'playing') pause(); else if (screen === 'paused') resume(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- 驾驶操作 ---------- */
function steerPlayer(direction) {
  if (screen !== 'playing' || !G || G.done) return;
  const oldLane = G.playerLane, nextLane = clamp(oldLane + direction, 0, 2);
  if (nextLane === oldLane) { toast('已经在最外侧车道', 'info'); return; }
  for (const car of G.cars) {
    if (car.isViolator && (car.state === 'intent' || car.state === 'merge') && car.target === oldLane && car.y > 180 && car.y < 540) car.evaded = true;
    if (car.isViolator && (car.state === 'intent' || car.state === 'merge') && car.target === nextLane && !G.brakeHeld) car.evaded = false;
  }
  G.playerLane = nextLane;
  G.steerLean = direction;
  G.steerLeanLeft = .35;
  addMessage(direction < 0 ? '平稳向左变道 · 留出安全距离' : '平稳向右变道 · 留出安全距离');
  toast(direction < 0 ? '向左变道' : '向右变道', 'info');
}
function setBrake(on) {
  if (!G) return;
  const active = Boolean(on && screen === 'playing' && G && !G.done);
  if (G.brakeHeld === active) return;
  G.brakeHeld = active;
  const button = $('brakeBtn');
  if (button) button.classList.toggle('pressed', active);
  if (active) {
    for (const car of G.cars) if (car.isViolator && (car.state === 'intent' || car.state === 'merge') && car.target === G.playerLane && car.y > 180) car.evaded = true;
    addMessage('轻踩刹车 · 给前车留出空间');
  }
}
$('tools').addEventListener('click', e => {
  if (screen !== 'playing') return;
  const b = e.target.closest('[data-drive]');
  if (!b) return;
  ensureAudio();
  if (b.dataset.drive === 'left') steerPlayer(-1);
  if (b.dataset.drive === 'right') steerPlayer(1);
});
const brakeBtn = $('brakeBtn');
brakeBtn.addEventListener('pointerdown', e => { e.preventDefault(); brakeBtn.setPointerCapture(e.pointerId); ensureAudio(); setBrake(true); });
brakeBtn.addEventListener('pointerup', () => setBrake(false));
brakeBtn.addEventListener('pointercancel', () => setBrake(false));
brakeBtn.addEventListener('lostpointercapture', () => setBrake(false));
window.addEventListener('blur', () => setBrake(false));
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleMute(); return; }
  if (k === '?' || k === '/') {
    if (screen === 'help') { if (helpFrom === 'paused') showPause(); else showTitle(); }
    else openHelp();
    return;
  }
  if (k === 'p' || k === 'escape') {
    if (screen === 'playing') pause(); else if (screen === 'paused') resume();
    return;
  }
  if (screen !== 'playing') {
    if (k === 'enter' && screen === 'brief') startLevel(pending.i, pending.endless);
    return;
  }
  if (k === ' ' || k === 'spacebar') { e.preventDefault(); setBrake(true); return; }
  if ((k === 'arrowleft' || k === 'a') && !e.repeat) { e.preventDefault(); steerPlayer(-1); return; }
  if ((k === 'arrowright' || k === 'd') && !e.repeat) { e.preventDefault(); steerPlayer(1); return; }
});
window.addEventListener('keyup', e => { if (e.key === ' ' || e.key.toLowerCase() === 'spacebar') setBrake(false); });

const VDIM = { sedan:[82,138], taxi:[82,140], van:[92,166], bus:[104,215] };

function crashCar(car) {
  G.collisions++; G.combo = 0; G.order = Math.max(0, G.order - 28);
  G.score = Math.max(0, G.score - 120);
  addFloat(laneX(car.lf, car.y), car.y, '碰撞 −28', '#ff7b7b');
  addMessage('加塞车切入过近 · 发生碰撞，安全指数下降');
  toast('发生碰撞！下次试着变道或减速礼让', 'bad');
  G.flash = { c:'#ff5b5b', a:.32 }; G.shake = 10; sfx('bad');
  car.resolved = true; car.state = 'crashed'; car.pull = 0;
  if (G.order <= 0) finish(false);
}
function escapeCar(car) {
  const target = car.target;
  if (target === G.playerLane && !car.evaded) { crashCar(car); return; }
  if (target === G.playerLane && car.evaded) {
    G.safeEvasions++; G.combo++;
    const pts = 120 * Math.min(4, 1 + Math.floor(G.combo / 3));
    G.score += pts; G.order = Math.min(100, G.order + 3);
    addFloat(laneX(car.lf, car.y), car.y - 8, `安全避让 +${pts}`, '#8de8b0');
    addMessage('安全避让一次加塞 · 保持车距继续前行');
    sfx('good');
  }
  car.lane = target; car.lf = target; car.target = null;
  car.isViolator = false; car.evaded = false; car.state = 'drive'; car.angle = 0;
}
/* ---------- 特效 ---------- */
function addFloat(x, y, text, color) {
  G.floats.push({ x, y, text, color, life:1.1, max:1.1, size:24 });
}
function addMessage(text) {
  if (!G) return;
  G.messages.unshift(text);
  G.messages = G.messages.slice(0, 3);
  feedEl.replaceChildren(...G.messages.map((m, i) => {
    const d = document.createElement('div'); d.textContent = m;
    d.style.opacity = String(1 - i * .28); return d;
  }));
}

/* ---------- 车辆与更新 ---------- */
function roadGeom(y) {
  const t = clamp((y - 90) / 510, 0, 1.16);
  const w = 300 + 300 * t;
  return { t, w, l:480 - w / 2, s:.48 + .64 * Math.min(t, 1.12) };
}
function laneX(lf, y) { const g = roadGeom(y); return g.l + (lf + .5) * g.w / 3; }
function boundaryX(b, y) { const g = roadGeom(y); return g.l + b * g.w / 3; }

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
function makeCar(c, lane, viol, target) {
  const type = pick(c.mix);
  let color = pick(c.colors);
  if (type === 'taxi') color = c.taxi;
  else if (type === 'bus') color = c.bus;
  let plate = c.plate + '·';
  for (let i = 0; i < 4; i++) plate += CHARS[ri(CHARS.length)];
  return {
    type, color, plate, lane, lf:lane, target, y:68,
    isViolator:viol, state:'drive', cue:0,
    evaded:false,
    intentY:235 + Math.random() * 95,
    mergeT:0, mergeDur:1.15, angle:0,
    resolved:false, pull:0, fade:1
  };
}
function trySpawn() {
  const c = G.city, lane = ri(3);
  if (G.cars.some(v => Math.abs(v.lf - lane) < .6 && v.y < 175)) return;
  const inten = G.endless ? G.intensity : 1;
  const rate = Math.min(.62, c.cutRate * inten);
  const viol = Math.random() < rate && (G.t - G.lastViolator) > (G.endless ? .55 : .85);
  let target = null;
  if (viol) {
    const adj = lane === 0 ? [1] : lane === 2 ? [1] : [0, 2];
    const counts = adj.map(l => G.cars.filter(v => Math.abs(v.lf - l) < .6 && v.y > 180 && v.y < 520).length);
    target = adj.length === 2 && (counts[1] > counts[0] || (counts[1] === counts[0] && Math.random() < .5)) ? adj[1] : adj[0];
    G.lastViolator = G.t;
  }
  const car = makeCar(c, lane, viol, target);
  if (viol) car.cue = c.cue * (G.endless ? clamp(1 / inten, .62, 1) : 1);
  G.cars.push(car);
}
function updateCar(car, dt) {
  const s = roadGeom(car.y).s;
  const slow = (car.state === 'crashed') ? .5 : G.brakeHeld ? .48 : 1;
  car.y += G.city.speed * s * slow * dt;
  if (car.state === 'drive' && car.isViolator && car.y >= car.intentY) {
    car.state = 'intent';
    addMessage(`${car.plate} 打灯准备切入 · 留意车距`);
  }
  if (car.state === 'intent') {
    car.cue -= dt;
    if (car.cue <= 0) {
      car.state = 'merge'; car.mergeT = 0;
    }
  }
  if (car.state === 'merge') {
    car.mergeT += dt;
    const p = clamp(car.mergeT / car.mergeDur, 0, 1);
    car.lf = lerp(car.lane, car.target, ease(p));
    car.angle = (car.target - car.lane) * .16 * Math.sin(p * Math.PI);
    if (p >= 1) { car.lf = car.target; car.angle = 0; escapeCar(car); }
  }
  if (car.state === 'crashed') {
    car.pull += dt;
    car.fade = Math.max(0, 1 - car.pull / .8);
  }
}
function update(dt, rdt) {
  G.t += dt; G.realT += rdt;
  G.roadT += dt * (G.brakeHeld ? .48 : 1);
  G.steerLeanLeft = Math.max(0, G.steerLeanLeft - rdt);
  G.cameraShift += ((1 - G.playerLane) * 42 - G.cameraShift) * Math.min(1, dt * 4);
  const travel = rdt * (G.brakeHeld ? .038 : .075);
  G.routeKm += travel; G.totalKm += travel;
  G.score += dt * 2;

  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    const base = G.city.spawn / (G.endless ? Math.min(1.5, G.intensity) : 1);
    G.spawnTimer = base * (.72 + Math.random() * .55);
    trySpawn();
  }
  for (const car of G.cars.slice()) if (car.fade > 0 && G.cars.includes(car)) updateCar(car, dt);
  G.cars = G.cars.filter(c => c.y < 670 && c.fade > 0);

  for (const p of G.particles) {
    p.x += p.vx * rdt; p.y += p.vy * rdt; p.vy += 320 * rdt; p.life -= rdt;
  }
  G.particles = G.particles.filter(p => p.life > 0);
  for (const f of G.floats) { f.y -= 32 * rdt; f.life -= rdt; }
  G.floats = G.floats.filter(f => f.life > 0);
  G.shake = Math.max(0, G.shake - rdt * 26);
  if (G.flash) { G.flash.a -= rdt * 2.1; if (G.flash.a <= 0) G.flash = null; }

  if (G.endless) {
    G.intensity = 1 + G.realT / 110;
    G.rotationT += rdt;
    if (G.rotationT >= 28) {
      G.rotationT = 0;
      G.cityIndex = (G.cityIndex + 1) % CITIES.length;
      G.city = CITIES[G.cityIndex]; G.visited++;
      G.routeKm = 0;
      G.flash = { c:'#ffd182', a:.45 };
      addMessage(`抵达 ${G.city.name} · ${G.city.region}`);
      toast(`沿路驶入 ${G.city.name}`, 'info'); sfx('city');
    }
  } else {
    G.timeLeft -= rdt;
    if (G.routeKm >= G.city.goal) { G.routeKm = G.city.goal; finish(true); return; }
    if (G.timeLeft <= 0) { G.timeLeft = 0; finish(false); return; }
  }
  if (G.order <= 0) finish(false);
}
function updateDemo(rdt) {
  demo.t += rdt;
  demo.spawn -= rdt;
  if (demo.spawn <= 0) {
    demo.spawn = .95 + Math.random() * .5;
    demo.cars.push(makeCar(demo.city, ri(3), false, null));
  }
  for (const c of demo.cars) c.y += demo.city.speed * roadGeom(c.y).s * rdt;
  demo.cars = demo.cars.filter(c => c.y < 670);
}

/* ---------- 绘制：城市背景 ---------- */
function drawSky(c, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 230);
  g.addColorStop(0, c.sky[0]); g.addColorStop(1, c.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 230);
  if (c.sun) {
    const rg = ctx.createRadialGradient(c.sun.x, c.sun.y, 4, c.sun.x, c.sun.y, c.sun.r * 2.1);
    rg.addColorStop(0, c.sun.c + 'cc'); rg.addColorStop(.35, c.sun.c + '55'); rg.addColorStop(1, c.sun.c + '00');
    ctx.fillStyle = rg; ctx.fillRect(c.sun.x - c.sun.r * 2.2, 0, c.sun.r * 4.4, 260);
    circle(c.sun.x, c.sun.y, c.sun.r * .42, c.sun.c + 'dd');
  }
  // 天际线
  let x = -20, i = 0;
  while (x < W + 40) {
    const bw = 26 + hash(i + c.id.length * 13) * 48;
    const bh = 28 + hash(i * 3 + 7) * 92;
    const top = 145 - bh;
    ctx.fillStyle = c.bld[i % c.bld.length];
    ctx.fillRect(x, top, bw, bh + 10);
    if (c.night) {
      ctx.fillStyle = 'rgba(255,220,140,.55)';
      for (let wy = top + 8; wy < 140; wy += 11)
        for (let wx = x + 5; wx < x + bw - 4; wx += 9)
          if (hash(wx * .7 + wy * 1.3) > .48) ctx.fillRect(wx, wy, 3, 4);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.07)';
      for (let wy = top + 9; wy < 138; wy += 13) ctx.fillRect(x + 4, wy, bw - 8, 3);
    }
    x += bw + 3; i++;
  }
  drawLandmark(c, t);
  const hz = ctx.createLinearGradient(0, 100, 0, 190);
  hz.addColorStop(0, c.sky[1] + '00'); hz.addColorStop(1, c.sky[1] + '99');
  ctx.fillStyle = hz; ctx.fillRect(0, 100, W, 90);
}
function drawLandmark(c, t) {
  const x = 145, y = 150;
  if (c.landmark === 'cctv') {
    // 中国尊与央视总部，暖色卡通轮廓
    poly([[x-42,y],[x-20,y],[x-11,45],[x-1,29],[x+10,45],[x+20,y],[x+42,y],[x+22,54],[x+9,41],[x,y-1],[x-10,41],[x-23,54]], '#627f98');
    ctx.strokeStyle = '#e9f1df'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x-36,y-5); ctx.lineTo(x-15,50); ctx.lineTo(x+25,78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+36,y-5); ctx.lineTo(x+15,50); ctx.lineTo(x-25,78); ctx.stroke();
    poly([[794,150],[863,150],[853,37],[845,24],[836,37],[826,150]], '#557e97');
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2;
    for (let yy=54; yy<146; yy+=13) { ctx.beginPath(); ctx.moveTo(831,yy); ctx.lineTo(858,yy); ctx.stroke(); }
  } else if (c.landmark === 'pearl') {
    // 东方明珠塔
    ctx.strokeStyle='#596f88'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x,30); ctx.stroke();
    ctx.strokeStyle='#e38e79'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x-35,y); ctx.lineTo(x-15,62); ctx.lineTo(x+15,62); ctx.lineTo(x+35,y); ctx.stroke();
    circle(x,91,17,'#f28e7d'); circle(x,58,11,'#f6b774'); circle(x,30,5,'#fff0bf');
    ctx.fillStyle='#718ca2'; ctx.fillRect(x-5,95,10,55);
    ctx.fillStyle='rgba(255,242,203,.7)'; for(let yy=111;yy<147;yy+=12)ctx.fillRect(x-16,yy,32,3);
    ctx.fillStyle='#53768a'; ctx.fillRect(795,91,24,59); ctx.fillRect(823,73,27,77); ctx.fillRect(855,104,22,46);
  } else if (c.landmark === 'canton') {
    // 广州塔“小蛮腰”
    ctx.strokeStyle='#d87968'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(x-29,y); ctx.lineTo(x-13,93); ctx.lineTo(x+11,73); ctx.lineTo(x+28,30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+29,y); ctx.lineTo(x+13,93); ctx.lineTo(x-11,73); ctx.lineTo(x-28,30); ctx.stroke();
    ctx.strokeStyle='#f3d39c'; ctx.lineWidth=3;
    for(let yy=52;yy<143;yy+=15){const f=(yy-30)/120;ctx.beginPath();ctx.moveTo(x-28+f*25,yy);ctx.lineTo(x+28-f*25,yy);ctx.stroke();}
    circle(x,26,5,'#fff0ba');
    ctx.fillStyle='#64869a'; ctx.fillRect(795,104,32,46); ctx.fillRect(832,80,33,70); ctx.fillRect(870,112,24,38);
  } else if (c.landmark === 'pingan') {
    // 平安金融中心
    poly([[x-30,y],[x+30,y],[x+23,36],[x+12,20],[x-12,20],[x-23,36]], '#66869b');
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=2;
    for(let yy=44;yy<148;yy+=10){ctx.beginPath();ctx.moveTo(x-23+(yy-36)*.07,yy);ctx.lineTo(x+23-(yy-36)*.07,yy);ctx.stroke();}
    ctx.fillStyle='#83a2ad'; ctx.fillRect(795,98,36,52); ctx.fillRect(836,71,32,79); ctx.fillRect(873,110,22,40);
  } else if (c.landmark === 'panda') {
    // 双子塔与熊猫脸招牌
    ctx.fillStyle='#7597a4'; ctx.fillRect(x-34,61,30,89); ctx.fillRect(x+7,48,31,102);
    for(let yy=71;yy<145;yy+=13){ctx.fillStyle='rgba(255,255,255,.46)';ctx.fillRect(x-30,yy,22,4);ctx.fillRect(x+11,yy,23,4);}
    circle(x,31,20,'#f4ead2'); circle(x-8,24,5,'#354251'); circle(x+8,24,5,'#354251');
    circle(x,36,4,'#354251');
    ctx.fillStyle='#748e9a'; ctx.fillRect(806,106,31,44); ctx.fillRect(843,89,34,61);
  } else if (c.landmark === 'hongya') {
    // 山城吊脚楼、跨江桥与错落山线
    poly([[0,150],[0,125],[45,103],[82,121],[128,89],[178,118],[220,96],[270,150]], 'rgba(75,111,105,.55)');
    ctx.strokeStyle='#e4ba78'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(7,111); ctx.lineTo(277,111); ctx.stroke();
    ctx.strokeStyle='#78614e'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(28,112); ctx.lineTo(28,148); ctx.moveTo(254,112); ctx.lineTo(254,148); ctx.stroke();
    for(let row=0;row<3;row++) for(let col=0;col<5;col++){
      const bx=72+col*34-(row%2)*8, by=81+row*22;
      ctx.fillStyle=['#b36f4e','#c98755','#d49b61'][row]; ctx.fillRect(bx,by,30,19);
      ctx.fillStyle='#f4d78e'; ctx.fillRect(bx+6,by+5,6,8); ctx.fillRect(bx+18,by+5,6,8);
    }
    ctx.fillStyle='#6f8592'; ctx.fillRect(809,91,30,59); ctx.fillRect(844,71,33,79);
  }
}
function drawSides(c, t) {
  ctx.fillStyle = c.ground; ctx.fillRect(0, 90, W, H - 90);
  const a = roadGeom(90), b = roadGeom(620);
  // 人行道
  poly([[a.l - 26, 90], [a.l, 90], [b.l, 620], [b.l - 40, 620]], c.night ? '#343b52' : '#c2b6a0');
  poly([[a.l + a.w, 90], [a.l + a.w + 26, 90], [b.l + b.w + 40, 620], [b.l + b.w, 620]], c.night ? '#343b52' : '#c2b6a0');
  const scroll = (t * 82) % 430;
  for (let i = 0; i < 6; i++) {
    const y = 115 + ((i * 86 + scroll) % 450);
    const g = roadGeom(y), s = g.s;
    const lx = g.l - 14 * s, rx = g.l + g.w + 14 * s;
    // 路灯
    ctx.strokeStyle = c.night ? '#5c6a8a' : '#6d6a64'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y - 44 * s); ctx.lineTo(lx + 9 * s, y - 46 * s); ctx.stroke();
    circle(lx + 9 * s, y - 46 * s, 4 * s, c.night ? '#ffe7a8' : '#e8dcc0');
    if (c.night) { ctx.fillStyle = 'rgba(255,220,140,.12)'; circle(lx + 9 * s, y - 46 * s, 16 * s, 'rgba(255,220,140,.10)'); }
    // 行道树 / 棕榈
    if (c.tree === 'palm') {
      ctx.strokeStyle = '#7b6447'; ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + 3 * s, y - 40 * s); ctx.stroke();
      ctx.strokeStyle = '#4e8a5d'; ctx.lineWidth = 4 * s;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath(); ctx.moveTo(rx + 3 * s, y - 40 * s);
        ctx.quadraticCurveTo(rx + 3 * s + k * 10 * s, y - 52 * s, rx + 3 * s + k * 18 * s, y - 43 * s + Math.abs(k) * 3 * s);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#6c5a47'; ctx.fillRect(rx - 2 * s, y - 24 * s, 4 * s, 24 * s);
      circle(rx, y - 32 * s, 15 * s, c.night ? '#2f5147' : '#5d8d62');
      circle(rx - 7 * s, y - 27 * s, 10 * s, c.night ? '#365c4f' : '#6fa072');
    }
  }
  // 路口信号灯
  for (const gx of [roadGeom(150).l - 36, roadGeom(150).l + roadGeom(150).w + 36]) {
    ctx.fillStyle = '#26303c'; rr(gx - 5, 112, 10, 30, 3); ctx.fill();
    circle(gx, 118, 3, '#703636'); circle(gx, 126, 3, '#8a7536');
    circle(gx, 134, 3, c.night ? '#7fe0a8' : '#8ce8ae');
  }
}
function drawRoadsideScenery(c, t) {
  const scroll = (t * 94) % 440;
  const names = { beijing:'东三环', shanghai:'滨江路', guangzhou:'珠江岸', shenzhen:'深南路', chengdu:'茶馆街', chongqing:'山城路' };
  const colors = {
    beijing:['#b65e51','#efd081'], shanghai:['#4b8294','#f1d88d'], guangzhou:['#d07b57','#f4d08a'],
    shenzhen:['#497f91','#c8e2d6'], chengdu:['#ad6652','#efd49c'], chongqing:['#a76a4d','#f2cb82']
  }[c.id] || ['#628796','#e8d192'];
  for (let i = 0; i < 6; i++) {
    const y = 112 + ((i * 78 + scroll) % 440);
    const g = roadGeom(y), s = g.s, side = i % 2 === 0 ? -1 : 1;
    const x = side < 0 ? g.l - 38 * s : g.l + g.w + 38 * s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // 路边小店、街区入口与招牌随车辆由远及近掠过
    ctx.fillStyle = c.id === 'chongqing' ? '#795a4b' : colors[0];
    ctx.fillRect(-25, -48, 50, 48);
    ctx.fillStyle = c.id === 'shanghai' || c.id === 'shenzhen' ? '#b8d9d5' : '#f3dfb8';
    ctx.fillRect(-19, -39, 13, 14); ctx.fillRect(6, -39, 13, 14);
    ctx.fillStyle = '#6e6254'; ctx.fillRect(-4, -22, 11, 22);
    ctx.fillStyle = colors[1]; ctx.fillRect(-28, -50, 56, 9);
    ctx.fillStyle = '#5b4b3d'; ctx.font = 'bold 7px ' + FONT; ctx.textAlign = 'center';
    ctx.fillText(names[c.id] || '沿途街景', 0, -43);
    if (c.id === 'chongqing') {
      ctx.strokeStyle = '#6e5544'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-19, 1); ctx.lineTo(-19, 15); ctx.moveTo(18, 1); ctx.lineTo(18, 15); ctx.stroke();
    }
    ctx.restore();
    if (i % 3 === 1) {
      const signX = side < 0 ? g.l - 17 * s : g.l + g.w + 17 * s;
      ctx.save(); ctx.translate(signX, y - 40 * s); ctx.scale(s, s);
      ctx.fillStyle = '#3f8291'; rr(-8, -17, 16, 25, 3); ctx.fill();
      ctx.fillStyle = '#e9f4da'; ctx.font = 'bold 7px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('慢行', 0, -4);
      ctx.restore();
    }
  }
}
function drawRoad(c, t) {
  const a = roadGeom(90), b = roadGeom(620);
  poly([[a.l,90],[a.l+a.w,90],[b.l+b.w,620],[b.l,620]], c.road);
  // 沥青纹理
  ctx.fillStyle = 'rgba(255,255,255,.022)';
  for (let y = 96 - (t * 105 % 28); y < 620; y += 17) {
    const g = roadGeom(y);
    ctx.fillRect(g.l, y, g.w, 2 + g.t * 2);
  }
  // 边线
  ctx.strokeStyle = c.edge; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(a.l + 3, 90); ctx.lineTo(b.l + 3, 620);
  ctx.moveTo(a.l + a.w - 3, 90); ctx.lineTo(b.l + b.w - 3, 620); ctx.stroke();
  // 匝道汇入提示随路面向驾驶员移动，营造真实前行感
  const mergeY = 170 + (t * 64 % 250), mergeEnd = Math.min(mergeY + 135, 560);
  const z1 = roadGeom(mergeY), z2 = roadGeom(mergeEnd);
  poly([[z1.l,mergeY],[z1.l+z1.w,mergeY],[z2.l+z2.w,mergeEnd],[z2.l,mergeEnd]], 'rgba(255,195,92,.045)');
  ctx.strokeStyle = 'rgba(255,220,160,.28)'; ctx.setLineDash([9, 9]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(z1.l, mergeY); ctx.lineTo(z1.l+z1.w, mergeY);
  ctx.moveTo(z2.l, mergeEnd); ctx.lineTo(z2.l+z2.w, mergeEnd); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `600 12px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,235,195,.40)'; ctx.fillText('注意汇入 · 保持车距', 480, mergeY + 22);
  // 车道虚线
  for (let bd = 1; bd <= 2; bd++) {
    let y = 96 - (t * 112 % 54);
    while (y < 620) {
      const g = roadGeom(y), len = 9 + 13 * g.t, gap = 9 + 12 * g.t;
      const y2 = Math.min(y + len, 620), g2 = roadGeom(y2);
      ctx.strokeStyle = 'rgba(245,245,238,.72)'; ctx.lineWidth = 2 + g.t * 2;
      ctx.beginPath(); ctx.moveTo(boundaryX(bd, y), y); ctx.lineTo(boundaryX(bd, y2), y2); ctx.stroke();
      y += len + gap;
    }
  }
  // 斑马线
  ctx.fillStyle = 'rgba(255,255,255,.42)';
  const crossY = 130 + (t * 96 % 360);
  const t1 = roadGeom(crossY), t2 = roadGeom(crossY + 20);
  for (let i = 1; i < 14; i++) {
    const f = i / 14, w1 = t1.w / 25, w2 = t2.w / 25;
    poly([[t1.l+f*t1.w-w1/2,crossY],[t1.l+f*t1.w+w1/2,crossY],
          [t2.l+f*t2.w+w2/2,crossY+20],[t2.l+f*t2.w-w2/2,crossY+20]], 'rgba(255,255,255,.42)');
  }
  // 车道导向箭头
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 4;
  for (let l = 0; l < 3; l++) {
    const cx = laneX(l, 545), cy = 545;
    ctx.beginPath(); ctx.moveTo(cx - 12, cy - 10); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx + 12, cy - 10); ctx.stroke();
  }
  if (c.weather === 'rain') {
    ctx.fillStyle = 'rgba(180,215,255,.05)';
    for (let i = 0; i < 16; i++) {
      const yy = 190 + hash(i * 9) * 400, g = roadGeom(yy);
      ctx.fillRect(g.l + hash(i * 3) * g.w, yy, 30 + hash(i) * 90, 2);
    }
  }
}
function drawIntents(cars, t) {
  for (const car of cars) {
    if (!(car.state === 'intent' || car.state === 'merge') || car.isViolator !== true) continue;
    const y2 = Math.min(car.y + 95, 610);
    const x1 = laneX(car.lf, car.y), x2 = laneX(car.target, y2);
    ctx.save();
    ctx.setLineDash([7, 9]);
    ctx.strokeStyle = `rgba(255,183,64,${.45 + .25 * Math.sin(t * 9)})`;
    ctx.lineWidth = 2.5 * roadGeom(car.y).s;
    ctx.beginPath(); ctx.moveTo(x1, car.y);
    ctx.quadraticCurveTo(x1, y2 - 26, x2, y2); ctx.stroke();
    ctx.restore();
    const s = roadGeom(y2).s;
    poly([[x2,y2+11*s],[x2-8*s,y2-4*s],[x2+8*s,y2-4*s]], 'rgba(255,183,64,.8)');
  }
}

/* ---------- 绘制：车辆 ---------- */
function drawCar(car, c, t) {
  const g = roadGeom(car.y), s = g.s;
  const [w, h] = VDIM[car.type];
  const x = laneX(car.lf, car.y);
  ctx.save();
  ctx.translate(x, car.y); ctx.rotate(car.angle); ctx.scale(s, s);
  ctx.globalAlpha = car.fade;
  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,.30)'; rr(-w/2 + 4, -h/2 + 9, w, h, 13); ctx.fill();
  // 车身
  ctx.fillStyle = car.color; rr(-w/2, -h/2, w, h, 13); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)'; rr(-w/2+4, -h/2+4, w-8, 10, 5); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.13)'; rr(-w/2+3, h/2-14, w-6, 10, 4); ctx.fill();
  // 车轮
  ctx.fillStyle = '#1d222b';
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    rr(sx * (w/2 - 2) - 4, sy * (h/2 - 24) - 8, 7, 17, 3); ctx.fill();
  }
  // 车顶与后窗：车辆朝画面远端行驶，驾驶者看到车尾与车顶。
  ctx.fillStyle = c.night ? '#16253b' : '#213449';
  rr(-w/2+9, -h*.16, w-18, h*.46, 8); ctx.fill();
  ctx.fillStyle = 'rgba(130,195,235,.22)'; rr(-w/2+12, -h*.14, w-24, h*.14, 5); ctx.fill();
  ctx.fillStyle = '#2c435f'; rr(-w/2+8, h*.18, w-16, h*.14, 5); ctx.fill();
  if (car.type === 'bus') {
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let k = -1; k <= 1; k++) ctx.fillRect(-w/2+13 + (k+1)*((w-26)/3), -h*.10, (w-30)/3, h*.16);
    if (c.doubleBus) { ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(-w/2+10, -h*.34, w-20, 7); }
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-w/2+2, -h*.02, w-4, 5);
  }
  if (car.type === 'van') { ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fillRect(-w/2+10, -h*.34, w-20, 5); }
  if (car.type === 'taxi') {
    ctx.fillStyle = '#f5e7b8'; rr(-9, -h*.27, 18, 10, 3); ctx.fill();
    ctx.fillStyle = 'rgba(30,35,45,.65)';
    for (let k = 0; k < 6; k++) ctx.fillRect(-w/2+4 + k*(w-8)/6, h*.04, (w-8)/12, 6);
  }
  // 从挡风玻璃里看到前车尾部，红色尾灯朝向驾驶员。
  ctx.fillStyle = '#b2463f';
  rr(-w/2+5, h/2-12, 13, 7, 3); ctx.fill(); rr(w/2-18, h/2-12, 13, 7, 3); ctx.fill();
  ctx.fillStyle = c.night ? '#fff6cd' : '#f4ecd0';
  rr(-w/2+5, -h/2+5, 11, 5, 2); ctx.fill(); rr(w/2-16, -h/2+5, 11, 5, 2); ctx.fill();
  // 违规转向灯
  if ((car.state === 'intent' || car.state === 'merge') && Math.sin(t * 17) > -.15) {
    const side = car.target > car.lane ? 1 : -1;
    const ix = side * (w/2 - 3), iy = h/2 - 18;
    ctx.shadowColor = '#ffae26'; ctx.shadowBlur = 16;
    circle(ix, iy, 7, '#ffb02e'); ctx.shadowBlur = 0;
    circle(ix, iy, 3, '#fff2c5');
  }
  // 警示气泡
  if (car.state === 'intent' || car.state === 'merge') {
    const by = -h/2 - 27;
    circle(0, by, 15, '#ffd182');
    ctx.fillStyle = '#5a3510'; ctx.fillRect(-2, by - 8, 4, 9); circle(0, by + 6, 2.3, '#5a3510');
  }
  ctx.restore();
}

/* ---------- 绘制：天气与特效 ---------- */
function drawWeather(c, t) {
  const kind = c.weather;
  if (kind === 'rain') {
    ctx.strokeStyle = 'rgba(200,228,255,.32)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 115; i++) {
      const x = (hash(i) * W + t * 35) % W, y = (hash(i + 300) * H + t * 460) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 21); ctx.stroke();
    }
  } else if (kind === 'haze') {
    ctx.fillStyle = 'rgba(240,205,150,.09)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) {
      const x = (hash(i) * W + t * 9) % W, y = 100 + hash(i + 99) * 460;
      circle(x, y, 2 + hash(i) * 4, 'rgba(255,235,195,.18)');
    }
  } else if (kind === 'petals' || kind === 'confetti') {
    for (let i = 0; i < 40; i++) {
      const x = hash(i) * W + Math.sin(t * .8 + i) * 18;
      const y = (hash(i + 500) * H + t * (24 + hash(i) * 30)) % H;
      const col = kind === 'confetti'
        ? ['#ff8a5c','#ffd45c','#57c9a0','#e86fa5','#63a9ee'][i % 5]
        : 'rgba(255,225,220,.65)';
      ctx.fillStyle = col;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i);
      ctx.fillRect(-3, -2, 6, 4); ctx.restore();
    }
  } else if (kind === 'steam') {
    for (let i = 0; i < 8; i++) {
      const x = 120 + hash(i) * 720, y = 180 + hash(i + 77) * 380;
      const k = (t * .5 + hash(i * 3)) % 1;
      ctx.fillStyle = `rgba(230,235,245,${.13 * (1 - k)})`;
      circle(x + Math.sin(t + i) * 8, y - k * 60, 10 + k * 22, `rgba(230,235,245,${.10 * (1 - k)})`);
    }
  }
}
function drawCockpit(c, t) {
  ctx.save();
  // 挡风玻璃边框与 A 柱把道路框成驾驶员视野
  poly([[0,0],[42,0],[80,116],[119,360],[136,532],[0,532]], '#314550');
  poly([[W,0],[W-42,0],[W-80,116],[W-119,360],[W-136,532],[W,532]], '#314550');
  poly([[0,0],[24,0],[65,120],[104,366],[120,520],[0,520]], '#52707b');
  poly([[W,0],[W-24,0],[W-65,120],[W-104,366],[W-120,520],[W,520]], '#52707b');
  ctx.strokeStyle='rgba(231,249,248,.45)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(53,5); ctx.lineTo(101,355); ctx.lineTo(119,520);
  ctx.moveTo(W-53,5); ctx.lineTo(W-101,355); ctx.lineTo(W-119,520); ctx.stroke();
  // 侧后视镜小窗
  rr(22,205,52,68,13); ctx.fillStyle='#334c59'; ctx.fill();
  rr(28,211,40,56,10); ctx.fillStyle='rgba(174,218,229,.62)'; ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.36)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(31,248); ctx.lineTo(64,218); ctx.stroke();
  rr(W-74,205,52,68,13); ctx.fillStyle='#334c59'; ctx.fill();
  rr(W-68,211,40,56,10); ctx.fillStyle='rgba(174,218,229,.62)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(W-64,248); ctx.lineTo(W-31,218); ctx.stroke();
  // 仪表台与方向盘，保持柔和的卡通质感
  ctx.beginPath(); ctx.moveTo(0,600); ctx.lineTo(0,548); ctx.quadraticCurveTo(190,511,365,532);
  ctx.quadraticCurveTo(480,546,595,532); ctx.quadraticCurveTo(770,511,960,548); ctx.lineTo(960,600); ctx.closePath();
  const dash=ctx.createLinearGradient(0,520,0,600); dash.addColorStop(0,'#58717b'); dash.addColorStop(.18,'#293b46'); dash.addColorStop(1,'#192731');
  ctx.fillStyle=dash; ctx.fill();
  ctx.strokeStyle='rgba(232,245,234,.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,548); ctx.quadraticCurveTo(190,511,365,532); ctx.quadraticCurveTo(480,546,595,532); ctx.quadraticCurveTo(770,511,960,548); ctx.stroke();
  // 方向盘上半圈露在操作栏后方，给出明确的车内视角
  ctx.save(); ctx.translate(480,558);
  if (G && screen === 'playing' && G.steerLeanLeft > 0) ctx.rotate(G.steerLean * G.steerLeanLeft * .36);
  ctx.strokeStyle='#1b2b33'; ctx.lineWidth=17; ctx.beginPath(); ctx.arc(0,0,78,Math.PI*1.13,Math.PI*1.87); ctx.stroke();
  ctx.strokeStyle='rgba(143,185,185,.8)'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,0,69,Math.PI*1.14,Math.PI*1.86); ctx.stroke();
  ctx.restore();
  ctx.fillStyle='#334c55'; rr(455,502,50,17,8); ctx.fill();
  // 仪表上的两点柔光
  circle(110,558,4,c.night?'#7be2e2':'#b9e5b1'); circle(850,558,4,'#f2ca81');
  ctx.restore();
}
function drawScene(c, t, cars) {
  ctx.save();
  if (G && G.shake > 0 && screen === 'playing') ctx.translate((Math.random() - .5) * G.shake, (Math.random() - .5) * G.shake);
  ctx.save();
  if (G && screen === 'playing') ctx.translate(G.cameraShift, 0);
  drawSky(c, t); drawSides(c, t); drawRoadsideScenery(c, t); drawRoad(c, t);
  drawIntents(cars, t);
  const sorted = cars.slice().sort((a, b) => a.y - b.y);
  for (const car of sorted) drawCar(car, c, t);
  drawWeather(c, t);
  ctx.restore();
  drawCockpit(c, t);
  ctx.restore();
}
function drawEffects() {
  if (G && screen === 'playing') {
    for (const p of G.particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin + p.life * 4);
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size); ctx.restore();
    }
    ctx.globalAlpha = 1;
    for (const f of G.floats) {
      ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
      ctx.font = `800 ${f.size}px ${FONT}`; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,16,28,.8)';
      ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (G.flash) {
      ctx.globalAlpha = clamp(G.flash.a, 0, 1); ctx.fillStyle = G.flash.c;
      ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    }
  }
  const vg = ctx.createRadialGradient(W/2, H/2, 200, W/2, H/2, 640);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,10,20,.32)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

/* ---------- HUD ---------- */
let hudT = 0;
function updateHud() {
  if (!G || screen !== 'playing') return;
  $('scoreVal').textContent = Math.floor(G.score);
  $('comboVal').textContent = G.safeEvasions > 0 ? `安全避让 ${G.safeEvasions}` : '';
  $('cityName').textContent = G.city.name;
  $('cityRegion').textContent = G.route ? `驶向 ${G.route.destination}` : G.city.region;
  $('goalFill').style.width = `${Math.min(100, G.routeKm / G.city.goal * 100)}%`;
  $('goalText').textContent = G.endless ? `已行驶 ${G.totalKm.toFixed(1)} km` : `通勤进度 ${Math.round(G.routeKm / G.city.goal * 100)}% · ${G.routeKm.toFixed(1)}/${G.city.goal.toFixed(1)} km`;
  $('orderVal').textContent = Math.round(G.order);
  $('orderFill').style.width = `${clamp(G.order, 0, 100)}%`;
  const ob = $('orderFill').parentElement;
  ob.classList.toggle('warn', G.order <= 60 && G.order > 30);
  ob.classList.toggle('danger', G.order <= 30);
  $('timerVal').textContent = G.endless ? `${Math.round(G.realT)}s` : `${Math.ceil(G.timeLeft)}s`;
  $('brakeBtn').classList.toggle('pressed', G.brakeHeld);
}

/* ---------- 主循环 ---------- */
let last = performance.now();
function frame(now) {
  const rdt = Math.min((now - last) / 1000, .05);
  last = now;
  updateDemo(rdt);
  if (screen === 'playing' && G && !G.done) update(rdt, rdt);
  ctx.clearRect(0, 0, W, H);
  if (screen === 'playing' && G && !G.done) drawScene(G.city, G.roadT, G.cars);
  else drawScene(demo.city, demo.t, demo.cars);
  drawEffects();
  hudT += rdt;
  if (hudT > .08) { hudT = 0; updateHud(); }
  requestAnimationFrame(frame);
}
showTitle();
requestAnimationFrame(frame);
})();
