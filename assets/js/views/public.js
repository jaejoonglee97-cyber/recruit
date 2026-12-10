import { html, raw, fmtShort, fmtMD, remaining } from '../util.js';
import { mountScene, mountCardTilt, jobArtSvg } from '../scene.js';
import * as st from '../store.js';
import { JOBS, POSITIONS, UPLOAD_POLICY, JOB_FILTERS, ALERT_CATEGORIES, CAREER_SITE, ORG } from '../data/seed.js';
import { formData, toast, openModal, closeModal, navigate } from '../ui.js';
import { publicShell, badge, empty } from './common.js';

function jobCard(j) {
  const s = st.jobStatus(j);
  const t = st.now();
  const f = j.filter || {};
  return html`<a class="job-card" href="#/jobs/${j.id}" data-tilt>
    <div class="job-card__art">${raw(jobArtSvg(j.id))}<span class="job-card__go" aria-hidden="true">공고 보기 ↗</span></div>
    <div class="job-card__top">${badge(s.label, s.tone)}${s.key === 'open' && j.apply.to ? html`<strong class="job-card__remain">${remaining(j.apply.to, t)}</strong>` : ''}</div>
    <h3 class="job-card__title">${j.title}</h3>
    <ul class="job-card__tags">${[f.type, f.career, f.place].filter(Boolean).map((x) => html`<li>${x}</li>`)}</ul>
  </a>`;
}

const STATE_FILTER = [['open', '접수 중'], ['upcoming', '접수 예정'], ['past', '마감·종료']];

function filterJobs(q) {
  return JOBS.filter((j) => {
    const sk = st.jobStatus(j).key;
    if (q.state === 'past' ? !['closed', 'ended'].includes(sk) : q.state && sk !== q.state) return false;
    return JOB_FILTERS.every(({ key }) => {
      if (!q[key]) return true;
      const v = j.filter?.[key];
      return Array.isArray(v) ? v.includes(q[key]) : v === q[key];
    });
  });
}

function filterBar(q) {
  const opts = (key) => [...new Set(JOBS.flatMap((j) => [].concat(j.filter?.[key] || [])))].map((v) => [v, v]);
  const sel = (key, label, options) => html`<label class="fsel"><span class="sr-only">${label}</span>
    <select class="input fsel__select ${q[key] ? 'is-on' : ''}" data-onchange="filter" name="${key}">
      <option value="">${label} 전체</option>
      ${options.map(([v, l]) => html`<option value="${v}" ${q[key] === v ? 'selected' : ''}>${l}</option>`)}
    </select></label>`;
  return html`<div class="filter">
    ${sel('state', '진행 상태', STATE_FILTER)}
    ${JOB_FILTERS.map(({ key, label }) => sel(key, label, opts(key)))}
  </div>`;
}

function alertBox() {
  return html`<form class="alert-bar" data-form="alert-sub" novalidate aria-labelledby="alert-title">
    <strong class="alert-bar__title" id="alert-title">새 공고 알림 받기</strong>
    <div class="alert-bar__row">
      <label class="sr-only" for="alert-email">이메일</label>
      <input id="alert-email" type="email" class="input" name="email" autocomplete="email" required placeholder="이메일 주소">
      <button class="btn btn--primary">신청</button>
    </div>
    <div class="alert-bar__foot">
      <label class="check small"><input type="checkbox" name="consent" required> 알림 수신 동의 (필수)</label>
      <button type="button" class="link-btn small" data-action="alert-unsub">수신 거부</button>
    </div>
  </form>`;
}

const RAIL = ['미션', '비전', '협회', '모집 중'];

