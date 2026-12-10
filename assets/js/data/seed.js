// 데모 설정값
// 이 파일의 공고·직무·담당자·일정은 모두 시제품 시연용 가상 정보입니다.
// 실제 채용 운영 전에는 기획서 17장 '운영자가 확정할 항목'을 반영해 바꿔야 합니다.

/** 한국시간(KST) 일시를 UTC ISO 문자열로 변환 — 내부 저장은 UTC, 표시는 Asia/Seoul (기획서 8.2) */
export const kst = (y, m, d, h = 0, mi = 0, s = 0) =>
  new Date(Date.UTC(y, m - 1, d, h - 9, mi, s)).toISOString();

export const ORG = {
  name: '서울특별시사회복지사협회',
  short: '협회',
  siteTitle: '서울특별시사회복지사협회 채용',
  contact: '경영지원팀 채용 담당 recruit@example.com (데모용 가상 주소)',
  /** 협회 공식 채널 — 푸터에 표시 (협회 웹진 '고정 링크' 목록 기준) */
  sns: [
    { key: 'home', label: '홈페이지', url: 'https://sasw.or.kr/' },
    { key: 'kakao', label: '카카오톡 채널', url: 'https://pf.kakao.com/_EUxjxlxb' },
    { key: 'instagram', label: '인스타그램', url: 'https://www.instagram.com/sasw1986' },
    { key: 'facebook', label: '페이스북', url: 'https://www.facebook.com/seoulsocialworker' },
    { key: 'youtube', label: '유튜브', url: 'https://www.youtube.com/user/Seoulsocailworkers' },
  ],
};

export const DATA_VERSION = 5;

/** 데모 기준 시각. 실제 시계 대신 이 값부터 흐른다. */
export const DEMO_CLOCK_DEFAULT = kst(2026, 11, 24, 10, 0);
export const CLOCK_PRESETS = [
  { id: 'default', label: '기본: 증빙 제출 기간 중 (11/24 10:00)', at: kst(2026, 11, 24, 10, 0) },
  { id: 'before-deadline', label: '증빙 마감 1분 전 (11/25 11:58)', at: kst(2026, 11, 25, 11, 58, 0) },
  { id: 'after-deadline', label: '증빙 마감 직후 (11/25 12:00)', at: kst(2026, 11, 25, 12, 0, 0) },
  { id: 'interview-day', label: '면접 당일 아침 (11/26 09:00)', at: kst(2026, 11, 26, 9, 0) },
  { id: 'after-interview', label: '면접 종료 후 (11/28 10:00)', at: kst(2026, 11, 28, 10, 0) },
  { id: 'apply-open', label: '하반기 공채 접수 기간 (11/10 14:00)', at: kst(2026, 11, 10, 14, 0) },
];

export const ESSAY_LIMITS = { short: 700, long: 1000 };

