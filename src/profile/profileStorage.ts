import type { ExtendedCareerProfile, PrivacySettings } from './profileTypes';

const PROFILES_STORAGE_KEY = 'hufs_readme_extended_profiles_v2'; // v2로 갱신해 빈 캐시 자동 초기화
const SAVED_MENTORS_KEY = 'hufs_readme_saved_mentors_v1';

export const INDUSTRY_OPTIONS = [
  '이커머스',
  'IT 플랫폼',
  '소비재',
  '뷰티·패션',
  '금융',
  '물류·무역',
  '제조업',
  '자동차',
  '반도체',
  '공공기관',
  '기타',
];

export const CAREER_STATUS_OPTIONS = [
  '진로 탐색 중',
  '관심 직무 탐색 중',
  '인턴 준비 중',
  '취업 준비 중',
  '교환학생 준비 중',
  '대학원 진학 준비 중',
  '진로 방향 결정 완료',
  '기타',
] as const;

export const DEFAULT_PRIVACY: PrivacySettings = {
  showAvatar: true,
  showDepartmentAndId: true,
  showDetailedBio: true,
  showCertifications: false,
  showExperiences: true,
  showExternalLinks: true,
  showActivityHistory: true,
  showInterestedJobs: true,
  showInterestedIndustries: true,
  showTargetCompanies: true,
  showCurrentConcerns: false,
  showPublicQuestions: true,
  showMentoringRecords: true,
  showCompanyName: true,
  showDepartmentAndSubJob: true,
  showCareerYears: true,
  showPastCareer: true,
  showCareerJourney: true,
  showMentorPoints: true,
  showMentorStats: true,
};