/** 첫 화면 → 미션·비전·협회 소개 → 첫 공고 소개까지 이어지는 스크롤 장면 */
function sceneBlock(C, job) {
  const s = st.jobStatus(job);
  return html`<section class="scene" data-scene aria-label="${ORG.name} 소개">
    <div class="scene__stage">
      <div class="scene__zoom" aria-hidden="true">
        <div class="scene__far"><canvas></canvas></div>
        <div class="scene__near"><canvas></canvas></div>
      </div>
      <div class="scene__scrim" aria-hidden="true"></div>
      <div class="scene__fade" aria-hidden="true"></div>
      <div class="scene__light" aria-hidden="true"></div>

      <h1 class="scene__logo">
        <span class="scene__mark">
          <img class="scene__sym" src="assets/brand/symbol-color.png" alt="" width="776" height="490">
          <img class="scene__word" src="assets/brand/wordmark-color.png" alt="${ORG.name}" width="1400" height="326">
        </span>
        <span class="scene__logo-sub">채용</span>
      </h1>
      <a href="#scene-mission" class="scene__hint" data-action="scene-next"><span>스크롤해서 둘러보기</span><i aria-hidden="true"></i></a>

      <div class="scene__beats">
        <article class="beat" id="scene-mission" data-beat="0.17,0.21,0.4,0.43">
          <p class="beat__k">MISSION · 미션</p>
          <h2 class="words">
            <span class="w w--lead" style="--i:0">사회복지사의</span>
            <span class="w w--big w--accent" style="--i:1">권익옹호</span>
            <span class="w w--big" style="--i:2"><em class="w--mark">전문성</em> 강화</span>
          </h2>
        </article>
        <article class="beat" data-beat="0.43,0.46,0.63,0.66">
          <p class="beat__k">VISION · 비전</p>
          <h2 class="words">
            <span class="w w--lead" style="--i:0">사회복지사의 목소리를</span>
            <span class="w w--big w--accent" style="--i:1">정책으로!</span>
            <span class="w w--lead w--gap" style="--i:2">사회복지사의 열정을</span>
            <span class="w w--big" style="--i:3"><em class="w--mark">권리</em>로!</span>
          </h2>
        </article>
        <article class="beat" data-beat="0.66,0.69,0.84,0.87">
          <p class="beat__k">ABOUT · 협회</p>
          <h2 class="words">
            <span class="w w--lead" style="--i:0">서울 현장의 사회복지사가</span>
            <span class="w w--big" style="--i:1"><em class="w--accent">존중</em>받고,</span>
            <span class="w w--big" style="--i:2"><em class="w--mark">성장</em>하도록.</span>
          </h2>
          <p class="w words__tag" style="--i:3">${ORG.name} · 법정 직능단체</p>
        </article>
        <article class="beat beat--job" data-beat="0.86,0.91">
          <p class="beat__k">NOW HIRING · 지금 모집 중</p>
          <a class="feature" href="#/jobs/${job.id}">
            <span class="feature__art">${raw(jobArtSvg(job.id))}</span>
            <span class="feature__body">
              <span class="feature__meta">${badge(s.label, s.tone)}${s.key === 'open' && job.apply.to ? html`<strong>${remaining(job.apply.to, st.now())}</strong>` : ''}</span>
              <strong class="feature__title">${job.title}</strong>
              <span class="feature__sum">${job.summary}</span>
              <span class="feature__go">공고 보기 ↗</span>
            </span>
          </a>
          <a href="#jobs" class="beat__more" data-action="scroll-to" data-target="jobs">전체 공고 ${JOBS.length}건 아래에서 보기 ↓</a>
        </article>
      </div>

      <div class="scene__wipe" aria-hidden="true"><i></i><i></i><i></i></div>
      <ol class="scene__rail" aria-hidden="true">${RAIL.map((l) => html`<li data-rail><span>${l}</span></li>`)}</ol>
    </div>
  </section>`;
}

