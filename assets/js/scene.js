// 채용 홈 첫 화면 — 스크롤 연동 장면 + 커서 깊이감
//
// - 모든 장면 변화는 스크롤 위치(p, 0~1)의 함수다. 멈추면 그 상태로 멈추고, 위로 올리면 같은 길로 되돌아간다.
// - 화면은 실제 스크롤 위치를 짧은 관성으로 따라간다(휠의 끊김 완화). 멈추면 정확히 그 위치로 수렴한다.
// - 첫 전환: 협회 심볼 'U' 안의 연두 원을 향해 날아 들어가 빛줄기 공간으로 진입한다.
// - 미션→비전→협회 사이는 기준서의 3줄 띠가 화면을 쓸고 지나가며 넘긴다.
// - 빛줄기(하이퍼스페이스) 길이만 스크롤 속도에 반응하고, 멈추면 짧은 시간 안에 원래 길이로 가라앉는다.
// - 커서: 가까운 레이어 약 10px, 먼 배경 약 3px. 서로 다른 속도로 따라오고, 커서가 나가면 중앙으로 천천히 돌아온다.
// - 모션 줄이기 설정에서는 아무것도 움직이지 않고, CSS가 같은 내용을 정적인 이미지·텍스트로 보여 준다.

const PALETTE = ['#008f91', '#00a9ac', '#009b9d', '#007a7c', '#00b4ac', '#7fd4d0'];
// 캔버스 픽셀 상한 — 큰 고해상도 화면에서 메모리가 과하게 쓰이지 않도록
const MAX_NEAR_PX = 3_500_000;
const MAX_FAR_PX = 1_600_000;
const SCROLL_EASE = 10;  // 스크롤 관성 (클수록 빨리 따라감)
const LEAF = { x: 0.4987, y: 0.4653 }; // 심볼 이미지 안 연두 원의 중심
const FLY_SCALE = 18;
const FLY_K = 0.724; // 장면을 길게 늘린 만큼 로고 통과 구간은 원래 길이를 유지 (q = p / FLY_K)   // 심볼 통과 시 최대 확대 배율
const WIPES = [[0.395, 0.465], [0.625, 0.695]]; // 3줄 띠가 지나가는 구간
const NEAR_PX = 10;   // 가까운 이미지 레이어 이동 폭 (8~12px)
const FAR_PX = 3;     // 먼 배경 이동 폭 (2~4px)

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

/** 0~1 사이 결정적 난수 (같은 화면 크기면 같은 별 배치) */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let active = null;

export function mountScene(root = document) {
  active?.destroy();
  active = null;
  const scene = root.querySelector('[data-scene]');
  if (!scene) return;
  const inst = createScene(scene);
  active = inst;
}