export const JOBS = [
  {
    id: 'J26H2',
    title: '2026년 하반기 신규 직원 채용',
    employment: '정규직 (수습 3개월)',
    filter: { category: ['사업 담당', '경영지원'], career: '신입·경력', type: '정규직', place: '서울' },
    place: '서울 (협회 사무처)',
    apply: { from: kst(2026, 11, 3, 10, 0), to: kst(2026, 11, 16, 23, 59, 59) },
    positions: ['P1', 'P2', 'P3', 'P4'],
    allowResubmit: false,
    allowDuplicate: false,
    evidenceDeadline: kst(2026, 11, 25, 11, 59, 59),
    summary: '회원 사회복지사의 권익과 전문성을 함께 지켜 갈 사무처 직원을 모집합니다. 교육, 회원조직, 정책권익, 경영지원 4개 분야입니다.',
    schedule: [
      { key: 'apply', label: '서류 접수', from: kst(2026, 11, 3, 10, 0), to: kst(2026, 11, 16, 23, 59, 59) },
      { key: 'screening', label: '서류심사', from: kst(2026, 11, 17), to: kst(2026, 11, 20, 18, 0) },
      { key: 'screening_result', label: '서류전형 결과 발표', at: kst(2026, 11, 21, 10, 0) },
      { key: 'evidence', label: '증빙서류 제출 마감', at: kst(2026, 11, 25, 11, 59, 59) },
      { key: 'interview', label: '면접전형', from: kst(2026, 11, 26), to: kst(2026, 11, 27, 18, 0), note: '개인별 일시 안내' },
      { key: 'final_result', label: '최종 결과 발표', at: kst(2026, 12, 4, 10, 0), tentative: true },
    ],
    questions: [
      { key: 'intro', label: '자기소개', min: 300, limit: 1000, help: '본인을 잘 보여주는 경험과 강점을 중심으로 작성해 주세요.' },
      { key: 'motive', label: '지원동기', min: 300, limit: 1000, help: '협회와 지원 직무를 선택한 이유를 작성해 주세요.' },
      { key: 'experience', label: '직무 관련 경험', min: 300, limit: 1000, help: '지원 직무와 관련된 경험과 그 결과를 구체적으로 작성해 주세요.' },
    ],
    changes: [
      { at: kst(2026, 11, 3, 10, 0), text: '공고 게시' },
      { at: kst(2026, 11, 6, 15, 20), text: '증빙서류 안내에 “경력증명서 제출이 어려운 경우 4대보험 자격득실확인서로 대체 가능” 문구 추가' },
    ],
  },
  {
    id: 'J26RC',
    title: '2026 사회복지사 권익지원센터 상담 전담인력 수시채용',
    employment: '계약직 (1년, 평가 후 연장 가능)',
    filter: { category: ['상담·권익지원'], career: '경력 1년 이상', type: '계약직', place: '서울' },
    place: '서울 (협회 권익지원센터)',
    apply: { from: kst(2026, 11, 20, 10, 0), to: kst(2026, 12, 7, 23, 59, 59) },
    positions: ['M1'],
    allowResubmit: true,
    allowDuplicate: false,
    evidenceDeadline: null,
    summary: '현장 사회복지사의 고충·인권침해 상담과 법률·심리 지원 연계를 맡을 상담 전담인력을 모집합니다.',
    schedule: [
      { key: 'apply', label: '서류 접수', from: kst(2026, 11, 20, 10, 0), to: kst(2026, 12, 7, 23, 59, 59) },
      { key: 'screening', label: '서류심사', tbd: true },
      { key: 'screening_result', label: '서류전형 결과 발표', tbd: true },
      { key: 'interview', label: '면접전형', tbd: true },
      { key: 'final_result', label: '최종 결과 발표', tbd: true },
    ],
    questions: [
      { key: 'intro', label: '자기소개', limit: 700, help: '본인을 소개해 주세요.' },
      { key: 'motive', label: '지원동기', limit: 700, help: '이 직무에 지원한 이유를 작성해 주세요.' },
      { key: 'experience', label: '상담·권익지원 경험', limit: 1000, help: '상담 또는 당사자 권익 지원과 관련한 경험을 작성해 주세요.' },
    ],
    changes: [{ at: kst(2026, 11, 20, 10, 0), text: '공고 게시' }],
  },
  {
    id: 'J27H1',
    title: '2027년 상반기 신입·경력 공개채용',
    employment: '정규직',
    filter: { category: ['사업 담당', '경영지원'], career: '신입·경력', type: '정규직', place: '서울' },
    place: '서울',
    apply: { from: kst(2027, 1, 12, 10, 0), to: null },
    positions: [],
    allowResubmit: false,
    allowDuplicate: false,
    evidenceDeadline: null,
    summary: '모집 직무와 세부 일정은 추후 안내합니다.',
    schedule: [
      { key: 'apply', label: '서류 접수', from: kst(2027, 1, 12, 10, 0), to: null, note: '마감일 추후 안내' },
      { key: 'screening', label: '서류심사', tbd: true },
      { key: 'interview', label: '면접전형', tbd: true },
      { key: 'final_result', label: '최종 결과 발표', tbd: true },
    ],
    questions: [],
    changes: [{ at: kst(2026, 11, 18, 9, 0), text: '사전 안내 게시' }],
  },
  {
    id: 'J26H1',
    title: '2026년 상반기 경력직 채용',
    employment: '정규직',
    filter: { category: ['사업 담당'], career: '경력 3년 이상', type: '정규직', place: '서울' },
    place: '서울',
    apply: { from: kst(2026, 5, 11, 10, 0), to: kst(2026, 5, 24, 23, 59, 59) },
    positions: ['H1'],
    closed: true,
    allowResubmit: false,
    allowDuplicate: false,
    evidenceDeadline: null,
    summary: '채용이 종료된 공고입니다.',
    schedule: [
      { key: 'apply', label: '서류 접수', from: kst(2026, 5, 11, 10, 0), to: kst(2026, 5, 24, 23, 59, 59) },
      { key: 'final_result', label: '최종 결과 발표', at: kst(2026, 6, 19, 10, 0) },
    ],
    questions: [],
    changes: [{ at: kst(2026, 5, 11, 10, 0), text: '공고 게시' }],
  },
];