const SEED_PROFILES: Record<string, ExtendedCareerProfile> = {
  'stu-1': {
    userId: 'stu-1',
    role: '재학생',
    name: '박정윤',
    studentId: '23학번',
    department: '중국언어문화학부',
    grade: '3학년',
    careerStatus: '인턴 준비 중',
    headline:
      '중국어와 데이터 기반 사용자 분석을 결합한 IT 서비스 기획자를 준비하고 있습니다.',
    bio: '한국외대 중국언어문화학부 3학년에 재학 중입니다. 중화권 슈퍼앱(샤오홍슈, 메이투안)의 사용자 경험과 국내 플랫폼의 로컬라이징 전략에 깊은 관심이 있으며, 교내 IT 학회와 프로젝트에서 PM 역할을 수행했습니다.',
    isSampleData: true,
    education: {
      university: '한국외국어대학교',
      department: '중국언어문화학부',
      admissionYear: '2023',
      grade: '3학년',
      primaryMajor: '중국언어문화전공',
      doubleMajor: '융합소프트웨어전공',
      exchangeExperience: '상하이 화동사범대학교 단기 어학연수 (2025.07)',
    },
    certifications: [
      {
        id: 'cert-1',
        title: 'HSK 6급',
        scoreOrLevel: '235점',
        acquiredAt: '2025.08',
        issuer: '중국한반',
        isPublic: true,
      },
      {
        id: 'cert-2',
        title: 'SQLD (SQL 개발자)',
        scoreOrLevel: '최종합격',
        acquiredAt: '2026.04',
        issuer: '한국데이터산업진흥원',
        isPublic: true,
      },
      {
        id: 'cert-3',
        title: 'OPIc (영어)',
        scoreOrLevel: 'IH',
        acquiredAt: '2026.01',
        issuer: 'ACTFL',
        isPublic: false,
      },
    ],
    experiences: [
      {
        id: 'exp-1',
        type: '교내 활동',
        title: 'Notion Campus Leader',
        organization: '한국외대 캠퍼스 팀',
        role: '커뮤니티 리드',
        startDate: '2026.03',
        isCurrent: true,
        description:
          '교내 전공설계 및 취업 준비 템플릿 배포, 학우 대상 생산성 워크숍 3회 기획 및 운영',
        isPublic: true,
      },
      {
        id: 'exp-2',
        type: '학회',
        title: '교내 IT 서비스 기획 학회',
        organization: 'HUFS Product Makers',
        role: '서비스 기획 팀장 (PM)',
        startDate: '2025.09',
        endDate: '2026.02',
        isCurrent: false,
        description:
          '외국인 유학생 대상 캠퍼스 생활 정보 앱 MVP 기획, Figma 프로토타입 제작 및 유저 인터뷰 20건 수행',
        isPublic: true,
      },
      {
        id: 'exp-3',
        type: '대외활동',
        title: '한중 청년 디지털 커머스 서포터즈',
        organization: '한중문화우호협회',
        role: '콘텐츠 기획팀',
        startDate: '2025.03',
        endDate: '2025.08',
        isCurrent: false,
        description:
          '중화권 Z세대 소비 트렌드 리포트 6편 발행 및 왕홍 라이브커머스 사례 분석',
        isPublic: true,
      },
    ],
    projectsAndAwards: [
      {
        id: 'pa-1',
        kind: '프로젝트',
        title: '중화권 크로스보더 앱 온보딩 UX 비교 분석 리포트',
        organization: '개인 포트폴리오 프로젝트',
        dateOrPeriod: '2026.05',
        description:
          '샤오홍슈와 핀둬둬의 초기 이탈률 방어 UX 패턴을 분석해 국내 커머스 앱 개선안 도출',
        link: 'https://notion.so',
        isPublic: true,
      },
    ],
    externalLinks: [
      {
        id: 'lnk-1',
        platform: 'Notion 포트폴리오',
        title: '박정윤 PM 포트폴리오',
        url: 'https://notion.so',
        isPublic: true,
      },
    ],
    privacy: {
      ...DEFAULT_PRIVACY,
      showCertifications: true,
      showCurrentConcerns: true,
    },
    interestedJobs: ['IT·기획/PM', '마케팅·브랜딩'],
    detailJobKeywords: ['#서비스기획', '#사업기획', '#글로벌PM', '#UX리서치'],
    interestedIndustries: ['IT 플랫폼', '이커머스'],
    targetCompanies: ['네이버', '카카오', '쿠팡', '당근'],
    currentConcerns:
      '중국학 전공자로서 IT 서비스 기획 직무 인턴에 지원할 때, 개발 지식 부족을 보완할 수 있는 가장 효과적인 포트폴리오 구성 방식이 궁금합니다. 4학년 1학기 전에 휴학 후 인턴을 먼저 하는 것이 좋을지도 고민입니다.',
    expertiseKeywords: [],
    mentoringTopics: [],
    careerJourney: [],
    questionAvailable: false,
    coffeeChatAvailable: false,
    stats: {
      questionCount: 6,
      answeredCount: 4,
      mentoringCount: 3,
      helpedJuniorsCount: 0,
      mentorPoints: 0,
      badges: [],
    },
  },

  'men-1': {
    userId: 'men-1',
    role: '졸업생',
    name: '김서연',
    studentId: '17학번',
    department: '중국언어문화학부',
    headline:
      '비전공 문과생에서 판교 IT 플랫폼 글로벌 서비스 기획자(PM)로 성장한 경험을 나눕니다.',
    bio: '중국언어문화학부를 졸업하고 중화권 크로스보더 이커머스를 거쳐 현재 판교 IT 플랫폼 기업에서 글로벌 서비스 기획을 담당하고 있습니다. 코딩을 전혀 몰랐던 학부 시절부터 첫 PM 인턴 합격, 이직까지의 시행착오를 후배들에게 솔직하게 공유합니다.',
    isSampleData: true,
    education: {
      university: '한국외국어대학교',
      department: '중국언어문화학부',
      admissionYear: '2017',
      primaryMajor: '중국언어문화전공',
      exchangeExperience: '상하이 단기 어학연수 (2019.07)',
    },
    certifications: [
      {
        id: 'm-cert-1',
        title: 'HSK 6급',
        scoreOrLevel: '252점',
        acquiredAt: '2020.06',
        issuer: '중국한반',
        isPublic: true,
      },
      {
        id: 'm-cert-2',
        title: 'SQLD',
        scoreOrLevel: '취득',
        acquiredAt: '2021.11',
        issuer: 'Kdata',
        isPublic: true,
      },
    ],
    experiences: [
      {
        id: 'm-exp-1',
        type: '인턴',
        title: '해외사업팀 서비스 기획 인턴',
        organization: '중화권 크로스보더 이커머스 기업',
        role: '글로벌 PM 인턴',
        startDate: '2021.03',
        endDate: '2021.08',
        isCurrent: false,
        description:
          '중화권 셀러 입점 온보딩 프로세스 개편 및 CS 자동응답 시나리오 기획',
        isPublic: true,
      },
    ],
    projectsAndAwards: [],
    externalLinks: [
      {
        id: 'm-lnk-1',
        platform: 'LinkedIn',
        title: 'Seoyeon Kim · Product Manager',
        url: 'https://linkedin.com',
        isPublic: true,
      },
    ],
    privacy: { ...DEFAULT_PRIVACY, showCertifications: true },
    interestedJobs: [],
    detailJobKeywords: [],
    interestedIndustries: [],
    targetCompanies: [],
    company: '판교 IT 플랫폼',
    industry: 'IT 플랫폼',
    currentJob: 'IT·기획/PM',
    subDepartment: '글로벌 프로덕트실',
    careerYears: '5년 차',
    jobDescription:
      '글로벌 사용자 대상 핵심 탐색·결제 피처 기획, A/B 테스트 설계 및 지표 분석, 해외 현지 파트너사 연동 프로덕트 로드맵을 총괄하고 있습니다.',
    majorProjectsSummary:
      '중화권 간편결제(Alipay+/WeChat Pay) 통합 결제 플로우 개편으로 전환율 14% 개선',
    expertiseKeywords: [
      '#서비스기획',
      '#PM포트폴리오',
      '#비전공자IT취업',
      '#중국어활용',
      '#인턴전환',
    ],
    mentoringTopics: [
      {
        id: 'top-1',
        title: '문과생의 첫 PM 포트폴리오 만들기',
        description:
          '개발 경험 없이 중국 현지 앱 UX 리서치와 문제 정의만으로 서류 합격률을 높인 포트폴리오 구조를 공유합니다.',
      },
      {
        id: 'top-2',
        title: '인턴에서 정규직 전환 & 첫 이직 노하우',
        description:
          '실무에서 사수에게 인정받는 주간 업무 리포트 작성법과 이직 시 경력기술서 정리 팁을 나눕니다.',
      },
    ],
    careerJourney: [
      {
        id: 'j-1',
        userId: 'men-1',
        type: '대학교 입학',
        title: '한국외국어대학교 입학',
        organization: '중국언어문화학부',
        startDate: '2017.03',
        isCurrent: false,
        gradeLabel: '대학 1학년',
        description:
          '중국어 원서 강독과 문화 콘텐츠 수업을 들으며 언어 기초를 다졌습니다.',
        isPublic: true,
      },
      {
        id: 'j-2',
        userId: 'men-1',
        type: '교내 활동',
        title: '교내 창업동아리 및 앱 기획 프로젝트',
        organization: '한국외대 창업학회',
        startDate: '2019.03',
        endDate: '2020.02',
        isCurrent: false,
        gradeLabel: '대학 3학년',
        description:
          '개발자·디자이너 팀원과 협업하며 처음으로 서비스 기획서(PRD)와 화면설계서를 작성했습니다.',
        learning:
          '문과생도 논리적인 사용자 시나리오를 설계하면 프로덕트 팀의 핵심이 될 수 있음을 깨달았습니다.',
        isPublic: true,
      },
      {
        id: 'j-3',
        userId: 'men-1',
        type: '취업 준비',
        title: 'IT 서비스 기획 직무 집중 준비',
        organization: '포트폴리오 및 데이터 기초 학습',
        startDate: '2020.07',
        endDate: '2021.02',
        isCurrent: false,
        gradeLabel: '대학 4학년',
        description:
          '중국 현지 앱(샤오홍슈·메이투안) UX 분석 리포트 3편을 제작하고 SQL 기초를 독학했습니다.',
        isPublic: true,
      },
      {
        id: 'j-4',
        userId: 'men-1',
        type: '첫 직장 입사',
        title: '중화권 이커머스 해외사업팀 PM 입사',
        organization: '크로스보더 커머스 기업',
        startDate: '2021.03',
        endDate: '2023.06',
        isCurrent: false,
        description:
          '인턴 6개월 후 정규직으로 전환되어 중화권 셀러 어드민과 물류 트래킹 기능을 기획했습니다.',
        isPublic: true,
      },
      {
        id: 'j-5',
        userId: 'men-1',
        type: '이직',
        title: '글로벌 서비스 기획자(PM) 재직 중',
        organization: '판교 IT 플랫폼',
        startDate: '2023.07',
        isCurrent: true,
        description:
          '글로벌 사용자 확장 프로덕트 스쿼드 PM으로 근무하며 readme. 멘토로 활동하고 있습니다.',
        isPublic: true,
      },
    ],
    jobPreparation: {
      prepPeriod: '약 8개월 (4학년 1학기 ~ 졸업 직후)',
      certificationsSummary: 'HSK 6급 252점 · SQLD 취득',
      internSummary: '이커머스 해외사업팀 PM 인턴 6개월 → 정규직 전환',
      resumeTips:
        '어학 점수 나열 대신 "중국 로컬 앱의 어떤 기능을 분석해 어떤 지표를 개선하려 했는지" 프로젝트 중심으로 서술했습니다.',
      interviewTips:
        '실무 면접에서 자사 앱의 개선점을 물어볼 때를 대비해, 중국 경쟁 서비스 사례와 비교한 1장짜리 아이디어를 준비했습니다.',
      mostHelpful:
        '거창한 개발 지식보다 실제 사용자 10명을 직접 인터뷰해 불편함을 정리했던 경험이 면접에서 가장 큰 설득력을 발휘했습니다.',
    },
    messageToJuniors:
      '문과생이라는 한계를 스스로 긋지 마세요. 중국 시장의 맥락과 현지 서비스를 깊이 읽을 줄 아는 힘은 IT 업계에서 대체 불가능한 무기입니다.',
    isVerifiedMentor: true,
    questionAvailable: true,
    coffeeChatAvailable: true,
    stats: {
      questionCount: 0,
      answeredCount: 18,
      mentoringCount: 4,
      helpedJuniorsCount: 74,
      mentorPoints: 640,
      badges: [
        {
          id: 'b-1',
          title: '첫걸음 멘토',
          condition: '첫 답변 등록 완료',
          description: '후배의 질문에 첫 번째 정성스러운 답변을 남긴 멘토',
        },
        {
          id: 'b-2',
          title: '든든한 선배',
          condition: '누적 답변 10개 달성',
          description:
            '활발한 답변 활동으로 학과 후배들의 길잡이가 되어준 멘토',
        },
        {
          id: 'b-3',
          title: '따뜻한 조언',
          condition: '도움이 됐어요 50회 이상',
          description:
            '후배들에게 실질적인 인사이트를 제공해 높은 공감을 받은 멘토',
        },
      ],
    },
  },

  'men-6': {
    userId: 'men-6',
    role: '졸업생',
    name: '오세훈',
    studentId: '17학번',
    department: '중국외교통상학부',
    headline:
      '국내 중소·중견기업의 중화권 수출 판로 개척과 해외사업을 지원하고 있습니다.',
    bio: '중국외교통상학부와 지역경제학을 이중전공하고 무역진흥 공기업에 입사했습니다. 공기업 어학특기자 전형과 NCS 준비 전략, 그리고 실제 공공기관 해외마케팅 실무가 궁금한 후배님들께 현실적인 조언을 드립니다.',
    isSampleData: true,
    education: {
      university: '한국외국어대학교',
      department: '중국외교통상학부',
      admissionYear: '2017',
      primaryMajor: '중국외교통상전공',
      doubleMajor: '지역경제학전공',
      exchangeExperience: '상하이 무역관 해외 인턴십 (2020.09 ~ 2021.02)',
    },
    certifications: [
      {
        id: 'o-cert-1',
        title: 'HSK 6급',
        scoreOrLevel: '264점',
        acquiredAt: '2020.05',
        issuer: '중국한반',
        isPublic: true,
      },
      {
        id: 'o-cert-2',
        title: '국제무역사 1급',
        scoreOrLevel: '합격',
        acquiredAt: '2020.08',
        issuer: '한국무역협회',
        isPublic: true,
      },
      {
        id: 'o-cert-3',
        title: '무역영어 1급',
        scoreOrLevel: '합격',
        acquiredAt: '2020.11',
        issuer: '대한상공회의소',
        isPublic: true,
      },
    ],
    experiences: [
      {
        id: 'o-exp-1',
        type: '대외활동',
        title: '청년무역전문가양성사업단 (GTEP)',
        organization: '산업통상자원부 · 한국무역협회',
        role: '중화권 수출마케팅 팀원',
        startDate: '2020.01',
        endDate: '2020.12',
        isCurrent: false,
        description:
          '국내 소비재 중소기업과 매칭되어 중국 바이어 발굴, 영·중문 카탈로그 제작 및 온라인 수출상담회 통역 수행',
        isPublic: true,
      },
    ],
    projectsAndAwards: [],
    externalLinks: [],
    privacy: {
      ...DEFAULT_PRIVACY,
      showCompanyName: false,
      showCertifications: true,
    },
    interestedJobs: [],
    detailJobKeywords: [],
    interestedIndustries: [],
    targetCompanies: [],
    company: '무역진흥 공기업',
    industry: '공공기관',
    currentJob: '공기업·공무원',
    subDepartment: '중화권해외사업팀',
    careerYears: '4년 차',
    jobDescription:
      '중화권 시장 조사, 국내 중소·중견기업의 중국 현지 판로 개척 지원, 글로벌 바이어 매칭 상담회 기획 및 해외 무역관 협력 사업을 담당하고 있습니다.',
    expertiseKeywords: [
      '#공기업취업',
      '#NCS',
      '#무역실무',
      '#중국어활용',
      '#자기소개서',
      '#면접준비',
    ],
    mentoringTopics: [
      {
        id: 'o-top-1',
        title: '직무 및 실무 이야기',
        description:
          '공기업 해외사업 직무에서는 실제로 어떤 일을 하나요? 민간 종합상사와의 차이점도 알려드립니다.',
      },
      {
        id: 'o-top-2',
        title: '취업 준비 노하우',
        description:
          '어학 가산점 세팅부터 NCS, 전공 필기, PT 면접까지 1년 타임라인을 공유합니다.',
      },
      {
        id: 'o-top-3',
        title: '대학생활 및 진로 선택',
        description:
          '이중전공, GTEP 활동, 해외 인턴 경험이 공기업 서류와 면접에 어떤 영향을 주었는지 나눕니다.',
      },
    ],
    careerJourney: [
      {
        id: 'oj-1',
        userId: 'men-6',
        type: '대학교 입학',
        title: '한국외국어대학교 입학',
        organization: '중국외교통상학부',
        startDate: '2017.03',
        isCurrent: false,
        gradeLabel: '대학 1학년',
        description:
          '중국어와 국제통상 기초 과목을 수강하며 무역 분야에 관심을 가졌습니다.',
        isPublic: true,
      },
      {
        id: 'oj-2',
        userId: 'men-6',
        type: '전공 및 이중전공 선택',
        title: '지역경제학 이중전공',
        organization: '한국외국어대학교',
        startDate: '2019.03',
        isCurrent: false,
        gradeLabel: '대학 3학년',
        description:
          '거시경제 및 국제무역론을 학습하며 공기업 전공 필기 시험의 기반을 다졌습니다.',
        isPublic: true,
      },
      {
        id: 'oj-3',
        userId: 'men-6',
        type: '대외활동',
        title: 'GTEP 청년무역전문가양성사업단',
        organization: '한국무역협회',
        startDate: '2020.01',
        endDate: '2020.12',
        isCurrent: false,
        gradeLabel: '대학 4학년',
        description:
          '해외시장 조사 및 중소기업 수출 바이어 발굴 무역 실무를 직접 경험했습니다.',
        isPublic: true,
      },
      {
        id: 'oj-4',
        userId: 'men-6',
        type: '취업 준비',
        title: '공기업 취업 집중 준비',
        organization: 'NCS · 무역학 전공 · 어학특기자 전형',
        startDate: '2021.03',
        endDate: '2021.12',
        isCurrent: false,
        description:
          '국제무역사 1급 및 HSK 6급 고득점을 확보하고 스터디를 통해 NCS와 직무면접을 준비했습니다.',
        isPublic: true,
      },
      {
        id: 'oj-5',
        userId: 'men-6',
        type: '첫 직장 입사',
        title: '무역진흥 공기업 입사 · 해외사업 담당',
        organization: '무역진흥 공기업',
        startDate: '2022.02',
        isCurrent: true,
        description:
          '중화권 수출 지원 사업과 해외 바이어 매칭 프로젝트를 담당하며 readme. 멘토로 활동 중입니다.',
        isPublic: true,
      },
    ],
    jobPreparation: {
      prepPeriod: '약 10개월',
      certificationsSummary:
        'HSK 6급 264점 · 국제무역사 1급 · 무역영어 1급 · 한국사 1급',
      internSummary: '상하이 무역관 인턴 6개월 및 GTEP 수료',
      resumeTips:
        '공기업 블라인드 채용 기준에 맞춰 기관의 핵심 사업과 본인의 무역 실무 경험을 1:1로 매칭했습니다.',
      interviewTips:
        '미중 갈등과 글로벌 공급망 변화 속 국내 수출기업의 대응 방안을 중국어·한국어로 정리해 PT 면접에 대비했습니다.',
    },
    messageToJuniors:
      '대학생 때부터 완벽한 진로를 정할 필요는 없습니다. 다양한 경험을 쌓으며 자신이 어떤 일을 좋아하는지 먼저 알아가세요.',
    isVerifiedMentor: true,
    questionAvailable: true,
    coffeeChatAvailable: true,
    stats: {
      questionCount: 0,
      answeredCount: 24,
      mentoringCount: 5,
      helpedJuniorsCount: 108,
      mentorPoints: 780,
      badges: [
        {
          id: 'ob-1',
          title: '첫걸음 멘토',
          condition: '첫 답변 등록 완료',
          description: '후배의 질문에 첫 번째 정성스러운 답변을 남긴 멘토',
        },
        {
          id: 'ob-2',
          title: '든든한 선배',
          condition: '누적 답변 20개 달성',
          description: '활발한 답변 활동으로 신뢰받는 선배 멘토',
        },
        {
          id: 'ob-3',
          title: '우수 멘토',
          condition: '도움이 됐어요 100회 달성',
          description: '학기 최다 공감 및 후배 추천을 받은 우수 멘토',
        },
      ],
    },
  },
};