export const home = {
  title: '채용공고',
  render(p, q = {}) {
    const order = { open: 0, upcoming: 1, closed: 2, ended: 3 };
    const jobs = filterJobs(q).sort((a, b) => order[st.jobStatus(a).key] - order[st.jobStatus(b).key]);
    const filtered = q.state || JOB_FILTERS.some(({ key }) => q[key]);
    const C = CAREER_SITE;
    const featured = JOBS.find((j) => st.jobStatus(j).key === 'open') || JOBS.find((j) => st.jobStatus(j).key === 'upcoming') || JOBS[0];
    return publicShell(html`
      ${sceneBlock(C, featured)}
      <section class="space" id="jobs" aria-labelledby="jobs-title"><div class="container section">
        <div class="section-head">
          <h2 class="section-title" id="jobs-title">채용공고 <span class="section-count">${jobs.length}</span></h2>
          ${filtered ? html`<a class="small" href="#/">필터 초기화</a>` : ''}
        </div>
        ${filterBar(q)}
        ${jobs.length ? html`<div class="job-grid">${jobs.map(jobCard)}</div>` : empty('조건에 맞는 공고가 없습니다.')}
        ${alertBox()}
      </div></section>

      <section class="container section" id="culture" aria-labelledby="culture-title">
        <h2 class="section-title" id="culture-title">핵심가치</h2>
        <ol class="values">${C.principles.map((x, i) => html`<li><span class="values__n">${String(i + 1).padStart(2, '0')}</span><span>${x.ko}</span></li>`)}</ol>
        <h3 class="h3 section-sm">함께 일할 동료에게 바라는 모습</h3>
        <ul class="kw-grid kw-grid--3">${C.traits.map((t) => html`<li class="kw principle"><strong>${t.name}</strong><span class="muted small">${t.text}</span></li>`)}</ul>
      </section>

      <section class="band" id="benefits" aria-labelledby="benefits-title"><div class="container section">
        <h2 class="section-title" id="benefits-title">근무 환경</h2>
        <ul class="pill-list">${C.benefits.map((b) => html`<li class="pill">${b.name}</li>`)}</ul>
      </div></section>

      <section class="container section" aria-labelledby="flow-title">
        <h2 class="section-title" id="flow-title">채용 절차</h2>
        <ol class="steps">${['지원서 제출', '서류전형', '증빙서류 제출', '면접', '최종 발표'].map((x, i) => html`<li><span class="steps__n">${i + 1}</span>${x}</li>`)}</ol>
      </section>

      <section class="container section" id="faq" aria-labelledby="faq-title">
        <h2 class="section-title" id="faq-title">자주 묻는 질문</h2>
        <div class="faq">
          ${C.faq.map((x) => html`<details><summary>${x.q}</summary><p>${x.a}</p></details>`)}
          <details><summary>마감 시각은 어떻게 판정하나요?</summary><p>‘최종 제출’을 누른 시각(한국시간)이 기준입니다. 마감 뒤에 누르면 지연 제출로 처리됩니다.</p></details>
          <details><summary>증빙서류는 언제 내나요?</summary><p>서류 합격자에게만 제출 화면이 열립니다. ${UPLOAD_POLICY.exts.join(', ').toUpperCase()} 형식, 1개당 ${UPLOAD_POLICY.maxFile / 1024 / 1024}MB 이하입니다.</p></details>
        </div>
      </section>`, 'jobs');
  },
  mounted() { mountScene(document); mountCardTilt(document); },
  changes: {
    filter: (el, e, p, q) => {
      const next = { ...q, [el.name]: el.value };
      const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
      navigate(`/${qs ? `?${qs}` : ''}`);
    },
  },
  actions: {
    'scroll-to': (el) => document.getElementById(el.dataset.target)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }),
    'scene-next': () => {
      const sc = document.querySelector('[data-scene]');
      if (!sc) return;
      const stage = sc.querySelector('.scene__stage');
      const span = sc.offsetHeight - stage.offsetHeight;
      const top = sc.getBoundingClientRect().top + window.scrollY - (document.querySelector('.site-header')?.offsetHeight || 0);
      window.scrollTo({ top: top + span * 0.26, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    },
    'alert-unsub': () => openModal(html`<form data-form="alert-unsub">
      <label class="field"><span class="field__label">알림을 신청한 이메일</span><input type="email" class="input" name="email" required autocomplete="email"></label>
      <div class="row gap end"><button type="button" class="btn btn--ghost" data-action="close-modal">취소</button><button class="btn btn--primary">수신 거부</button></div>
    </form>`, { title: '채용 알림 수신 거부' }),
  },
  forms: {
    'alert-sub': (f) => {
      const d = formData(f);
      const r = st.subscribeAlert(d.email, ALERT_CATEGORIES, d.consent);
      if (!r.ok) { toast(r.error, 'danger'); return; }
      f.reset();
      toast(r.updated ? '이미 신청한 이메일입니다.' : '알림을 신청했습니다. (데모)', 'success');
    },
    'alert-unsub': (f) => {
      const r = st.unsubscribeAlert(f.email.value);
      if (!r.ok) { toast(r.error, 'danger'); return; }
      closeModal(); toast('수신 거부를 처리했습니다.', 'success');
    },
  },
};

function shortWhen(x) {
  if (x.tbd) return '추후 안내';
  if (x.at) return fmtMD(x.at) + (x.tentative ? ' 예정' : '');
  if (x.from && x.to) return fmtMD(x.from) === fmtMD(x.to) ? fmtMD(x.to) : `${fmtMD(x.from)} ~ ${fmtMD(x.to)}`;
  if (x.from) return `${fmtMD(x.from)}부터`;
  return '추후 안내';
}

function stepState(x, t) {
  const end = x.at || x.to;
  const begin = x.at || x.from;
  if (end && t > new Date(end)) return 'is-done';
  if (begin && t >= new Date(begin)) return 'is-current';
  return '';
}

