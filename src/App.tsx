import React, { useState, useEffect, useMemo } from 'react';
import { Dome as Home, CircleCheck as CheckCircle2, Clock, Users, BookOpen, Bookmark, Bell, Award, User, Settings, Search, Plus, X, ThumbsUp, Circle as HelpCircle, Sparkles, ChevronDown, ChevronUp, ChevronRight, Lightbulb, ShieldCheck, ExternalLink, MessageSquareHeart, Menu } from 'lucide-react';

// ============================================================================
// 1. 타입 정의
// ============================================================================

type UserRole = '재학생' | '졸업생' | '관리자';

interface NotificationPrefs {
  answers: boolean;
  coffeeChat: boolean;
  archive: boolean;
  rewards: boolean;
}

interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  studentId: string;
  department: string;
  bio: string;
  targetJob?: string;
  targetCompany?: string;
  specsAndSkills?: string;
  currentCompany?: string;
  showCompanyName?: boolean;
  currentJob?: string;
  industry?: string;
  pastCareer?: string;
  collegeExperience?: string;
  jobPrepExperience?: string;
  messageToJuniors?: string;
  mentoringTopics?: string;
  isVerifiedMentor?: boolean;
  acceptingQuestions?: boolean;
  acceptingCoffeeChat?: boolean;
  notificationPrefs: NotificationPrefs;
}

interface ReplyItem {
  id: string;
  authorId: string;
  author: string;
  authorBadge: string;
  content: string;
  createdAt: string;
  likedBy: string[];
}

interface CommentItem {
  id: string;
  authorId: string;
  author: string;
  authorBadge: string;
  authorRole: UserRole;
  companyInfo?: string;
  content: string;
  createdAt: string;
  helpfulBy: string[];
  replies: ReplyItem[];
}

type PostType = 'waiting_question' | 'answered_qna';

interface PostItem {
  id: string;
  type: PostType;
  isAnonymous?: boolean;
  isPreMentoringQuestion?: boolean;
  targetMentorId?: string;
  targetMentorName?: string;
  title: string;
  summary: string;
  content: string;
  authorId: string;
  author: string;
  authorBadge: string;
  companyOrMajor: string;
  tags: string[];
  curiousBy: string[];
  helpfulBy: string[];
  scrappedBy: string[];
  createdAt: string;
  createdTimestamp: number;
  isNewAnswerForAuthor?: boolean;
  comments: CommentItem[];
}

interface ArchiveQaItem {
  id: string;
  question: string;
  answer: string;
  mentorId: string;
  mentorName: string;
  mentorBadge: string;
  mentorJob: string;
  tags: string[];
  helpfulBy: string[];
  scrappedBy: string[];
  comments: {
    id: string;
    author: string;
    authorBadge: string;
    content: string;
    createdAt: string;
  }[];
}

interface ArchiveResourceItem {
  type: '발표자료' | 'PDF' | '웹사이트' | '추천도서' | '채용정보' | '참고자료';
  title: string;
  url: string;
}

interface ArchiveEventItem {
  id: string;
  subtype: 'mentoring' | 'lecture';
  semester: string;
  teamName?: string;
  sessionNumber?: number;
  title: string;
  summary: string;
  date: string;
  mentorId: string;
  mentorName: string;
  mentorBadge: string;
  mentorCompany: string;
  jobCategory: string;
  tags: string[];
  status: 'approved' | 'pending';
  coverAccent: string;
  keyTakeaways: string[];
  qaList: ArchiveQaItem[];
  resources: ArchiveResourceItem[];
  scrappedBy: string[];
  createdTimestamp: number;
}

type NotificationCategory = 'answer' | 'coffee_chat' | 'archive' | 'reward';

interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  isRead: boolean;
  linkType: 'post' | 'archive' | 'coffee_chat' | 'mentor_dashboard';
  targetId?: string;
  targetSubId?: string;
}

type CoffeeChatStatus = '신청 완료' | '검토 중' | '수락' | '거절' | '완료';

interface CoffeeChatRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentBadge: string;
  mentorId: string;
  mentorName: string;
  mentorBadge: string;
  topic: string;
  message: string;
  mode: '온라인' | '오프라인';
  preferredSchedule: string;
  status: CoffeeChatStatus;
  createdAt: string;
}

interface PointTransaction {
  id: string;
  mentorId: string;
  date: string;
  activityType: string;
  delta: number;
  refId?: string;
}

interface RewardRedemption {
  id: string;
  mentorId: string;
  mentorName: string;
  rewardTitle: string;
  cost: number;
  status: '신청 완료' | '승인 대기' | '지급 완료' | '반려';
  createdAt: string;
}

type NavSection =
  | 'home'
  | 'answered'
  | 'waiting'
  | 'mentors'
  | 'archive'
  | 'library'
  | 'notifications'
  | 'mentor_dashboard'
  | 'admin';

// ============================================================================
// 2. 상수 & 시연용 초기 데이터
// ============================================================================

const JOB_CATEGORIES = [
  '해외영업·무역',
  '마케팅·브랜딩',
  'IT·기획/PM',
  '금융·컨설팅',
  '통번역·외교',
  'AI·데이터',
  '공기업·공무원',
  '대학원·유학',
  '기타',
];

const SEMESTER_LIST = ['2026-2학기', '2026-1학기', '2025-2학기', '2025-1학기'];
const STUDENT_ID_OPTIONS = Array.from(
  { length: 18 },
  (_, i) => `${26 - i}학번`
);

const POINT_POLICY = {
  ANSWER: 30,
  HELPFUL: 5,
  THANKS: 10,
  COFFEE_CHAT: 100,
  ARCHIVE: 100,
};

const REWARD_CATALOG = [
  {
    id: 'rew-500',
    title: '스타벅스 아메리카노 기프티콘',
    subtitle: '카페 아메리카노 T 1잔 교환권',
    cost: 500,
    badge: '500P',
  },
  {
    id: 'rew-1000',
    title: '음료 및 디저트 세트 기프티콘',
    subtitle: '커피 1잔 + 케이크 세트 교환권',
    cost: 1000,
    badge: '1,000P',
  },
  {
    id: 'rew-2000',
    title: '외식 · 식사 모바일 상품권 2만 원권',
    subtitle: '전국 제휴 레스토랑 및 배달앱 사용 가능',
    cost: 2000,
    badge: '2,000P',
  },
];

const BASE_TS = 1796850000000;