function normalizeProfile(
  raw: Partial<ExtendedCareerProfile>,
  fallback?: ExtendedCareerProfile
): ExtendedCareerProfile {
  const base = fallback || ({} as ExtendedCareerProfile);
  return {
    userId: raw.userId || base.userId || 'unknown',
    role: raw.role || base.role || '재학생',
    name: raw.name || base.name || '사용자',
    avatarUrl: raw.avatarUrl ?? base.avatarUrl,
    studentId: raw.studentId || base.studentId || '24학번',
    department: raw.department || base.department || '중국언어문화학부',
    headline: raw.headline ?? base.headline ?? '',
    bio: raw.bio ?? base.bio ?? '',
    isSampleData: raw.isSampleData ?? base.isSampleData ?? false,
    education: {
      university:
        raw.education?.university ||
        base.education?.university ||
        '한국외국어대학교',
      department:
        raw.education?.department ||
        raw.department ||
        base.department ||
        '중국언어문화학부',
      admissionYear:
        raw.education?.admissionYear || base.education?.admissionYear || '2023',
      grade: raw.education?.grade ?? base.education?.grade,
      primaryMajor:
        raw.education?.primaryMajor ||
        base.education?.primaryMajor ||
        '중국언어문화전공',
      doubleMajor: raw.education?.doubleMajor ?? base.education?.doubleMajor,
      minor: raw.education?.minor ?? base.education?.minor,
      microDegree: raw.education?.microDegree ?? base.education?.microDegree,
      exchangeExperience:
        raw.education?.exchangeExperience ?? base.education?.exchangeExperience,
    },
    certifications: Array.isArray(raw.certifications)
      ? raw.certifications
      : base.certifications || [],
    experiences: Array.isArray(raw.experiences)
      ? raw.experiences
      : base.experiences || [],
    projectsAndAwards: Array.isArray(raw.projectsAndAwards)
      ? raw.projectsAndAwards
      : base.projectsAndAwards || [],
    externalLinks: Array.isArray(raw.externalLinks)
      ? raw.externalLinks
      : base.externalLinks || [],
    privacy: {
      ...DEFAULT_PRIVACY,
      ...(base.privacy || {}),
      ...(raw.privacy || {}),
    },
    grade: raw.grade ?? base.grade,
    careerStatus: raw.careerStatus ?? base.careerStatus,
    interestedJobs: Array.isArray(raw.interestedJobs)
      ? raw.interestedJobs
      : base.interestedJobs || [],
    detailJobKeywords: Array.isArray(raw.detailJobKeywords)
      ? raw.detailJobKeywords
      : base.detailJobKeywords || [],
    interestedIndustries: Array.isArray(raw.interestedIndustries)
      ? raw.interestedIndustries
      : base.interestedIndustries || [],
    targetCompanies: Array.isArray(raw.targetCompanies)
      ? raw.targetCompanies
      : base.targetCompanies || [],
    currentConcerns: raw.currentConcerns ?? base.currentConcerns,
    company: raw.company ?? base.company,
    industry: raw.industry ?? base.industry,
    currentJob: raw.currentJob ?? base.currentJob,
    subDepartment: raw.subDepartment ?? base.subDepartment,
    careerYears: raw.careerYears ?? base.careerYears,
    jobDescription: raw.jobDescription ?? base.jobDescription,
    majorProjectsSummary: raw.majorProjectsSummary ?? base.majorProjectsSummary,
    expertiseKeywords: Array.isArray(raw.expertiseKeywords)
      ? raw.expertiseKeywords
      : base.expertiseKeywords || [],
    mentoringTopics: Array.isArray(raw.mentoringTopics)
      ? raw.mentoringTopics
      : base.mentoringTopics || [],
    careerJourney: Array.isArray(raw.careerJourney)
      ? raw.careerJourney
      : base.careerJourney || [],
    jobPreparation: raw.jobPreparation ?? base.jobPreparation,
    messageToJuniors: raw.messageToJuniors ?? base.messageToJuniors,
    isVerifiedMentor: raw.isVerifiedMentor ?? base.isVerifiedMentor ?? false,
    questionAvailable: raw.questionAvailable ?? base.questionAvailable ?? true,
    coffeeChatAvailable:
      raw.coffeeChatAvailable ?? base.coffeeChatAvailable ?? true,
    stats: {
      questionCount: raw.stats?.questionCount ?? base.stats?.questionCount ?? 0,
      answeredCount: raw.stats?.answeredCount ?? base.stats?.answeredCount ?? 0,
      mentoringCount:
        raw.stats?.mentoringCount ?? base.stats?.mentoringCount ?? 0,
      helpedJuniorsCount:
        raw.stats?.helpedJuniorsCount ?? base.stats?.helpedJuniorsCount ?? 0,
      mentorPoints: raw.stats?.mentorPoints ?? base.stats?.mentorPoints ?? 0,
      badges: Array.isArray(raw.stats?.badges)
        ? raw.stats!.badges
        : base.stats?.badges || [],
    },
  };
}