export const jobDetail = {
  title: '공고 상세',
  render({ id }) {
    const j = st.job(id);
    if (!j) return publicShell(html`<div class="container section">${empty('공고를 찾을 수 없습니다.', html`<a class="btn btn--secondary" href="#/">공고 목록</a>`)}</div>`, 'jobs');
    const s = st.jobStatus(j);
    const t = st.now();
    const acc = st.currentAccount();
    const mine = acc ? st.draftFor(acc.id, j.id) : null;
    const f = j.filter || {};
    let cta;
    if (s.key === 'open') {
      if (mine?.status === 'submitted') cta = html`<a class="btn btn--primary btn--lg btn--block" href="#/me/${mine.id}">접수 내역 확인</a>`;
      else cta = html`<a class="btn btn--primary btn--lg btn--block" href="#/apply/${j.id}">${mine ? '이어서 작성하기' : '지원하기'}</a>`;
    } else cta = html`<button class="btn btn--primary btn--lg btn--block" disabled>${s.label}</button>`;

    const facts = html`<dl class="facts">
      <div><dt>접수</dt><dd>${fmtShort(j.apply.from)} ~ ${j.apply.to ? fmtShort(j.apply.to) : '추후 안내'}</dd></div>
      <div><dt>고용형태</dt><dd>${j.employment}</dd></div>
      <div><dt>근무지</dt><dd>${j.place}</dd></div>
      <div><dt>제출 후 수정</dt><dd>${j.allowResubmit ? '마감 전 재제출 가능' : '불가'}</dd></div>
    </dl>`;

    return publicShell(html`
      <div class="container section">
        <nav class="crumbs" aria-label="위치"><a href="#/">채용공고</a> <span aria-hidden="true">›</span> <span>${j.title}</span></nav>
        <header class="jd__head">
              <div class="row gap wrap">${badge(s.label, s.tone)}${s.key === 'open' && j.apply.to ? html`<strong class="jd__remain">${remaining(j.apply.to, t)}</strong>` : ''}</div>
              <h1 class="page-title">${j.title}</h1>
              <ul class="job-card__tags">${[f.type, f.career, f.place].filter(Boolean).map((x) => html`<li>${x}</li>`)}</ul>
            </header>
        <div class="jd">
          <div class="jd__main">

            ${j.positions.length ? html`<section class="jd__sec" aria-labelledby="pos-title">
              <h2 class="h2" id="pos-title">모집 직무 <span class="section-count">${j.positions.length}</span></h2>
              <div class="pos-list">${j.positions.map((pid, i) => { const p = POSITIONS[pid]; return html`<details class="pos" ${i === 0 ? 'open' : ''}>
                <summary><strong>${p.name}</strong><span class="muted small">${p.headcount}명</span></summary>
                <div class="pos__body">
                  <div><h3 class="pos__h">주요 업무</h3><ul>${p.duties.map((d) => html`<li>${d}</li>`)}</ul></div>
                  <div><h3 class="pos__h">자격 요건</h3><ul>${p.quals.map((d) => html`<li>${d}</li>`)}</ul></div>
                  ${p.prefs.length ? html`<div><h3 class="pos__h">우대 사항</h3><ul>${p.prefs.map((d) => html`<li>${d}</li>`)}</ul></div>` : ''}
                </div>
              </details>`; })}</div>
            </section>` : html`<section class="jd__sec">${empty('모집 직무는 추후 안내합니다.')}</section>`}

            <section class="jd__sec" aria-labelledby="sch-title">
              <h2 class="h2" id="sch-title">전형 일정</h2>
              <ol class="jsteps">${j.schedule.map((x) => html`<li class="${stepState(x, t)}"><span class="jsteps__dot" aria-hidden="true"></span><strong>${x.label}</strong><span>${shortWhen(x)}</span></li>`)}</ol>
              <p class="muted small">모든 시각은 한국시간 · 일정이 바뀌면 아래 변경 이력에 남깁니다.</p>
            </section>

            ${j.evidenceDeadline ? html`<section class="jd__sec" aria-labelledby="ev-title">
              <h2 class="h2" id="ev-title">서류 합격 후 증빙서류 <span class="muted small">~ ${fmtShort(j.evidenceDeadline)}</span></h2>
              <ul class="ev-chips">
                <li><span class="badge badge--danger">필수</span> 학력 · 졸업·성적증명서</li>
                <li><span class="badge badge--danger">필수</span> 경력 · 경력·재직증명서 <span class="muted small">(4대보험 자격득실확인서 대체 가능)</span></li>
                <li><span class="badge badge--neutral">선택</span> 어학성적 · 자격증</li>
              </ul>
            </section>` : ''}

            <section class="jd__sec jd__more">
              <details><summary>개인정보 안내</summary><p>채용 진행에 필요한 정보만 받고, 증빙서류는 서류 합격자에게만 요청합니다. 보유 기간과 파기 방식은 운영 기관이 확정한 정책에 따릅니다. <span class="muted">(데모 문구)</span></p></details>
              <details><summary>공고 변경 이력 <span class="muted small">${j.changes.length}</span></summary><ul class="log-list">${j.changes.map((c) => html`<li><time>${fmtShort(c.at)}</time> ${c.text}</li>`)}</ul></details>
            </section>
          </div>

          <aside class="jd__side" aria-label="지원 요약">
            <div class="jd__card">${facts}${cta}</div>
          </aside>
        </div>
      </div>`, 'jobs');
  },
};