const INITIAL_USERS: UserProfile[] = [
  {
    id: 'stu-1',
    name: '박정윤',
    role: '재학생',
    studentId: '23학번',
    department: '중국언어문화학부',
    bio: '중어중문 단일전공으로 IT 서비스 기획(PM)과 중화권 플랫폼 사업을 준비하고 있습니다.',
    targetJob: 'IT·기획/PM',
    targetCompany: '판교 IT 플랫폼 · 커머스 기업',
    specsAndSkills: 'HSK 6급 235점 · 피그마 · SQL 기초 · 교내 IT 기획 학회',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'stu-2',
    name: '이수빈',
    role: '재학생',
    studentId: '24학번',
    department: '중국외교통상학부',
    bio: '중화권 해외영업과 글로벌 B2B 무역 직무를 희망하는 3학년입니다.',
    targetJob: '해외영업·무역',
    targetCompany: '종합상사 · 글로벌 소비재 기업',
    specsAndSkills: 'HSK 6급 · 토익 910점 · 무역영어 1급 준비중',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'stu-3',
    name: '강민서',
    role: '재학생',
    studentId: '23학번',
    department: '중국외교통상학부',
    bio: '중국 전기차·배터리 산업 리서치와 전략컨설팅 RA 인턴십을 준비하고 있습니다.',
    targetJob: '금융·컨설팅',
    targetCompany: '전략컨설팅 · 증권사 리서치센터',
    specsAndSkills: '경제학 이중전공 · HSK 6급 · 중국 산업 분석 스터디장',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'stu-4',
    name: '윤도현',
    role: '재학생',
    studentId: '23학번',
    department: '중국외교통상학부',
    bio: '무역진흥 공기업 및 공공기관 해외마케팅 직무를 목표로 NCS와 전공을 공부 중입니다.',
    targetJob: '공기업·공무원',
    targetCompany: 'KOTRA · 한국무역보험공사',
    specsAndSkills: 'HSK 6급 · 한국사 1급 · 컴활 1급',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'stu-5',
    name: '송지민',
    role: '재학생',
    studentId: '22학번',
    department: '중국언어문화학부',
    bio: '한중 국제회의 통번역 및 외교·국제기구 분야 진로를 탐색하고 있습니다.',
    targetJob: '통번역·외교',
    targetCompany: '통번역대학원 · 국제교류 기관',
    specsAndSkills: 'HSK 6급 265점 · HSKK 고급 · 교내 통번역 학회',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-1',
    name: '김서연',
    role: '졸업생',
    studentId: '17학번',
    department: '중국언어문화학부',
    bio: '중국학 전공자로서 비전공자 IT 취업과 서비스 기획에 관한 경험을 나눕니다.',
    currentCompany: '판교 IT 플랫폼',
    showCompanyName: true,
    currentJob: 'IT·기획/PM',
    industry: 'IT·플랫폼',
    pastCareer: '전) 중화권 크로스보더 이커머스 해외사업팀 PM (2년)',
    collegeExperience:
      '중어중문 단일전공 · 교내 창업동아리 · 상하이 단기 어학연수',
    jobPrepExperience:
      '개발 지식 없이 중국 현지 앱 UX 리서치 3장 기획서로 인턴 전환 합격',
    messageToJuniors:
      '문과생이라는 한계를 스스로 긋지 마세요. 중국 시장 문맥을 읽는 힘은 IT 업계에서 강력한 무기입니다.',
    mentoringTopics: '서비스기획 · PM · 비전공자취업 · 중국어포트폴리오',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-2',
    name: '최민준',
    role: '졸업생',
    studentId: '18학번',
    department: '중국외교통상학부',
    bio: '종합상사 중화권 철강·화학 트레이딩 파트에서 해외영업 실무를 담당하고 있습니다.',
    currentCompany: '대기업 종합상사',
    showCompanyName: true,
    currentJob: '해외영업·무역',
    industry: '무역·상사',
    pastCareer: '상하이 푸단대학교 교환학생 1년 수료',
    collegeExperience:
      '국제무역사 1급 취득 · 교내 축구동아리 주장 · B2B 전시회 통역 인턴',
    jobPrepExperience:
      '자소서 모든 문항에 매출·예산 등 구체적 수치를 넣어 서류 통과율 상승',
    messageToJuniors:
      'HSK 점수 10점 올리는 것보다 실전 지원과 면접 복기가 훨씬 빠릅니다.',
    mentoringTopics: '해외영업 · 종합상사 · 자소서첨삭 · 비즈니스영어',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-3',
    name: '한지우',
    role: '졸업생',
    studentId: '16학번',
    department: '중국외교통상학부',
    bio: '중국 산업 밸류체인 리서치와 크로스보더 M&A 전략 프로젝트를 수행합니다.',
    currentCompany: '글로벌 전략컨설팅',
    showCompanyName: true,
    currentJob: '금융·컨설팅',
    industry: '컨설팅·금융',
    pastCareer: '전) 대형 증권사 리서치센터 중국기업분석 RA',
    collegeExperience: '경제학 이중전공 · 교내 금융투자학회 리서치팀장',
    jobPrepExperience:
      '중신증권·CICC 로컬 리포트를 원문으로 요약한 샘플 리포트로 RA 합격',
    messageToJuniors:
      '중국어 원문 자료를 직접 해석할 수 있는 인재는 여의도와 컨설팅 펌에서 늘 귀합니다.',
    mentoringTopics: '전략컨설팅 · RA인턴 · 중국산업분석 · 금융권취업',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-4',
    name: '임채원',
    role: '졸업생',
    studentId: '19학번',
    department: '중국언어문화학부',
    bio: 'K-뷰티 브랜드의 중국 티몰·샤오홍슈 캠페인과 왕홍 라이브커머스를 총괄하고 있습니다.',
    currentCompany: '글로벌 뷰티 대기업',
    showCompanyName: true,
    currentJob: '마케팅·브랜딩',
    industry: '뷰티·소비재',
    pastCareer: '베이징 어학연수 및 현지 디지털 마케팅 에이전시 인턴 6개월',
    collegeExperience:
      '개인 샤오홍슈 계정 팔로워 1.2만 육성 · 교내 마케팅 공모전 수상',
    jobPrepExperience:
      '한국 브랜드의 중국 상세페이지 리뉴얼 제안서를 포트폴리오로 제출',
    messageToJuniors:
      '팔로워 수보다 왜 이 콘텐츠가 현지 소비자에게 먹혔는지 논리를 설명해 보세요.',
    mentoringTopics: '중국마케팅 · 샤오홍슈 · 브랜드매니저 · 소비재공채',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-5',
    name: '신동혁',
    role: '졸업생',
    studentId: '18학번',
    department: '중국언어문화학부',
    bio: '중화권 소셜 데이터 크롤링 및 생성형 AI 기반 시장 인사이트 솔루션을 기획합니다.',
    currentCompany: 'AI 데이터 스타트업',
    showCompanyName: true,
    currentJob: 'AI·데이터',
    industry: 'AI·테크',
    pastCareer: '데이터분석 부트캠프 수료 · 정보처리기사 · SQLD 취득',
    collegeExperience:
      '융합소프트웨어 부전공 · 중국 이커머스 리뷰 감성분석 졸업논문',
    jobPrepExperience:
      '중국 로컬 리뷰 데이터 5만 건을 파이썬으로 분석해 상품 개선안을 도출한 프로젝트 어필',
    messageToJuniors:
      'AI가 번역은 대신해도 중국 현지 은어와 맥락을 검증하는 건 우리 몫입니다.',
    mentoringTopics: '문과생데이터 · AI기획 · 파이썬입문 · 테크스타트업',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: false,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-6',
    name: '오세훈',
    role: '졸업생',
    studentId: '17학번',
    department: '중국외교통상학부',
    bio: '국내 중소·중견기업의 중화권 수출 판로 개척을 지원하는 무역진흥 공기업에 재직 중입니다.',
    currentCompany: '무역진흥 공기업',
    showCompanyName: false,
    currentJob: '공기업·공무원',
    industry: '공공기관·무역진흥',
    pastCareer: '국제무역사 1급 · 무역영어 1급 · 상하이 무역관 인턴',
    collegeExperience:
      '지역경제학 이중전공 · 청년무역전문가양성사업단(GTEP) 수료',
    jobPrepExperience:
      '어학 가산점 세팅 후 6개월간 NCS 및 무역학 전공 필기 스터디 집중',
    messageToJuniors:
      '공기업은 결국 필기 싸움입니다. 3학년 겨울방학에 가산점 자격증을 끝내두세요.',
    mentoringTopics: '무역공기업 · NCS전략 · GTEP활용 · 중국어특기자',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-7',
    name: '조현우',
    role: '졸업생',
    studentId: '15학번',
    department: '중국언어문화학부',
    bio: '한중 고위급 교류 행사 통번역 및 외교·공공 분야 국제협력 실무를 맡고 있습니다.',
    currentCompany: '국제교류 공공기관',
    showCompanyName: true,
    currentJob: '통번역·외교',
    industry: '외교·국제기구',
    pastCareer: '통번역대학원 한중과 졸업 · 국제포럼 순차통역 다수',
    collegeExperience:
      '교내 한중 시사 브리핑 스터디 2년 운영 · 외교부 서포터즈',
    jobPrepExperience:
      '매일 아침 인민일보와 한국 경제지 사설을 대조하며 시사 용어집 구축',
    messageToJuniors:
      '통번역대학원 진학과 인하우스 취업은 각기 다른 매력이 있으니 목표 커리어를 먼저 그려보세요.',
    mentoringTopics: '통번역대학원 · 인하우스통역 · 시사중국어 · 국제협력',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-8',
    name: '서유진',
    role: '졸업생',
    studentId: '19학번',
    department: '중국외교통상학부',
    bio: 'CSC 장학금으로 상하이 푸단대학교 국제관계 석사를 마치고 글로벌 리서치 기관에서 일합니다.',
    currentCompany: '글로벌 정책연구원',
    showCompanyName: true,
    currentJob: '대학원·유학',
    industry: '연구·학계',
    pastCareer: '중국정부장학금(CSC) 전액 장학생 · 푸단대학교 석사 졸업',
    collegeExperience: '학점 4.12 · 교환학생 1년 · 중국학 학술제 최우수상',
    jobPrepExperience:
      '10월 말 지도교수님께 중국어 연구계획서 초안을 보내 사전 수락서 확보',
    messageToJuniors:
      '중국 명문대 석사 유학은 장학금 제도가 잘 되어 있어 학비 부담 없이 도전할 수 있습니다.',
    mentoringTopics: '중국대학원 · CSC장학금 · 연구계획서 · 교수컨택',
    isVerifiedMentor: true,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-9',
    name: '장예진',
    role: '졸업생',
    studentId: '18학번',
    department: '중국외교통상학부',
    bio: '글로벌 소비재 기업에서 중화권 B2B 유통 채널 및 면세 바이어 관리를 담당하고 있습니다.',
    currentCompany: '글로벌 소비재 대기업',
    showCompanyName: false,
    currentJob: '해외영업·무역',
    industry: '소비재·유통',
    pastCareer: '광저우 수출입교역회 통역 인턴 · 면세영업팀 인턴',
    collegeExperience: '중국어통번역 부전공 · 교내 밴드동아리 활동',
    jobPrepExperience:
      '인턴 시절 바이어 클레임 해결 프로세스를 개선해 정규직 전환',
    messageToJuniors:
      '영업 직무는 화려한 언변보다 꼼꼼한 숫자 관리와 상대방 입장을 듣는 태도가 핵심입니다.',
    mentoringTopics: '소비재해외영업 · 면세유통 · 인턴전환 · 바이어협상',
    isVerifiedMentor: false,
    acceptingQuestions: true,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'men-10',
    name: '박태준',
    role: '졸업생',
    studentId: '16학번',
    department: '중국외교통상학부',
    bio: '시중은행 글로벌사업부에서 중화권 기업금융 RM 및 외환 여신 심사를 담당하고 있습니다.',
    currentCompany: '시중은행 글로벌본부',
    showCompanyName: true,
    currentJob: '금융·컨설팅',
    industry: '은행·금융',
    pastCareer: '베이징 지점 현지 파견 근무 1년',
    collegeExperience: '경영학 이중전공 · 신용분석사 · AFPK 취득',
    jobPrepExperience:
      '중국 진출 한국 기업의 현지 금융 애로사항을 분석한 면접 PT로 최종 합격',
    messageToJuniors:
      '은행권 글로벌 직무는 중국어 역량에 기초 회계·여신 지식을 더하면 경쟁력이 크게 올라갑니다.',
    mentoringTopics: '은행공채 · 글로벌금융 · 기업금융RM · 금융자격증',
    isVerifiedMentor: true,
    acceptingQuestions: false,
    acceptingCoffeeChat: true,
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
  {
    id: 'adm-1',
    name: '멘토링 운영진',
    role: '관리자',
    studentId: '21학번',
    department: '중국학대학 학생회·조교',
    bio: '한국외대 중국학대학 readme. 플랫폼 운영 및 멘토 인증·아카이브 검수를 담당합니다.',
    notificationPrefs: {
      answers: true,
      coffeeChat: true,
      archive: true,
      rewards: true,
    },
  },
];

const INITIAL_POSTS: PostItem[] = [
  {
    id: 'qna-1',
    type: 'answered_qna',
    targetMentorId: 'men-1',
    targetMentorName: '김서연',
    title:
      '비전공자 중국학부생이 IT 서비스 기획(PM) 인턴에 지원할 때 필수 역량이 무엇인가요?',
    summary:
      'SQL이나 피그마를 독학하고 있는데, 개발 지식이 없는 인문계 출신으로서 어떤 프로젝트를 어필해야 서류 통과율이 높을까요?',
    content:
      'IT 플랫폼 기업 서비스 기획(PM) 직무를 목표로 준비 중인 3학년입니다.\n교내 연합 동아리에서 앱 기획 프로젝트를 1회 진행했고 피그마와 SQL 기초를 공부했습니다. 중국어 전공 강점과 IT 기획 역량을 어떻게 연결해야 매력적인 지원자로 보일지 조언 부탁드립니다.',
    authorId: 'stu-1',
    author: '박정윤',
    authorBadge: '23학번 재학생',
    companyOrMajor: 'IT·기획/PM 희망 · 판교 IT 플랫폼 목표',
    tags: ['IT·기획/PM'],
    curiousBy: ['stu-2', 'stu-3'],
    helpfulBy: ['stu-1', 'stu-2', 'stu-4', 'stu-5'],
    scrappedBy: ['stu-1'],
    createdAt: '2시간 전',
    createdTimestamp: BASE_TS - 2 * 3600 * 1000,
    isNewAnswerForAuthor: true,
    comments: [
      {
        id: 'c-qna-1',
        authorId: 'men-1',
        author: '김서연',
        authorBadge: '17학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '판교 IT 플랫폼 · IT·기획/PM',
        content:
          '개발 지식보다 중요한 건 "사용자 문제를 정의하고 데이터로 검증해 본 경험"입니다. 특히 중국 앱(샤오홍슈, 메이투안, 핀둬둬)의 온보딩이나 결제 UX를 국내 서비스와 비교 분석한 3페이지 기획서를 포트폴리오에 넣어보세요. 중국학 전공자만의 차별점이 바로 드러납니다.',
        createdAt: '1시간 전',
        helpfulBy: ['stu-1', 'stu-2', 'stu-3', 'stu-4'],
        replies: [
          {
            id: 'r-qna-1',
            authorId: 'stu-1',
            author: '박정윤',
            authorBadge: '23학번 재학생',
            content:
              '한중 앱 UX 비교 기획서 아이디어가 정말 명확하네요! 바로 정리해 보겠습니다. 감사합니다 선배님!',
            createdAt: '40분 전',
            likedBy: ['men-1'],
          },
        ],
      },
    ],
  },
  {
    id: 'qna-2',
    type: 'answered_qna',
    isAnonymous: true,
    title: 'HSK 6급 205점 정도인데 상반기 해외영업 직무 바로 지원해도 될까요?',
    summary:
      '현재 4학년 1학기이고 HSK 6급 205점인데, 점수를 더 올려서 하반기를 노릴지 인턴·신입 공고에 바로 도전할지 선배님들 조언이 궁금합니다.',
    content:
      '안녕하세요. 익명으로 조심스럽게 질문 남깁니다.\n어학 성적을 230점 이상으로 만들어야 서류에서 안 걸러진다는 이야기도 있고, 실무에서는 점수보다 직무 경험이 훨씬 중요하다는 이야기도 있어서 고민이 큽니다.',
    authorId: 'stu-2',
    author: '익명',
    authorBadge: '익명',
    companyOrMajor: '비공개',
    tags: ['해외영업·무역'],
    curiousBy: ['stu-1', 'stu-4'],
    helpfulBy: ['stu-1', 'stu-2', 'stu-3', 'stu-4', 'stu-5'],
    scrappedBy: [],
    createdAt: '5시간 전',
    createdTimestamp: BASE_TS - 5 * 3600 * 1000,
    isNewAnswerForAuthor: true,
    comments: [
      {
        id: 'c-qna-2',
        authorId: 'men-2',
        author: '최민준',
        authorBadge: '18학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '대기업 종합상사 · 해외영업·무역',
        content:
          '현직 기준 6급 200점만 넘으면 서류 어학 커트라인은 무난히 통과합니다. 점수 올리는 데 한 학기 쓰기보다는 지금 바로 지원하면서 자소서와 면접 감각을 익히는 걸 강력히 추천합니다.',
        createdAt: '4시간 전',
        helpfulBy: ['stu-1', 'stu-2', 'stu-4'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-3',
    type: 'answered_qna',
    title:
      '금융권·컨설팅 직무 준비할 때 중국학 전공 강점을 어떻게 어필해야 할까요?',
    summary:
      '학회나 인턴 경험이 아직 부족한 상태인데, 중국 산업 리서치 경험을 자소서에 녹여낸 선배님이 계시다면 팁을 얻고 싶습니다.',
    content:
      '금융권 리서치나 컨설팅 RA 인턴을 준비하고 있습니다.\n상경계 복수전공생들에 비해 재무 지식이 부족한 것 같아 위축되는데, 중국 기업 분석이나 현지 산업 트렌드 리서치 역량을 강점으로 어필할 수 있는 방법이 있을까요?',
    authorId: 'stu-3',
    author: '강민서',
    authorBadge: '23학번 재학생',
    companyOrMajor: '금융·컨설팅 희망 · 전략컨설팅 목표',
    tags: ['금융·컨설팅'],
    curiousBy: ['stu-4'],
    helpfulBy: ['stu-1', 'stu-3', 'stu-5'],
    scrappedBy: ['stu-3'],
    createdAt: '8시간 전',
    createdTimestamp: BASE_TS - 8 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-3',
        authorId: 'men-3',
        author: '한지우',
        authorBadge: '16학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '글로벌 전략컨설팅 · 금융·컨설팅',
        content:
          '중국 전기차·배터리·반도체 밸류체인 리포트를 원문으로 직접 읽고 요약할 수 있다는 것 자체가 큰 무기입니다. 관심 산업 1개를 골라 중국 현지 기업 3곳 비교 분석 2페이지 샘플을 만들어 지원해 보세요.',
        createdAt: '7시간 전',
        helpfulBy: ['stu-1', 'stu-3'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-4',
    type: 'answered_qna',
    title:
      '뷰티·패션 브랜드 중국 마케팅 직무 준비 시 샤오홍슈 계정 운영 경험이 큰 도움이 되나요?',
    summary:
      '현재 개인 샤오홍슈 계정을 키워보고 있는데, 팔로워 수보다 콘텐츠 기획 논리를 포트폴리오에 담는 게 중요할지 궁금합니다.',
    content:
      '글로벌 브랜드 마케팅 직무를 희망하는 3학년입니다.\n팔로워 수가 아직 몇 백 명 수준이라 자소서에 써도 될지 고민됩니다. 현직 선배님들께서는 신입 지원자의 SNS 운영 경험을 어떤 기준으로 보시는지 여쭙고 싶습니다.',
    authorId: 'stu-1',
    author: '박정윤',
    authorBadge: '23학번 재학생',
    companyOrMajor: 'IT·기획/PM 희망 · 판교 IT 플랫폼 목표',
    tags: ['마케팅·브랜딩'],
    curiousBy: ['stu-2'],
    helpfulBy: ['stu-1', 'stu-2', 'stu-5'],
    scrappedBy: ['stu-1'],
    createdAt: '12시간 전',
    createdTimestamp: BASE_TS - 12 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-4',
        authorId: 'men-4',
        author: '임채원',
        authorBadge: '19학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '글로벌 뷰티 대기업 · 마케팅·브랜딩',
        content:
          '팔로워 숫자 자체보다 "어떤 타깃 키워드와 썸네일 가설을 세웠고, 조회수·저장률 데이터를 보고 어떻게 개선했는가"의 실험 과정을 포트폴리오에 담으면 실무진에게 매우 좋은 평가를 받습니다.',
        createdAt: '10시간 전',
        helpfulBy: ['stu-1', 'stu-2'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-5',
    type: 'answered_qna',
    title:
      '무역·수출입 유관 공기업 준비 시 중국어 가산점과 NCS 비중이 궁금합니다',
    summary:
      '공기업 취업을 목표로 방향을 잡았는데, 전공 필기와 중국어 어학 성적 중 어떤 순서로 비중을 두고 준비해야 효율적일까요?',
    content:
      '무역 진흥 및 수출 지원 공공기관 입사를 희망하는 3학년입니다.\n실제 채용 과정에서 중국어 특기자 전형이나 어학 가산점이 어느 정도 영향력이 있는지 현직 선배님의 현실적인 조언을 듣고 싶습니다.',
    authorId: 'stu-4',
    author: '윤도현',
    authorBadge: '23학번 재학생',
    companyOrMajor: '공기업·공무원 희망 · KOTRA 목표',
    tags: ['공기업·공무원'],
    curiousBy: [],
    helpfulBy: ['stu-2', 'stu-4'],
    scrappedBy: ['stu-4'],
    createdAt: '1일 전',
    createdTimestamp: BASE_TS - 24 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-5',
        authorId: 'men-6',
        author: '오세훈',
        authorBadge: '17학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '무역진흥 공기업 · 공기업·공무원',
        content:
          '서류 가산점은 HSK 6급과 토익 만점 근접 점수로 기본 세팅을 끝내두고, 실질적인 당락은 결국 필기(NCS+전공)에서 갈립니다. 6개월 이상 필기 스터디에 집중 투자하시는 걸 권합니다.',
        createdAt: '22시간 전',
        helpfulBy: ['stu-4'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-6',
    type: 'answered_qna',
    isAnonymous: true,
    title:
      '중국 명문대(푸단대·칭화대) 대학원 유학 장학금 신청 시 학점 마지노선이 어느 정도인가요?',
    summary:
      '중국 정부 장학금(CSC)으로 석사 진학을 고민 중입니다. 학점과 연구계획서 준비 팁이 궁금합니다.',
    content:
      '졸업 후 중국 현지 대학원 석사 과정을 밟고 싶습니다.\n현재 평점이 3.8 초반대인데 CSC 장학금 수혜가 가능할지, 교수님 사전 컨택은 언제부터 시작하는 것이 좋은지 경험하신 선배님 조언 부탁드립니다.',
    authorId: 'stu-5',
    author: '익명',
    authorBadge: '익명',
    companyOrMajor: '비공개',
    tags: ['대학원·유학'],
    curiousBy: [],
    helpfulBy: ['stu-3', 'stu-5'],
    scrappedBy: [],
    createdAt: '1일 전',
    createdTimestamp: BASE_TS - 28 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-6',
        authorId: 'men-8',
        author: '서유진',
        authorBadge: '19학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '글로벌 정책연구원 · 대학원·유학',
        content:
          '3.8 이상이면 학점 요건은 충분합니다. 당락을 가르는 건 10~11월 중 지도교수님께 중국어로 작성한 연구계획서 초안을 보내 사전 수락서(预录取通知书)를 받아두는 것입니다.',
        createdAt: '26시간 전',
        helpfulBy: ['stu-5'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-7',
    type: 'answered_qna',
    title:
      '중국어 전공자가 AI·데이터 분석 직무로 전환할 때 부트캠프 vs 복수전공 무엇이 나을까요?',
    summary:
      '4학년 진입 전 데이터 분석 역량을 제대로 쌓고 싶습니다. 학교 복수전공 학점을 채우는 것과 실무 부트캠프 중 현업 평가가 궁금합니다.',
    content:
      '중국 현지 시장 데이터 분석이나 글로벌 이커머스 데이터 직무에 관심이 생겼습니다.\n학기 중 복수전공을 병행하는 것과 졸업 유예 후 부트캠프를 수료하는 것 중 어떤 경로가 채용 시장에서 더 인정받나요?',
    authorId: 'stu-1',
    author: '박정윤',
    authorBadge: '23학번 재학생',
    companyOrMajor: 'IT·기획/PM 희망 · 판교 IT 플랫폼 목표',
    tags: ['AI·데이터'],
    curiousBy: ['stu-3'],
    helpfulBy: ['stu-1', 'stu-3'],
    scrappedBy: [],
    createdAt: '2일 전',
    createdTimestamp: BASE_TS - 48 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-7',
        authorId: 'men-5',
        author: '신동혁',
        authorBadge: '18학번 졸업생',
        authorRole: '졸업생',
        companyInfo: 'AI 데이터 스타트업 · AI·데이터',
        content:
          '복수전공은 학점 방어에 시간을 많이 쓰게 되므로, SQLD와 파이썬 기초를 독학한 뒤 3~4개월 실무형 데이터 분석 프로젝트를 완주해 포트폴리오를 만드는 쪽이 취업 속도가 훨씬 빠릅니다.',
        createdAt: '1일 전',
        helpfulBy: ['stu-1', 'stu-3'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-8',
    type: 'answered_qna',
    title:
      '통번역대학원 진학과 일반 기업 인하우스 통번역가 취업 중 현실적인 커리어 확장성은 어디가 클까요?',
    summary:
      '학부 졸업 후 바로 인하우스 통번역가로 실무를 쌓을지, 통번역대학원에 진학해 전문성을 키울지 선배님들의 조언을 구합니다.',
    content:
      '중어통번역학 전공 4학년 재학생입니다.\n3~5년 뒤 커리어 성장성과 이직 시장을 고려했을 때 선배님들은 어떤 선택을 추천하시는지 궁금합니다.',
    authorId: 'stu-5',
    author: '송지민',
    authorBadge: '22학번 재학생',
    companyOrMajor: '통번역·외교 희망 · 통번역대학원 목표',
    tags: ['통번역·외교'],
    curiousBy: [],
    helpfulBy: ['stu-5'],
    scrappedBy: ['stu-5'],
    createdAt: '2일 전',
    createdTimestamp: BASE_TS - 54 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-8',
        authorId: 'men-7',
        author: '조현우',
        authorBadge: '15학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '국제교류 공공기관 · 통번역·외교',
        content:
          '전문 통번역사로 오래 활동하려면 통대 석사 학위가 확실한 보증수표가 됩니다. 반면 비즈니스 기획·영업으로 직무 확장을 염두에 둔다면 인하우스에서 산업 도메인 지식을 먼저 쌓는 것도 좋은 선택입니다.',
        createdAt: '2일 전',
        helpfulBy: ['stu-5'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-9',
    type: 'answered_qna',
    title:
      '소비재 대기업 해외영업 직무는 중국어와 영어 중 실제 실무 비중이 어떻게 되나요?',
    summary:
      '중국어 회화는 자신 있는데 영어 스피킹 점수가 높지 않아 걱정입니다. 현업에서 영어가 어느 수준까지 필요한지 궁금합니다.',
    content:
      '글로벌 소비재 기업 해외영업 직무를 희망합니다. 중화권 담당 부서라도 본사 보고나 동남아·글로벌 바이어 협업 때문에 영어가 필수인지 현직 선배님께 여쭙고 싶습니다.',
    authorId: 'stu-2',
    author: '이수빈',
    authorBadge: '24학번 재학생',
    companyOrMajor: '해외영업·무역 희망 · 소비재 기업 목표',
    tags: ['해외영업·무역'],
    curiousBy: ['stu-4'],
    helpfulBy: ['stu-2', 'stu-4'],
    scrappedBy: [],
    createdAt: '3일 전',
    createdTimestamp: BASE_TS - 70 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-9',
        authorId: 'men-9',
        author: '장예진',
        authorBadge: '18학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '글로벌 소비재 대기업 · 해외영업·무역',
        content:
          '중화권 바이어 소통은 80% 이상 중국어로 진행되지만, 계약서 조항 검토와 글로벌 본사 메일 커뮤니케이션에는 영어가 기본으로 쓰입니다. 오픽 IH 수준과 영문 비즈니스 이메일 작성 능력을 갖춰두면 충분합니다.',
        createdAt: '3일 전',
        helpfulBy: ['stu-2'],
        replies: [],
      },
    ],
  },
  {
    id: 'qna-10',
    type: 'answered_qna',
    title:
      '시중은행 글로벌 직무 지원 시 중국학 전공 외에 어떤 금융 자격증이 가장 유효한가요?',
    summary:
      '은행권 기업금융이나 글로벌사업부를 희망하는 3학년입니다. AFPK, 신용분석사, 투운사 중 우선순위를 알고 싶습니다.',
    content:
      '상경계 이중전공을 하고 있으나 학점 외에 객관적인 금융 지식을 보여줄 자격증을 준비하려 합니다. 현직 선배님께서 보시기에 가성비가 가장 좋은 자격증 조합을 추천해 주세요.',
    authorId: 'stu-3',
    author: '강민서',
    authorBadge: '23학번 재학생',
    companyOrMajor: '금융·컨설팅 희망 · 전략컨설팅 목표',
    tags: ['금융·컨설팅'],
    curiousBy: [],
    helpfulBy: ['stu-3'],
    scrappedBy: [],
    createdAt: '3일 전',
    createdTimestamp: BASE_TS - 78 * 3600 * 1000,
    comments: [
      {
        id: 'c-qna-10',
        authorId: 'men-10',
        author: '박태준',
        authorBadge: '16학번 졸업생',
        authorRole: '졸업생',
        companyInfo: '시중은행 글로벌본부 · 금융·컨설팅',
        content:
          '기업금융(RM)이나 여신 쪽을 노리신다면 재무제표 해석 능력을 보여주는 "신용분석사"가 실무 면접에서 가장 인정받습니다. 투자자산운용사까지 더하면 PB·자산관리 트랙까지 폭넓게 지원 가능합니다.',
        createdAt: '3일 전',
        helpfulBy: ['stu-3'],
        replies: [],
      },
    ],
  },
  {
    id: 'wait-1',
    type: 'waiting_question',
    isPreMentoringQuestion: true,
    targetMentorId: 'men-2',
    targetMentorName: '최민준',
    title:
      '중국 교환학생 1년 vs 국내 중화권 스타트업 인턴 6개월, 어떤 선택이 유리할까요?',
    summary:
      '3학년 2학기를 앞두고 진로 고민 중입니다. 현지 어학·문화 경험을 쌓을지, 실무 경력을 먼저 만들지 선배님들의 생각이 궁금합니다.',
    content:
      '안녕하세요. 해외영업이나 글로벌 마케팅 직무를 희망하는 3학년 재학생입니다.\n이번에 중국 교환학생 선발 기회가 생겼는데, 동시에 국내 중화권 타깃 스타트업 인턴 면접도 보게 되었습니다. 신입 채용 시장에서 어떤 경험이 더 경쟁력이 있을지 조언 부탁드립니다.',
    authorId: 'stu-2',
    author: '이수빈',
    authorBadge: '24학번 재학생',
    companyOrMajor: '해외영업·무역 희망 · 소비재 기업 목표',
    tags: ['해외영업·무역'],
    curiousBy: ['stu-1', 'stu-3', 'stu-4', 'stu-5'],
    helpfulBy: [],
    scrappedBy: ['stu-2'],
    createdAt: '30분 전',
    createdTimestamp: BASE_TS - 0.5 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-2',
    type: 'waiting_question',
    targetMentorId: 'men-1',
    targetMentorName: '김서연',
    title:
      '중화권 이커머스 플랫폼(테무·알리익스프레스) 한국 사업팀 신입 채용은 어떤 역량을 중시하나요?',
    summary:
      '최근 국내 진출한 중국계 플랫폼 기업들의 한국 오피스 채용 공고가 많은데, 조직 문화와 면접 준비 팁이 궁금합니다.',
    content:
      'IT·커머스 서비스 운영 및 셀러 매니지먼트 직무에 관심이 있습니다. 중국계 테크 기업의 한국 지사 면접에서는 중국어 면접 비중이 얼마나 되는지, 어떤 업무 태도를 선호하는지 알고 싶습니다.',
    authorId: 'stu-1',
    author: '박정윤',
    authorBadge: '23학번 재학생',
    companyOrMajor: 'IT·기획/PM 희망 · 판교 IT 플랫폼 목표',
    tags: ['IT·기획/PM'],
    curiousBy: ['stu-2', 'stu-3', 'stu-5'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '1시간 전',
    createdTimestamp: BASE_TS - 1 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-3',
    type: 'waiting_question',
    isAnonymous: true,
    title:
      '복수전공 없이 중국학 단일전공만으로 대기업 경영지원·기획 직무 취업이 가능할까요?',
    summary:
      '4학년 진입 시점이라 복수전공을 새로 시작하기엔 늦은 것 같아 고민입니다. 단일전공 선배님들의 돌파구가 궁금합니다.',
    content:
      '학점은 4.0대이고 HSK 6급을 보유하고 있습니다. 경영·경제 복수전공이 없다는 점이 서류 탈락의 원인이 될지, 아니면 직무 관련 대외활동과 인턴 경험으로 충분히 상쇄할 수 있을지 조언 부탁드립니다.',
    authorId: 'stu-1',
    author: '익명',
    authorBadge: '익명',
    companyOrMajor: '비공개',
    tags: ['기타'],
    curiousBy: ['stu-2', 'stu-4'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '2시간 전',
    createdTimestamp: BASE_TS - 2 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-4',
    type: 'waiting_question',
    title:
      '중국 소비재 시장 조사 인턴 지원 시 로컬 트렌드 리포트를 어떻게 구성하면 좋을까요?',
    summary:
      '화장품·F&B 브랜드의 중국 시장 진출 전략 인턴에 지원하려 합니다. 사전 과제나 포트폴리오 구성 팁을 구합니다.',
    content:
      '더우인과 샤오홍슈 데이터를 바탕으로 Z세대 소비 트렌드를 정리해보고 있는데, 단순 현상 나열이 아니라 비즈니스 인사이트로 연결하는 프레임워크가 궁금합니다.',
    authorId: 'stu-2',
    author: '이수빈',
    authorBadge: '24학번 재학생',
    companyOrMajor: '해외영업·무역 희망 · 소비재 기업 목표',
    tags: ['마케팅·브랜딩'],
    curiousBy: ['stu-1'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '3시간 전',
    createdTimestamp: BASE_TS - 3 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-5',
    type: 'waiting_question',
    title:
      '전략컨설팅 펌 RA 인턴 지원 시 케이스 인터뷰(Case Interview)는 어느 정도 수준까지 준비해야 하나요?',
    summary:
      '학회 경험이 없는 상태에서 3개월 집중 스터디로 RA 인턴 케이스 면접을 통과할 수 있을지 현실적인 조언이 필요합니다.',
    content:
      '시장 규모 추정(Guesstimation)과 수익성 개선 프레임워크를 공부하고 있습니다. 중국어 리서치 트랙 RA도 일반 경영전략 RA와 동일한 난이도의 케이스 인터뷰를 보는지 궁금합니다.',
    authorId: 'stu-3',
    author: '강민서',
    authorBadge: '23학번 재학생',
    companyOrMajor: '금융·컨설팅 희망 · 전략컨설팅 목표',
    tags: ['금융·컨설팅'],
    curiousBy: [],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '4시간 전',
    createdTimestamp: BASE_TS - 4 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-6',
    type: 'waiting_question',
    title:
      '외교부 영사직이나 공공기관 국제협력 파트 준비 시 제2외국어(중국어) 트랙의 경쟁률과 준비 기간이 궁금합니다',
    summary:
      '일반 행정직 대신 중국어 특기·외교 트랙으로 공공 분야 진출을 고민하고 있습니다.',
    content:
      '학부 졸업 후 공공기관 해외사업팀이나 외교 유관 기관에 입사하신 선배님들의 시험 준비 기간과 필수 자격 요건을 여쭙고 싶습니다.',
    authorId: 'stu-5',
    author: '송지민',
    authorBadge: '22학번 재학생',
    companyOrMajor: '통번역·외교 희망 · 통번역대학원 목표',
    tags: ['통번역·외교'],
    curiousBy: ['stu-4'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '6시간 전',
    createdTimestamp: BASE_TS - 6 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-7',
    type: 'waiting_question',
    title:
      '생성형 AI 서비스 기획이나 프롬프트 엔지니어링 직무에서 중국어 전공을 살릴 수 있는 분야가 있을까요?',
    summary:
      '중국어 원문 데이터 평가(RLHF)나 다국어 AI 서비스 로컬라이제이션 기획 직무의 실제 채용 수요와 준비 방법이 궁금합니다.',
    content:
      '최근 생성형 AI 모델의 다국어 성능 고도화와 중화권 서비스 기획에 관심이 많습니다. 중국어 전공자가 AI 서비스 기획이나 데이터 평가·운영 직무로 진입하려면 어떤 포트폴리오를 준비해야 할까요?',
    authorId: 'stu-1',
    author: '박정윤',
    authorBadge: '23학번 재학생',
    companyOrMajor: 'IT·기획/PM 희망 · 판교 IT 플랫폼 목표',
    tags: ['AI·데이터', 'IT·기획/PM'],
    curiousBy: ['stu-3', 'stu-5'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '7시간 전',
    createdTimestamp: BASE_TS - 7 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-8',
    type: 'waiting_question',
    title:
      '중화권 B2B 무역 인턴이나 전시회 통역 아르바이트 경험도 신입 해외영업 자소서에 쓸 수 있을까요?',
    summary:
      '장기 인턴 경험이 부족해서 단기 통역·무역 박람회 스태프 경험을 직무 역량으로 풀어내는 법이 궁금합니다.',
    content:
      '국내에서 열린 산업 전시회와 수출상담회에서 중국 바이어 통역을 진행한 경험이 있습니다. 단기 경험이라도 바이어 니즈 파악이나 협상 지원 사례로 자소서에 녹여낼 수 있을지 조언 부탁드립니다.',
    authorId: 'stu-2',
    author: '이수빈',
    authorBadge: '24학번 재학생',
    companyOrMajor: '해외영업·무역 희망 · 소비재 기업 목표',
    tags: ['해외영업·무역'],
    curiousBy: ['stu-4'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '9시간 전',
    createdTimestamp: BASE_TS - 9 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-9',
    type: 'waiting_question',
    title:
      '중국 현지 인턴십과 국내 대기업 인턴 중 면접관들이 더 높게 평가하는 경험은 무엇인가요?',
    summary:
      '방학 기간 인턴십을 준비 중인데, 현지 언어 환경 경험과 국내 대기업 조직 경험의 장단점이 궁금합니다.',
    content:
      '해외영업 및 마케팅 직무를 목표로 하고 있습니다. 중국 현지 중소기업 인턴과 국내 중견·대기업 인턴 중 어떤 경험이 신입 면접에서 더 설득력 있게 활용되는지 궁금합니다.',
    authorId: 'stu-4',
    author: '윤도현',
    authorBadge: '23학번 재학생',
    companyOrMajor: '공기업·공무원 희망 · KOTRA 목표',
    tags: ['해외영업·무역', '공기업·공무원'],
    curiousBy: ['stu-2'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '11시간 전',
    createdTimestamp: BASE_TS - 11 * 3600 * 1000,
    comments: [],
  },
  {
    id: 'wait-10',
    type: 'waiting_question',
    title:
      '중국 대학원 석사 졸업 후 한국 귀국 취업 vs 중국 현지 취업 중 현실적인 진로 경로가 궁금합니다',
    summary:
      '석사 학위 취득 이후 한국 기업 중화권 사업팀으로 돌아오는 것과 현지에서 경력을 시작하는 것의 차이를 알고 싶습니다.',
    content:
      '중국어권 대학원 진학을 염두에 두고 있습니다. 졸업 후 한국 채용 시장에서 중국 석사 학위가 어떻게 평가받는지, 현지 취업 시 비자 및 경력 인정은 어떤지 선배님의 경험이 궁금합니다.',
    authorId: 'stu-5',
    author: '송지민',
    authorBadge: '22학번 재학생',
    companyOrMajor: '통번역·외교 희망 · 통번역대학원 목표',
    tags: ['대학원·유학'],
    curiousBy: ['stu-3'],
    helpfulBy: [],
    scrappedBy: [],
    createdAt: '14시간 전',
    createdTimestamp: BASE_TS - 14 * 3600 * 1000,
    comments: [],
  },
];

const INITIAL_ARCHIVE_EVENTS: ArchiveEventItem[] = [
  {
    id: 'arc-1',
    subtype: 'mentoring',
    semester: '2026-2학기',
    teamName: 'IT·기획 멘토링 1조',
    sessionNumber: 1,
    title: '비전공 중국학부생의 IT 서비스 기획(PM) 커리어 로드맵',
    summary:
      '문과생·중국어 전공자가 IT 플랫폼 프로덕트 매니저(PM)로 진입하기 위한 포트폴리오 구성, SQL/피그마 학습 범위, 실전 면접 준비법을 다룬 멘토링 기록입니다.',
    date: '2026.10.18',
    mentorId: 'men-1',
    mentorName: '김서연',
    mentorBadge: '17학번 졸업생',
    mentorCompany: '판교 IT 플랫폼',
    jobCategory: 'IT·기획/PM',
    tags: ['IT·기획/PM', '포트폴리오', '비전공자'],
    status: 'approved',
    coverAccent: '#254EDB',
    keyTakeaways: [
      '개발 코드 작성 능력보다 문제 정의와 가설 검증 프로세스를 보여주는 것이 핵심입니다.',
      '중국 로컬 서비스의 온보딩·리텐션 구조를 비교 분석한 기획서는 강력한 차별점이 됩니다.',
      '인턴 면접에서는 본인이 만든 화면이나 지표 변화가 실제 사용자 행동에 미친 영향을 구체적으로 설명해야 합니다.',
    ],
    qaList: [
      {
        id: 'arc-1-qa-1',
        question:
          '비전공 신입 PM 포트폴리오에는 몇 개의 프로젝트를 넣는 것이 적당한가요?',
        answer:
          '개수보다 깊이가 중요합니다. 문제 발굴부터 와이어프레임, 지표 설계, 회고까지 끝까지 완주한 프로젝트 2개면 충분하며, 각 프로젝트의 의사결정 이유를 명확히 적어주세요.',
        mentorId: 'men-1',
        mentorName: '김서연',
        mentorBadge: '17학번 졸업생',
        mentorJob: 'IT·기획/PM',
        tags: ['포트폴리오', 'PM'],
        helpfulBy: ['stu-1', 'stu-2'],
        scrappedBy: ['stu-1'],
        comments: [],
      },
      {
        id: 'arc-1-qa-2',
        question:
          'SQL은 어느 수준까지 공부해야 실무나 과제 전형에서 무리가 없을까요?',
        answer:
          'SELECT, WHERE, GROUP BY, HAVING, JOIN을 자유롭게 조합해 전환율이나 리텐션을 뽑아낼 수 있는 수준이면 신입 기획자 기준으로 충분합니다.',
        mentorId: 'men-1',
        mentorName: '김서연',
        mentorBadge: '17학번 졸업생',
        mentorJob: 'IT·기획/PM',
        tags: ['SQL', '데이터'],
        helpfulBy: ['stu-1'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '발표자료',
        title: '문과생 IT PM 포트폴리오 구성 가이드 슬라이드',
        url: 'https://example.com/archive/pm-roadmap',
      },
      {
        type: '추천도서',
        title: '인사이트(Insights) — 프로덕트 기획과 지표 분석 입문',
        url: 'https://example.com/books/product-insights',
      },
    ],
    scrappedBy: ['stu-1'],
    createdTimestamp: BASE_TS - 120 * 3600 * 1000,
  },
  {
    id: 'arc-2',
    subtype: 'mentoring',
    semester: '2026-2학기',
    teamName: '해외영업·무역 멘토링 2조',
    sessionNumber: 2,
    title: '종합상사·무역 직무 실전 가이드: 바이어 소통부터 자소서 수치화까지',
    summary:
      '중화권 트레이딩 및 B2B 해외영업 현직자가 전하는 상사·무역 직무의 하루 일과, 자소서 작성법, 비즈니스 중국어 실전 팁을 정리했습니다.',
    date: '2026.10.25',
    mentorId: 'men-2',
    mentorName: '최민준',
    mentorBadge: '18학번 졸업생',
    mentorCompany: '대기업 종합상사',
    jobCategory: '해외영업·무역',
    tags: ['해외영업·무역', '종합상사', '자소서'],
    status: 'approved',
    coverAccent: '#18181B',
    keyTakeaways: [
      '해외영업은 어학 점수보다 일정 관리, 리스크 대응, 수치 기반 보고 역량이 중요합니다.',
      '자소서에는 막연한 열정 대신 목표 달성 수치와 프로세스 개선 경험을 기재하세요.',
      '무역 실무 용어와 인코텀즈 기본 개념은 면접 전 반드시 숙지해 두어야 합니다.',
    ],
    qaList: [
      {
        id: 'arc-2-qa-1',
        question:
          '종합상사 면접에서 중국어 회화 테스트는 어떤 방식으로 진행되나요?',
        answer:
          '자기소개와 지원 동기, 간단한 비즈니스 상황 대처 질문을 중국어로 묻는 형태가 많습니다. 완벽한 문법보다 당황하지 않고 핵심 요지를 전달하는 태도가 중요합니다.',
        mentorId: 'men-2',
        mentorName: '최민준',
        mentorBadge: '18학번 졸업생',
        mentorJob: '해외영업·무역',
        tags: ['면접', '중국어'],
        helpfulBy: ['stu-2', 'stu-4'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: 'PDF',
        title: '해외영업 직무 자소서 항목별 체크리스트',
        url: 'https://example.com/archive/sales-resume-guide',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 100 * 3600 * 1000,
  },
  {
    id: 'arc-3',
    subtype: 'lecture',
    semester: '2026-2학기',
    sessionNumber: 1,
    title: '동문 특강: 중국 산업 리서치와 전략컨설팅·금융권 커리어 패스',
    summary:
      '중국 전기차·신재생·플랫폼 산업을 원문 자료로 분석하는 방법과 증권사 리서치 RA 및 전략컨설팅 커리어 경험을 공유한 동문 특강입니다.',
    date: '2026.11.03',
    mentorId: 'men-3',
    mentorName: '한지우',
    mentorBadge: '16학번 졸업생',
    mentorCompany: '글로벌 전략컨설팅',
    jobCategory: '금융·컨설팅',
    tags: ['금융·컨설팅', '산업리서치', '동문특강'],
    status: 'approved',
    coverAccent: '#254EDB',
    keyTakeaways: [
      '중국 로컬 증권사 리포트와 공시 자료를 읽을 수 있으면 리서치 속도가 크게 빨라집니다.',
      '산업 분석은 단순 요약이 아니라 경쟁 구도 변화와 수익성 요인 도출로 이어져야 합니다.',
      '관심 산업 1개를 정해 2~3페이지 분량의 샘플 브리프를 만들어 두는 것이 좋습니다.',
    ],
    qaList: [
      {
        id: 'arc-3-qa-1',
        question:
          '중국 산업 리서치를 시작할 때 참고할 만한 무료·유료 소스에는 무엇이 있나요?',
        answer:
          '각 기업 IR 페이지, 정책 발표 원문, 주요 산업 협회 데이터와 함께 국내 증권사 해외주식 보고서를 병행해 보며 용어와 맥락을 맞추는 것을 추천합니다.',
        mentorId: 'men-3',
        mentorName: '한지우',
        mentorBadge: '16학번 졸업생',
        mentorJob: '금융·컨설팅',
        tags: ['리서치', '자료조사'],
        helpfulBy: ['stu-3'],
        scrappedBy: ['stu-3'],
        comments: [],
      },
    ],
    resources: [
      {
        type: '웹사이트',
        title: '중국 산업 리서치 프레임워크 정리 노트',
        url: 'https://example.com/archive/china-industry-research',
      },
    ],
    scrappedBy: ['stu-3'],
    createdTimestamp: BASE_TS - 90 * 3600 * 1000,
  },
  {
    id: 'arc-4',
    subtype: 'lecture',
    semester: '2026-1학기',
    sessionNumber: 2,
    title: '동문 특강: K-뷰티 중화권 마케팅과 샤오홍슈 콘텐츠 전략',
    summary:
      '중국 소셜 커머스 생태계에서 브랜드 인지도를 쌓고 전환을 만들어내는 콘텐츠 기획 전략과 현업 마케팅 직무의 실제 업무를 다뤘습니다.',
    date: '2026.05.14',
    mentorId: 'men-4',
    mentorName: '임채원',
    mentorBadge: '19학번 졸업생',
    mentorCompany: '글로벌 뷰티 대기업',
    jobCategory: '마케팅·브랜딩',
    tags: ['마케팅·브랜딩', '샤오홍슈', '브랜딩'],
    status: 'approved',
    coverAccent: '#18181B',
    keyTakeaways: [
      '현지 소비자가 검색하는 키워드와 실제 구매 직전 확인하는 비교 포인트를 파악해야 합니다.',
      '콘텐츠 성과는 조회수뿐 아니라 저장·공유·댓글 반응의 질을 함께 살펴야 합니다.',
      '캠페인 기획안에는 타깃 페르소나, 핵심 메시지, 콘텐츠 포맷, 성과 측정 지표를 명확히 담아야 합니다.',
    ],
    qaList: [
      {
        id: 'arc-4-qa-1',
        question:
          '마케팅 직무 지원 시 캠페인 기획서에는 어떤 항목이 꼭 들어가야 할까요?',
        answer:
          '시장/타깃 현황, 핵심 과제, 캠페인 콘셉트, 실행 채널별 콘텐츠 예시, 예상 KPI와 리스크 대응 방안을 간결하게 구성하는 것이 좋습니다.',
        mentorId: 'men-4',
        mentorName: '임채원',
        mentorBadge: '19학번 졸업생',
        mentorJob: '마케팅·브랜딩',
        tags: ['기획서', '마케팅'],
        helpfulBy: ['stu-1', 'stu-2'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '발표자료',
        title: '중화권 소셜 콘텐츠 기획 실무 가이드',
        url: 'https://example.com/archive/xiaohongshu-strategy',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 200 * 3600 * 1000,
  },
  {
    id: 'arc-5',
    subtype: 'mentoring',
    semester: '2026-1학기',
    teamName: 'AI·데이터 멘토링 1조',
    sessionNumber: 1,
    title: '인문계 출신의 데이터 분석·AI 서비스 기획 전환기',
    summary:
      '중국어 전공자가 SQL, 파이썬, 리뷰 데이터 분석 프로젝트를 통해 데이터 기반 기획·분석 직무로 커리어를 확장한 과정을 공유합니다.',
    date: '2026.04.22',
    mentorId: 'men-5',
    mentorName: '신동혁',
    mentorBadge: '18학번 졸업생',
    mentorCompany: 'AI 데이터 스타트업',
    jobCategory: 'AI·데이터',
    tags: ['AI·데이터', '데이터분석', '프로젝트'],
    status: 'approved',
    coverAccent: '#254EDB',
    keyTakeaways: [
      '도구 학습 자체보다 비즈니스 질문에 답하기 위해 데이터를 다룬 경험이 중요합니다.',
      '다국어 텍스트 데이터를 다룰 때는 언어적 뉘앙스와 전처리 기준을 명확히 정의해야 합니다.',
      '분석 결과는 차트 나열이 아니라 다음 액션 제안으로 마무리해야 설득력이 생깁니다.',
    ],
    qaList: [
      {
        id: 'arc-5-qa-1',
        question: '데이터 분석 프로젝트 주제를 정할 때 어떤 기준이 좋은가요?',
        answer:
          '직접 수집하거나 정제한 데이터로 가설을 세우고 검증할 수 있는 주제, 그리고 내가 지원하는 산업과 맞닿아 있는 주제가 가장 좋습니다.',
        mentorId: 'men-5',
        mentorName: '신동혁',
        mentorBadge: '18학번 졸업생',
        mentorJob: 'AI·데이터',
        tags: ['프로젝트', '분석'],
        helpfulBy: ['stu-1'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '참고자료',
        title: '데이터 분석 포트폴리오 구성 사례 모음',
        url: 'https://example.com/archive/data-portfolio',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 220 * 3600 * 1000,
  },
  {
    id: 'arc-6',
    subtype: 'lecture',
    semester: '2025-2학기',
    sessionNumber: 1,
    title: '동문 특강: 무역·수출 지원 공기업 준비 전략과 NCS 학습법',
    summary:
      '무역 진흥 및 수출 지원 공공기관 입사를 목표로 하는 학생들을 위해 어학 요건, NCS·전공 필기 준비, 면접 답변 구조화 방법을 정리했습니다.',
    date: '2025.11.12',
    mentorId: 'men-6',
    mentorName: '오세훈',
    mentorBadge: '17학번 졸업생',
    mentorCompany: '무역진흥 공기업',
    jobCategory: '공기업·공무원',
    tags: ['공기업·공무원', 'NCS', '무역진흥'],
    status: 'approved',
    coverAccent: '#18181B',
    keyTakeaways: [
      '지원 기관별 채용 공고의 자격 요건과 가산점 항목을 먼저 표로 정리해야 합니다.',
      '필기 단계에서는 시간 배분 훈련과 오답 노트 정리가 안정적인 점수를 만듭니다.',
      '면접에서는 중소·중견기업 수출 지원 현장에서 필요한 실무 감각과 소통 태도를 보여주세요.',
    ],
    qaList: [
      {
        id: 'arc-6-qa-1',
        question:
          '공기업 필기 준비와 자소서·면접 준비는 어느 시점에 병행하는 것이 좋을까요?',
        answer:
          '평소에는 필기 비중을 높게 가져가되, 상·하반기 채용 시즌이 시작되면 기출 자소서 문항을 미리 초안으로 잡아두는 것이 효율적입니다.',
        mentorId: 'men-6',
        mentorName: '오세훈',
        mentorBadge: '17학번 졸업생',
        mentorJob: '공기업·공무원',
        tags: ['NCS', '공기업'],
        helpfulBy: ['stu-4'],
        scrappedBy: ['stu-4'],
        comments: [],
      },
    ],
    resources: [
      {
        type: 'PDF',
        title: '무역 유관 공기업 채용 준비 타임라인',
        url: 'https://example.com/archive/public-trade-guide',
      },
    ],
    scrappedBy: ['stu-4'],
    createdTimestamp: BASE_TS - 320 * 3600 * 1000,
  },
  {
    id: 'arc-7',
    subtype: 'mentoring',
    semester: '2025-2학기',
    teamName: '통번역·외교 멘토링 1조',
    sessionNumber: 2,
    title: '통번역대학원 준비와 한중 국제협력·통번역 커리어 가이드',
    summary:
      '통번역대학원 진학 준비 과정, 시사 중국어 독해·말하기 훈련법, 국제교류 및 통번역 실무의 특성을 나눈 멘토링 기록입니다.',
    date: '2025.11.20',
    mentorId: 'men-7',
    mentorName: '조현우',
    mentorBadge: '15학번 졸업생',
    mentorCompany: '국제교류 공공기관',
    jobCategory: '통번역·외교',
    tags: ['통번역·외교', '통대', '국제협력'],
    status: 'approved',
    coverAccent: '#254EDB',
    keyTakeaways: [
      '양방향 언어 정확도와 배경지식 축적이 통번역 역량의 기초가 됩니다.',
      '시사·경제·정책 분야 용어를 주제별로 묶어 정리하면 실전 활용도가 높아집니다.',
      '진학 여부와 무관하게 본인이 일하고 싶은 현장의 언어를 먼저 명확히 하는 것이 중요합니다.',
    ],
    qaList: [
      {
        id: 'arc-7-qa-1',
        question: '한중 시사 용어 정리는 어떤 방식으로 하는 것이 효과적인가요?',
        answer:
          '단어만 외우기보다 실제 문맥 속에서 자주 쓰이는 표현과 한국어 대응 표현을 함께 묶어 소리 내어 읽으며 익히는 방식이 효과적입니다.',
        mentorId: 'men-7',
        mentorName: '조현우',
        mentorBadge: '15학번 졸업생',
        mentorJob: '통번역·외교',
        tags: ['시사중국어', '학습법'],
        helpfulBy: ['stu-5'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '참고자료',
        title: '한중 국제교류·시사 핵심 표현 노트',
        url: 'https://example.com/archive/interpreting-notes',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 340 * 3600 * 1000,
  },
  {
    id: 'arc-8',
    subtype: 'lecture',
    semester: '2025-2학기',
    sessionNumber: 3,
    title: '동문 특강: 중국 명문대 석사 유학 및 CSC 장학금 준비 실전',
    summary:
      '중국 대학원 지원 일정, 연구계획서 작성법, 지도교수 컨택 요령, 장학금 신청 시 챙겨야 할 서류를 정리한 특강 자료입니다.',
    date: '2025.10.09',
    mentorId: 'men-8',
    mentorName: '서유진',
    mentorBadge: '19학번 졸업생',
    mentorCompany: '글로벌 정책연구원',
    jobCategory: '대학원·유학',
    tags: ['대학원·유학', 'CSC장학금', '연구계획서'],
    status: 'approved',
    coverAccent: '#18181B',
    keyTakeaways: [
      '지원 마감보다 앞서 학과별 요강과 장학금 트랙 일정을 캘린더로 관리해야 합니다.',
      '연구계획서에는 문제의식, 선행연구 검토, 연구 방법 및 기대 효과를 논리적으로 담아야 합니다.',
      '교수님께 연락할 때는 간결한 자기소개와 연구 관심사를 명확히 전달하는 것이 예의입니다.',
    ],
    qaList: [
      {
        id: 'arc-8-qa-1',
        question: '연구계획서 분량과 구성은 보통 어떻게 잡는 것이 좋을까요?',
        answer:
          '학교와 전공 요강을 우선 확인하되, 핵심 연구 질문과 방법론이 한눈에 보이도록 구조를 명확히 나누어 작성하는 것이 좋습니다.',
        mentorId: 'men-8',
        mentorName: '서유진',
        mentorBadge: '19학번 졸업생',
        mentorJob: '대학원·유학',
        tags: ['연구계획서', '유학'],
        helpfulBy: ['stu-5'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: 'PDF',
        title: '중국 대학원 진학 및 장학금 준비 체크리스트',
        url: 'https://example.com/archive/grad-china-guide',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 360 * 3600 * 1000,
  },
  {
    id: 'arc-9',
    subtype: 'mentoring',
    semester: '2025-1학기',
    teamName: '해외영업·무역 멘토링 1조',
    sessionNumber: 1,
    title: '소비재 B2B 유통·바이어 협업 실무와 인턴 전환 노하우',
    summary:
      '글로벌 소비재 유통 및 해외영업 인턴 경험을 바탕으로 바이어 커뮤니케이션, 일정 조율, 인턴십 성과 정리법을 다룬 기록입니다.',
    date: '2025.05.08',
    mentorId: 'men-9',
    mentorName: '장예진',
    mentorBadge: '18학번 졸업생',
    mentorCompany: '글로벌 소비재 대기업',
    jobCategory: '해외영업·무역',
    tags: ['해외영업·무역', '인턴', '소비재'],
    status: 'approved',
    coverAccent: '#254EDB',
    keyTakeaways: [
      '인턴 기간 동안 맡은 업무의 전후 차이와 개선 포인트를 기록해 두면 면접 자산이 됩니다.',
      '커뮤니케이션 기록을 남기고 핵심 숫자를 정확히 확인하는 습관이 중요합니다.',
      '팀 내 협업과 보고 라인을 이해하는 것이 실무 적응의 첫걸음입니다.',
    ],
    qaList: [
      {
        id: 'arc-9-qa-1',
        question: '인턴 면접에서 가장 많이 받았던 질문은 무엇인가요?',
        answer:
          '지원 직무에 대한 이해도와 협업 경험, 그리고 돌발 상황이나 일정 압박이 생겼을 때 어떻게 대처했는지를 묻는 질문이 많았습니다.',
        mentorId: 'men-9',
        mentorName: '장예진',
        mentorBadge: '18학번 졸업생',
        mentorJob: '해외영업·무역',
        tags: ['인턴면접', '영업'],
        helpfulBy: ['stu-2'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '참고자료',
        title: '인턴십 회고 및 성과 정리 템플릿',
        url: 'https://example.com/archive/intern-retrospective',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 420 * 3600 * 1000,
  },
  {
    id: 'arc-10',
    subtype: 'lecture',
    semester: '2026-2학기',
    sessionNumber: 4,
    title: '동문 특강: 은행권 글로벌 금융·기업금융 직무 이해와 준비 팁',
    summary:
      '시중은행 글로벌 사업 및 기업금융 실무의 특징, 필요한 기초 금융 지식, 면접 준비 방향을 소개한 특강 자료입니다.',
    date: '2026.11.18',
    mentorId: 'men-10',
    mentorName: '박태준',
    mentorBadge: '16학번 졸업생',
    mentorCompany: '시중은행 글로벌본부',
    jobCategory: '금융·컨설팅',
    tags: ['금융·컨설팅', '은행', '기업금융'],
    status: 'pending',
    coverAccent: '#18181B',
    keyTakeaways: [
      '은행권 직무는 재무제표 기초와 리스크 관리 관점을 이해할수록 유리합니다.',
      '글로벌 부문에서는 현지 시장 상황과 기업 자금 니즈를 연결해 보는 시각이 필요합니다.',
      '정직함과 꼼꼼함, 조직 적합성을 일관된 사례로 보여주는 것이 중요합니다.',
    ],
    qaList: [
      {
        id: 'arc-10-qa-1',
        question:
          '비상경 전공자가 재무제표를 처음 공부할 때 어떤 점부터 보면 좋을까요?',
        answer:
          '재무상태표와 손익계산서의 기본 구조와 주요 항목의 의미를 파악한 뒤, 관심 기업의 최근 사업보고서를 함께 읽어보는 것을 권합니다.',
        mentorId: 'men-10',
        mentorName: '박태준',
        mentorBadge: '16학번 졸업생',
        mentorJob: '금융·컨설팅',
        tags: ['재무제표', '금융기초'],
        helpfulBy: ['stu-3'],
        scrappedBy: [],
        comments: [],
      },
    ],
    resources: [
      {
        type: '발표자료',
        title: '은행권 글로벌·기업금융 직무 입문 노트',
        url: 'https://example.com/archive/bank-global-intro',
      },
    ],
    scrappedBy: [],
    createdTimestamp: BASE_TS - 60 * 3600 * 1000,
  },
];

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'noti-1',
    userId: 'stu-1',
    category: 'answer',
    title: '김서연 멘토님이 질문에 답변을 남겼습니다',
    body: '"비전공자 중국학부생이 IT 서비스 기획(PM) 인턴에 지원할 때 필수 역량이 무엇인가요?"',
    createdAt: '1시간 전',
    isRead: false,
    linkType: 'post',
    targetId: 'qna-1',
  },
  {
    id: 'noti-2',
    userId: 'stu-1',
    category: 'archive',
    title: '새 아카이브 콘텐츠가 등록되었습니다',
    body: '2026-2학기 · 비전공 중국학부생의 IT 서비스 기획(PM) 커리어 로드맵',
    createdAt: '2일 전',
    isRead: true,
    linkType: 'archive',
    targetId: 'arc-1',
  },
  {
    id: 'noti-3',
    userId: 'men-1',
    category: 'coffee_chat',
    title: '새 커피챗 신청이 도착했습니다',
    body: '박정윤(23학번 재학생)님이 PM 포트폴리오 피드백 커피챗을 신청했습니다.',
    createdAt: '3시간 전',
    isRead: false,
    linkType: 'coffee_chat',
  },
  {
    id: 'noti-4',
    userId: 'men-1',
    category: 'reward',
    title: '답변 도움됨 포인트가 적립되었습니다',
    body: '작성하신 답변이 재학생들에게 도움이 되어 +5P가 적립되었습니다.',
    createdAt: '5시간 전',
    isRead: false,
    linkType: 'mentor_dashboard',
  },
];

const INITIAL_COFFEE_CHATS: CoffeeChatRequest[] = [
  {
    id: 'cc-1',
    studentId: 'stu-1',
    studentName: '박정윤',
    studentBadge: '23학번 재학생',
    mentorId: 'men-1',
    mentorName: '김서연',
    mentorBadge: '17학번 졸업생',
    topic: 'IT 서비스 기획(PM) 포트폴리오 피드백 및 인턴 준비 방향',
    message:
      '중국 앱 UX 비교 기획서 초안을 작성 중인데, 기획 논리와 구성 방향에 대해 30분 정도 조언을 구하고 싶습니다.',
    mode: '온라인',
    preferredSchedule: '평일 저녁 8시 이후 또는 주말 오전',
    status: '신청 완료',
    createdAt: '3시간 전',
  },
  {
    id: 'cc-2',
    studentId: 'stu-2',
    studentName: '이수빈',
    studentBadge: '24학번 재학생',
    mentorId: 'men-2',
    mentorName: '최민준',
    mentorBadge: '18학번 졸업생',
    topic: '종합상사 해외영업 직무 이해 및 교환학생 vs 인턴 선택 고민',
    message:
      '3학년 2학기 진로를 앞두고 해외영업 실무의 실제 모습과 준비 순서를 여쭙고 싶습니다.',
    mode: '오프라인',
    preferredSchedule: '이번 주 금요일 오후 5시 이후 (서울)',
    status: '수락',
    createdAt: '1일 전',
  },
];

const INITIAL_POINT_TXS: PointTransaction[] = [
  {
    id: 'pt-1',
    mentorId: 'men-1',
    date: '2026.12.08',
    activityType: '질문 답변 등록',
    delta: 30,
    refId: 'qna-1',
  },
  {
    id: 'pt-2',
    mentorId: 'men-1',
    date: '2026.12.08',
    activityType: '도움이 됐어요 피드백 (4건)',
    delta: 20,
    refId: 'qna-1',
  },
  {
    id: 'pt-3',
    mentorId: 'men-1',
    date: '2026.12.09',
    activityType: '커피챗 완료',
    delta: 100,
  },
  {
    id: 'pt-4',
    mentorId: 'men-1',
    date: '2026.12.09',
    activityType: '아카이브 자료 검수 승인',
    delta: 100,
    refId: 'arc-1',
  },
  {
    id: 'pt-5',
    mentorId: 'men-2',
    date: '2026.12.07',
    activityType: '질문 답변 등록',
    delta: 30,
    refId: 'qna-2',
  },
  {
    id: 'pt-6',
    mentorId: 'men-2',
    date: '2026.12.07',
    activityType: '도움이 됐어요 피드백 (3건)',
    delta: 15,
    refId: 'qna-2',
  },
  {
    id: 'pt-7',
    mentorId: 'men-3',
    date: '2026.12.06',
    activityType: '질문 답변 등록',
    delta: 30,
    refId: 'qna-3',
  },
];

const INITIAL_REDEMPTIONS: RewardRedemption[] = [
  {
    id: 'red-1',
    mentorId: 'men-1',
    mentorName: '김서연',
    rewardTitle: '스타벅스 아메리카노 기프티콘',
    cost: 500,
    status: '지급 완료',
    createdAt: '2026.11.25',
  },
];

// ============================================================================
// 3. 디자인 토큰 & 스타일 유틸 (Neutral Gray + Pretendard Variable + #254EDB)
// ============================================================================

const DESIGN_CSS = `
  :root {
    --bg-main: #FFFFFF;
    --bg-sidebar: #FAFAFA;
    --bg-secondary: #F4F4F5;
    --bg-active: #F0F0F2;
    --text-primary: #18181B;
    --text-body: #3F3F46;
    --text-secondary: #71717A;
    --text-nav: #52525B;
    --border-subtle: #E4E4E7;
    --border-strong: #D4D4D8;
    --brand-primary: #254EDB;
    --brand-hover: #1D3FB8;
    --brand-light: #EEF2FF;
    --status-success: #15803D;
    --status-warning: #B45309;
    --status-error: #B91C1C;
  }

  html, body {
    font-family: 'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
    background-color: var(--bg-main);
    color: var(--text-primary);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  button:focus-visible,
  a:focus-visible,
  input:focus-visible,
  textarea:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: 2px;
  }
`;

function getInitials(name: string): string {
  const clean = (name || '').trim();
  if (!clean) return '멘';
  return clean.slice(0, 2);
}

// ============================================================================
// 4. 메인 애플리케이션
// ============================================================================

export default function App() {
  // ---- 핵심 상태 ----
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>('stu-1');
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [archiveEvents, setArchiveEvents] = useState<ArchiveEventItem[]>(
    INITIAL_ARCHIVE_EVENTS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [coffeeChats, setCoffeeChats] =
    useState<CoffeeChatRequest[]>(INITIAL_COFFEE_CHATS);
  const [pointTxs, setPointTxs] =
    useState<PointTransaction[]>(INITIAL_POINT_TXS);
  const [redemptions, setRedemptions] =
    useState<RewardRedemption[]>(INITIAL_REDEMPTIONS);

  // ---- 홈 & 검색 & 필터 상태 ----
  const [homeSearchQuery, setHomeSearchQuery] = useState('');
  const [homeSelectedCategory, setHomeSelectedCategory] =
    useState<string>('전체');

  // 답변함 / 답변 대기 게시판 상태
  const [boardSearch, setBoardSearch] = useState('');
  const [boardCategory, setBoardCategory] = useState<string>('전체');
  const [boardSort, setBoardSort] = useState<'latest' | 'popular' | 'helpful'>(
    'latest'
  );
  const [boardOnlyMine, setBoardOnlyMine] = useState(false);
  const [boardOnlyScrapped, setBoardOnlyScrapped] = useState(false);

  // 선배 찾기 상태
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorJobFilter, setMentorJobFilter] = useState<string>('전체');
  const [mentorAcceptingOnly, setMentorAcceptingOnly] = useState(false);

  // 아카이브 상태
  const [archiveTab, setArchiveTab] = useState<'mentoring' | 'lecture'>(
    'mentoring'
  );
  const [archiveSemester, setArchiveSemester] = useState<string>('전체');
  const [archiveJobFilter, setArchiveJobFilter] = useState<string>('전체');
  const [archiveSearch, setArchiveSearch] = useState('');
  const [selectedArchiveId, setSelectedArchiveId] = useState<string | null>(
    null
  );
  const [openArchiveQaIds, setOpenArchiveQaIds] = useState<
    Record<string, boolean>
  >({});
  const [archiveQaDrafts, setArchiveQaDrafts] = useState<
    Record<string, { question: string; tags: string }>
  >({});
  const [archiveCommentDrafts, setArchiveCommentDrafts] = useState<
    Record<string, string>
  >({});

  // 내 서재 탭 상태
  const [libraryTab, setLibraryTab] = useState<
    'scrapped_posts' | 'scrapped_archive' | 'my_questions' | 'my_coffee'
  >('scrapped_posts');

  // 알림함 필터
  const [notiFilter, setNotiFilter] = useState<'all' | 'unread'>('all');

  // 멘토 활동 대시보드 탭
  const [mentorDashTab, setMentorDashTab] = useState<
    'overview' | 'coffee_chat' | 'archive_submit' | 'rewards'
  >('overview');

  // 관리자 탭
  const [adminTab, setAdminTab] = useState<
    'users' | 'archive_review' | 'rewards' | 'content'
  >('users');
  // ---- 상세 모달 / 질문 작성 모달 / 프로필 설정 모달 / 커피챗 신청 모달 ----
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedMentorId, setSelectedMentorId] = useState<string | null>(null);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [, setReturnToQuestionAfterDetail] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [coffeeChatModalMentor, setCoffeeChatModalMentor] =
    useState<UserProfile | null>(null);

  // 질문 작성 폼
  const [qTitle, setQTitle] = useState('');
  const [qCategory, setQCategory] = useState(JOB_CATEGORIES[0]);
  const [qSummary, setQSummary] = useState('');
  const [qContent, setQContent] = useState('');
  const [qIsAnonymous, setQIsAnonymous] = useState(false);
  const [qTargetMentorId, setQTargetMentorId] = useState<string>('');
  const [qIsPreMentoring, setQIsPreMentoring] = useState(false);

  // ---- 5. AI 질문 도우미 상태 ----
  interface AiSuggestionResult {
    improvedTitle: string;
    improvedContent: string;
    recommendedFields: string[];
    isDemoMode: boolean;
  }

  interface SimilarQuestionMatch {
    id: string;
    sourceType: 'post' | 'archive';
    archiveEventId?: string;
    title: string;
    category: string;
    answerPreview: string;
    answerCount: number;
    helpfulCount: number;
    score: number;
  }

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestionResult | null>(
    null
  );
  const [aiVariantSeed, setAiVariantSeed] = useState(0);
  const [debouncedQueryText, setDebouncedQueryText] = useState('');

  // 유사 질문 검색용 Debounce (450ms)
  useEffect(() => {
    if (!questionModalOpen) return;
    const timer = setTimeout(() => {
      setDebouncedQueryText(`${qTitle} ${qContent}`.trim());
    }, 450);
    return () => clearTimeout(timer);
  }, [qTitle, qContent, questionModalOpen]);

  // 기존 답변함 및 아카이브에서 유사 질문 최대 3개 추출
  const similarQuestions = useMemo<SimilarQuestionMatch[]>(() => {
    const raw = debouncedQueryText.toLowerCase();
    if (raw.length < 4) return [];

    const stopWords = [
      '어떻게',
      '무엇인가요',
      '궁금합니다',
      '조언',
      '선배님',
      '질문',
      '있을까요',
      '어떤',
      '준비',
    ];
    const keywords = Array.from(
      new Set(
        raw
          .replace(/[?!.,()[\]"']/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 2 && !stopWords.includes(w))
      )
    );
    if (keywords.length === 0) return [];

    const matches: SimilarQuestionMatch[] = [];

    // 1) 답변 완료된 게시글 검색
    posts
      .filter((p) => p.type === 'answered_qna')
      .forEach((p) => {
        const targetText = `${p.title} ${p.summary} ${p.content} ${p.tags.join(
          ' '
        )}`.toLowerCase();
        let score = 0;
        keywords.forEach((kw) => {
          if (p.title.toLowerCase().includes(kw)) score += 3;
          else if (targetText.includes(kw)) score += 1;
        });
        if (p.tags.includes(qCategory)) score += 1;

        if (score >= 3) {
          matches.push({
            id: p.id,
            sourceType: 'post',
            title: p.title,
            category: p.tags[0] || '커리어',
            answerPreview:
              p.comments[0]?.content ||
              p.summary ||
              '선배 답변이 등록되어 있습니다.',
            answerCount: p.comments.length,
            helpfulCount: p.helpfulBy.length,
            score,
          });
        }
      });

    // 2) 아카이브 Q&A 검색
    archiveEvents
      .filter((ev) => ev.status === 'approved')
      .forEach((ev) => {
        ev.qaList.forEach((qa) => {
          const targetText = `${qa.question} ${qa.answer} ${
            ev.jobCategory
          } ${qa.tags.join(' ')}`.toLowerCase();
          let score = 0;
          keywords.forEach((kw) => {
            if (qa.question.toLowerCase().includes(kw)) score += 3;
            else if (targetText.includes(kw)) score += 1;
          });
          if (score >= 3) {
            matches.push({
              id: qa.id,
              sourceType: 'archive',
              archiveEventId: ev.id,
              title: qa.question,
              category: ev.jobCategory,
              answerPreview: qa.answer,
              answerCount: 1 + qa.comments.length,
              helpfulCount: qa.helpfulBy.length,
              score,
            });
          }
        });
      });

    return matches.sort((a, b) => b.score - a.score).slice(0, 3);
  }, [debouncedQueryText, posts, archiveEvents, qCategory]);

  // AI로 질문 다듬기 실행 (실제 서버 API 엔드포인트 연동 대비 + 시연용 규칙 기반 폴백)
  const handleRunAiRefine = async (nextSeed = aiVariantSeed) => {
    const combinedLen = `${qTitle.trim()} ${qContent.trim()}`.trim().length;
    if (combinedLen < 10) return;

    setAiLoading(true);
    setAiError(null);

    try {
      // 개인정보(이름, 학번 등)를 제외하고 질문 텍스트와 직무 카테고리만 전송하는 구조
      const apiEndpoint = (
        import.meta as unknown as { env?: Record<string, string> }
      )?.env?.VITE_AI_REFINE_ENDPOINT;

      if (apiEndpoint) {
        const res = await fetch(apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: qCategory,
            title: qTitle.trim(),
            content: qContent.trim(),
            variant: nextSeed,
          }),
        });
        if (!res.ok) throw new Error('AI 서버 응답 오류');
        const data = await res.json();
        setAiSuggestion({
          improvedTitle: data.improvedTitle,
          improvedContent: data.improvedContent,
          recommendedFields: data.recommendedFields || [],
          isDemoMode: false,
        });
        setAiLoading(false);
        return;
      }

      // API 미연동 환경: 시연용 규칙 기반 질문 구조화 가이드 생성 (임의 스펙 생성 금지)
      await new Promise((resolve) => setTimeout(resolve, 650));

      const rawTitle = qTitle.trim();
      const rawContent = qContent.trim();
      const baseText = rawContent || rawTitle;

      // 사용자가 입력하지 않은 정보는 절대 생성하지 않고, 원문 표현만 다듬어 구조화
      let refinedTitle = rawTitle;
      if (!refinedTitle) {
        refinedTitle =
          nextSeed % 2 === 0
            ? `${qCategory} 직무 준비 방향과 필수 역량에 대해 조언을 구하고 싶습니다`
            : `${qCategory} 분야 취업을 위해 어떤 경험부터 쌓아야 할까요?`;
      } else {
        const cleaned = refinedTitle.replace(/[.?!]+$/, '');
        refinedTitle =
          nextSeed % 2 === 0
            ? `${cleaned}, 어떤 기준과 역량부터 준비하면 좋을까요?`
            : `[${qCategory}] ${cleaned}에 대한 현직 선배님의 조언을 듣고 싶습니다`;
      }

      const normalizedBody = baseText
        .replace(/\s+/g, ' ')
        .replace(
          /어떻게 해야 하나요\??/g,
          '어떤 순서와 방식으로 준비하는 것이 효과적일지 고민하고 있습니다.'
        )
        .replace(/모르겠어요\.?/g, '방향 설정에 조언이 필요한 상황입니다.');

      const formattedBody =
        nextSeed % 2 === 0
          ? `안녕하세요. ${qCategory} 분야 진로를 고민하며 준비 중인 재학생입니다.\n\n[현재 고민 및 질문 내용]\n${normalizedBody}\n\n현직 선배님께서 보시기에 가장 우선순위를 두고 준비해야 할 역량이나 실무 관점의 조언을 들려주시면 큰 도움이 되겠습니다.`
          : `안녕하세요, ${qCategory} 직무 진출을 목표로 준비하고 있습니다.\n\n현재 "${normalizedBody}"라는 고민을 가지고 있습니다. 선배님께서 취업을 준비하실 때 중요하게 챙기셨던 경험이나 현실적인 준비 방향에 대해 조언 부탁드립니다.`;

      // 사용자가 본문에 언급하지 않은 항목만 '추가하면 좋은 정보'로 제안
      const suggestions: string[] = [];
      if (!/[1-4]학년|졸업|휴학|수료/.test(baseText)) {
        suggestions.push('현재 학년 및 졸업 예정 시기');
      }
      if (!/희망|목표|관심|직무|산업|기업/.test(baseText)) {
        suggestions.push('관심 직무 및 목표 산업군');
      }
      if (!/hsk|토익|오픽|어학|중국어|영어|자격증/i.test(baseText)) {
        suggestions.push('보유 어학 능력 및 직무 관련 자격증');
      }
      if (!/인턴|학회|동아리|교환학생|프로젝트|대외활동|경험/.test(baseText)) {
        suggestions.push('대학생활 주요 경험 (학회·인턴·교환학생 등)');
      }

      setAiSuggestion({
        improvedTitle: refinedTitle,
        improvedContent: formattedBody,
        recommendedFields: suggestions,
        isDemoMode: true,
      });
    } catch {
      setAiError(
        '질문 분석 중 일시적인 오류가 발생했습니다. 다시 시도해 주세요.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  // 게시글 댓글 & 대댓글 입력 상태
  const [newCommentText, setNewCommentText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyOpenMap, setReplyOpenMap] = useState<Record<string, boolean>>({});

  // 커피챗 신청 폼
  const [ccTopic, setCcTopic] = useState('');
  const [ccMessage, setCcMessage] = useState('');
  const [ccMode, setCcMode] = useState<'온라인' | '오프라인'>('온라인');
  const [ccSchedule, setCcSchedule] = useState('');

  // 아카이브 새 행사 등록 폼 (멘토 활동 대시보드 내)
  const [arcSubtype, setArcSubtype] = useState<'mentoring' | 'lecture'>(
    'mentoring'
  );
  const [arcSemester, setArcSemester] = useState(SEMESTER_LIST[0]);
  const [arcTeamName, setArcTeamName] = useState('');
  const [arcTitle, setArcTitle] = useState('');
  const [arcSummary, setArcSummary] = useState('');
  const [arcDate, setArcDate] = useState('2026.12.10');
  const [arcJob, setArcJob] = useState(JOB_CATEGORIES[0]);
  const [arcTakeaways, setArcTakeaways] = useState('');
  const [arcResourceTitle, setArcResourceTitle] = useState('');
  const [arcResourceUrl, setArcResourceUrl] = useState('');

  // 프로필 편집 폼
  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || users[0],
    [users, currentUserId]
  );

  const [profileDraft, setProfileDraft] = useState<UserProfile>(currentUser);

  useEffect(() => {
    setProfileDraft(currentUser);
  }, [currentUser, profileModalOpen]);

  // 토스트 메시지
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // ============================================================================
  // 5. 헬퍼 계산 (포인트, 랭킹, 알림, 필터링)
  // ============================================================================

  const getMentorPoints = (mentorId: string) => {
    const earned = pointTxs
      .filter((tx) => tx.mentorId === mentorId)
      .reduce((acc, tx) => acc + tx.delta, 0);
    const spent = redemptions
      .filter((r) => r.mentorId === mentorId && r.status !== '반려')
      .reduce((acc, r) => acc + r.cost, 0);
    return {
      totalEarned: earned,
      spent,
      available: Math.max(0, earned - spent),
    };
  };

  const mentorRankings = useMemo(() => {
    const mentors = users.filter((u) => u.role === '졸업생');
    return mentors
      .map((m) => {
        const answerCount = posts.reduce(
          (sum, p) =>
            sum + p.comments.filter((c) => c.authorId === m.id).length,
          0
        );
        const pts = getMentorPoints(m.id);
        return {
          mentor: m,
          answerCount,
          points: pts.totalEarned,
          availablePoints: pts.available,
        };
      })
      .sort((a, b) => b.points - a.points || b.answerCount - a.answerCount);
  }, [users, posts, pointTxs, redemptions]);

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.userId === currentUser.id),
    [notifications, currentUser.id]
  );

  const unreadNotiCount = useMemo(
    () => myNotifications.filter((n) => !n.isRead).length,
    [myNotifications]
  );

  const myQuestionsCount = useMemo(
    () => posts.filter((p) => p.authorId === currentUser.id).length,
    [posts, currentUser.id]
  );

  const newAnswersCount = useMemo(
    () =>
      posts.filter(
        (p) =>
          p.authorId === currentUser.id &&
          p.type === 'answered_qna' &&
          p.isNewAnswerForAuthor
      ).length,
    [posts, currentUser.id]
  );

  const scrappedTotalCount = useMemo(() => {
    const postScraps = posts.filter((p) =>
      p.scrappedBy.includes(currentUser.id)
    ).length;
    const archScraps = archiveEvents.filter((a) =>
      a.scrappedBy.includes(currentUser.id)
    ).length;
    return postScraps + archScraps;
  }, [posts, archiveEvents, currentUser.id]);

  const answeredPosts = useMemo(
    () => posts.filter((p) => p.type === 'answered_qna'),
    [posts]
  );

  const waitingPosts = useMemo(
    () => posts.filter((p) => p.type === 'waiting_question'),
    [posts]
  );

  const popularWeeklyPosts = useMemo(() => {
    return [...posts]
      .sort(
        (a, b) =>
          b.helpfulBy.length +
          b.curiousBy.length +
          b.comments.length * 2 -
          (a.helpfulBy.length + a.curiousBy.length + a.comments.length * 2)
      )
      .slice(0, 5);
  }, [posts]);

  const recommendedPosts = useMemo(() => {
    const targetJob = currentUser.targetJob;
    const list = targetJob
      ? answeredPosts.filter((p) => p.tags.includes(targetJob))
      : answeredPosts;
    return (list.length > 0 ? list : answeredPosts).slice(0, 4);
  }, [answeredPosts, currentUser.targetJob]);

  const addNotification = (
    userId: string,
    category: NotificationCategory,
    title: string,
    body: string,
    linkType: NotificationItem['linkType'],
    targetId?: string
  ) => {
    const newItem: NotificationItem = {
      id: `noti-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      category,
      title,
      body,
      createdAt: '방금 전',
      isRead: false,
      linkType,
      targetId,
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  // ============================================================================
  // 6. 액션 핸들러 (질문 등록, 댓글/답변, 공감/스크랩, 커피챗, 포인트, 아카이브)
  // ============================================================================

  const handleOpenQuestionModal = (presetMentor?: UserProfile) => {
    setQTitle('');
    setQCategory(
      presetMentor?.currentJob &&
        JOB_CATEGORIES.includes(presetMentor.currentJob)
        ? presetMentor.currentJob
        : currentUser.targetJob &&
          JOB_CATEGORIES.includes(currentUser.targetJob)
        ? currentUser.targetJob
        : JOB_CATEGORIES[0]
    );
    setQSummary('');
    setQContent('');
    setQIsAnonymous(false);
    setQTargetMentorId(presetMentor ? presetMentor.id : '');
    setQIsPreMentoring(false);
    setQuestionModalOpen(true);
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim() || !qContent.trim()) {
      showToast('질문 제목과 내용을 입력해 주세요.');
      return;
    }

    const targetMentor = users.find((u) => u.id === qTargetMentorId);
    const derivedSummary =
      qSummary.trim() ||
      qContent.trim().replace(/\n+/g, ' ').slice(0, 110) +
        (qContent.trim().length > 110 ? '...' : '');

    const newPost: PostItem = {
      id: `wait-${Date.now()}`,
      type: 'waiting_question',
      isAnonymous: qIsAnonymous,
      isPreMentoringQuestion: qIsPreMentoring,
      targetMentorId: targetMentor?.id,
      targetMentorName: targetMentor?.name,
      title: qTitle.trim(),
      summary: derivedSummary,
      content: qContent.trim(),
      authorId: currentUser.id,
      author: qIsAnonymous ? '익명' : currentUser.name,
      authorBadge: qIsAnonymous
        ? '익명'
        : `${currentUser.studentId} ${currentUser.role}`,
      companyOrMajor: qIsAnonymous
        ? '비공개'
        : currentUser.targetJob
        ? `${currentUser.targetJob} 희망${
            currentUser.targetCompany ? ` · ${currentUser.targetCompany}` : ''
          }`
        : `${currentUser.department} · ${currentUser.studentId}`,
      tags: [qCategory],
      curiousBy: [],
      helpfulBy: [],
      scrappedBy: [],
      createdAt: '방금 전',
      createdTimestamp: Date.now(),
      comments: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    setQuestionModalOpen(false);
    setActiveNav('waiting');
    showToast('질문이 등록되어 답변 대기 게시판에 올라갔습니다.');

    if (targetMentor) {
      addNotification(
        targetMentor.id,
        'answer',
        `${
          qIsAnonymous ? '익명 재학생' : currentUser.name
        }님이 지정 질문을 남겼습니다`,
        `"${newPost.title}"`,
        'post',
        newPost.id
      );
    }
  };

  const handleToggleCurious = (postId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const exists = p.curiousBy.includes(currentUser.id);
        return {
          ...p,
          curiousBy: exists
            ? p.curiousBy.filter((id) => id !== currentUser.id)
            : [...p.curiousBy, currentUser.id],
        };
      })
    );
  };

  const handleToggleHelpful = (postId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const exists = p.helpfulBy.includes(currentUser.id);
        return {
          ...p,
          helpfulBy: exists
            ? p.helpfulBy.filter((id) => id !== currentUser.id)
            : [...p.helpfulBy, currentUser.id],
        };
      })
    );
  };

  const handleToggleScrapPost = (postId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const exists = p.scrappedBy.includes(currentUser.id);
        showToast(
          exists ? '저장한 콘텐츠에서 해제했습니다.' : '내 서재에 저장했습니다.'
        );
        return {
          ...p,
          scrappedBy: exists
            ? p.scrappedBy.filter((id) => id !== currentUser.id)
            : [...p.scrappedBy, currentUser.id],
        };
      })
    );
  };

  const handleToggleScrapArchive = (
    archiveId: string,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    setArchiveEvents((prev) =>
      prev.map((a) => {
        if (a.id !== archiveId) return a;
        const exists = a.scrappedBy.includes(currentUser.id);
        showToast(
          exists
            ? '아카이브 저장을 해제했습니다.'
            : '아카이브를 내 서재에 저장했습니다.'
        );
        return {
          ...a,
          scrappedBy: exists
            ? a.scrappedBy.filter((id) => id !== currentUser.id)
            : [...a.scrappedBy, currentUser.id],
        };
      })
    );
  };

  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const targetPost = posts.find((p) => p.id === postId);
    if (!targetPost) return;

    const isMentorAnswer =
      currentUser.role === '졸업생' || currentUser.role === '관리자';

    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      authorId: currentUser.id,
      author: currentUser.name,
      authorBadge: `${currentUser.studentId} ${currentUser.role}`,
      authorRole: currentUser.role,
      companyInfo:
        currentUser.role === '졸업생'
          ? `${
              currentUser.showCompanyName !== false &&
              currentUser.currentCompany
                ? currentUser.currentCompany
                : '재직 중'
            }${currentUser.currentJob ? ` · ${currentUser.currentJob}` : ''}`
          : undefined,
      content: newCommentText.trim(),
      createdAt: '방금 전',
      helpfulBy: [],
      replies: [],
    };

    const shouldPromoteToAnswered =
      targetPost.type === 'waiting_question' && isMentorAnswer;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          type: shouldPromoteToAnswered ? 'answered_qna' : p.type,
          isNewAnswerForAuthor: shouldPromoteToAnswered
            ? true
            : p.isNewAnswerForAuthor,
          comments: [...p.comments, newComment],
        };
      })
    );

    if (shouldPromoteToAnswered && currentUser.role === '졸업생') {
      setPointTxs((prev) => [
        {
          id: `pt-${Date.now()}`,
          mentorId: currentUser.id,
          date: '2026.12.10',
          activityType: '질문 답변 등록',
          delta: POINT_POLICY.ANSWER,
          refId: postId,
        },
        ...prev,
      ]);
      showToast(
        `답변이 등록되고 답변함으로 이동했습니다. (+${POINT_POLICY.ANSWER}P 적립)`
      );
    } else {
      showToast('댓글이 등록되었습니다.');
    }

    if (targetPost.authorId !== currentUser.id) {
      addNotification(
        targetPost.authorId,
        'answer',
        `${currentUser.name}님이 "${targetPost.title}" 글에 답변·댓글을 남겼습니다`,
        newComment.content.slice(0, 80),
        'post',
        postId
      );
    }

    setNewCommentText('');
  };

  const handleToggleCommentHelpful = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => {
            if (c.id !== commentId) return c;
            const exists = c.helpfulBy.includes(currentUser.id);
            if (!exists) {
              const authorUser = users.find((u) => u.id === c.authorId);
              if (authorUser && authorUser.role === '졸업생') {
                setPointTxs((txs) => [
                  {
                    id: `pt-${Date.now()}-${Math.random()
                      .toString(36)
                      .slice(2, 5)}`,
                    mentorId: authorUser.id,
                    date: '2026.12.10',
                    activityType: '답변 도움이 됐어요 피드백',
                    delta: POINT_POLICY.HELPFUL,
                    refId: postId,
                  },
                  ...txs,
                ]);
              }
            }
            return {
              ...c,
              helpfulBy: exists
                ? c.helpfulBy.filter((id) => id !== currentUser.id)
                : [...c.helpfulBy, currentUser.id],
            };
          }),
        };
      })
    );
  };

  const handleAddReply = (
    postId: string,
    commentId: string,
    e: React.FormEvent
  ) => {
    e.preventDefault();
    const draft = (replyDrafts[commentId] || '').trim();
    if (!draft) return;

    const targetPost = posts.find((p) => p.id === postId);
    const parentComment = targetPost?.comments.find((c) => c.id === commentId);

    const newReply: ReplyItem = {
      id: `r-${Date.now()}`,
      authorId: currentUser.id,
      author: currentUser.name,
      authorBadge: `${currentUser.studentId} ${currentUser.role}`,
      content: draft,
      createdAt: '방금 전',
      likedBy: [],
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) =>
            c.id === commentId ? { ...c, replies: [...c.replies, newReply] } : c
          ),
        };
      })
    );

    if (
      parentComment &&
      parentComment.authorId !== currentUser.id &&
      currentUser.role === '재학생'
    ) {
      const mentorUser = users.find((u) => u.id === parentComment.authorId);
      if (mentorUser && mentorUser.role === '졸업생') {
        setPointTxs((txs) => [
          {
            id: `pt-${Date.now()}`,
            mentorId: mentorUser.id,
            date: '2026.12.10',
            activityType: '재학생 감사 답글 피드백',
            delta: POINT_POLICY.THANKS,
            refId: postId,
          },
          ...txs,
        ]);
      }
    }

    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
    showToast('답글이 등록되었습니다.');
  };

  const handleOpenCoffeeChatModal = (mentor: UserProfile) => {
    setCoffeeChatModalMentor(mentor);
    setCcTopic(`${mentor.currentJob || '커리어'} 진로 및 실무 상담`);
    setCcMessage('');
    setCcMode('온라인');
    setCcSchedule('');
  };

  const handleSubmitCoffeeChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coffeeChatModalMentor) return;
    if (!ccTopic.trim() || !ccMessage.trim()) {
      showToast('상담 주제와 신청 내용을 입력해 주세요.');
      return;
    }

    const newReq: CoffeeChatRequest = {
      id: `cc-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentBadge: `${currentUser.studentId} ${currentUser.role}`,
      mentorId: coffeeChatModalMentor.id,
      mentorName: coffeeChatModalMentor.name,
      mentorBadge: `${coffeeChatModalMentor.studentId} 졸업생`,
      topic: ccTopic.trim(),
      message: ccMessage.trim(),
      mode: ccMode,
      preferredSchedule: ccSchedule.trim() || '협의 후 결정',
      status: '신청 완료',
      createdAt: '방금 전',
    };

    setCoffeeChats((prev) => [newReq, ...prev]);
    addNotification(
      coffeeChatModalMentor.id,
      'coffee_chat',
      `${currentUser.name}(${currentUser.studentId})님이 커피챗을 신청했습니다`,
      `주제: ${newReq.topic}`,
      'coffee_chat'
    );
    setCoffeeChatModalMentor(null);
    showToast(`${coffeeChatModalMentor.name} 선배님께 커피챗을 신청했습니다.`);
  };

  const handleUpdateCoffeeChatStatus = (
    reqId: string,
    nextStatus: CoffeeChatStatus
  ) => {
    const target = coffeeChats.find((c) => c.id === reqId);
    setCoffeeChats((prev) =>
      prev.map((c) => (c.id === reqId ? { ...c, status: nextStatus } : c))
    );

    if (target) {
      addNotification(
        target.studentId,
        'coffee_chat',
        `${target.mentorName} 멘토님이 커피챗 상태를 "${nextStatus}"로 변경했습니다`,
        `주제: ${target.topic}`,
        'coffee_chat'
      );

      if (nextStatus === '완료') {
        setPointTxs((prev) => [
          {
            id: `pt-${Date.now()}`,
            mentorId: target.mentorId,
            date: '2026.12.10',
            activityType: '커피챗 완료',
            delta: POINT_POLICY.COFFEE_CHAT,
          },
          ...prev,
        ]);
        showToast(
          `커피챗이 완료되어 멘토 포인트 +${POINT_POLICY.COFFEE_CHAT}P가 적립되었습니다.`
        );
      } else {
        showToast(`커피챗 상태가 "${nextStatus}"으로 변경되었습니다.`);
      }
    }
  };

  const handleRedeemReward = (reward: (typeof REWARD_CATALOG)[number]) => {
    const pts = getMentorPoints(currentUser.id);
    if (pts.available < reward.cost) {
      showToast('보유 포인트가 부족합니다.');
      return;
    }

    const newRed: RewardRedemption = {
      id: `red-${Date.now()}`,
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      rewardTitle: reward.title,
      cost: reward.cost,
      status: '신청 완료',
      createdAt: '2026.12.10',
    };

    setRedemptions((prev) => [newRed, ...prev]);
    showToast(`${reward.title} 리워드 신청이 접수되었습니다.`);
  };

  const handleSubmitArchiveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arcTitle.trim() || !arcSummary.trim()) {
      showToast('행사명과 핵심 소개를 입력해 주세요.');
      return;
    }

    const takeaways = arcTakeaways
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const newEvent: ArchiveEventItem = {
      id: `arc-${Date.now()}`,
      subtype: arcSubtype,
      semester: arcSemester,
      teamName:
        arcSubtype === 'mentoring'
          ? arcTeamName.trim() || `${arcJob} 멘토링`
          : undefined,
      sessionNumber: archiveEvents.length + 1,
      title: arcTitle.trim(),
      summary: arcSummary.trim(),
      date: arcDate.trim() || '2026.12.10',
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      mentorBadge: `${currentUser.studentId} 졸업생`,
      mentorCompany: currentUser.currentCompany || '졸업생 멘토',
      jobCategory: arcJob,
      tags: [arcJob, arcSubtype === 'mentoring' ? '멘토링' : '특강'],
      status: 'pending',
      coverAccent: arcSubtype === 'mentoring' ? '#254EDB' : '#18181B',
      keyTakeaways:
        takeaways.length > 0
          ? takeaways
          : ['핵심 인사이트와 실무 조언이 정리된 아카이브 기록입니다.'],
      qaList: [],
      resources:
        arcResourceTitle.trim() && arcResourceUrl.trim()
          ? [
              {
                type: '참고자료',
                title: arcResourceTitle.trim(),
                url: arcResourceUrl.trim(),
              },
            ]
          : [],
      scrappedBy: [],
      createdTimestamp: Date.now(),
    };

    setArchiveEvents((prev) => [newEvent, ...prev]);
    setArcTitle('');
    setArcSummary('');
    setArcTeamName('');
    setArcTakeaways('');
    setArcResourceTitle('');
    setArcResourceUrl('');
    showToast('아카이브 자료가 등록되었으며 운영진 검수 대기 상태입니다.');
  };

  const handleAddArchiveQa = (eventId: string, e: React.FormEvent) => {
    e.preventDefault();
    const draft = archiveQaDrafts[eventId] || { question: '', tags: '' };
    if (!draft.question.trim()) return;

    const newQa: ArchiveQaItem = {
      id: `arc-qa-${Date.now()}`,
      question: draft.question.trim(),
      answer:
        '행사 현장에서 공유된 핵심 기준을 바탕으로 추가 질문이 등록되었습니다. 멘토 답변이 반영될 예정입니다.',
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      mentorBadge: `${currentUser.studentId} ${currentUser.role}`,
      mentorJob: currentUser.currentJob || currentUser.targetJob || '커리어',
      tags: draft.tags
        ? draft.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : ['추가Q&A'],
      helpfulBy: [],
      scrappedBy: [],
      comments: [],
    };

    setArchiveEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, qaList: [...ev.qaList, newQa] } : ev
      )
    );
    setOpenArchiveQaIds((prev) => ({ ...prev, [newQa.id]: true }));
    setArchiveQaDrafts((prev) => ({
      ...prev,
      [eventId]: { question: '', tags: '' },
    }));
    showToast('아카이브 Q&A가 추가되었습니다.');
  };

  const handleAddArchiveQaComment = (
    eventId: string,
    qaId: string,
    e: React.FormEvent
  ) => {
    e.preventDefault();
    const key = `${eventId}-${qaId}`;
    const text = (archiveCommentDrafts[key] || '').trim();
    if (!text) return;

    setArchiveEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          qaList: ev.qaList.map((qa) =>
            qa.id === qaId
              ? {
                  ...qa,
                  comments: [
                    ...qa.comments,
                    {
                      id: `aqc-${Date.now()}`,
                      author: currentUser.name,
                      authorBadge: `${currentUser.studentId} ${currentUser.role}`,
                      content: text,
                      createdAt: '방금 전',
                    },
                  ],
                }
              : qa
          ),
        };
      })
    );
    setArchiveCommentDrafts((prev) => ({ ...prev, [key]: '' }));
    showToast('Q&A 댓글이 등록되었습니다.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...profileDraft } : u))
    );
    setProfileModalOpen(false);
    showToast('프로필 및 설정이 저장되었습니다.');
  };

  const handleNavigateFromNotification = (noti: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === noti.id ? { ...n, isRead: true } : n))
    );
    if (noti.linkType === 'post' && noti.targetId) {
      setSelectedPostId(noti.targetId);
    } else if (noti.linkType === 'archive' && noti.targetId) {
      const targetEv = archiveEvents.find((a) => a.id === noti.targetId);
      if (targetEv) {
        setArchiveTab(targetEv.subtype);
      }
      setActiveNav('archive');
      setSelectedArchiveId(noti.targetId);
    } else if (noti.linkType === 'coffee_chat') {
      if (currentUser.role === '졸업생') {
        setActiveNav('mentor_dashboard');
        setMentorDashTab('coffee_chat');
      } else {
        setActiveNav('library');
        setLibraryTab('my_coffee');
      }
    } else if (noti.linkType === 'mentor_dashboard') {
      setActiveNav('mentor_dashboard');
      setMentorDashTab('overview');
    }
  };

  // ============================================================================
  // 7. 공통 UI 컴포넌트 (피드 아이템, 배지, 모달)
  // ============================================================================

  const renderPostFeedItem = (post: PostItem, index: number, total: number) => {
    const isCurious = post.curiousBy.includes(currentUser.id);
    const isHelpful = post.helpfulBy.includes(currentUser.id);
    const isScrapped = post.scrappedBy.includes(currentUser.id);
    const firstComment = post.comments[0];

    return (
      <article
        key={post.id}
        onClick={() => {
          setSelectedPostId(post.id);
          if (post.authorId === currentUser.id && post.isNewAnswerForAuthor) {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === post.id ? { ...p, isNewAnswerForAuthor: false } : p
              )
            );
          }
        }}
        className={`py-5 cursor-pointer transition-colors hover:bg-[#FAFAFA] px-2 -mx-2 rounded-lg ${
          index < total - 1 ? 'border-b border-[#E4E4E7]' : ''
        }`}
      >
        {/* 1. 직무 카테고리 및 답변 상태 */}
        <div className="flex flex-wrap items-center gap-2 text-[13px] mb-2">
          <span className="font-medium text-[#3F3F46]">
            {post.tags[0] || '커리어'}
          </span>
          <span className="text-[#D4D4D8]">·</span>
          {post.type === 'answered_qna' ? (
            <span className="font-medium text-[#15803D]">답변 완료</span>
          ) : (
            <span className="font-medium text-[#B45309]">답변 대기</span>
          )}
          {post.targetMentorName && (
            <>
              <span className="text-[#D4D4D8]">·</span>
              <span className="text-[#71717A]">
                {post.targetMentorName} 멘토 지정
              </span>
            </>
          )}
          {post.isNewAnswerForAuthor && post.authorId === currentUser.id && (
            <span className="ml-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#254EDB]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#254EDB]" />새 답변
            </span>
          )}
        </div>

        {/* 2. 질문 제목 */}
        <h3 className="text-[18px] font-semibold leading-[1.45] text-[#18181B] mb-1.5">
          {post.title}
        </h3>

        {/* 3. 본문 미리보기 */}
        <p className="text-[15px] leading-[1.6] text-[#3F3F46] line-clamp-2 mb-3">
          {post.summary || post.content}
        </p>

        {/* 답변 미리보기 (답변 완료 글일 경우 왼쪽 구분선으로 명확히 구분) */}
        {firstComment && (
          <div className="mb-3 pl-3.5 border-l-2 border-[#D4D4D8] py-1">
            <div className="flex items-center gap-1.5 text-[13px] mb-1">
              <span className="font-semibold text-[#18181B]">
                {firstComment.author}
              </span>
              <span className="text-[#71717A]">{firstComment.authorBadge}</span>
              {firstComment.companyInfo && (
                <span className="text-[#71717A]">
                  · {firstComment.companyInfo}
                </span>
              )}
            </div>
            <p className="text-[14px] leading-[1.55] text-[#3F3F46] line-clamp-2">
              {firstComment.content}
            </p>
          </div>
        )}

        {/* 4. 작성자 및 작성 시간 + 5. 공감, 답변 개수, 스크랩 */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#71717A]">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#3F3F46]">{post.author}</span>
            <span>·</span>
            <span>{post.authorBadge}</span>
            <span>·</span>
            <span>{post.createdAt}</span>
          </div>

          <div
            className="flex items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={(e) => handleToggleCurious(post.id, e)}
              className={`inline-flex items-center gap-1 text-[13px] transition-colors ${
                isCurious
                  ? 'text-[#254EDB] font-semibold'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>궁금해요 {post.curiousBy.length}</span>
            </button>

            <button
              type="button"
              onClick={(e) => handleToggleHelpful(post.id, e)}
              className={`inline-flex items-center gap-1 text-[13px] transition-colors ${
                isHelpful
                  ? 'text-[#254EDB] font-semibold'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>도움됨 {post.helpfulBy.length}</span>
            </button>

            <span className="inline-flex items-center gap-1 text-[13px] text-[#71717A]">
              <MessageSquareHeart className="w-3.5 h-3.5" />
              <span>답변 {post.comments.length}</span>
            </span>

            <button
              type="button"
              onClick={(e) => handleToggleScrapPost(post.id, e)}
              aria-label="스크랩"
              className={`inline-flex items-center gap-1 text-[13px] transition-colors ${
                isScrapped
                  ? 'text-[#254EDB] font-semibold'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isScrapped ? 'fill-[#254EDB]' : ''}`}
              />
              <span>{isScrapped ? '저장됨' : '저장'}</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  // ============================================================================
  // 8. 화면별 렌더링
  // ============================================================================

  const renderHome = () => {
    const q = homeSearchQuery.trim().toLowerCase();

    const filteredFeed = posts.filter((p) => {
      const matchesCat =
        homeSelectedCategory === '전체' ||
        p.tags.includes(homeSelectedCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      const inTitle = p.title.toLowerCase().includes(q);
      const inBody =
        p.content.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q);
      const inComment = p.comments.some((c) =>
        c.content.toLowerCase().includes(q)
      );
      const inAuthor = p.author.toLowerCase().includes(q);
      return inTitle || inBody || inComment || inAuthor;
    });

    const isSearchingOrFiltering =
      Boolean(q) || homeSelectedCategory !== '전체';
    const topThreeMentors = mentorRankings.slice(0, 3);
    const recommendedMentors = users
      .filter((u) => u.role === '졸업생')
      .slice(0, 4);
    const recentArchives = [...archiveEvents]
      .filter((a) => a.status === 'approved')
      .sort((a, b) => b.createdTimestamp - a.createdTimestamp)
      .slice(0, 3);

    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10">
        {/* 좌측 메인 컬럼 (8/12) */}
        <div className="xl:col-span-8 min-w-0">
          {/* 6-1. 상단 환영 영역: 배경색·테두리 없는 순백색 위 타이포그래피 중심 */}
          <section className="mb-6">
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.3] text-[#18181B]">
              {currentUser.name}님, 반가워요.
              <br />
              오늘은 어떤 커리어가 궁금한가요?
            </h1>
            <p className="mt-2 text-[13px] text-[#71717A]">
              {currentUser.department} · {currentUser.studentId} ·{' '}
              {currentUser.role}
              {currentUser.targetJob
                ? ` · 관심 직무: ${currentUser.targetJob}`
                : ''}
              {currentUser.currentJob
                ? ` · 현직: ${currentUser.currentJob}`
                : ''}
            </p>
          </section>

          {/* 6-2. 통합 검색창 */}
          <section className="mb-8">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                value={homeSearchQuery}
                onChange={(e) => setHomeSearchQuery(e.target.value)}
                placeholder="질문, 답변 내용, 직무 또는 멘토 이름을 검색해 보세요"
                className="w-full h-[46px] pl-10 pr-10 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[15px] text-[#18181B] placeholder:text-[#71717A] focus:border-[#254EDB] focus:outline-none transition-colors"
              />
              {homeSearchQuery && (
                <button
                  type="button"
                  onClick={() => setHomeSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-3 text-[#71717A] hover:text-[#18181B]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* 직무 빠른 필터 (텍스트 탭 형태) */}
            <div className="mt-3 flex items-center gap-4 overflow-x-auto pb-1 border-b border-[#E4E4E7] text-[13px]">
              {['전체', ...JOB_CATEGORIES].map((cat) => {
                const active = homeSelectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setHomeSelectedCategory(cat)}
                    className={`pb-2.5 whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? 'border-[#254EDB] text-[#18181B] font-semibold'
                        : 'border-transparent text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 6-3. 개인 활동 요약 영역: 큰 카드 없이 3개 지표를 얇은 세로 구분선으로 수평 배치 */}
          <section className="mb-9 pb-7 border-b border-[#E4E4E7]">
            <div className="grid grid-cols-3 divide-x divide-[#E4E4E7]">
              <button
                type="button"
                onClick={() => {
                  setActiveNav('library');
                  setLibraryTab('my_questions');
                }}
                className="pr-4 sm:pr-6 text-left group"
              >
                <div className="text-[13px] sm:text-[14px] text-[#71717A] group-hover:text-[#18181B] transition-colors">
                  내가 남긴 질문
                </div>
                <div className="mt-1 text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.2] text-[#18181B]">
                  {myQuestionsCount}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveNav('library');
                  setLibraryTab('my_questions');
                }}
                className="px-4 sm:px-6 text-left group"
              >
                <div className="text-[13px] sm:text-[14px] text-[#71717A] group-hover:text-[#18181B] transition-colors">
                  새로 도착한 답변
                </div>
                <div
                  className={`mt-1 text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.2] ${
                    newAnswersCount > 0 ? 'text-[#254EDB]' : 'text-[#18181B]'
                  }`}
                >
                  {newAnswersCount}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveNav('library');
                  setLibraryTab('scrapped_posts');
                }}
                className="pl-4 sm:pl-6 text-left group"
              >
                <div className="text-[13px] sm:text-[14px] text-[#71717A] group-hover:text-[#18181B] transition-colors">
                  저장한 콘텐츠
                </div>
                <div className="mt-1 text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.2] text-[#18181B]">
                  {scrappedTotalCount}
                </div>
              </button>
            </div>
          </section>

          {isSearchingOrFiltering ? (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#18181B]">
                  검색 및 필터 결과 ({filteredFeed.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setHomeSearchQuery('');
                    setHomeSelectedCategory('전체');
                  }}
                  className="text-[13px] text-[#71717A] hover:text-[#18181B]"
                >
                  초기화
                </button>
              </div>
              {filteredFeed.length === 0 ? (
                <div className="py-12 text-center border-b border-[#E4E4E7]">
                  <p className="text-[15px] text-[#71717A]">
                    조건에 맞는 질문이나 답변이 없습니다.
                  </p>
                </div>
              ) : (
                <div>
                  {filteredFeed.map((post, idx) =>
                    renderPostFeedItem(post, idx, filteredFeed.length)
                  )}
                </div>
              )}
            </section>
          ) : (
            <>
              {/* 6-4. 이번 주 인기 질문 */}
              <section className="mb-10">
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#18181B]">
                    이번 주 인기 질문
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav('answered')}
                    className="text-[13px] font-medium text-[#71717A] hover:text-[#254EDB] transition-colors"
                  >
                    전체 보기
                  </button>
                </div>
                <div>
                  {popularWeeklyPosts.map((post, idx) =>
                    renderPostFeedItem(post, idx, popularWeeklyPosts.length)
                  )}
                </div>
              </section>

              {/* 6-5. 맞춤 추천 콘텐츠 */}
              <section>
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#18181B]">
                    {currentUser.name}님을 위한 추천 답변
                  </h2>
                  {currentUser.targetJob && (
                    <span className="text-[13px] text-[#71717A]">
                      {currentUser.targetJob} 기준
                    </span>
                  )}
                </div>
                <div>
                  {recommendedPosts.map((post, idx) =>
                    renderPostFeedItem(post, idx, recommendedPosts.length)
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* 6-6. 우측 사이드 영역 (4/12): 간결한 리스트 중심 */}
        <aside className="xl:col-span-4 space-y-8 xl:border-l xl:border-[#E4E4E7] xl:pl-8">
          {/* 명예 멘토 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-[#18181B]">
                명예 멘토
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('mentors')}
                className="text-[13px] text-[#71717A] hover:text-[#18181B]"
              >
                선배 보기
              </button>
            </div>
            <ul className="divide-y divide-[#E4E4E7]">
              {topThreeMentors.map((item, idx) => (
                <li
                  key={item.mentor.id}
                  onClick={() => setSelectedMentorId(item.mentor.id)}
                  className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAFAFA] px-1.5 -mx-1.5 rounded-[6px] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-4 text-[14px] font-bold text-[#18181B] shrink-0">
                      {idx + 1}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[13px] font-semibold text-[#3F3F46] shrink-0">
                      {getInitials(item.mentor.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[14px] font-semibold text-[#18181B] truncate">
                          {item.mentor.name}
                        </span>
                        {item.mentor.isVerifiedMentor && (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#254EDB] shrink-0" />
                        )}
                      </div>
                      <p className="text-[12px] text-[#71717A] truncate">
                        {item.mentor.currentJob}
                      </p>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold text-[#254EDB] shrink-0">
                    {item.points}P
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 추천 선배 */}
          <div className="pt-6 border-t border-[#E4E4E7]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-[#18181B]">
                추천 선배
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('mentors')}
                className="text-[13px] text-[#71717A] hover:text-[#18181B]"
              >
                전체 선배
              </button>
            </div>
            <ul className="divide-y divide-[#E4E4E7]">
              {recommendedMentors.map((mentor) => (
                <li
                  key={mentor.id}
                  onClick={() => setSelectedMentorId(mentor.id)}
                  className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAFAFA] px-1.5 -mx-1.5 rounded-[6px] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[13px] font-semibold text-[#3F3F46] shrink-0">
                      {getInitials(mentor.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-[14px] font-medium text-[#18181B] truncate">
                          {mentor.name}
                        </span>
                        {mentor.isVerifiedMentor && (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#254EDB] shrink-0" />
                        )}
                      </div>
                      <p className="text-[12px] text-[#71717A] truncate">
                        {mentor.showCompanyName !== false &&
                        mentor.currentCompany
                          ? `${mentor.currentCompany} · `
                          : ''}
                        {mentor.currentJob}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#71717A] shrink-0" />
                </li>
              ))}
            </ul>
          </div>

          {/* 최근 아카이브 */}
          <div className="pt-6 border-t border-[#E4E4E7]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-[#18181B]">
                최근 아카이브
              </h2>
              <button
                type="button"
                onClick={() => setActiveNav('archive')}
                className="text-[13px] text-[#71717A] hover:text-[#18181B]"
              >
                라이브러리
              </button>
            </div>
            <ul className="divide-y divide-[#E4E4E7]">
              {recentArchives.map((arc) => (
                <li
                  key={arc.id}
                  onClick={() => {
                    setArchiveTab(arc.subtype);
                    setActiveNav('archive');
                    setSelectedArchiveId(arc.id);
                  }}
                  className="py-3 cursor-pointer hover:bg-[#FAFAFA] px-1.5 -mx-1.5 rounded-[6px] transition-colors"
                >
                  <div className="text-[12px] text-[#71717A] mb-0.5">
                    {arc.semester} · {arc.jobCategory}
                  </div>
                  <p className="text-[14px] font-semibold text-[#18181B] leading-[1.45] line-clamp-2">
                    {arc.title}
                  </p>
                  <p className="text-[12px] text-[#71717A] mt-1">
                    {arc.mentorName} · {arc.date}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    );
  };

  // 8. 답변함 및 답변 대기 페이지
  const renderBoardPage = (mode: 'answered' | 'waiting') => {
    const baseList = mode === 'answered' ? answeredPosts : waitingPosts;
    const pageTitle = mode === 'answered' ? '답변함' : '답변 대기';
    const pageDesc =
      mode === 'answered'
        ? '졸업생 멘토의 실무 답변이 등록된 커리어 Q&A 피드입니다.'
        : '아직 답변이 달리지 않은 질문들입니다. 궁금한 질문에 공감하거나 직접 답변해 보세요.';

    const filtered = baseList
      .filter((p) => {
        if (boardCategory !== '전체' && !p.tags.includes(boardCategory)) {
          return false;
        }
        if (boardOnlyMine && p.authorId !== currentUser.id) {
          return false;
        }
        if (boardOnlyScrapped && !p.scrappedBy.includes(currentUser.id)) {
          return false;
        }
        const q = boardSearch.trim().toLowerCase();
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (boardSort === 'popular') {
          return (
            b.curiousBy.length +
            b.helpfulBy.length -
            (a.curiousBy.length + a.helpfulBy.length)
          );
        }
        if (boardSort === 'helpful') {
          return b.helpfulBy.length - a.helpfulBy.length;
        }
        return b.createdTimestamp - a.createdTimestamp;
      });

    return (
      <div className="max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
              {pageTitle}
            </h1>
            <p className="mt-1 text-[15px] text-[#3F3F46]">{pageDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenQuestionModal()}
            className="h-10 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>질문하기</span>
          </button>
        </div>

        {/* 검색 & 정렬 바 */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              placeholder={`${pageTitle} 내 키워드 검색`}
              className="w-full h-[42px] pl-10 pr-4 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] text-[#18181B] placeholder:text-[#71717A] focus:border-[#254EDB] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={boardSort}
              onChange={(e) =>
                setBoardSort(e.target.value as 'latest' | 'popular' | 'helpful')
              }
              aria-label="정렬 기준"
              className="h-[42px] px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] font-medium text-[#18181B] focus:border-[#254EDB] focus:outline-none"
            >
              <option value="latest">최신순</option>
              <option value="popular">공감·궁금순</option>
              <option value="helpful">도움됨순</option>
            </select>

            <button
              type="button"
              onClick={() => setBoardOnlyMine((prev) => !prev)}
              className={`h-[42px] px-3 rounded-[8px] border text-[13px] font-medium transition-colors ${
                boardOnlyMine
                  ? 'border-[#254EDB] text-[#254EDB] bg-[#EEF2FF]'
                  : 'border-[#D4D4D8] text-[#3F3F46] bg-[#FFFFFF] hover:bg-[#FAFAFA]'
              }`}
            >
              내 질문만
            </button>

            <button
              type="button"
              onClick={() => setBoardOnlyScrapped((prev) => !prev)}
              className={`h-[42px] px-3 rounded-[8px] border text-[13px] font-medium transition-colors ${
                boardOnlyScrapped
                  ? 'border-[#254EDB] text-[#254EDB] bg-[#EEF2FF]'
                  : 'border-[#D4D4D8] text-[#3F3F46] bg-[#FFFFFF] hover:bg-[#FAFAFA]'
              }`}
            >
              저장됨
            </button>
          </div>
        </div>

        {/* 상단 직무 탭 (알약 버튼 남용 대신 밑줄 강조 텍스트 탭) */}
        <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E4E4E7] mb-4 text-[14px]">
          {['전체', ...JOB_CATEGORIES].map((cat) => {
            const active = boardCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setBoardCategory(cat)}
                className={`pb-3 whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'border-[#254EDB] text-[#254EDB] font-semibold'
                    : 'border-transparent text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center border-b border-[#E4E4E7]">
            <p className="text-[15px] text-[#71717A]">
              조건에 맞는 게시글이 없습니다.
            </p>
          </div>
        ) : (
          <div>
            {filtered.map((post, idx) =>
              renderPostFeedItem(post, idx, filtered.length)
            )}
          </div>
        )}
      </div>
    );
  };

  // 9. 선배 찾기 페이지
  const renderMentorsPage = () => {
    const mentors = users.filter((u) => u.role === '졸업생');
    const filtered = mentors.filter((m) => {
      if (mentorJobFilter !== '전체' && m.currentJob !== mentorJobFilter) {
        return false;
      }
      if (
        mentorAcceptingOnly &&
        !m.acceptingQuestions &&
        !m.acceptingCoffeeChat
      ) {
        return false;
      }
      const q = mentorSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.currentJob || '').toLowerCase().includes(q) ||
        (m.currentCompany || '').toLowerCase().includes(q) ||
        (m.mentoringTopics || '').toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q)
      );
    });

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
            선배 찾기
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            현업에서 활동 중인 졸업생 멘토 프로필을 확인하고 질문하거나 커피챗을
            신청해 보세요.
          </p>
        </div>

        {/* 검색 및 필터 */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={mentorSearch}
              onChange={(e) => setMentorSearch(e.target.value)}
              placeholder="선배 이름, 직무, 기업 또는 멘토링 키워드 검색"
              className="w-full h-[42px] pl-10 pr-4 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] text-[#18181B] placeholder:text-[#71717A] focus:border-[#254EDB] focus:outline-none"
            />
          </div>
          <select
            value={mentorJobFilter}
            onChange={(e) => setMentorJobFilter(e.target.value)}
            aria-label="직무 필터"
            className="h-[42px] px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] font-medium text-[#18181B] focus:border-[#254EDB] focus:outline-none"
          >
            <option value="전체">전체 직무</option>
            {JOB_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setMentorAcceptingOnly((prev) => !prev)}
            className={`h-[42px] px-3.5 rounded-[8px] border text-[13px] font-medium transition-colors ${
              mentorAcceptingOnly
                ? 'border-[#254EDB] text-[#254EDB] bg-[#EEF2FF]'
                : 'border-[#D4D4D8] text-[#3F3F46] bg-[#FFFFFF] hover:bg-[#FAFAFA]'
            }`}
          >
            상담 가능 멘토만
          </button>
        </div>

        {/* 3열 / 2열 프로필 그리드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((mentor) => {
            const answerCount = posts.reduce(
              (sum, p) =>
                sum + p.comments.filter((c) => c.authorId === mentor.id).length,
              0
            );
            const pts = getMentorPoints(mentor.id);

            return (
              <div
                key={mentor.id}
                className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[10px] p-5 flex flex-col justify-between"
              >
                <div>
                  {/* 상단 아바타 + 이름 + 인증 아이콘 */}
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[15px] font-bold text-[#18181B] shrink-0">
                      {getInitials(mentor.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-[18px] font-bold text-[#18181B] truncate">
                          {mentor.name}
                        </h2>
                        {mentor.isVerifiedMentor && (
                          <ShieldCheck
                            className="w-4 h-4 text-[#254EDB] shrink-0"
                            aria-label="인증 멘토"
                          />
                        )}
                      </div>
                      <p className="text-[13px] text-[#71717A] truncate">
                        {mentor.studentId} · {mentor.department}
                      </p>
                    </div>
                  </div>

                  {/* 현재 기업 및 직무 */}
                  <div className="text-[14px] font-semibold text-[#18181B] mb-2">
                    {mentor.showCompanyName !== false && mentor.currentCompany
                      ? `${mentor.currentCompany} · `
                      : ''}
                    {mentor.currentJob}
                  </div>

                  {/* 자기소개 */}
                  <p className="text-[14px] leading-[1.6] text-[#3F3F46] line-clamp-3 mb-4">
                    {mentor.bio}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#E4E4E7]">
                  {/* 활동 수치 (간결한 텍스트) */}
                  <div className="flex items-center justify-between text-[13px] text-[#71717A] mb-3.5">
                    <span>답변 {answerCount}건</span>
                    <span>포인트 {pts.totalEarned}P</span>
                    <span>
                      {mentor.acceptingCoffeeChat ? '커피챗 가능' : '질문 중심'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedMentorId(mentor.id)}
                      className="flex-1 h-9 px-3 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[#18181B] text-[13px] font-semibold transition-colors"
                    >
                      프로필 보기
                    </button>
                    {currentUser.role === '재학생' && (
                      <button
                        type="button"
                        onClick={() => handleOpenQuestionModal(mentor)}
                        className="h-9 px-3 rounded-[6px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold transition-colors"
                      >
                        질문하기
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 10. 아카이브 페이지
  const renderArchivePage = () => {
    const selectedEvent = selectedArchiveId
      ? archiveEvents.find((a) => a.id === selectedArchiveId) || null
      : null;

    if (selectedEvent) {
      return (
        <article className="max-w-3xl">
          <button
            type="button"
            onClick={() => setSelectedArchiveId(null)}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#71717A] hover:text-[#18181B] mb-6"
          >
            <span>← 아카이브 목록으로 돌아가기</span>
          </button>

          <div className="text-[13px] text-[#71717A] mb-2">
            {selectedEvent.semester} ·{' '}
            {selectedEvent.subtype === 'mentoring'
              ? selectedEvent.teamName || '학과 멘토링'
              : '동문·직무 특강'}{' '}
            · {selectedEvent.jobCategory}
          </div>

          <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] leading-[1.35] text-[#18181B] mb-3">
            {selectedEvent.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#E4E4E7] text-[13px] text-[#71717A]">
            <div>
              <span className="font-semibold text-[#18181B]">
                {selectedEvent.mentorName}
              </span>{' '}
              ({selectedEvent.mentorBadge} · {selectedEvent.mentorCompany}) ·{' '}
              {selectedEvent.date}
            </div>
            <button
              type="button"
              onClick={() => handleToggleScrapArchive(selectedEvent.id)}
              className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${
                selectedEvent.scrappedBy.includes(currentUser.id)
                  ? 'text-[#254EDB]'
                  : 'text-[#3F3F46] hover:text-[#18181B]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${
                  selectedEvent.scrappedBy.includes(currentUser.id)
                    ? 'fill-[#254EDB]'
                    : ''
                }`}
              />
              <span>
                {selectedEvent.scrappedBy.includes(currentUser.id)
                  ? '저장됨'
                  : '저장하기'}
              </span>
            </button>
          </div>

          {/* 행사 핵심 요약 */}
          <section className="mb-8">
            <p className="text-[16px] leading-[1.7] text-[#3F3F46] mb-5">
              {selectedEvent.summary}
            </p>
            <div className="bg-[#FAFAFA] border border-[#E4E4E7] rounded-[8px] p-5">
              <h2 className="text-[16px] font-bold text-[#18181B] mb-2.5">
                행사 핵심 요약
              </h2>
              <ul className="space-y-2 list-disc pl-5 text-[15px] leading-[1.65] text-[#3F3F46]">
                {selectedEvent.keyTakeaways.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Q&A 리스트 (아코디언 내부 불필요한 카드 중첩 제거) */}
          <section className="mb-9">
            <h2 className="text-[20px] font-bold text-[#18181B] mb-4">
              현장 Q&A ({selectedEvent.qaList.length})
            </h2>

            {selectedEvent.qaList.length === 0 ? (
              <p className="text-[15px] text-[#71717A] py-4 border-b border-[#E4E4E7]">
                등록된 Q&A가 아직 없습니다.
              </p>
            ) : (
              <div className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7]">
                {selectedEvent.qaList.map((qa) => {
                  const isOpen = !!openArchiveQaIds[qa.id];
                  const commentKey = `${selectedEvent.id}-${qa.id}`;
                  return (
                    <div key={qa.id} className="py-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenArchiveQaIds((prev) => ({
                            ...prev,
                            [qa.id]: !prev[qa.id],
                          }))
                        }
                        className="w-full flex items-start justify-between gap-3 text-left"
                      >
                        <span className="text-[16px] font-semibold text-[#18181B] leading-[1.5]">
                          Q. {qa.question}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#71717A] shrink-0 mt-1" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#71717A] shrink-0 mt-1" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="mt-3 pl-3.5 border-l-2 border-[#D4D4D8]">
                          <div className="text-[13px] text-[#71717A] mb-1">
                            <span className="font-semibold text-[#18181B]">
                              {qa.mentorName}
                            </span>{' '}
                            · {qa.mentorBadge} · {qa.mentorJob}
                          </div>
                          <p className="text-[15px] leading-[1.65] text-[#3F3F46]">
                            {qa.answer}
                          </p>

                          {/* Q&A 댓글 */}
                          <div className="mt-4 pt-3 border-t border-[#E4E4E7] space-y-2.5">
                            {qa.comments.map((c) => (
                              <div key={c.id} className="text-[13px]">
                                <span className="font-semibold text-[#18181B]">
                                  {c.author}
                                </span>{' '}
                                <span className="text-[#71717A]">
                                  · {c.createdAt}
                                </span>
                                <p className="text-[14px] text-[#3F3F46] mt-0.5">
                                  {c.content}
                                </p>
                              </div>
                            ))}
                            <form
                              onSubmit={(e) =>
                                handleAddArchiveQaComment(
                                  selectedEvent.id,
                                  qa.id,
                                  e
                                )
                              }
                              className="flex gap-2 pt-1"
                            >
                              <input
                                type="text"
                                value={archiveCommentDrafts[commentKey] || ''}
                                onChange={(e) =>
                                  setArchiveCommentDrafts((prev) => ({
                                    ...prev,
                                    [commentKey]: e.target.value,
                                  }))
                                }
                                placeholder="추가 메모나 댓글을 남겨보세요"
                                className="flex-1 h-9 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[6px] text-[13px] text-[#18181B] focus:border-[#254EDB] focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="h-9 px-3 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[13px] font-medium text-[#18181B]"
                              >
                                등록
                              </button>
                            </form>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 새 Q&A 추가 폼 */}
            <form
              onSubmit={(e) => handleAddArchiveQa(selectedEvent.id, e)}
              className="mt-5 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={archiveQaDrafts[selectedEvent.id]?.question || ''}
                onChange={(e) =>
                  setArchiveQaDrafts((prev) => ({
                    ...prev,
                    [selectedEvent.id]: {
                      ...(prev[selectedEvent.id] || { tags: '' }),
                      question: e.target.value,
                    },
                  }))
                }
                placeholder="이 행사에 대해 추가로 궁금한 질문을 남겨보세요"
                className="flex-1 h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] text-[#18181B] focus:border-[#254EDB] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold shrink-0"
              >
                질문 추가
              </button>
            </form>
          </section>

          {/* 참고 자료 */}
          {selectedEvent.resources.length > 0 && (
            <section>
              <h2 className="text-[18px] font-bold text-[#18181B] mb-3">
                참고 자료
              </h2>
              <ul className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7]">
                {selectedEvent.resources.map((res, idx) => (
                  <li
                    key={idx}
                    className="py-3 flex items-center justify-between gap-3 text-[14px]"
                  >
                    <div>
                      <span className="text-[#71717A] mr-2">[{res.type}]</span>
                      <span className="font-medium text-[#18181B]">
                        {res.title}
                      </span>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#254EDB] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>열기</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      );
    }

    const filteredEvents = archiveEvents.filter((ev) => {
      if (
        ev.status !== 'approved' &&
        currentUser.role !== '관리자' &&
        ev.mentorId !== currentUser.id
      ) {
        return false;
      }
      if (ev.subtype !== archiveTab) return false;
      if (archiveSemester !== '전체' && ev.semester !== archiveSemester) {
        return false;
      }
      if (archiveJobFilter !== '전체' && ev.jobCategory !== archiveJobFilter) {
        return false;
      }
      const q = archiveSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.mentorName.toLowerCase().includes(q)
      );
    });

    return (
      <div>
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
            아카이브
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            학과 멘토링과 동문·직무 특강에서 축적된 커리어 기록과 Q&A
            라이브러리입니다.
          </p>
        </div>

        {/* 텍스트 탭 + 하단 활성화 표시 */}
        <div className="flex items-center gap-6 border-b border-[#E4E4E7] mb-5 text-[15px]">
          <button
            type="button"
            onClick={() => setArchiveTab('mentoring')}
            className={`pb-3 border-b-2 transition-colors ${
              archiveTab === 'mentoring'
                ? 'border-[#254EDB] text-[#18181B] font-semibold'
                : 'border-transparent text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            학과 멘토링
          </button>
          <button
            type="button"
            onClick={() => setArchiveTab('lecture')}
            className={`pb-3 border-b-2 transition-colors ${
              archiveTab === 'lecture'
                ? 'border-[#254EDB] text-[#18181B] font-semibold'
                : 'border-transparent text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            동문·직무 특강
          </button>
        </div>

        {/* 필터 바 */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={archiveSearch}
              onChange={(e) => setArchiveSearch(e.target.value)}
              placeholder="행사명, 핵심 내용 또는 멘토 검색"
              className="w-full h-[42px] pl-10 pr-4 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] text-[#18181B] focus:border-[#254EDB] focus:outline-none"
            />
          </div>
          <select
            value={archiveSemester}
            onChange={(e) => setArchiveSemester(e.target.value)}
            aria-label="학기 선택"
            className="h-[42px] px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] font-medium text-[#18181B]"
          >
            <option value="전체">전체 학기</option>
            {SEMESTER_LIST.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
          <select
            value={archiveJobFilter}
            onChange={(e) => setArchiveJobFilter(e.target.value)}
            aria-label="직무 선택"
            className="h-[42px] px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] font-medium text-[#18181B]"
          >
            <option value="전체">전체 직무</option>
            {JOB_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* 행사 컬렉션 카드: 행사명과 핵심 소개를 가장 크게, Q&A 개수·학기·날짜·멘토는 보조 정보로 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredEvents.map((ev) => {
            const isScrapped = ev.scrappedBy.includes(currentUser.id);
            return (
              <div
                key={ev.id}
                onClick={() => setSelectedArchiveId(ev.id)}
                className="bg-[#FFFFFF] border border-[#E4E4E7] hover:border-[#D4D4D8] rounded-[10px] p-5 cursor-pointer flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#71717A] mb-2">
                    <span>
                      {ev.semester} · {ev.date} · {ev.jobCategory}
                    </span>
                    {ev.status === 'pending' && (
                      <span className="text-[#B45309] font-medium">
                        검수 대기
                      </span>
                    )}
                  </div>

                  <h2 className="text-[19px] font-bold leading-[1.4] text-[#18181B] mb-2">
                    {ev.title}
                  </h2>

                  <p className="text-[15px] leading-[1.6] text-[#3F3F46] line-clamp-3 mb-4">
                    {ev.summary}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#E4E4E7] flex items-center justify-between text-[13px] text-[#71717A]">
                  <div>
                    <span className="font-medium text-[#3F3F46]">
                      {ev.mentorName}
                    </span>{' '}
                    · Q&A {ev.qaList.length}개
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleToggleScrapArchive(ev.id, e)}
                    className={`inline-flex items-center gap-1 ${
                      isScrapped
                        ? 'text-[#254EDB] font-semibold'
                        : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        isScrapped ? 'fill-[#254EDB]' : ''
                      }`}
                    />
                    <span>{isScrapped ? '저장됨' : '저장'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 내 서재 페이지
  const renderLibraryPage = () => {
    const scrappedPosts = posts.filter((p) =>
      p.scrappedBy.includes(currentUser.id)
    );
    const scrappedArchives = archiveEvents.filter((a) =>
      a.scrappedBy.includes(currentUser.id)
    );
    const myQuestions = posts.filter((p) => p.authorId === currentUser.id);
    const myCoffeeChats = coffeeChats.filter(
      (c) => c.studentId === currentUser.id || c.mentorId === currentUser.id
    );

    return (
      <div className="max-w-4xl">
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
            내 서재
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            저장한 Q&A와 아카이브, 작성한 질문 및 커피챗 신청 내역을 한곳에서
            확인합니다.
          </p>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E4E4E7] mb-5 text-[14px]">
          {[
            {
              id: 'scrapped_posts',
              label: `저장한 질문 (${scrappedPosts.length})`,
            },
            {
              id: 'scrapped_archive',
              label: `저장한 아카이브 (${scrappedArchives.length})`,
            },
            {
              id: 'my_questions',
              label: `내 질문 (${myQuestions.length})`,
            },
            {
              id: 'my_coffee',
              label: `커피챗 내역 (${myCoffeeChats.length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLibraryTab(tab.id as typeof libraryTab)}
              className={`pb-3 whitespace-nowrap border-b-2 transition-colors ${
                libraryTab === tab.id
                  ? 'border-[#254EDB] text-[#18181B] font-semibold'
                  : 'border-transparent text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {libraryTab === 'scrapped_posts' && (
          <div>
            {scrappedPosts.length === 0 ? (
              <p className="py-12 text-center text-[15px] text-[#71717A]">
                저장한 질문이 없습니다.
              </p>
            ) : (
              scrappedPosts.map((p, idx) =>
                renderPostFeedItem(p, idx, scrappedPosts.length)
              )
            )}
          </div>
        )}

        {libraryTab === 'scrapped_archive' && (
          <div className="divide-y divide-[#E4E4E7]">
            {scrappedArchives.length === 0 ? (
              <p className="py-12 text-center text-[15px] text-[#71717A]">
                저장한 아카이브가 없습니다.
              </p>
            ) : (
              scrappedArchives.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => {
                    setArchiveTab(ev.subtype);
                    setActiveNav('archive');
                    setSelectedArchiveId(ev.id);
                  }}
                  className="py-4 cursor-pointer hover:bg-[#FAFAFA] px-2 -mx-2 rounded-[8px]"
                >
                  <div className="text-[12px] text-[#71717A]">
                    {ev.semester} · {ev.jobCategory} · {ev.mentorName}
                  </div>
                  <h3 className="text-[17px] font-semibold text-[#18181B] mt-1">
                    {ev.title}
                  </h3>
                  <p className="text-[14px] text-[#3F3F46] mt-1 line-clamp-2">
                    {ev.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {libraryTab === 'my_questions' && (
          <div>
            {myQuestions.length === 0 ? (
              <p className="py-12 text-center text-[15px] text-[#71717A]">
                작성한 질문이 없습니다.
              </p>
            ) : (
              myQuestions.map((p, idx) =>
                renderPostFeedItem(p, idx, myQuestions.length)
              )
            )}
          </div>
        )}

        {libraryTab === 'my_coffee' && (
          <div className="divide-y divide-[#E4E4E7]">
            {myCoffeeChats.length === 0 ? (
              <p className="py-12 text-center text-[15px] text-[#71717A]">
                커피챗 내역이 없습니다.
              </p>
            ) : (
              myCoffeeChats.map((cc) => (
                <div key={cc.id} className="py-4">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-semibold text-[#18181B]">
                      {cc.studentName} → {cc.mentorName} 멘토 ({cc.mode})
                    </span>
                    <span className="font-medium text-[#254EDB]">
                      {cc.status}
                    </span>
                  </div>
                  <div className="text-[15px] font-semibold text-[#18181B] mt-1">
                    {cc.topic}
                  </div>
                  <p className="text-[14px] text-[#3F3F46] mt-1">
                    {cc.message}
                  </p>
                  <div className="text-[12px] text-[#71717A] mt-1.5">
                    희망 일정: {cc.preferredSchedule} · {cc.createdAt}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  // 11. 알림함 페이지
  const renderNotificationsPage = () => {
    const visible =
      notiFilter === 'unread'
        ? myNotifications.filter((n) => !n.isRead)
        : myNotifications;

    return (
      <div className="max-w-3xl">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
              알림함
            </h1>
            <p className="mt-1 text-[15px] text-[#3F3F46]">
              새 답변, 커피챗 신청, 아카이브 등록 및 리워드 소식을 확인합니다.
            </p>
          </div>
          {unreadNotiCount > 0 && (
            <button
              type="button"
              onClick={() =>
                setNotifications((prev) =>
                  prev.map((n) =>
                    n.userId === currentUser.id ? { ...n, isRead: true } : n
                  )
                )
              }
              className="h-9 px-3.5 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[13px] font-medium text-[#18181B]"
            >
              모두 읽음 처리
            </button>
          )}
        </div>

        <div className="flex items-center gap-5 border-b border-[#E4E4E7] mb-2 text-[14px]">
          <button
            type="button"
            onClick={() => setNotiFilter('all')}
            className={`pb-3 border-b-2 ${
              notiFilter === 'all'
                ? 'border-[#254EDB] text-[#18181B] font-semibold'
                : 'border-transparent text-[#71717A]'
            }`}
          >
            전체 ({myNotifications.length})
          </button>
          <button
            type="button"
            onClick={() => setNotiFilter('unread')}
            className={`pb-3 border-b-2 ${
              notiFilter === 'unread'
                ? 'border-[#254EDB] text-[#18181B] font-semibold'
                : 'border-transparent text-[#71717A]'
            }`}
          >
            읽지 않음 ({unreadNotiCount})
          </button>
        </div>

        <div className="divide-y divide-[#E4E4E7]">
          {visible.length === 0 ? (
            <p className="py-12 text-center text-[15px] text-[#71717A]">
              표시할 알림이 없습니다.
            </p>
          ) : (
            visible.map((noti) => (
              <div
                key={noti.id}
                onClick={() => handleNavigateFromNotification(noti)}
                className="py-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-[#FAFAFA] px-2 -mx-2 rounded-[8px] transition-colors"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {!noti.isRead && (
                    <span className="mt-2 w-2 h-2 rounded-full bg-[#254EDB] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`text-[15px] text-[#18181B] ${
                        !noti.isRead ? 'font-bold' : 'font-medium'
                      }`}
                    >
                      {noti.title}
                    </div>
                    <p className="text-[14px] text-[#3F3F46] mt-0.5">
                      {noti.body}
                    </p>
                  </div>
                </div>
                <span className="text-[12px] text-[#71717A] shrink-0">
                  {noti.createdAt}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // 11. 멘토 활동 페이지
  const renderMentorDashboard = () => {
    const pts = getMentorPoints(currentUser.id);
    const myCoffeeList = coffeeChats.filter(
      (c) => c.mentorId === currentUser.id
    );
    const myTxs = pointTxs.filter((t) => t.mentorId === currentUser.id);
    const myRedemptions = redemptions.filter(
      (r) => r.mentorId === currentUser.id
    );
    const nextGoal = 2000;
    const progressPct = Math.min(
      100,
      Math.round((pts.totalEarned / nextGoal) * 100)
    );

    return (
      <div className="max-w-4xl">
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
            멘토 활동
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            답변 및 커피챗 포인트 현황, 리워드 교환, 커피챗 신청 관리, 아카이브
            등록을 관리합니다.
          </p>
        </div>

        {/* 핵심 통계: 숫자와 타이포그래피 중심 */}
        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] py-5 mb-6 border-t border-b border-[#E4E4E7]">
          <div className="pr-4 sm:pr-6">
            <div className="text-[13px] text-[#71717A]">누적 포인트</div>
            <div className="mt-1 text-[28px] sm:text-[32px] font-bold text-[#18181B]">
              {pts.totalEarned}P
            </div>
          </div>
          <div className="px-4 sm:px-6">
            <div className="text-[13px] text-[#71717A]">사용 가능 포인트</div>
            <div className="mt-1 text-[28px] sm:text-[32px] font-bold text-[#254EDB]">
              {pts.available}P
            </div>
          </div>
          <div className="pl-4 sm:pl-6">
            <div className="text-[13px] text-[#71717A]">진행 중 커피챗</div>
            <div className="mt-1 text-[28px] sm:text-[32px] font-bold text-[#18181B]">
              {myCoffeeList.length}건
            </div>
          </div>
        </div>

        {/* 리워드 진행률 (얇고 심플한 브랜드 컬러 Progress Bar) */}
        <div className="mb-7">
          <div className="flex items-center justify-between text-[13px] mb-2">
            <span className="font-medium text-[#18181B]">
              다음 리워드 목표 ({nextGoal.toLocaleString()}P) 진행률
            </span>
            <span className="font-semibold text-[#254EDB]">{progressPct}%</span>
          </div>
          <div className="w-full h-2 bg-[#F4F4F5] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#254EDB] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 탭 */}
        <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E4E4E7] mb-6 text-[14px]">
          {[
            { id: 'overview', label: '포인트 내역' },
            {
              id: 'coffee_chat',
              label: `커피챗 관리 (${myCoffeeList.length})`,
            },
            { id: 'archive_submit', label: '아카이브 등록' },
            { id: 'rewards', label: '리워드 교환' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMentorDashTab(tab.id as typeof mentorDashTab)}
              className={`pb-3 whitespace-nowrap border-b-2 ${
                mentorDashTab === tab.id
                  ? 'border-[#254EDB] text-[#18181B] font-semibold'
                  : 'border-transparent text-[#71717A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mentorDashTab === 'overview' && (
          <div className="divide-y divide-[#E4E4E7]">
            {myTxs.map((tx) => (
              <div
                key={tx.id}
                className="py-3.5 flex items-center justify-between text-[14px]"
              >
                <div>
                  <span className="font-medium text-[#18181B]">
                    {tx.activityType}
                  </span>
                  <span className="ml-2.5 text-[12px] text-[#71717A]">
                    {tx.date}
                  </span>
                </div>
                <span className="font-bold text-[#254EDB]">+{tx.delta}P</span>
              </div>
            ))}
          </div>
        )}

        {mentorDashTab === 'coffee_chat' && (
          <div className="divide-y divide-[#E4E4E7]">
            {myCoffeeList.length === 0 ? (
              <p className="py-10 text-center text-[15px] text-[#71717A]">
                접수된 커피챗 신청이 없습니다.
              </p>
            ) : (
              myCoffeeList.map((cc) => (
                <div key={cc.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[14px]">
                      <span className="font-bold text-[#18181B]">
                        {cc.studentName}
                      </span>{' '}
                      <span className="text-[#71717A]">
                        ({cc.studentBadge} · {cc.mode})
                      </span>
                    </div>
                    <span className="text-[13px] font-semibold text-[#254EDB]">
                      {cc.status}
                    </span>
                  </div>
                  <div className="text-[15px] font-semibold text-[#18181B]">
                    {cc.topic}
                  </div>
                  <p className="text-[14px] text-[#3F3F46]">{cc.message}</p>
                  <div className="text-[12px] text-[#71717A]">
                    희망 일정: {cc.preferredSchedule}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(
                      ['검토 중', '수락', '거절', '완료'] as CoffeeChatStatus[]
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdateCoffeeChatStatus(cc.id, st)}
                        className="h-8 px-3 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[12px] font-medium text-[#18181B]"
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {mentorDashTab === 'archive_submit' && (
          <form
            onSubmit={handleSubmitArchiveEvent}
            className="space-y-4 max-w-2xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  구분
                </label>
                <select
                  value={arcSubtype}
                  onChange={(e) =>
                    setArcSubtype(e.target.value as 'mentoring' | 'lecture')
                  }
                  className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                >
                  <option value="mentoring">학과 멘토링</option>
                  <option value="lecture">동문·직무 특강</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  학기
                </label>
                <select
                  value={arcSemester}
                  onChange={(e) => setArcSemester(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                >
                  {SEMESTER_LIST.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  직무 분야
                </label>
                <select
                  value={arcJob}
                  onChange={(e) => setArcJob(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {arcSubtype === 'mentoring' && (
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  멘토링 조/팀명
                </label>
                <input
                  type="text"
                  value={arcTeamName}
                  onChange={(e) => setArcTeamName(e.target.value)}
                  placeholder="예: IT·기획 멘토링 1조"
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  행사명
                </label>
                <input
                  type="text"
                  value={arcTitle}
                  onChange={(e) => setArcTitle(e.target.value)}
                  placeholder="행사 제목을 입력해 주세요"
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  진행 일자
                </label>
                <input
                  type="text"
                  value={arcDate}
                  onChange={(e) => setArcDate(e.target.value)}
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                핵심 소개
              </label>
              <textarea
                rows={3}
                value={arcSummary}
                onChange={(e) => setArcSummary(e.target.value)}
                placeholder="행사 주요 내용과 다룬 주제를 요약해 주세요"
                className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                핵심 요약 포인트 (줄바꿈으로 구분)
              </label>
              <textarea
                rows={3}
                value={arcTakeaways}
                onChange={(e) => setArcTakeaways(e.target.value)}
                placeholder="핵심 인사이트를 한 줄에 하나씩 입력해 주세요"
                className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  참고 자료 제목 (선택)
                </label>
                <input
                  type="text"
                  value={arcResourceTitle}
                  onChange={(e) => setArcResourceTitle(e.target.value)}
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  참고 자료 URL (선택)
                </label>
                <input
                  type="text"
                  value={arcResourceUrl}
                  onChange={(e) => setArcResourceUrl(e.target.value)}
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="h-10 px-5 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[14px] font-semibold"
            >
              아카이브 등록 신청
            </button>
          </form>
        )}

        {mentorDashTab === 'rewards' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {REWARD_CATALOG.map((rew) => (
                <div
                  key={rew.id}
                  className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[10px] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[13px] font-bold text-[#254EDB] mb-1">
                      {rew.badge}
                    </div>
                    <h3 className="text-[16px] font-bold text-[#18181B]">
                      {rew.title}
                    </h3>
                    <p className="text-[13px] text-[#71717A] mt-1">
                      {rew.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pts.available < rew.cost}
                    onClick={() => handleRedeemReward(rew)}
                    className={`mt-4 h-9 w-full rounded-[6px] text-[13px] font-semibold transition-colors ${
                      pts.available >= rew.cost
                        ? 'bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF]'
                        : 'bg-[#F4F4F5] text-[#71717A] cursor-not-allowed'
                    }`}
                  >
                    {pts.available >= rew.cost ? '교환 신청' : '포인트 부족'}
                  </button>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-[16px] font-bold text-[#18181B] mb-3">
                리워드 신청 내역
              </h3>
              <div className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7]">
                {myRedemptions.length === 0 ? (
                  <p className="py-6 text-[14px] text-[#71717A]">
                    신청 내역이 없습니다.
                  </p>
                ) : (
                  myRedemptions.map((r) => (
                    <div
                      key={r.id}
                      className="py-3.5 flex items-center justify-between text-[14px]"
                    >
                      <div>
                        <span className="font-semibold text-[#18181B]">
                          {r.rewardTitle}
                        </span>
                        <span className="ml-2 text-[12px] text-[#71717A]">
                          {r.createdAt}
                        </span>
                      </div>
                      <span className="font-medium text-[#254EDB]">
                        {r.cost}P · {r.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 관리자 페이지
  const renderAdminPage = () => {
    const pendingArchives = archiveEvents.filter((a) => a.status === 'pending');

    return (
      <div className="max-w-4xl">
        <div className="mb-6">
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
            운영 관리
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            멘토 인증 관리, 아카이브 검수 승인, 리워드 지급 상태 및 게시글
            관리를 수행합니다.
          </p>
        </div>

        <div className="flex items-center gap-5 overflow-x-auto border-b border-[#E4E4E7] mb-6 text-[14px]">
          {[
            { id: 'users', label: `회원·멘토 (${users.length})` },
            {
              id: 'archive_review',
              label: `아카이브 검수 (${pendingArchives.length})`,
            },
            { id: 'rewards', label: `리워드 신청 (${redemptions.length})` },
            { id: 'content', label: `게시글 관리 (${posts.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id as typeof adminTab)}
              className={`pb-3 whitespace-nowrap border-b-2 ${
                adminTab === tab.id
                  ? 'border-[#254EDB] text-[#18181B] font-semibold'
                  : 'border-transparent text-[#71717A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {adminTab === 'users' && (
          <div className="divide-y divide-[#E4E4E7]">
            {users.map((u) => (
              <div
                key={u.id}
                className="py-3.5 flex items-center justify-between gap-3 text-[14px]"
              >
                <div>
                  <span className="font-semibold text-[#18181B]">{u.name}</span>{' '}
                  <span className="text-[#71717A]">
                    · {u.studentId} · {u.role} · {u.department}
                  </span>
                </div>
                {u.role === '졸업생' && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsers((prev) =>
                        prev.map((item) =>
                          item.id === u.id
                            ? {
                                ...item,
                                isVerifiedMentor: !item.isVerifiedMentor,
                              }
                            : item
                        )
                      );
                      showToast(`${u.name} 멘토 인증 상태가 변경되었습니다.`);
                    }}
                    className={`h-8 px-3 rounded-[6px] border text-[12px] font-medium ${
                      u.isVerifiedMentor
                        ? 'border-[#254EDB] text-[#254EDB]'
                        : 'border-[#D4D4D8] text-[#3F3F46]'
                    }`}
                  >
                    {u.isVerifiedMentor ? '인증 멘토' : '미인증'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {adminTab === 'archive_review' && (
          <div className="divide-y divide-[#E4E4E7]">
            {archiveEvents.map((ev) => (
              <div
                key={ev.id}
                className="py-4 flex items-center justify-between gap-4 text-[14px]"
              >
                <div>
                  <div className="font-semibold text-[#18181B]">{ev.title}</div>
                  <div className="text-[12px] text-[#71717A]">
                    {ev.semester} · {ev.mentorName} ·{' '}
                    {ev.status === 'approved' ? '승인됨' : '검수 대기'}
                  </div>
                </div>
                {ev.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      setArchiveEvents((prev) =>
                        prev.map((item) =>
                          item.id === ev.id
                            ? { ...item, status: 'approved' }
                            : item
                        )
                      );
                      setPointTxs((prev) => [
                        {
                          id: `pt-${Date.now()}`,
                          mentorId: ev.mentorId,
                          date: '2026.12.10',
                          activityType: '아카이브 자료 검수 승인',
                          delta: POINT_POLICY.ARCHIVE,
                          refId: ev.id,
                        },
                        ...prev,
                      ]);
                      showToast(
                        `"${ev.title}" 아카이브가 승인되고 +${POINT_POLICY.ARCHIVE}P가 적립되었습니다.`
                      );
                    }}
                    className="h-8 px-3 rounded-[6px] bg-[#254EDB] text-[#FFFFFF] text-[12px] font-semibold"
                  >
                    승인
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {adminTab === 'rewards' && (
          <div className="divide-y divide-[#E4E4E7]">
            {redemptions.map((r) => (
              <div
                key={r.id}
                className="py-4 flex items-center justify-between gap-3 text-[14px]"
              >
                <div>
                  <span className="font-semibold text-[#18181B]">
                    {r.mentorName}
                  </span>{' '}
                  · {r.rewardTitle} ({r.cost}P)
                </div>
                <select
                  value={r.status}
                  onChange={(e) => {
                    const nextSt = e.target.value as RewardRedemption['status'];
                    setRedemptions((prev) =>
                      prev.map((item) =>
                        item.id === r.id ? { ...item, status: nextSt } : item
                      )
                    );
                    showToast('리워드 처리 상태가 업데이트되었습니다.');
                  }}
                  className="h-8 px-2.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[6px] text-[12px]"
                >
                  <option value="신청 완료">신청 완료</option>
                  <option value="승인 대기">승인 대기</option>
                  <option value="지급 완료">지급 완료</option>
                  <option value="반려">반려</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {adminTab === 'content' && (
          <div className="divide-y divide-[#E4E4E7]">
            {posts.map((p) => (
              <div
                key={p.id}
                className="py-3.5 flex items-center justify-between gap-4 text-[14px]"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#18181B] truncate">
                    {p.title}
                  </div>
                  <div className="text-[12px] text-[#71717A]">
                    {p.author} · {p.createdAt} · 댓글 {p.comments.length}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPosts((prev) => prev.filter((item) => item.id !== p.id));
                    showToast('게시글이 삭제되었습니다.');
                  }}
                  className="h-8 px-3 rounded-[6px] border border-[#D4D4D8] text-[#B91C1C] text-[12px] font-medium shrink-0"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // 9. 모달 (게시글 상세, 멘토 프로필, 질문 작성, 커피챗 신청, 프로필 설정)
  // ============================================================================

  const selectedPost = selectedPostId
    ? posts.find((p) => p.id === selectedPostId) || null
    : null;

  const selectedMentor = selectedMentorId
    ? users.find((u) => u.id === selectedMentorId) || null
    : null;

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    mentorOnly?: boolean;
    adminOnly?: boolean;
  }[] = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'answered', label: '답변함', icon: CheckCircle2 },
    { id: 'waiting', label: '답변 대기', icon: Clock },
    { id: 'mentors', label: '선배 찾기', icon: Users },
    { id: 'archive', label: '아카이브', icon: BookOpen },
    { id: 'library', label: '내 서재', icon: Bookmark },
    {
      id: 'notifications',
      label: '알림함',
      icon: Bell,
      badge: unreadNotiCount,
    },
    {
      id: 'mentor_dashboard',
      label: '멘토 활동',
      icon: Award,
      mentorOnly: true,
    },
    { id: 'admin', label: '운영 관리', icon: Settings, adminOnly: true },
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#18181B] flex flex-col lg:flex-row">
      <style>{DESIGN_CSS}</style>

      {/* 모바일 상단 바 */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#FAFAFA] border-b border-[#E4E4E7] flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveNav('home')}
          aria-label="readme. — 선배의 오늘을 읽고, 나의 내일을 쓰다."
          className="text-[20px] font-extrabold tracking-[-0.03em] text-[#18181B]"
        >
          <span className="block text-[20px] font-extrabold tracking-[-0.03em] text-[#18181B] leading-none">
            readme<span className="text-[#254EDB]">.</span>
          </span>
          <span className="block mt-1 text-[8px] font-medium tracking-[0.08em] text-[#71717A] leading-none">
            HUFS CAREER COMMUNITY
          </span>
        </button>
        <div className="flex items-center gap-2">
          {currentUser.role === '재학생' && (
            <button
              type="button"
              onClick={() => handleOpenQuestionModal()}
              className="h-8 px-3 rounded-[6px] bg-[#254EDB] text-[#FFFFFF] text-[12px] font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>질문하기</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="메뉴 열기"
            className="w-9 h-9 rounded-[6px] flex items-center justify-center text-[#18181B] hover:bg-[#F0F0F2]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </header>

      {/* 7. 사이드바 디자인 개선: 폭 220~240px, #FAFAFA 배경, 얇은 구분선 */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:flex lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen flex-col justify-between bg-[#FAFAFA] border-r border-[#E4E4E7]`}
      >
        <div className="p-4 flex flex-col flex-1 overflow-y-auto">
          {/* 로고: readme. 텍스트 중심 */}
          <div className="px-2 pt-1 pb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setActiveNav('home');
                setSelectedArchiveId(null);
                setMobileMenuOpen(false);
              }}
              aria-label="readme. — 선배의 오늘을 읽고, 나의 내일을 쓰다."
              className="text-[22px] font-extrabold tracking-[-0.03em] text-[#18181B] text-left"
            >
              <span className="block text-[22px] font-extrabold tracking-[-0.03em] text-[#18181B] leading-none">
                readme<span className="text-[#254EDB]">.</span>
              </span>
              <span className="block mt-1 text-[8px] font-medium tracking-[0.08em] text-[#71717A] leading-none">
                HUFS CAREER COMMUNITY
              </span>
            </button>
          </div>

          {/* 사이드바 가장 강조되는 요소: '+ 질문하기' 버튼 */}
          {currentUser.role === '재학생' && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleOpenQuestionModal();
              }}
              className="mb-5 h-[42px] w-full rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>질문하기</span>
            </button>
          )}

          {/* 내비게이션 메뉴 */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              if (item.mentorOnly && currentUser.role !== '졸업생') return null;
              if (item.adminOnly && currentUser.role !== '관리자') return null;

              const Icon = item.icon;
              const isActive = activeNav === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setSelectedArchiveId(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full h-[42px] px-3 rounded-[8px] flex items-center justify-between text-[14px] sm:text-[15px] transition-colors ${
                    isActive
                      ? 'bg-[#F0F0F2] text-[#18181B] font-semibold'
                      : 'text-[#52525B] hover:bg-[#F0F0F2]/60 hover:text-[#18181B] font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isActive ? 'text-[#18181B]' : 'text-[#52525B]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="text-[12px] font-semibold text-[#254EDB]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* 하단 프로필 & 계정 전환 영역 */}
        <div className="p-4 border-t border-[#E4E4E7] bg-[#FAFAFA]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#18181B] truncate">
                {currentUser.name}
              </div>
              <div className="text-[13px] text-[#71717A] truncate">
                {currentUser.role} · {currentUser.studentId}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              aria-label="프로필 및 설정"
              className="w-8 h-8 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F0F0F2] flex items-center justify-center text-[#3F3F46] shrink-0"
            >
              <User className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-2">
            <select
              value={currentUserId}
              onChange={(e) => {
                setCurrentUserId(e.target.value);
                setActiveNav('home');
                showToast('계정이 전환되었습니다.');
              }}
              aria-label="시연 계정 전환"
              className="w-full h-8 px-2 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[6px] text-[12px] text-[#3F3F46]"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role} · {u.studentId})
                </option>
              ))}
            </select>
          </div>
        </div>
      </aside>

      {/* 메인 콘텐츠 영역 (12. 레이아웃 및 여백 시스템) */}
      <main className="flex-1 min-w-0 bg-[#FFFFFF]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-7 sm:py-9">
          {activeNav === 'home' && renderHome()}
          {activeNav === 'answered' && renderBoardPage('answered')}
          {activeNav === 'waiting' && renderBoardPage('waiting')}
          {activeNav === 'mentors' && renderMentorsPage()}
          {activeNav === 'archive' && renderArchivePage()}
          {activeNav === 'library' && renderLibraryPage()}
          {activeNav === 'notifications' && renderNotificationsPage()}
          {activeNav === 'mentor_dashboard' && renderMentorDashboard()}
          {activeNav === 'admin' && renderAdminPage()}
        </div>
      </main>

      {/* ======================================================================
          게시글 상세 모달 (모달 radius 12~16px)
         ====================================================================== */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedPostId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
              <div>
                <div className="flex items-center gap-2 text-[13px] text-[#71717A] mb-1.5">
                  <span className="font-medium text-[#3F3F46]">
                    {selectedPost.tags[0] || '커리어'}
                  </span>
                  <span>·</span>
                  <span
                    className={
                      selectedPost.type === 'answered_qna'
                        ? 'text-[#15803D] font-medium'
                        : 'text-[#B45309] font-medium'
                    }
                  >
                    {selectedPost.type === 'answered_qna'
                      ? '답변 완료'
                      : '답변 대기'}
                  </span>
                  <span>·</span>
                  <span>{selectedPost.createdAt}</span>
                </div>
                <h2 className="text-[20px] sm:text-[22px] font-bold leading-[1.4] text-[#18181B]">
                  {selectedPost.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPostId(null)}
                aria-label="닫기"
                className="w-8 h-8 rounded-[6px] hover:bg-[#F4F4F5] flex items-center justify-center text-[#71717A] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 border-b border-[#E4E4E7]">
              <div className="text-[13px] text-[#71717A] mb-3">
                <span className="font-semibold text-[#18181B]">
                  {selectedPost.author}
                </span>{' '}
                · {selectedPost.authorBadge} · {selectedPost.companyOrMajor}
              </div>
              <p className="text-[15px] leading-[1.7] text-[#3F3F46] whitespace-pre-line">
                {selectedPost.content}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-[13px]">
                <button
                  type="button"
                  onClick={() => handleToggleCurious(selectedPost.id)}
                  className={`inline-flex items-center gap-1 ${
                    selectedPost.curiousBy.includes(currentUser.id)
                      ? 'text-[#254EDB] font-semibold'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>궁금해요 {selectedPost.curiousBy.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleHelpful(selectedPost.id)}
                  className={`inline-flex items-center gap-1 ${
                    selectedPost.helpfulBy.includes(currentUser.id)
                      ? 'text-[#254EDB] font-semibold'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>도움됨 {selectedPost.helpfulBy.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleScrapPost(selectedPost.id)}
                  className={`inline-flex items-center gap-1 ${
                    selectedPost.scrappedBy.includes(currentUser.id)
                      ? 'text-[#254EDB] font-semibold'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  <Bookmark
                    className={`w-4 h-4 ${
                      selectedPost.scrappedBy.includes(currentUser.id)
                        ? 'fill-[#254EDB]'
                        : ''
                    }`}
                  />
                  <span>
                    {selectedPost.scrappedBy.includes(currentUser.id)
                      ? '저장됨'
                      : '저장'}
                  </span>
                </button>
              </div>
            </div>

            {/* 답변 및 댓글 목록 */}
            <div className="py-5 space-y-5">
              <h3 className="text-[16px] font-bold text-[#18181B]">
                답변 및 댓글 ({selectedPost.comments.length})
              </h3>

              {selectedPost.comments.map((c) => {
                const isCommentHelpful = c.helpfulBy.includes(currentUser.id);
                const isReplyOpen = !!replyOpenMap[c.id];
                return (
                  <div
                    key={c.id}
                    className="pl-4 border-l-2 border-[#D4D4D8] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                      <div>
                        <span className="font-bold text-[#18181B]">
                          {c.author}
                        </span>{' '}
                        <span className="text-[#71717A]">
                          · {c.authorBadge}
                          {c.companyInfo ? ` · ${c.companyInfo}` : ''}
                        </span>
                      </div>
                      <span className="text-[12px] text-[#71717A]">
                        {c.createdAt}
                      </span>
                    </div>

                    <p className="text-[15px] leading-[1.65] text-[#3F3F46] whitespace-pre-line">
                      {c.content}
                    </p>

                    <div className="flex items-center gap-4 text-[13px] pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleCommentHelpful(selectedPost.id, c.id)
                        }
                        className={`inline-flex items-center gap-1 ${
                          isCommentHelpful
                            ? 'text-[#254EDB] font-semibold'
                            : 'text-[#71717A] hover:text-[#18181B]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>도움이 됐어요 {c.helpfulBy.length}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setReplyOpenMap((prev) => ({
                            ...prev,
                            [c.id]: !prev[c.id],
                          }))
                        }
                        className="text-[#71717A] hover:text-[#18181B]"
                      >
                        답글 {c.replies.length}
                      </button>
                    </div>

                    {c.replies.length > 0 && (
                      <div className="mt-2.5 pl-4 border-l border-[#E4E4E7] space-y-2">
                        {c.replies.map((r) => (
                          <div key={r.id} className="text-[13px]">
                            <span className="font-semibold text-[#18181B]">
                              {r.author}
                            </span>{' '}
                            <span className="text-[#71717A]">
                              · {r.authorBadge} · {r.createdAt}
                            </span>
                            <p className="text-[14px] text-[#3F3F46] mt-0.5">
                              {r.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {isReplyOpen && (
                      <form
                        onSubmit={(e) =>
                          handleAddReply(selectedPost.id, c.id, e)
                        }
                        className="flex gap-2 pt-2"
                      >
                        <input
                          type="text"
                          value={replyDrafts[c.id] || ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [c.id]: e.target.value,
                            }))
                          }
                          placeholder="답글을 입력하세요"
                          className="flex-1 h-9 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[6px] text-[13px]"
                        />
                        <button
                          type="submit"
                          className="h-9 px-3 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[13px] font-medium"
                        >
                          등록
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}

              {/* 새 답변/댓글 입력 */}
              <form
                onSubmit={(e) => handleAddComment(selectedPost.id, e)}
                className="pt-2 space-y-2.5"
              >
                <textarea
                  rows={3}
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder={
                    currentUser.role === '졸업생'
                      ? '실무 경험과 구체적인 조언을 담은 답변을 남겨주세요'
                      : '추가 질문이나 의견을 남겨주세요'
                  }
                  className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] text-[#18181B] focus:border-[#254EDB] focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                  >
                    {currentUser.role === '졸업생' ? '답변 등록' : '댓글 등록'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          멘토 상세 프로필 모달
         ====================================================================== */}
      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedMentorId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-xl max-h-[88vh] overflow-y-auto p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[15px] font-bold text-[#18181B]">
                  {getInitials(selectedMentor.name)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-[20px] font-bold text-[#18181B]">
                      {selectedMentor.name}
                    </h2>
                    {selectedMentor.isVerifiedMentor && (
                      <ShieldCheck className="w-4 h-4 text-[#254EDB]" />
                    )}
                  </div>
                  <p className="text-[13px] text-[#71717A]">
                    {selectedMentor.studentId} · {selectedMentor.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMentorId(null)}
                aria-label="닫기"
                className="w-8 h-8 rounded-[6px] hover:bg-[#F4F4F5] flex items-center justify-center text-[#71717A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4 text-[14px]">
              <div>
                <div className="text-[12px] text-[#71717A]">
                  현재 직무 및 소속
                </div>
                <div className="font-semibold text-[#18181B] mt-0.5">
                  {selectedMentor.showCompanyName !== false &&
                  selectedMentor.currentCompany
                    ? `${selectedMentor.currentCompany} · `
                    : ''}
                  {selectedMentor.currentJob}
                </div>
              </div>

              <div>
                <div className="text-[12px] text-[#71717A]">소개</div>
                <p className="text-[#3F3F46] leading-[1.65] mt-0.5">
                  {selectedMentor.bio}
                </p>
              </div>

              {selectedMentor.collegeExperience && (
                <div>
                  <div className="text-[12px] text-[#71717A]">학부 활동</div>
                  <p className="text-[#3F3F46] leading-[1.65] mt-0.5">
                    {selectedMentor.collegeExperience}
                  </p>
                </div>
              )}

              {selectedMentor.jobPrepExperience && (
                <div>
                  <div className="text-[12px] text-[#71717A]">
                    취업 준비 경험
                  </div>
                  <p className="text-[#3F3F46] leading-[1.65] mt-0.5">
                    {selectedMentor.jobPrepExperience}
                  </p>
                </div>
              )}

              {selectedMentor.messageToJuniors && (
                <div className="pl-3.5 border-l-2 border-[#D4D4D8]">
                  <div className="text-[12px] text-[#71717A]">
                    후배들에게 전하는 말
                  </div>
                  <p className="text-[#18181B] font-medium leading-[1.65] mt-0.5">
                    {selectedMentor.messageToJuniors}
                  </p>
                </div>
              )}
            </div>

            {currentUser.role === '재학생' && (
              <div className="pt-4 border-t border-[#E4E4E7] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedMentor;
                    setSelectedMentorId(null);
                    handleOpenQuestionModal(target);
                  }}
                  className="h-10 px-4 rounded-[8px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[#18181B] text-[13px] font-semibold"
                >
                  질문하기
                </button>
                {selectedMentor.acceptingCoffeeChat && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedMentor;
                      setSelectedMentorId(null);
                      handleOpenCoffeeChatModal(target);
                    }}
                    className="h-10 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                  >
                    커피챗 신청
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================================
          질문 작성 모달 (AI 질문 도우미 + 유사 질문 실시간 추천 포함)
         ====================================================================== */}
      {questionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setQuestionModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-7"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] mb-5">
              <div>
                <h2 className="text-[20px] font-bold text-[#18181B]">
                  새 질문 작성
                </h2>
                <p className="text-[13px] text-[#71717A] mt-0.5">
                  질문을 작성하면 유사 답변을 먼저 찾아드리고, AI로 문장을
                  다듬을 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuestionModalOpen(false)}
                aria-label="닫기"
                className="w-8 h-8 rounded-[6px] hover:bg-[#F4F4F5] flex items-center justify-center text-[#71717A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 5-5. 유사 질문 실시간 추천 영역 */}
            {similarQuestions.length > 0 && (
              <div className="mb-5 p-4 bg-[#FAFAFA] border border-[#E4E4E7] rounded-[10px]">
                <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#18181B] mb-2.5">
                  <Lightbulb className="w-4 h-4 text-[#254EDB] shrink-0" />
                  <span>잠깐! 비슷한 질문에 선배가 이미 답변했어요.</span>
                </div>

                <div className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7] bg-[#FFFFFF] rounded-[8px] px-3.5">
                  {similarQuestions.map((item) => (
                    <div
                      key={`${item.sourceType}-${item.id}`}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[12px] text-[#71717A] mb-0.5">
                          <span className="font-medium text-[#3F3F46]">
                            {item.category}
                          </span>
                          <span>·</span>
                          <span>답변 {item.answerCount}</span>
                          <span>·</span>
                          <span>도움이 됐어요 {item.helpfulCount}</span>
                        </div>
                        <div className="text-[14px] font-semibold text-[#18181B] truncate">
                          {item.title}
                        </div>
                        <p className="text-[13px] text-[#3F3F46] line-clamp-1 mt-0.5">
                          {item.answerPreview}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          // 기존 작성 내용을 유지한 채로 모달만 잠시 닫고 상세 답변 확인
                          setReturnToQuestionAfterDetail(true);
                          setQuestionModalOpen(false);
                          if (item.sourceType === 'post') {
                            setSelectedPostId(item.id);
                          } else if (item.archiveEventId) {
                            const ev = archiveEvents.find(
                              (a) => a.id === item.archiveEventId
                            );
                            if (ev) setArchiveTab(ev.subtype);
                            setActiveNav('archive');
                            setSelectedArchiveId(item.archiveEventId);
                            setOpenArchiveQaIds((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }));
                          }
                        }}
                        className="h-8 px-3 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#FAFAFA] text-[12px] font-semibold text-[#254EDB] shrink-0 self-start sm:self-center"
                      >
                        답변 확인하기
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    직무 분야
                  </label>
                  <select
                    value={qCategory}
                    onChange={(e) => setQCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  >
                    {JOB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    지정 멘토 (선택)
                  </label>
                  <select
                    value={qTargetMentorId}
                    onChange={(e) => setQTargetMentorId(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  >
                    <option value="">전체 멘토 공개</option>
                    {users
                      .filter((u) => u.role === '졸업생')
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.currentJob})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  질문 제목
                </label>
                <input
                  type="text"
                  value={qTitle}
                  onChange={(e) => setQTitle(e.target.value)}
                  placeholder="예: 중국어 전공인데 해외영업 취업 어떻게 준비해야 하나요?"
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] focus:border-[#254EDB] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  질문 내용
                </label>
                <textarea
                  rows={5}
                  value={qContent}
                  onChange={(e) => setQContent(e.target.value)}
                  placeholder="현재 학년, 준비 중인 활동, 가장 고민되는 지점을 자유롭게 적어주세요"
                  className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px] focus:border-[#254EDB] focus:outline-none"
                />

                {/* 5-2. 질문 작성 영역 하단: AI로 질문 다듬기 버튼 + 최소 글자 수 안내 */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[12px] text-[#71717A]">
                    {`${qTitle.trim()} ${qContent.trim()}`.trim().length < 10
                      ? '질문 제목 또는 내용을 10자 이상 입력하면 AI 질문 다듬기를 사용할 수 있어요.'
                      : 'AI가 모호한 표현을 다듬고 선배가 답변하기 좋은 구조로 정리해 드립니다.'}
                  </div>

                  <button
                    type="button"
                    disabled={
                      aiLoading ||
                      `${qTitle.trim()} ${qContent.trim()}`.trim().length < 10
                    }
                    onClick={() => handleRunAiRefine(aiVariantSeed)}
                    className={`h-9 px-3.5 rounded-[8px] border text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      `${qTitle.trim()} ${qContent.trim()}`.trim().length >=
                        10 && !aiLoading
                        ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB] hover:bg-[#E0E7FF]'
                        : 'border-[#E4E4E7] bg-[#F4F4F5] text-[#71717A] cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {aiLoading ? '질문 분석 중...' : 'AI로 질문 다듬기'}
                    </span>
                  </button>
                </div>

                {aiError && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-[13px] text-[#B91C1C]">
                    <span>{aiError}</span>
                    <button
                      type="button"
                      onClick={() => handleRunAiRefine(aiVariantSeed)}
                      className="underline font-semibold"
                    >
                      다시 시도
                    </button>
                  </div>
                )}
              </div>

              {/* 5-4. AI 결과 확인 화면 (PC: 좌우 비교 / 모바일: 위아래 비교) */}
              {aiSuggestion && (
                <div className="p-4 sm:p-5 bg-[#FAFAFA] border border-[#D4D4D8] rounded-[10px] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#18181B]">
                      <Sparkles className="w-4 h-4 text-[#254EDB]" />
                      <span>
                        조금 더 구체적으로 질문하면 선배가 답변하기 쉬워요!
                      </span>
                    </div>
                    {aiSuggestion.isDemoMode && (
                      <span className="text-[11px] font-medium text-[#71717A]">
                        시연용 규칙 기반 질문 가이드 (선배 답변 아님)
                      </span>
                    )}
                  </div>

                  {/* 좌우(PC) / 상하(모바일) 비교 레이아웃 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* 원본 질문 */}
                    <div className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[8px] p-3.5">
                      <div className="text-[12px] font-semibold text-[#71717A] mb-1.5">
                        원래 작성한 질문
                      </div>
                      <div className="text-[14px] font-semibold text-[#18181B] mb-1.5">
                        {qTitle.trim() || '(제목 미입력)'}
                      </div>
                      <p className="text-[13px] leading-[1.6] text-[#3F3F46] whitespace-pre-line">
                        {qContent.trim() || '(내용 미입력)'}
                      </p>
                    </div>

                    {/* AI 개선 제안 */}
                    <div className="bg-[#FFFFFF] border border-[#254EDB] rounded-[8px] p-3.5">
                      <div className="text-[12px] font-semibold text-[#254EDB] mb-1.5">
                        AI 다듬기 제안
                      </div>
                      <div className="text-[14px] font-semibold text-[#18181B] mb-1.5">
                        {aiSuggestion.improvedTitle}
                      </div>
                      <p className="text-[13px] leading-[1.6] text-[#3F3F46] whitespace-pre-line">
                        {aiSuggestion.improvedContent}
                      </p>
                    </div>
                  </div>

                  {/* 5-3. 부족한 정보가 있을 경우 추가하면 좋은 항목 제안 */}
                  {aiSuggestion.recommendedFields.length > 0 && (
                    <div className="text-[13px] text-[#3F3F46] bg-[#FFFFFF] border border-[#E4E4E7] rounded-[8px] p-3">
                      <div className="font-semibold text-[#18181B] mb-1">
                        추가하면 선배가 더 정확히 답변할 수 있는 정보
                      </div>
                      <ul className="list-disc pl-5 space-y-0.5 text-[12px] text-[#52525B]">
                        {aiSuggestion.recommendedFields.map((field, idx) => (
                          <li key={idx}>{field}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 사용자 직접 승인 버튼 3종 */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAiSuggestion(null);
                        showToast('원래 작성하신 질문을 유지합니다.');
                      }}
                      className="h-9 px-3.5 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#3F3F46]"
                    >
                      원래 질문 유지하기
                    </button>
                    <button
                      type="button"
                      disabled={aiLoading}
                      onClick={() => {
                        const next = aiVariantSeed + 1;
                        setAiVariantSeed(next);
                        handleRunAiRefine(next);
                      }}
                      className="h-9 px-3.5 rounded-[6px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#18181B]"
                    >
                      다시 생성하기
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQTitle(aiSuggestion.improvedTitle);
                        setQContent(aiSuggestion.improvedContent);
                        setAiSuggestion(null);
                        showToast(
                          'AI 제안 내용이 입력칸에 반영되었습니다. 필요시 자유롭게 수정하세요.'
                        );
                      }}
                      className="h-9 px-4 rounded-[6px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                    >
                      AI 제안 적용하기
                    </button>
                  </div>
                </div>
              )}

              {/* 익명 여부 & 멘토링 사전질문 여부 */}
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-[14px] text-[#3F3F46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={qIsAnonymous}
                    onChange={(e) => setQIsAnonymous(e.target.checked)}
                    className="rounded border-[#D4D4D8]"
                  />
                  <span>익명으로 질문하기</span>
                </label>

                <label className="flex items-center gap-2 text-[14px] text-[#3F3F46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={qIsPreMentoring}
                    onChange={(e) => setQIsPreMentoring(e.target.checked)}
                    className="rounded border-[#D4D4D8]"
                  />
                  <span>멘토링 사전질문으로 등록</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#E4E4E7] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuestionModalOpen(false);
                    setAiSuggestion(null);
                  }}
                  className="h-10 px-4 rounded-[8px] border border-[#D4D4D8] text-[13px] font-medium text-[#3F3F46]"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                >
                  질문 등록
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ======================================================================
          커피챗 신청 모달
         ====================================================================== */}
      {coffeeChatModalMentor && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setCoffeeChatModalMentor(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-lg p-6 sm:p-7"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] mb-4">
              <h2 className="text-[20px] font-bold text-[#18181B]">
                {coffeeChatModalMentor.name} 멘토님 커피챗 신청
              </h2>
              <button
                type="button"
                onClick={() => setCoffeeChatModalMentor(null)}
                aria-label="닫기"
                className="w-8 h-8 rounded-[6px] hover:bg-[#F4F4F5] flex items-center justify-center text-[#71717A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCoffeeChat} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  상담 주제
                </label>
                <input
                  type="text"
                  value={ccTopic}
                  onChange={(e) => setCcTopic(e.target.value)}
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    진행 방식
                  </label>
                  <select
                    value={ccMode}
                    onChange={(e) =>
                      setCcMode(e.target.value as '온라인' | '오프라인')
                    }
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  >
                    <option value="온라인">온라인</option>
                    <option value="오프라인">오프라인</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    희망 시간대
                  </label>
                  <input
                    type="text"
                    value={ccSchedule}
                    onChange={(e) => setCcSchedule(e.target.value)}
                    placeholder="예: 평일 저녁 8시 이후"
                    className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  신청 메시지
                </label>
                <textarea
                  rows={4}
                  value={ccMessage}
                  onChange={(e) => setCcMessage(e.target.value)}
                  placeholder="현재 준비 상황과 여쭙고 싶은 내용을 작성해 주세요"
                  className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCoffeeChatModalMentor(null)}
                  className="h-10 px-4 rounded-[8px] border border-[#D4D4D8] text-[13px] font-medium"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                >
                  신청 보내기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          프로필 및 설정 모달
         ====================================================================== */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-7"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] mb-5">
              <h2 className="text-[20px] font-bold text-[#18181B]">
                프로필 및 설정
              </h2>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                aria-label="닫기"
                className="w-8 h-8 rounded-[6px] hover:bg-[#F4F4F5] flex items-center justify-center text-[#71717A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    이름
                  </label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, name: e.target.value })
                    }
                    className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    학번
                  </label>
                  <select
                    value={profileDraft.studentId}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        studentId: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  >
                    {STUDENT_ID_OPTIONS.map((sid) => (
                      <option key={sid} value={sid}>
                        {sid}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                  소개
                </label>
                <textarea
                  rows={3}
                  value={profileDraft.bio}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, bio: e.target.value })
                  }
                  className="w-full p-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                />
              </div>

              {profileDraft.role === '재학생' && (
                <div>
                  <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                    관심 직무
                  </label>
                  <select
                    value={profileDraft.targetJob || JOB_CATEGORIES[0]}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        targetJob: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                  >
                    {JOB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {profileDraft.role === '졸업생' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[13px] font-medium text-[#18181B] mb-1">
                      현재 직무
                    </label>
                    <input
                      type="text"
                      value={profileDraft.currentJob || ''}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          currentJob: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[14px]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[14px] text-[#3F3F46]">
                    <input
                      type="checkbox"
                      checked={profileDraft.acceptingCoffeeChat ?? true}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          acceptingCoffeeChat: e.target.checked,
                        })
                      }
                    />
                    <span>커피챗 신청 받기</span>
                  </label>
                </div>
              )}

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="h-10 px-4 rounded-[8px] border border-[#D4D4D8] text-[13px] font-medium"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                >
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#18181B] text-[#FFFFFF] text-[13px] font-medium px-4 py-2.5 rounded-[8px] border border-[#3F3F46]"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