export function getAllExtendedProfiles(): Record<
  string,
  ExtendedCareerProfile
> {
  let stored: Record<string, ExtendedCareerProfile> = {};
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = {};
  }

  const merged: Record<string, ExtendedCareerProfile> = {};
  for (const key of Object.keys(SEED_PROFILES)) {
    merged[key] = normalizeProfile(stored[key] || {}, SEED_PROFILES[key]);
  }
  for (const key of Object.keys(stored)) {
    if (!merged[key]) {
      merged[key] = normalizeProfile(stored[key]);
    }
  }

  try {
    const accRaw = localStorage.getItem('hufs_career_auth_accounts_v1');
    if (accRaw) {
      const accounts = JSON.parse(accRaw);
      for (const acc of accounts) {
        if (!merged[acc.id]) {
          merged[acc.id] = normalizeProfile({
            userId: acc.id,
            role: acc.role || '재학생',
            name: acc.name || '사용자',
            studentId: acc.studentId || '24학번',
            department: acc.department || '중국언어문화학부',
            grade: acc.role === '재학생' ? '2학년' : undefined,
            careerStatus: acc.role === '재학생' ? '진로 탐색 중' : undefined,
            headline: acc.bio || 'readme. 커리어 커뮤니티 회원입니다.',
            bio: acc.bio || '',
            interestedJobs: acc.targetJobs || [],
            targetCompanies: acc.targetCompany ? [acc.targetCompany] : [],
            company: acc.currentCompany || '',
            currentJob: acc.currentJob || '',
            expertiseKeywords: (acc.answerFields || []).map(
              (f: string) => `#${f}`
            ),
            coffeeChatAvailable: acc.acceptingCoffeeChat ?? true,
            privacy: {
              ...DEFAULT_PRIVACY,
              showCompanyName: acc.showCompanyName ?? true,
            },
          });
        }
      }
    }
  } catch {
    // ignore
  }

  return merged;
}