export const POSITIONS = {
  P1: {
    id: 'P1', jobId: 'J26H2', name: '보수교육·역량강화 교육 운영 담당', code: '교육사업', headcount: 1, team: '교육사업팀',
    duties: ['사회복지사 보수교육 과정 기획·운영', '직무·역량강화 교육 강사 섭외와 교육 이수 관리', '교육 만족도 조사와 결과 보고'],
    quals: ['교육 운영 또는 사회복지 현장 경력 2년 이상 (신입 지원 가능)', '사회복지사 자격 소지자'],
    prefs: ['보수교육·직무교육 운영 경험', '온라인 교육 플랫폼 운영 경험'],
  },
  P2: {
    id: 'P2', jobId: 'J26H2', name: '회원서비스·지역조직 담당', code: '회원조직', headcount: 1, team: '회원조직팀',
    duties: ['회원 가입·회비 관리와 회원 문의 응대', '회원문화서비스 기획·운영', '구별 지역사회복지사협회 조직 활동 지원'],
    quals: ['회원·조직 관리 또는 사회복지 현장 경력 2년 이상 (신입 지원 가능)', '사회복지사 자격 소지자'],
    prefs: ['직능단체·협회 근무 경험', '행사 기획·운영 경험'],
  },
  P3: {
    id: 'P3', jobId: 'J26H2', name: '정책·권익옹호 담당', code: '정책권익', headcount: 1, team: '정책권익팀',
    duties: ['사회복지사 처우개선 정책 조사·제안', '정책토론회·간담회 기획·운영', '서울시·자치구·의회 협력'],
    quals: ['정책·연구 또는 사회복지 현장 경력 3년 이상', '사회복지사 자격 소지자'],
    prefs: ['정책 연구 보고서 작성 경험', '사회복지 관련 법·제도 이해'],
  },
  P4: {
    id: 'P4', jobId: 'J26H2', name: '경영지원(회계·총무) 담당', code: '경영지원', headcount: 1, team: '경영지원팀',
    duties: ['결산·세무 신고', '예산 편성과 집행 관리', '보조금 정산과 총무 업무'],
    quals: ['재무·회계 실무 경력 2년 이상 (신입 지원 가능)'],
    prefs: ['비영리법인·사회복지법인 회계 경험', '전산회계·재경관리사 등 관련 자격'],
  },
  M1: {
    id: 'M1', jobId: 'J26RC', name: '권익지원센터 상담 전담인력', code: '권익상담', headcount: 1, team: '사회복지사 권익지원센터',
    duties: ['현장 사회복지사 고충·인권침해 상담', '법률·심리 지원기관 연계와 사후 관리', '상담 사례 기록과 통계 관리'],
    quals: ['사회복지사 1급 소지자', '상담 또는 사례관리 경력 1년 이상'],
    prefs: ['노무·인권 관련 교육 이수', '위기 상담 경험'],
  },
  H1: {
    id: 'H1', jobId: 'J26H1', name: '사업 담당(경력)', code: '사업담당', headcount: 1, team: '사무처',
    duties: ['협회 사업 기획·운영'], quals: ['사회복지사 자격 소지, 관련 경력 3년 이상'], prefs: [],
  },
};

