export type ProfileRole = '재학생' | '졸업생' | '관리자';

export type CareerStatusOption =
  | '진로 탐색 중'
  | '관심 직무 탐색 중'
  | '인턴 준비 중'
  | '취업 준비 중'
  | '교환학생 준비 중'
  | '대학원 진학 준비 중'
  | '진로 방향 결정 완료'
  | '기타';

export type ExperienceType =
  | '인턴'
  | '아르바이트'
  | '교내 활동'
  | '대외활동'
  | '학회'
  | '동아리'
  | '공모전'
  | '교환학생'
  | '해외연수'
  | '프로젝트'
  | '창업'
  | '봉사활동'
  | '기타';

export type JourneyEventType =
  | '대학교 입학'
  | '전공 및 이중전공 선택'
  | '교환학생'
  | '해외연수'
  | '교내 활동'
  | '대외활동'
  | '인턴'
  | '자격증 취득'
  | '프로젝트'
  | '취업 준비'
  | '대학교 졸업'
  | '첫 직장 입사'
  | '이직'
  | '승진'
  | '직무 전환'
  | '대학원 진학'
  | '창업'
  | '기타';

export interface EducationInfo {
  university: string;
  department: string;
  admissionYear: string;
  grade?: string;
  primaryMajor: string;
  doubleMajor?: string;
  minor?: string;
  microDegree?: string;
  exchangeExperience?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  scoreOrLevel: string;
  acquiredAt: string;
  issuer?: string;
  isPublic: boolean;
}

export interface ExperienceItem {
  id: string;
  type: ExperienceType;
  title: string;
  organization: string;
  role: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description: string;
  isPublic: boolean;
}

export interface ProjectAwardItem {
  id: string;
  kind: '수상' | '프로젝트';
  title: string;
  organization: string;
  dateOrPeriod: string;
  description: string;
  link?: string;
  isPublic: boolean;
}

export interface ExternalLinkItem {
  id: string;
  platform: 'LinkedIn' | 'Notion 포트폴리오' | '개인 블로그' | '개인 홈페이지' | '기타';
  title: string;
  url: string;
  isPublic: boolean;
}

export interface CareerJourneyEvent {
  id: string;
  userId: string;
  type: JourneyEventType;
  title: string;
  organization: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  gradeLabel?: string;
  description: string;
  learning?: string;
  isPublic: boolean;
}

export interface MentoringTopicItem {
  id: string;
  title: string;
  description: string;
}

export interface JobPreparationInfo {
  prepPeriod?: string;
  certificationsSummary?: string;
  internSummary?: string;
  resumeTips?: string;
  interviewTips?: string;
  hardships?: string;
  mostHelpful?: string;
}

export interface PrivacySettings {
  // 공통 공개 설정
  showAvatar: boolean;
  showDepartmentAndId: boolean;
  showDetailedBio: boolean;
  showCertifications: boolean;
  showExperiences: boolean;
  showExternalLinks: boolean;
  showActivityHistory: boolean;
  // 재학생 공개 설정
  showInterestedJobs: boolean;
  showInterestedIndustries: boolean;
  showTargetCompanies: boolean;
  showCurrentConcerns: boolean;
  showPublicQuestions: boolean;
  showMentoringRecords: boolean;
  // 졸업생 공개 설정
  showCompanyName: boolean;
  showDepartmentAndSubJob: boolean;
  showCareerYears: boolean;
  showPastCareer: boolean;
  showCareerJourney: boolean;
  showMentorPoints: boolean;
  showMentorStats: boolean;
}

export interface ExtendedCareerProfile {
  userId: string;
  role: ProfileRole;
  name: string;
  avatarUrl?: string;
  studentId: string;
  department: string;
  headline: string;
  bio: string;
  isSampleData?: boolean; // 시연용 예시 데이터 구분 플래그

  education: EducationInfo;
  certifications: CertificationItem[];
  experiences: ExperienceItem[];
  projectsAndAwards: ProjectAwardItem[];
  externalLinks: ExternalLinkItem[];
  privacy: PrivacySettings;

  // 재학생 전용 필드
  grade?: string;
  careerStatus?: CareerStatusOption;
  interestedJobs: string[];
  detailJobKeywords: string[];
  interestedIndustries: string[];
  targetCompanies: string[];
  currentConcerns?: string;

  // 졸업생 전용 필드
  company?: string;
  industry?: string;
  currentJob?: string;
  subDepartment?: string;
  careerYears?: string;
  jobDescription?: string;
  majorProjectsSummary?: string;
  expertiseKeywords: string[];
  mentoringTopics: MentoringTopicItem[];
  careerJourney: CareerJourneyEvent[];
  jobPreparation?: JobPreparationInfo;
  messageToJuniors?: string;
  isVerifiedMentor?: boolean;
  questionAvailable: boolean;
  coffeeChatAvailable: boolean;

  // 기존 플랫폼 연동 통계 (실제 데이터 기반)
  stats: {
    questionCount: number;
    answeredCount: number;
    mentoringCount: number;
    helpedJuniorsCount: number;
    mentorPoints: number;
    badges: { id: string; title: string; condition: string; description: string }[];
  };
}