export function saveExtendedProfile(profile: ExtendedCareerProfile): void {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    const current: Record<string, ExtendedCareerProfile> = raw
      ? JSON.parse(raw)
      : {};
    current[profile.userId] = normalizeProfile(
      profile,
      SEED_PROFILES[profile.userId]
    );
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore
  }
}

export function getSavedMentors(userId: string): string[] {
  try {
    const raw = localStorage.getItem(SAVED_MENTORS_KEY);
    const map: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    return map[userId] || [];
  } catch {
    return [];
  }
}

export function toggleSavedMentor(userId: string, mentorId: string): boolean {
  try {
    const raw = localStorage.getItem(SAVED_MENTORS_KEY);
    const map: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    const list = map[userId] || [];
    const exists = list.includes(mentorId);
    map[userId] = exists
      ? list.filter((id) => id !== mentorId)
      : [...list, mentorId];
    localStorage.setItem(SAVED_MENTORS_KEY, JSON.stringify(map));
    return !exists;
  } catch {
    return false;
  }
}

export function computeCommonPoints(
  viewer: ExtendedCareerProfile | null,
  mentor: ExtendedCareerProfile
): string[] {
  if (!viewer || viewer.role !== '재학생' || mentor.role !== '졸업생')
    return [];
  if (viewer.userId === mentor.userId) return [];

  const points: string[] = [];

  if (
    viewer.privacy?.showDepartmentAndId &&
    mentor.privacy?.showDepartmentAndId &&
    viewer.department &&
    viewer.department === mentor.department
  ) {
    points.push(`같은 ${mentor.department} 출신`);
  }

  const viewerSubs = [
    viewer.education?.doubleMajor,
    viewer.education?.minor,
  ].filter(Boolean);
  const mentorSubs = [
    mentor.education?.doubleMajor,
    mentor.education?.minor,
  ].filter(Boolean);
  for (const sub of viewerSubs) {
    if (sub && mentorSubs.some((mSub) => mSub === sub)) {
      points.push(`동일 부·이중전공: ${sub}`);
    }
  }

  if (
    viewer.privacy?.showInterestedJobs &&
    mentor.currentJob &&
    (viewer.interestedJobs || []).includes(mentor.currentJob)
  ) {
    points.push(`관심 직무 일치: ${mentor.currentJob}`);
  }

  if (
    viewer.privacy?.showInterestedIndustries &&
    mentor.industry &&
    (viewer.interestedIndustries || []).includes(mentor.industry)
  ) {
    points.push(`관심 산업 일치: ${mentor.industry}`);
  }

  if (
    viewer.privacy?.showCertifications &&
    mentor.privacy?.showCertifications
  ) {
    const vCerts = new Set(
      (viewer.certifications || [])
        .filter((c) => c.isPublic)
        .map((c) => c.title.split(' ')[0])
    );
    const mCerts = (mentor.certifications || [])
      .filter((c) => c.isPublic)
      .map((c) => c.title.split(' ')[0]);
    for (const c of mCerts) {
      if (vCerts.has(c)) {
        points.push(`공통 자격·어학 보유: ${c}`);
        break;
      }
    }
  }

  if (
    viewer.privacy?.showExperiences &&
    mentor.privacy?.showExperiences &&
    viewer.education?.exchangeExperience &&
    mentor.education?.exchangeExperience
  ) {
    points.push('공통 경험: 중국 현지 어학연수·교환학생');
  }

  if (
    viewer.privacy?.showTargetCompanies &&
    mentor.privacy?.showCompanyName &&
    mentor.company &&
    (viewer.targetCompanies || []).some(
      (tc) => tc.trim() === mentor.company?.trim()
    )
  ) {
    points.push(`희망 기업 재직 중: ${mentor.company}`);
  }

  return Array.from(new Set(points));
}