function createScene(scene) {
  const stage = scene.querySelector('.scene__stage');
  const far = scene.querySelector('.scene__far');
  const near = scene.querySelector('.scene__near');
  const zoom = scene.querySelector('.scene__zoom');
  const light = scene.querySelector('.scene__light');
  const sym = scene.querySelector('.scene__sym');
  const word = scene.querySelector('.scene__word');
  const sub = scene.querySelector('.scene__logo-sub');
  const wipe = scene.querySelector('.scene__wipe');
  const farCv = far.querySelector('canvas');
  const nearCv = near.querySelector('canvas');
  const beats = [...scene.querySelectorAll('[data-beat]')].map((el) => ({ el, r: el.dataset.beat.split(',').map(Number) }));
  const rail = [...scene.querySelectorAll('[data-rail]')];
  const header = document.querySelector('.site-header');
  const reduced = reducedMotion();
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const st = {
    w: 0, h: 0, dpr: 1, stars: [], p: -1, cp: null, fly: { dx: 0, dy: 0 }, lastP: 0, lastT: performance.now(), vel: 0,
    mt: { x: 0, y: 0 }, nearC: { x: 0, y: 0 }, farC: { x: 0, y: 0 },
    lt: { x: 0.5, y: 0.45 }, lc: { x: 0.5, y: 0.45 }, inside: false,
    visible: true, raf: 0, dead: false,
  };

  function setHeaderVar() {
    const hh = header ? header.offsetHeight : 0;
    scene.style.setProperty('--hdr', `${hh}px`);
  }

  function resize() {
    setHeaderVar();
    const r = stage.getBoundingClientRect();
    st.w = Math.max(1, Math.round(r.width));
    st.h = Math.max(1, Math.round(r.height));
    st.dpr = Math.min(2, window.devicePixelRatio || 1);
    // 레이어는 가장자리가 보이지 않도록 조금 크게 깔린다 (CSS inset 음수)
    for (const cv of [farCv, nearCv]) {
      const b = cv.parentElement.getBoundingClientRect();
      const bw = Math.max(1, b.width), bh = Math.max(1, b.height);
      // 먼 배경은 흐릿해도 되므로 1배, 빛줄기는 상한 안에서 최대 2배
      const want = cv === farCv ? 1 : st.dpr;
      const k = Math.min(want, Math.sqrt((cv === farCv ? MAX_FAR_PX : MAX_NEAR_PX) / (bw * bh)));
      cv.width = Math.round(bw * k); cv.height = Math.round(bh * k);
      cv.dataset.k = k;
    }
    // 심볼의 연두 원이 화면 중앙으로 오도록 필요한 이동량 (변형 없는 상태에서 잰다)
    if (sym) {
      const prev = sym.style.transform; sym.style.transform = 'none';
      const sr = sym.getBoundingClientRect();
      sym.style.transform = prev;
      const lx = sr.left + sr.width * LEAF.x, ly = sr.top + sr.height * LEAF.y;
      st.fly.dx = (r.left + r.width / 2) - lx;
      st.fly.dy = (r.top + r.height * 0.47) - ly;
    }
    const n = st.w < 700 ? 320 : 620;
    const R = rng(1986);
    st.stars = Array.from({ length: n }, () => {
      let x, y;
      do { x = R() * 2 - 1; y = R() * 2 - 1; } while (Math.hypot(x, y) < 0.06);
      const c = R() < 0.03 ? '#a6cd39' : PALETTE[Math.floor(R() * PALETTE.length)];
      return { x, y, z: R(), c, w: 0.6 + R() * 1.2 };
    });
    drawFar();
    st.p = -1; // 다음 프레임에 다시 그린다
  }

  /** 먼 배경: 흰 공간 + 옅은 청록 빛기둥 + 작은 점. 크기가 바뀔 때만 그린다. */
  function drawFar() {
    const c = farCv.getContext('2d');
    const W = farCv.width, H = farCv.height, d = +farCv.dataset.k || 1;
    const g = c.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#f7fbfb'); g.addColorStop(0.8, '#eaf5f5'); g.addColorStop(1, '#dff0f0');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 위에서 비스듬히 내려오는 옅은 빛기둥
    c.save();
    const R = rng(46);
    for (let i = 0; i < 7; i++) {
      const x = W * (0.05 + R() * 0.9), wdt = W * (0.03 + R() * 0.07);
      const lg = c.createLinearGradient(x, 0, x - W * 0.25, H);
      lg.addColorStop(0, 'rgba(0,143,145,0.025)'); lg.addColorStop(1, 'rgba(0,143,145,0)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + wdt, 0); c.lineTo(x + wdt - W * 0.25, H); c.lineTo(x - W * 0.25, H); c.closePath(); c.fill();
    }
    for (let i = 0; i < 260; i++) {
      const r = (R() * 1.1 + 0.3) * d;
      c.fillStyle = `rgba(0,122,124,${0.05 + R() * 0.13})`;
      c.beginPath(); c.arc(R() * W, R() * H, r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  /** 가까운 이미지 레이어: 소실점으로 빨려 들어가는 빛줄기. 스크롤 위치만큼 앞으로 나아간다. */
  function drawNear(p) {
    const c = nearCv.getContext('2d');
    const W = nearCv.width, H = nearCv.height, d = +nearCv.dataset.k || 1;
    c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.47, f = Math.min(W, H) * 0.32;
    // 소실점의 연두 빛 — 장면이 깊어질수록 커진다
    const glowR = Math.min(W, H) * (0.16 + 0.22 * smooth(0.05, 0.7, p));
    const gg = c.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    gg.addColorStop(0, 'rgba(166,205,57,0.38)'); gg.addColorStop(0.3, 'rgba(166,205,57,0.12)'); gg.addColorStop(1, 'rgba(166,205,57,0)');
    c.fillStyle = gg; c.fillRect(0, 0, W, H);

    const travel = p * 2.4 + 0.6 * smooth(0.04, 0.24, p / FLY_K); // 심볼 통과 구간에서 한 번 더 가속
    const len = 0.012 + Math.min(0.4, Math.abs(st.vel) * 0.16) + 0.04 * smooth(0.1, 0.6, p);
    c.lineCap = 'round';
    for (const s of st.stars) {
      let z = (s.z - travel) % 1; if (z < 0) z += 1;
      const dz = 0.04 + z * 0.96;            // 1 = 가장 멀다
      const dz2 = Math.min(1.2, dz + len);
      const x1 = cx + (s.x * f) / dz, y1 = cy + (s.y * f) / dz;
      if (x1 < -50 || x1 > W + 50 || y1 < -50 || y1 > H + 50) continue;
      const x2 = cx + (s.x * f) / dz2, y2 = cy + (s.y * f) / dz2;
      const a = 0.4 * Math.pow(1 - z, 1.4) * smooth(0, 0.08, 1 - z);
      if (a < 0.02) continue;
      c.strokeStyle = s.c; c.globalAlpha = a;
      c.lineWidth = (s.w * (1.4 - z) + 0.2) * d;
      c.beginPath(); c.moveTo(x2, y2); c.lineTo(x1, y1); c.stroke();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }

  function progress() {
    const r = scene.getBoundingClientRect();
    const span = r.height - stage.offsetHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  }

  function applyScroll(p) {
    scene.style.setProperty('--p', p.toFixed(4));
    // 로고: 잠시 머문 뒤 글자는 옆으로 빠지고, 심볼 'U'의 연두 원을 향해 날아 들어간다
    const q = Math.min(1, p / FLY_K);
    const logoOut = smooth(0.04, 0.2, q);
    scene.style.setProperty('--logo-o', (1 - logoOut).toFixed(3));
    const wOut = smooth(0.03, 0.1, q);
    if (word) {
      word.style.opacity = (1 - wOut).toFixed(3);
      word.style.transform = `translateX(${(wOut * 70).toFixed(1)}px)`;
      word.style.filter = wOut > 0.01 ? `blur(${(wOut * 6).toFixed(2)}px)` : 'none';
      sub.style.opacity = (1 - wOut).toFixed(3);
    }
    if (sym) {
      const toC = smooth(0.03, 0.13, q);
      const sc = Math.pow(FLY_SCALE, smooth(0.05, 0.23, q));
      const so = 1 - smooth(0.13, 0.21, q);
      sym.style.transform = `translate(${(st.fly.dx * toC).toFixed(1)}px, ${(st.fly.dy * toC).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      sym.style.opacity = so.toFixed(3);
      sym.style.filter = q > 0.1 ? `blur(${(smooth(0.1, 0.21, q) * 2.2).toFixed(2)}px)` : 'none';
      sym.style.visibility = so < 0.005 ? 'hidden' : 'visible';
    }
    // 3줄 띠 와이프 — 오른쪽에서 왼쪽으로 화면을 쓸고 지나간다
    if (wipe) {
      let wx = null;
      for (const [a, b] of WIPES) if (p > a && p < b) { const t = (p - a) / (b - a); wx = lerp(st.w, -wipe.offsetWidth, t * t * (3 - 2 * t)); }
      wipe.style.visibility = wx == null ? 'hidden' : 'visible';
      wipe.style.transform = wx != null ? `translateX(${wx.toFixed(1)}px)` : '';
    }
    // 대표 이미지: 화면에 머문 상태에서 천천히 확대
    scene.style.setProperty('--zoom', (1 + 0.38 * smooth(0.03, 0.85, p)).toFixed(4));
    // 글자가 들어올 때 배경을 조금 눌러 가독성 확보
    scene.style.setProperty('--scrim', (0.12 + 0.66 * smooth(0.16, 0.34, q)).toFixed(3));
    scene.style.setProperty('--hint', (1 - smooth(0.0, 0.04, q)).toFixed(3));
    // 끝부분: 아래 공고 목록의 색으로 자연스럽게 이어진다
    scene.style.setProperty('--end', smooth(0.93, 1, p).toFixed(3));
    let cur = 0;
    for (const b of beats) {
      const [i0, i1, o0, o1] = b.r;
      const vin = smooth(i0, i1, p);
      const vout = o0 != null && !Number.isNaN(o0) ? smooth(o0, o1, p) : 0;
      const o = vin * (1 - vout);
      b.el.style.opacity = o.toFixed(3);
      b.el.style.setProperty('--v', vin.toFixed(3)); // 단어가 하나씩 뒤따라 들어온다
      b.el.style.transform = `translate3d(0, ${((1 - vin) * 48 - vout * 48).toFixed(1)}px, 0)`;
      b.el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      b.el.toggleAttribute('inert', o < 0.5);
      if (p >= i0) cur = beats.indexOf(b) + 1;
    }
    rail.forEach((el, i) => el.classList.toggle('is-on', i < cur));
  }

  function frame(t) {
    if (st.dead) return;
    if (!scene.isConnected) { destroy(); return; }
    const dt = Math.min(0.1, Math.max(0.001, (t - st.lastT) / 1000)); st.lastT = t;
    // 관성: 실제 스크롤 위치(target)를 짧게 늦게 따라가고, 거의 도달하면 정확히 맞춘다
    const target = progress();
    if (st.cp == null) st.cp = target;
    st.cp = lerp(st.cp, target, 1 - Math.exp(-dt * SCROLL_EASE));
    if (Math.abs(target - st.cp) < 0.0002) st.cp = target;
    const p = st.cp;
    // 첫 화면(맨 위)에서는 메뉴를 숨기고 로고만 가득 — 실제 스크롤 위치 기준
    header?.classList.toggle('is-hidden', target < 0.025);
    const scrolled = p !== st.p;
    const rawVel = (p - st.lastP) / dt; st.lastP = p;
    st.vel = lerp(st.vel, rawVel, 1 - Math.exp(-dt * 10));
    if (Math.abs(st.vel) < 0.002) st.vel = 0;
    if (scrolled) applyScroll(p);

    // 커서 — 두 레이어가 서로 다른 속도로 따라온다
    const kn = 1 - Math.exp(-dt * 6), kf = 1 - Math.exp(-dt * 2.6);
    st.nearC.x = lerp(st.nearC.x, st.mt.x, kn); st.nearC.y = lerp(st.nearC.y, st.mt.y, kn);
    st.farC.x = lerp(st.farC.x, st.mt.x, kf); st.farC.y = lerp(st.farC.y, st.mt.y, kf);
    const kl = 1 - Math.exp(-dt * (st.inside ? 8 : 1.6));
    st.lc.x = lerp(st.lc.x, st.lt.x, kl); st.lc.y = lerp(st.lc.y, st.lt.y, kl);
    near.style.transform = `translate(${(-st.nearC.x * NEAR_PX).toFixed(2)}px, ${(-st.nearC.y * NEAR_PX).toFixed(2)}px)`;
    far.style.transform = `translate(${(-st.farC.x * FAR_PX).toFixed(2)}px, ${(-st.farC.y * FAR_PX).toFixed(2)}px)`;
    light.style.setProperty('--lx', `${(st.lc.x * 100).toFixed(2)}%`);
    light.style.setProperty('--ly', `${(st.lc.y * 100).toFixed(2)}%`);

    if (st.visible && (scrolled || st.vel !== 0)) drawNear(p);
    st.p = p;
    // 움직이는 것이 없으면 루프를 멈춘다 (스크롤·커서 이벤트가 다시 깨운다)
    const settling = st.vel !== 0 || st.cp !== target
      || Math.abs(st.nearC.x - st.mt.x) + Math.abs(st.nearC.y - st.mt.y) > 0.002
      || Math.abs(st.farC.x - st.mt.x) + Math.abs(st.farC.y - st.mt.y) > 0.002
      || Math.abs(st.lc.x - st.lt.x) + Math.abs(st.lc.y - st.lt.y) > 0.001;
    st.raf = scrolled || settling ? requestAnimationFrame(frame) : 0;
  }

  function wake() {
    if (st.dead || st.raf) return;
    st.lastT = performance.now();
    st.raf = requestAnimationFrame(frame);
  }

  function onMove(e) {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) { onLeave(); return; }
    st.inside = true;
    st.mt.x = x * 2 - 1; st.mt.y = y * 2 - 1;
    st.lt.x = x; st.lt.y = y;
    light.classList.add('is-on');
    wake();
  }
  function onLeave() {
    st.inside = false;
    st.mt.x = 0; st.mt.y = 0; st.lt.x = 0.5; st.lt.y = 0.45;
    light.classList.remove('is-on');
    wake();
  }

  const io = new IntersectionObserver(([en]) => { st.visible = en.isIntersecting; if (st.visible) { st.p = -1; wake(); } });
  const ro = new ResizeObserver(() => { resize(); wake(); });
  const onScroll = () => wake();

  function destroy() {
    if (st.dead) return;
    st.dead = true;
    cancelAnimationFrame(st.raf);
    io.disconnect(); ro.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', onLeave);
    header?.classList.remove('is-hidden');
    if (active && active.scene === scene) active = null;
  }

  setHeaderVar();
  if (reduced) {
    // 정적 버전: 한 장면만 그려 두고 끝
    scene.classList.add('is-static');
    resize();
    drawNear(0.35);
    return { scene, destroy: () => {} };
  }

  scene.classList.add('is-live');
  resize();
  st.cp = progress();
  header?.classList.toggle('is-hidden', st.cp < 0.025);
  applyScroll(st.cp);
  drawNear(st.cp);
  io.observe(stage); ro.observe(stage);
  window.addEventListener('scroll', onScroll, { passive: true });
  if (finePointer) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
  }
  st.raf = requestAnimationFrame(frame);
  return { scene, destroy };
}

/** 카드 기울기 — 마우스가 있는 기기에서만 */
export function mountCardTilt(root = document) {
  if (reducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  for (const card of root.querySelectorAll('[data-tilt]')) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  }
}

/** 공고 카드 이미지 — 공고마다 소실점이 다른 하이퍼스페이스 (SVG, 결정적) */
export function jobArtSvg(id) {
  let h = 0; for (const ch of id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  const R = rng(h);
  const vx = 120 + R() * 160, vy = 70 + R() * 90;
  let lines = '';
  for (let i = 0; i < 70; i++) {
    const a = R() * Math.PI * 2, r1 = 18 + R() * 60, r2 = r1 + 30 + R() * 200;
    const c = PALETTE[Math.floor(R() * PALETTE.length)];
    lines += `<line x1="${(vx + Math.cos(a) * r1).toFixed(1)}" y1="${(vy + Math.sin(a) * r1).toFixed(1)}" x2="${(vx + Math.cos(a) * r2).toFixed(1)}" y2="${(vy + Math.sin(a) * r2).toFixed(1)}" stroke="${c}" stroke-opacity="${(0.3 + R() * 0.55).toFixed(2)}" stroke-width="${(0.6 + R() * 1.6).toFixed(2)}" stroke-linecap="round"/>`;
  }
  const gid = `g${h.toString(36)}`;
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><radialGradient id="${gid}" cx="${(vx / 4).toFixed(1)}%" cy="${(vy / 2.4).toFixed(1)}%" r="85%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e6f4f4"/><stop offset="1" stop-color="#c6e6e6"/></radialGradient>
    <radialGradient id="${gid}l"><stop offset="0" stop-color="#a6cd39" stop-opacity=".6"/><stop offset="1" stop-color="#a6cd39" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="240" fill="url(#${gid})"/><circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="46" fill="url(#${gid}l)"/>${lines}</svg>`;
}