/** 담당자·심사위원 (가상 인물) */
export const STAFF = [
  { id: 'S1', name: '한지수', role: 'recruiter', title: '채용 담당자', team: '경영지원팀' },
  { id: 'S2', name: '오민석', role: 'approver', title: '채용 책임자(사무처장)', team: '사무처' },
  { id: 'S3', name: '윤가람', role: 'verifier', title: '증빙 확인 담당자', team: '경영지원팀' },
  { id: 'E1', name: '이도경', role: 'evaluator', title: '심사위원', team: '교육사업팀', assigned: ['P1', 'P2', 'P3', 'M1'] },
  { id: 'E2', name: '최유진', role: 'evaluator', title: '심사위원', team: '경영지원팀', assigned: ['P1', 'P2', 'P4', 'M1'] },
  { id: 'E3', name: '정하늘', role: 'evaluator', title: '외부 심사위원', team: '사회복지학 교수', assigned: ['P1', 'P3', 'P4'] },
  { id: 'E4', name: '박현우', role: 'evaluator', title: '외부 심사위원', team: '현장 사회복지사', assigned: ['P2', 'P3', 'P4', 'M1'] },
];

export const ROLES = {
  recruiter: { label: '채용 담당자', nav: ['dashboard', 'applicants', 'review-status', 'evidence', 'interviews', 'publish', 'notifications', 'audit', 'personas'] },
  approver: { label: '채용 책임자', nav: ['dashboard', 'applicants', 'interviews', 'publish', 'notifications', 'audit', 'personas'] },
  verifier: { label: '증빙 확인 담당자', nav: ['evidence'] },
  evaluator: { label: '심사위원', nav: ['review'] },
};

export const RUBRIC = {
  screening: [
    { key: 'fit', label: '직무 적합성', max: 30 },
    { key: 'exp', label: '경험·역량', max: 30 },
    { key: 'mission', label: '협회 미션 이해·지원동기', max: 20 },
    { key: 'doc', label: '서술 완성도', max: 20 },
  ],
  final: [
    { key: 'pro', label: '직무 전문성', max: 40 },
    { key: 'comm', label: '소통·협업', max: 30 },
    { key: 'value', label: '가치 적합성', max: 30 },
  ],
};

export const STAGES = {
  screening: { label: '서류전형', short: '서류' },
  final: { label: '면접·최종', short: '최종' },
};

export const CONSENT_VERSION = '채용 진행 개인정보 안내 v2026.11 (데모)';

export const UPLOAD_POLICY = {
  exts: ['pdf', 'jpg', 'jpeg', 'png'],
  maxFile: 20 * 1024 * 1024,
  maxTotal: 100 * 1024 * 1024,
};

export const INTERVIEW_PLACE = {
  place: '협회 사무처 회의실 (데모용 가상 정보)',
  waiting: '사무처 앞 대기 공간',
  mode: '대면 개인 면접 (약 20분)',
  bring: '신분증',
};

/** 공고 필터 분류 — 그리팅 채용 홈의 직군·경력사항·고용형태·근무지 필터에 대응 */
export const JOB_FILTERS = [
  { key: 'category', label: '직군' },
  { key: 'career', label: '경력사항' },
  { key: 'type', label: '고용형태' },
  { key: 'place', label: '근무지' },
];

/** 채용 알림 구독 시 고를 수 있는 관심 직군 */
export const ALERT_CATEGORIES = ['사업 담당', '경영지원', '상담·권익지원'];
export const ALERT_CONSENT_VERSION = '채용 알림 수신 동의 v2026.11 (데모)';

/**
 * 채용 브랜드 홈 콘텐츠.
 * 미션·비전·핵심가치·브랜드 성격은 협회 브랜드 기준서 v1.0(2026. 11. 13.) 3쪽의 공식 문구를 옮겼습니다.
 * 근무 환경·FAQ는 시연용 가상 예시입니다. 실제 게시 전 사무처 확인이 필요합니다.
 * 문체는 기준서 7쪽을 따릅니다: 홈페이지 게시글은 합니다체, 느낌표 1개 이내, 과장하지 않음.
 */