export function calculateProfileCompleteness(profile: ExtendedCareerProfile): {
  percent: number;
  missingHints: string[];
} {
  const checks: { filled: boolean; hint: string }[] =
    profile.role === '재학생'
      ? [
          {
            filled: Boolean(profile.headline?.trim()),
            hint: '한 줄 소개 작성하기',
          },
          {
            filled: Boolean(profile.bio?.trim()),
            hint: '상세 자기소개 작성하기',
          },
          {
            filled: (profile.interestedJobs || []).length > 0,
            hint: '관심 직무 선택하기',
          },
          {
            filled: (profile.interestedIndustries || []).length > 0,
            hint: '관심 산업 추가하기',
          },
          {
            filled: (profile.experiences || []).length > 0,
            hint: '주요 경험 추가하기',
          },
          {
            filled: (profile.certifications || []).length > 0,
            hint: '어학·자격증 등록하기',
          },
          {
            filled: Boolean(profile.currentConcerns?.trim()),
            hint: '요즘 나의 고민 작성하기',
          },
        ]
      : [
          {
            filled: Boolean(profile.headline?.trim()),
            hint: '한 줄 소개 작성하기',
          },
          {
            filled: Boolean(profile.bio?.trim()),
            hint: '상세 자기소개 작성하기',
          },
          {
            filled: Boolean(profile.jobDescription?.trim()),
            hint: '현재 담당 업무 작성하기',
          },
          {
            filled: (profile.expertiseKeywords || []).length > 0,
            hint: '답변 가능 분야 추가하기',
          },
          {
            filled: (profile.mentoringTopics || []).length > 0,
            hint: '상담 가능 주제 등록하기',
          },
          {
            filled: (profile.careerJourney || []).length >= 2,
            hint: '커리어 여정 타임라인 추가하기',
          },
          {
            filled: Boolean(profile.messageToJuniors?.trim()),
            hint: '후배들에게 전하는 말 남기기',
          },
        ];

  const completed = checks.filter((c) => c.filled).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missingHints = checks.filter((c) => !c.filled).map((c) => c.hint);
  return { percent, missingHints };
}