export const CAREER_SITE = {
  vision: '사회복지사의 목소리를 정책으로! 사회복지사의 열정을 권리로!',
  mission: '사회복지사의 회원권익옹호 · 전문성강화',
  about: '서울특별시사회복지사협회는 서울 현장의 사회복지사가 존중받고 성장하도록 돕는 법정 직능단체입니다.',
  aboutDetail: '사회복지에 관한 전문지식과 기술을 개발·보급하고, 사회복지사의 자질 향상을 위한 교육훈련을 실시하며, 사회복지사의 복지증진을 도모합니다. (사회복지사업법 제46조)',
  areas: [
    { name: '회원 권익옹호', text: '사회복지사의 처우와 안전한 현장을 위해 정책을 제안합니다.' },
    { name: '전문성 강화', text: '보수교육과 역량강화 교육으로 배움을 이어 갑니다.' },
    { name: '회원 서비스', text: '회원문화서비스와 지역 조직으로 서로를 잇습니다.' },
    { name: '권익지원센터', text: '고충·인권침해 상담과 법률·심리 지원을 연계합니다.' },
  ],
  /** 핵심가치 — 기준서 공식 문구 */
  principles: [
    { ko: '사회복지사의 가치를 높이고 지속가능한 현장을 만들어가는 협회' },
    { ko: '사회복지사의 존엄을 지키고 안전한 현장을 만드는 협회' },
    { ko: '배움으로 함께 성장하는 협회' },
    { ko: '회원의 목소리가 정책이 되는 서울협회' },
    { ko: '함께 만드는 복지현장, 연대로 바꾸는 내일' },
  ],
  /** 브랜드 성격 — 함께 일할 동료에게 바라는 모습으로 보여 준다 */
  traits: [
    { name: '든든함', text: '회원 사회복지사의 권익과 전문성을 받쳐 주는 직능단체' },
    { name: '따뜻함', text: '현장의 수고를 먼저 알아주는 동료' },
    { name: '신뢰', text: '법정단체(1986년 창립)로서의 공공성과 정확성' },
  ],
  benefits: [
    { name: '유연근무제', text: '시차출퇴근을 운영합니다. (가상 예시)' },
    { name: '보수교육 이수 지원', text: '직원의 사회복지사 보수교육 이수를 업무시간으로 인정합니다. (가상 예시)' },
    { name: '자기계발비', text: '외부 교육·학회 참가비를 지원합니다. (가상 예시)' },
    { name: '연차 사용 권장', text: '반차·시간 단위로 나눠 쓸 수 있습니다. (가상 예시)' },
    { name: '서울시 사회복지시설 종사자 기준 처우', text: '보수와 수당은 서울시 기준을 따릅니다. (가상 예시)' },
    { name: '건강검진', text: '매년 종합검진을 지원합니다. (가상 예시)' },
    { name: '경조사 지원', text: '경조휴가와 경조금을 지원합니다. (가상 예시)' },
    { name: '신규 입사자 동료 지원', text: '3개월간 동료 직원이 적응을 돕습니다. (가상 예시)' },
  ],
  faq: [
    { q: '사회복지사 자격이 없어도 지원할 수 있나요?', a: '분야마다 다릅니다. 경영지원(회계·총무)은 자격이 없어도 지원할 수 있고, 그 밖의 분야는 사회복지사 자격 소지자를 대상으로 합니다.' },
    { q: '여러 분야에 중복 지원할 수 있나요?', a: '한 공고에서 한 분야에만 지원할 수 있습니다.' },
    { q: '협회 회원이어야 지원할 수 있나요?', a: '아닙니다. 회원 여부는 심사에 영향을 주지 않습니다.' },
    { q: '서류전형 결과는 어떻게 알 수 있나요?', a: '발표일에 이 사이트의 ‘내 지원현황’에서 확인할 수 있고, 이메일로도 안내합니다. 일정이 바뀌면 전체 지원자에게 알립니다.' },
  ],
};
