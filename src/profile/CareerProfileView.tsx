import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  Trash2,
  Bookmark,
  MessageSquare,
  Coffee,
  Edit3,
  Award,
  Check,
  X,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Users,
} from 'lucide-react';
import type {
  ExtendedCareerProfile,
  CertificationItem,
  ExperienceItem,
  CareerJourneyEvent,
  MentoringTopicItem,
  ExperienceType,
  JourneyEventType,
  CareerStatusOption,
} from './profileTypes';
import {
  INDUSTRY_OPTIONS,
  CAREER_STATUS_OPTIONS,
  computeCommonPoints,
  calculateProfileCompleteness,
  getSavedMentors,
  toggleSavedMentor,
} from './profileStorage';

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

const EXPERIENCE_TYPES: ExperienceType[] = [
  '인턴',
  '아르바이트',
  '교내 활동',
  '대외활동',
  '학회',
  '동아리',
  '공모전',
  '교환학생',
  '해외연수',
  '프로젝트',
  '창업',
  '봉사활동',
  '기타',
];

const JOURNEY_TYPES: JourneyEventType[] = [
  '대학교 입학',
  '전공 및 이중전공 선택',
  '교환학생',
  '해외연수',
  '교내 활동',
  '대외활동',
  '인턴',
  '자격증 취득',
  '프로젝트',
  '취업 준비',
  '대학교 졸업',
  '첫 직장 입사',
  '이직',
  '승진',
  '직무 전환',
  '대학원 진학',
  '창업',
  '기타',
];

interface CareerProfileViewProps {
  profile: ExtendedCareerProfile;
  viewerProfile: ExtendedCareerProfile | null;
  allProfiles: Record<string, ExtendedCareerProfile>;
  onSelectProfile: (userId: string) => void;
  onSaveProfile: (updated: ExtendedCareerProfile) => void;
  onClose: () => void;
  onTriggerAction?: (action: {
    type: 'ask' | 'coffee_chat';
    mentorId: string;
    mentorName: string;
    topic?: string;
  }) => void;
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function CareerProfileView({
  profile,
  viewerProfile,
  allProfiles,
  onSelectProfile,
  onSaveProfile,
  onClose,
  onTriggerAction,
}: CareerProfileViewProps) {
  const isOwner = viewerProfile?.userId === profile.userId;
  const isStudent = profile.role === '재학생';

  // 탭 상태
  const [studentTab, setStudentTab] = useState<
    'intro' | 'edu_exp' | 'questions' | 'mentoring'
  >('intro');
  const [mentorTab, setMentorTab] = useState<
    'intro' | 'journey' | 'answers' | 'mentoring'
  >('intro');

  // 질문 활동 필터/정렬
  const [qFilter, setQFilter] = useState<'전체' | '답변 완료' | '답변 대기'>(
    '전체'
  );
  const [qSort, setQSort] = useState<'최신순' | '오래된 순' | '공감순'>(
    '최신순'
  );
  const [ansSort, setAnsSort] = useState<'최신순' | '도움이 됐어요순'>(
    '최신순'
  );

  // 관심 선배 저장 상태
  const [isBookmarked, setIsBookmarked] = useState<boolean>(() =>
    viewerProfile
      ? getSavedMentors(viewerProfile.userId).includes(profile.userId)
      : false
  );

  // 배지 상세 안내 모달
  const [selectedBadge, setSelectedBadge] = useState<{
    title: string;
    condition: string;
    description: string;
  } | null>(null);

  // Toast 알림
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  // 프로필 수정 모달 상태
  const [isEditing, setIsEditing] = useState(false);
  const [editTab, setEditTab] = useState<
    'basic' | 'history' | 'focus' | 'privacy'
  >('basic');
  const [draft, setDraft] = useState<ExtendedCareerProfile>(profile);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // 반복 입력 보조 폼 상태
  const [newKeyword, setNewKeyword] = useState('');
  const [newTargetCompany, setNewTargetCompany] = useState('');
  const [newCert, setNewCert] = useState<Omit<CertificationItem, 'id'>>({
    title: '',
    scoreOrLevel: '',
    acquiredAt: '',
    issuer: '',
    isPublic: false,
  });
  const [newExp, setNewExp] = useState<Omit<ExperienceItem, 'id'>>({
    type: '인턴',
    title: '',
    organization: '',
    role: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
    isPublic: true,
  });
  const [newJourney, setNewJourney] = useState<
    Omit<CareerJourneyEvent, 'id' | 'userId'>
  >({
    type: '첫 직장 입사',
    title: '',
    organization: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    gradeLabel: '',
    description: '',
    learning: '',
    isPublic: true,
  });
  const [newTopic, setNewTopic] = useState<Omit<MentoringTopicItem, 'id'>>({
    title: '',
    description: '',
  });
  const [newLink, setNewLink] = useState({
    platform: 'LinkedIn' as const,
    title: '',
    url: '',
    isPublic: true,
  });
  const [editError, setEditError] = useState<string | null>(null);

  const openEditModal = (
    initialTab: 'basic' | 'history' | 'focus' | 'privacy' = 'basic'
  ) => {
    setDraft(JSON.parse(JSON.stringify(profile)));
    setEditTab(initialTab);
    setHasUnsavedChanges(false);
    setEditError(null);
    setIsEditing(true);
  };

  const closeEditModal = () => {
    if (hasUnsavedChanges) {
      const ok = window.confirm(
        '저장하지 않은 변경사항이 있습니다. 닫으시겠습니까?'
      );
      if (!ok) return;
    }
    setIsEditing(false);
  };

  const updateDraft = (
    updater: (prev: ExtendedCareerProfile) => ExtendedCareerProfile
  ) => {
    setDraft((prev) => {
      const next = updater(prev);
      setHasUnsavedChanges(true);
      return next;
    });
  };

  const handleSaveDraft = () => {
    setEditError(null);
    if (!draft.name.trim()) {
      setEditError('이름은 필수 입력 항목입니다.');
      setEditTab('basic');
      return;
    }
    if (!draft.department.trim() || !draft.studentId.trim()) {
      setEditError('학과와 학번을 입력해 주세요.');
      setEditTab('basic');
      return;
    }
    onSaveProfile(draft);
    setIsEditing(false);
    setHasUnsavedChanges(false);
    showToast('프로필 변경사항이 저장되었습니다.');
  };

  // 나와 선배의 공통점 계산 (재학생이 졸업생 조회 시에만)
  const commonPoints = useMemo(
    () => computeCommonPoints(viewerProfile, profile),
    [viewerProfile, profile]
  );

  // 프로필 완성도 계산 (본인 조회 시에만)
  const completeness = useMemo(
    () => calculateProfileCompleteness(profile),
    [profile]
  );

  // 공개 여부에 따른 정보 노출 제어
  const canView = (flag: boolean) => isOwner || flag;

  // 다른 샘플 프로필 빠른 전환 목록 (시연 시 재학생/졸업생 프로필을 바로 눌러서 비교 가능)
  const sampleDirectory = useMemo(
    () => Object.values(allProfiles),
    [allProfiles]
  );

  // 시간순 정렬된 커리어 여정 타임라인
  const sortedJourney = useMemo(() => {
    const visible = profile.careerJourney.filter(
      (ev) => isOwner || ev.isPublic
    );
    return [...visible].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [profile.careerJourney, isOwner]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#18181B]">
      {/* 상단 네비게이션 바 */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-b border-[#E4E4E7]">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3F3F46] hover:text-[#18181B]"
            >
              <ArrowLeft className="w-4 h-4" />
              커뮤니티로 돌아가기
            </button>
            <span className="text-[#E4E4E7]">|</span>
            <span className="text-[16px] font-bold tracking-[-0.03em] text-[#18181B]">
              readme<span className="text-[#254EDB]">.</span>
            </span>
          </div>

          {/* 시연용 빠른 프로필 탐색 드롭다운 (재학생·졸업생 프로필 즉시 전환 확인용) */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[12px] text-[#71717A]">
              프로필 탐색:
            </span>
            <select
              value={profile.userId}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="h-8 px-2.5 border border-[#D4D4D8] rounded-[6px] text-[12px] bg-[#FFFFFF] text-[#18181B]"
            >
              {sampleDirectory.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.name} ({u.role} · {u.studentId})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* 메인 컨테이너 (900~1100px Editorial 레이아웃) */}
      <main className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* 시연용 샘플 데이터 안내 배너 (실제 사용자와 구분) */}
        {profile.isSampleData && (
          <div className="mb-6 pb-3 border-b border-[#E4E4E7] flex items-center justify-between text-[12px] text-[#71717A]">
            <span>
              시연용 샘플 프로필 데이터입니다. (실제 동문의 검증된 경력이 아닌
              예시 구성입니다.)
            </span>
          </div>
        )}

        {/* ============================================================
            1. 프로필 상단 헤더
        ============================================================ */}
        <section className="pb-7 border-b border-[#E4E4E7]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
            <div className="flex items-start gap-4 sm:gap-5">
              {/* 아바타 (사진 미등록 시 이니셜 아바타) */}
              {canView(profile.privacy.showAvatar) && profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[#E4E4E7] shrink-0"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[22px] sm:text-[26px] font-bold text-[#18181B] shrink-0">
                  {profile.name.slice(0, 1)}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-[1.2] text-[#18181B]">
                    {profile.name}
                  </h1>
                  {!isStudent && profile.isVerifiedMentor && (
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#254EDB]">
                      <CheckCircle2 className="w-4 h-4" />
                      인증 멘토
                    </span>
                  )}
                </div>

                {/* 학번 · 학과 · 학년 */}
                {canView(profile.privacy.showDepartmentAndId) && (
                  <p className="mt-1.5 text-[14px] text-[#3F3F46]">
                    {profile.studentId} · {profile.department}
                    {isStudent && profile.grade ? ` · ${profile.grade}` : ''}
                  </p>
                )}

                {/* 유형 및 상태 / 현재 직무 요약 */}
                {isStudent ? (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[14px] font-medium text-[#18181B]">
                    <span>재학생</span>
                    {profile.careerStatus && (
                      <>
                        <span className="text-[#D4D4D8]">·</span>
                        <span className="text-[#254EDB]">
                          {profile.careerStatus}
                        </span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[16px] font-medium text-[#18181B]">
                    <span>
                      {canView(profile.privacy.showCompanyName) &&
                      profile.company
                        ? profile.company
                        : `${profile.industry || '산업 비공개'} 기업`}
                    </span>
                    {profile.currentJob && (
                      <>
                        <span className="text-[#D4D4D8]">·</span>
                        <span>{profile.currentJob}</span>
                      </>
                    )}
                    {canView(profile.privacy.showCareerYears) &&
                      profile.careerYears && (
                        <>
                          <span className="text-[#D4D4D8]">·</span>
                          <span className="text-[14px] text-[#71717A]">
                            경력 {profile.careerYears}
                          </span>
                        </>
                      )}
                  </div>
                )}

                {/* 한 줄 자기소개 */}
                {profile.headline && (
                  <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-[#3F3F46] max-w-[660px]">
                    {profile.headline}
                  </p>
                )}

                {/* 졸업생 질문·커피챗 가능 상태 */}
                {!isStudent && (
                  <div className="mt-3 flex items-center gap-3 text-[13px]">
                    <span
                      className={
                        profile.questionAvailable
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#71717A]'
                      }
                    >
                      {profile.questionAvailable
                        ? '● 질문 가능'
                        : '○ 질문 수신 중지'}
                    </span>
                    <span className="text-[#E4E4E7]">|</span>
                    <span
                      className={
                        profile.coffeeChatAvailable
                          ? 'text-[#15803D] font-medium'
                          : 'text-[#71717A]'
                      }
                    >
                      {profile.coffeeChatAvailable
                        ? '● 커피챗 가능'
                        : '○ 커피챗 마감'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 우측 행동 버튼 */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={() => openEditModal('basic')}
                    className="h-9 px-4 rounded-[8px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B] inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    프로필 수정
                  </button>
                  {!isStudent && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="h-9 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[13px] font-semibold text-[#FFFFFF]"
                    >
                      나의 멘토 활동
                    </button>
                  )}
                </>
              ) : (
                !isStudent && (
                  <>
                    <button
                      type="button"
                      disabled={!profile.questionAvailable}
                      onClick={() => {
                        if (onTriggerAction) {
                          onTriggerAction({
                            type: 'ask',
                            mentorId: profile.userId,
                            mentorName: profile.name,
                          });
                        } else {
                          showToast(
                            `${profile.name} 멘토에게 질문하기 화면으로 연결됩니다.`
                          );
                        }
                      }}
                      className={`h-9 px-4 rounded-[8px] text-[13px] font-semibold inline-flex items-center gap-1.5 ${
                        profile.questionAvailable
                          ? 'bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF]'
                          : 'bg-[#F4F4F5] text-[#A1A1AA] cursor-not-allowed'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      {profile.questionAvailable ? '질문하기' : '질문 마감'}
                    </button>
                    <button
                      type="button"
                      disabled={!profile.coffeeChatAvailable}
                      onClick={() => {
                        if (onTriggerAction) {
                          onTriggerAction({
                            type: 'coffee_chat',
                            mentorId: profile.userId,
                            mentorName: profile.name,
                          });
                        } else {
                          showToast(
                            `${profile.name} 멘토 커피챗 신청 창이 열립니다.`
                          );
                        }
                      }}
                      className={`h-9 px-3.5 rounded-[8px] border text-[13px] font-semibold inline-flex items-center gap-1.5 ${
                        profile.coffeeChatAvailable
                          ? 'border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[#18181B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#A1A1AA] cursor-not-allowed'
                      }`}
                    >
                      <Coffee className="w-3.5 h-3.5" />
                      {profile.coffeeChatAvailable
                        ? '커피챗 신청'
                        : '커피챗 마감'}
                    </button>
                    {viewerProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          const saved = toggleSavedMentor(
                            viewerProfile.userId,
                            profile.userId
                          );
                          setIsBookmarked(saved);
                          showToast(
                            saved
                              ? '내 서재의 관심 선배에 저장되었습니다.'
                              : '관심 선배에서 해제되었습니다.'
                          );
                        }}
                        className={`h-9 px-3 rounded-[8px] border text-[13px] font-medium inline-flex items-center gap-1 ${
                          isBookmarked
                            ? 'border-[#254EDB] text-[#254EDB] bg-[#FFFFFF]'
                            : 'border-[#D4D4D8] text-[#3F3F46] hover:bg-[#F4F4F5]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {isBookmarked ? '저장됨' : '관심 선배'}
                      </button>
                    )}
                  </>
                )
              )}
            </div>
          </div>

          {/* 활동 통계 (카드로 감싸지 않고 숫자와 세로 구분선으로 간결하게 표현) */}
          {canView(
            isStudent
              ? profile.privacy.showActivityHistory
              : profile.privacy.showMentorStats
          ) && (
            <div className="mt-6 pt-5 border-t border-[#E4E4E7] flex flex-wrap items-center gap-6 sm:gap-8">
              {isStudent ? (
                <>
                  <button
                    type="button"
                    onClick={() => setStudentTab('questions')}
                    className="text-left group"
                  >
                    <div className="text-[13px] text-[#71717A] group-hover:text-[#18181B]">
                      작성한 질문
                    </div>
                    <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                      {profile.stats.questionCount}
                      <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                        개
                      </span>
                    </div>
                  </button>
                  <div className="h-8 w-[1px] bg-[#E4E4E7]" />
                  <button
                    type="button"
                    onClick={() => setStudentTab('questions')}
                    className="text-left group"
                  >
                    <div className="text-[13px] text-[#71717A] group-hover:text-[#18181B]">
                      받은 답변
                    </div>
                    <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                      {profile.stats.answeredCount}
                      <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                        개
                      </span>
                    </div>
                  </button>
                  {profile.stats.mentoringCount > 0 && (
                    <>
                      <div className="h-8 w-[1px] bg-[#E4E4E7]" />
                      <button
                        type="button"
                        onClick={() => setStudentTab('mentoring')}
                        className="text-left group"
                      >
                        <div className="text-[13px] text-[#71717A] group-hover:text-[#18181B]">
                          멘토링 참여
                        </div>
                        <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                          {profile.stats.mentoringCount}
                          <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                            회
                          </span>
                        </div>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setMentorTab('answers')}
                    className="text-left group"
                  >
                    <div className="text-[13px] text-[#71717A] group-hover:text-[#18181B]">
                      작성한 답변
                    </div>
                    <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                      {profile.stats.answeredCount}
                      <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                        개
                      </span>
                    </div>
                  </button>
                  <div className="h-8 w-[1px] bg-[#E4E4E7]" />
                  <div>
                    <div className="text-[13px] text-[#71717A]">
                      도움받은 후배
                    </div>
                    <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                      {profile.stats.helpedJuniorsCount}
                      <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                        명
                      </span>
                    </div>
                  </div>
                  {canView(profile.privacy.showMentorPoints) && (
                    <>
                      <div className="h-8 w-[1px] bg-[#E4E4E7]" />
                      <div>
                        <div className="text-[13px] text-[#71717A]">
                          누적 포인트
                        </div>
                        <div className="mt-0.5 text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#18181B]">
                          {profile.stats.mentorPoints.toLocaleString()}
                          <span className="text-[15px] font-medium text-[#3F3F46] ml-0.5">
                            P
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* 본인 조회 시 프로필 완성도 Progress Bar */}
          {isOwner && completeness.percent < 100 && (
            <div className="mt-6 pt-4 border-t border-[#E4E4E7]">
              <div className="flex items-center justify-between text-[13px] mb-1.5">
                <span className="font-semibold text-[#18181B]">
                  프로필 완성도 {completeness.percent}%
                </span>
                <span className="text-[#71717A]">
                  {isStudent
                    ? '자세한 프로필을 작성하면 나와 잘 맞는 선배를 찾는 데 도움이 돼요.'
                    : '커리어 여정을 추가하고 후배들에게 경험을 나눠주세요.'}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#F4F4F5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#254EDB] transition-all duration-300"
                  style={{ width: `${completeness.percent}%` }}
                />
              </div>
              {completeness.missingHints.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {completeness.missingHints.slice(0, 3).map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      onClick={() => openEditModal('basic')}
                      className="text-[12px] text-[#254EDB] hover:underline"
                    >
                      + {hint}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ============================================================
            2. 탭 네비게이션 (파란색 밑줄 + 굵은 텍스트)
        ============================================================ */}
        <nav className="border-b border-[#E4E4E7] flex gap-6 overflow-x-auto no-scrollbar">
          {isStudent
            ? (
                [
                  { key: 'intro', label: '소개' },
                  { key: 'edu_exp', label: '학력·경험' },
                  { key: 'questions', label: '질문 활동' },
                  { key: 'mentoring', label: '멘토링 기록' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setStudentTab(t.key)}
                  className={`py-3.5 text-[15px] whitespace-nowrap border-b-2 transition-colors ${
                    studentTab === t.key
                      ? 'border-[#254EDB] font-bold text-[#18181B]'
                      : 'border-transparent font-medium text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {t.label}
                </button>
              ))
            : (
                [
                  { key: 'intro', label: '소개' },
                  { key: 'journey', label: '커리어 여정' },
                  { key: 'answers', label: '작성한 답변' },
                  { key: 'mentoring', label: '멘토링·특강' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setMentorTab(t.key)}
                  className={`py-3.5 text-[15px] whitespace-nowrap border-b-2 transition-colors ${
                    mentorTab === t.key
                      ? 'border-[#254EDB] font-bold text-[#18181B]'
                      : 'border-transparent font-medium text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
        </nav>

        {/* ============================================================
            3. 하단 콘텐츠 그리드 (좌측 메인 본문 + 우측 보조 사이드)
        ============================================================ */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* 좌측 메인 영역 (8컬럼) */}
          <div className="lg:col-span-8 space-y-9">
            {/* -------------------- [재학생 탭 콘텐츠] -------------------- */}
            {isStudent && studentTab === 'intro' && (
              <>
                {/* ① About Me */}
                {canView(profile.privacy.showDetailedBio) && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                      About Me
                    </h2>
                    {profile.bio ? (
                      <p className="text-[15px] leading-[1.7] text-[#3F3F46] whitespace-pre-line">
                        {profile.bio}
                      </p>
                    ) : isOwner ? (
                      <button
                        type="button"
                        onClick={() => openEditModal('basic')}
                        className="text-[14px] text-[#254EDB] hover:underline"
                      >
                        + 상세 자기소개를 작성해 보세요
                      </button>
                    ) : null}
                  </section>
                )}

                {/* ③ 관심 직무 & ④ 관심 산업 · 희망 기업 */}
                <section className="pb-8 border-b border-[#E4E4E7] space-y-5">
                  <h2 className="text-[20px] font-semibold text-[#18181B]">
                    진로 및 관심 분야
                  </h2>

                  {canView(profile.privacy.showInterestedJobs) && (
                    <div>
                      <div className="text-[13px] font-medium text-[#71717A] mb-2">
                        관심 직무
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {profile.interestedJobs.map((job) => (
                          <span
                            key={job}
                            className="px-3 py-1 rounded-[6px] border border-[#D4D4D8] text-[14px] font-medium text-[#18181B]"
                          >
                            {job}
                          </span>
                        ))}
                        {profile.detailJobKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2.5 py-1 text-[14px] text-[#3F3F46]"
                          >
                            {kw.startsWith('#') ? kw : `#${kw}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {canView(profile.privacy.showInterestedIndustries) &&
                    profile.interestedIndustries.length > 0 && (
                      <div>
                        <div className="text-[13px] font-medium text-[#71717A] mb-2">
                          관심 산업
                        </div>
                        <p className="text-[15px] text-[#18181B]">
                          {profile.interestedIndustries.join(' · ')}
                        </p>
                      </div>
                    )}

                  {canView(profile.privacy.showTargetCompanies) &&
                    profile.targetCompanies.length > 0 && (
                      <div>
                        <div className="text-[13px] font-medium text-[#71717A] mb-2">
                          희망 기업
                        </div>
                        <p className="text-[15px] text-[#18181B]">
                          {profile.targetCompanies.join(', ')}
                        </p>
                      </div>
                    )}
                </section>

                {/* ⑤ 요즘 나의 고민 (재학생 특화 섹션) */}
                {canView(profile.privacy.showCurrentConcerns) &&
                  (profile.currentConcerns || isOwner) && (
                    <section className="pb-8 border-b border-[#E4E4E7]">
                      <div className="flex items-center justify-between mb-1">
                        <h2 className="text-[20px] font-semibold text-[#18181B]">
                          요즘 나의 고민
                        </h2>
                        {isOwner && (
                          <span className="text-[12px] text-[#71717A]">
                            {profile.privacy.showCurrentConcerns
                              ? '공개 중'
                              : '비공개'}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#71717A] mb-3">
                        선배에게 어떤 조언을 받고 싶나요?
                      </p>
                      {profile.currentConcerns ? (
                        <blockquote className="pl-4 border-l-2 border-[#254EDB] text-[15px] leading-[1.7] text-[#18181B]">
                          {profile.currentConcerns}
                        </blockquote>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openEditModal('focus')}
                          className="text-[14px] text-[#254EDB] hover:underline"
                        >
                          + 현재 진로·취업 고민을 기록해 보세요
                        </button>
                      )}
                    </section>
                  )}

                {/* ⑥ 외부 링크 */}
                {canView(profile.privacy.showExternalLinks) &&
                  profile.externalLinks.filter((l) => isOwner || l.isPublic)
                    .length > 0 && (
                    <section>
                      <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                        외부 링크
                      </h2>
                      <div className="space-y-2">
                        {profile.externalLinks
                          .filter((l) => isOwner || l.isPublic)
                          .map((link) => (
                            <a
                              key={link.id}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-[15px] font-medium text-[#254EDB] hover:underline mr-6"
                            >
                              <span>{link.title || link.platform}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ))}
                      </div>
                    </section>
                  )}
              </>
            )}

            {isStudent && studentTab === 'edu_exp' && (
              <>
                {/* ① 학력 및 전공 */}
                <section className="pb-8 border-b border-[#E4E4E7]">
                  <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                    학력 및 전공
                  </h2>
                  <div className="space-y-2 text-[15px] text-[#3F3F46]">
                    <div className="font-semibold text-[16px] text-[#18181B]">
                      {profile.education.university} ·{' '}
                      {profile.education.department}
                    </div>
                    <div>
                      본전공: {profile.education.primaryMajor} (
                      {profile.education.admissionYear}년 입학
                      {profile.education.grade
                        ? ` · ${profile.education.grade}`
                        : ''}
                      )
                    </div>
                    {profile.education.doubleMajor && (
                      <div>이중전공: {profile.education.doubleMajor}</div>
                    )}
                    {profile.education.minor && (
                      <div>부전공: {profile.education.minor}</div>
                    )}
                    {profile.education.microDegree && (
                      <div>마이크로디그리: {profile.education.microDegree}</div>
                    )}
                    {profile.education.exchangeExperience && (
                      <div>
                        교환학생·해외연수:{' '}
                        {profile.education.exchangeExperience}
                      </div>
                    )}
                  </div>
                </section>

                {/* ③ 주요 활동 및 경험 (LinkedIn 스타일 타임라인 목록) */}
                {canView(profile.privacy.showExperiences) && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-[20px] font-semibold text-[#18181B]">
                        주요 활동 및 경험
                      </h2>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => openEditModal('history')}
                          className="text-[13px] font-semibold text-[#254EDB] hover:underline"
                        >
                          + 경험 추가
                        </button>
                      )}
                    </div>
                    {profile.experiences.filter((e) => isOwner || e.isPublic)
                      .length > 0 ? (
                      <div className="divide-y divide-[#E4E4E7]">
                        {profile.experiences
                          .filter((e) => isOwner || e.isPublic)
                          .map((exp) => (
                            <div
                              key={exp.id}
                              className="py-4 first:pt-0 last:pb-0"
                            >
                              <div className="text-[16px] font-semibold text-[#18181B]">
                                {exp.title}
                              </div>
                              <div className="mt-0.5 text-[14px] text-[#71717A]">
                                {exp.type} · {exp.organization} · {exp.role} ·{' '}
                                {exp.startDate} ~{' '}
                                {exp.isCurrent ? '현재' : exp.endDate}
                              </div>
                              <p className="mt-2 text-[15px] leading-[1.65] text-[#3F3F46]">
                                {exp.description}
                              </p>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <p className="text-[14px] text-[#71717A]">
                        아직 등록한 경험이 없어요.
                      </p>
                    )}
                  </section>
                )}

                {/* ② 어학 및 자격증 */}
                {canView(profile.privacy.showCertifications) && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                      어학 및 자격증
                    </h2>
                    {profile.certifications.filter((c) => isOwner || c.isPublic)
                      .length > 0 ? (
                      <ul className="space-y-2.5 text-[15px]">
                        {profile.certifications
                          .filter((c) => isOwner || c.isPublic)
                          .map((cert) => (
                            <li
                              key={cert.id}
                              className="flex items-center justify-between"
                            >
                              <div>
                                <span className="font-semibold text-[#18181B]">
                                  {cert.title}
                                </span>
                                <span className="mx-2 text-[#D4D4D8]">·</span>
                                <span className="text-[#3F3F46]">
                                  {cert.scoreOrLevel}
                                </span>
                                {cert.issuer && (
                                  <span className="ml-2 text-[13px] text-[#71717A]">
                                    ({cert.issuer})
                                  </span>
                                )}
                              </div>
                              <span className="text-[13px] text-[#71717A]">
                                {cert.acquiredAt}
                              </span>
                            </li>
                          ))}
                      </ul>
                    ) : (
                      <p className="text-[14px] text-[#71717A]">
                        등록된 어학·자격증이 없습니다.
                      </p>
                    )}
                  </section>
                )}

                {/* ④ 수상 및 프로젝트 */}
                {profile.projectsAndAwards.filter((p) => isOwner || p.isPublic)
                  .length > 0 && (
                  <section>
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                      수상 및 프로젝트
                    </h2>
                    <div className="divide-y divide-[#E4E4E7]">
                      {profile.projectsAndAwards
                        .filter((p) => isOwner || p.isPublic)
                        .map((item) => (
                          <div key={item.id} className="py-3.5 first:pt-0">
                            <div className="text-[16px] font-semibold text-[#18181B]">
                              [{item.kind}] {item.title}
                            </div>
                            <div className="mt-0.5 text-[13px] text-[#71717A]">
                              {item.organization} · {item.dateOrPeriod}
                            </div>
                            <p className="mt-1.5 text-[15px] leading-[1.6] text-[#3F3F46]">
                              {item.description}
                            </p>
                          </div>
                        ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {isStudent && studentTab === 'questions' && (
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E4E7]">
                  <div className="flex gap-2">
                    {(['전체', '답변 완료', '답변 대기'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setQFilter(f)}
                        className={`h-8 px-3 rounded-[6px] text-[13px] font-medium ${
                          qFilter === f
                            ? 'bg-[#18181B] text-[#FFFFFF]'
                            : 'text-[#3F3F46] hover:bg-[#F4F4F5]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <select
                    value={qSort}
                    onChange={(e) => setQSort(e.target.value as any)}
                    className="h-8 px-2.5 border border-[#D4D4D8] rounded-[6px] text-[13px]"
                  >
                    <option value="최신순">최신순</option>
                    <option value="오래된 순">오래된 순</option>
                    <option value="공감순">공감순</option>
                  </select>
                </div>

                {!canView(profile.privacy.showPublicQuestions) ? (
                  <p className="py-10 text-center text-[14px] text-[#71717A]">
                    사용자가 질문 활동 내역을 비공개로 설정했습니다.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E4E7]">
                    <div className="py-4">
                      <div className="flex items-center gap-2 text-[12px] text-[#71717A]">
                        <span className="font-semibold text-[#15803D]">
                          답변 완료
                        </span>
                        <span>·</span>
                        <span>IT·기획/PM</span>
                        <span>·</span>
                        <span>2일 전</span>
                      </div>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-1 text-left text-[16px] font-semibold text-[#18181B] hover:text-[#254EDB]"
                      >
                        비전공자 중국학부생이 IT 서비스 기획(PM) 인턴에 지원할
                        때 필수 역량이 무엇인가요?
                      </button>
                      <div className="mt-1.5 text-[13px] text-[#71717A]">
                        답변 1개 · 공감 4개
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {isStudent && studentTab === 'mentoring' && (
              <section>
                {profile.stats.mentoringCount === 0 ||
                !canView(profile.privacy.showMentoringRecords) ? (
                  <p className="py-10 text-[15px] text-[#71717A]">
                    아직 참여한 멘토링 기록이 없습니다.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E4E7]">
                    <div className="py-4">
                      <div className="text-[13px] text-[#71717A]">
                        2026-1학기 · IT·기획/PM · 2026.05.16
                      </div>
                      <div className="mt-1 text-[16px] font-semibold text-[#18181B]">
                        중어중문 단일전공에서 판교 IT 서비스 기획자(PM)로
                        취업하기
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[13px] text-[#3F3F46]">
                        <span>멘토: 김서연</span>
                        <button
                          type="button"
                          onClick={onClose}
                          className="text-[#254EDB] hover:underline"
                        >
                          아카이브 보기 →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* -------------------- [졸업생 탭 콘텐츠] -------------------- */}
            {!isStudent && mentorTab === 'intro' && (
              <>
                {/* ① About Me */}
                {canView(profile.privacy.showDetailedBio) && profile.bio && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                      About Me
                    </h2>
                    <p className="text-[15px] leading-[1.7] text-[#3F3F46] whitespace-pre-line">
                      {profile.bio}
                    </p>
                  </section>
                )}

                {/* ② 현재 하는 일 */}
                {profile.jobDescription && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                      현재 하는 일
                    </h2>
                    <div className="text-[15px] font-semibold text-[#18181B] mb-2">
                      {canView(profile.privacy.showCompanyName) &&
                      profile.company
                        ? profile.company
                        : `${profile.industry || ''} 기업`}{' '}
                      · {profile.currentJob}
                      {canView(profile.privacy.showDepartmentAndSubJob) &&
                      profile.subDepartment
                        ? ` (${profile.subDepartment})`
                        : ''}
                    </div>
                    <p className="text-[15px] leading-[1.7] text-[#3F3F46]">
                      {profile.jobDescription}
                    </p>
                    {profile.majorProjectsSummary && (
                      <p className="mt-2.5 text-[14px] text-[#3F3F46]">
                        <span className="font-semibold text-[#18181B]">
                          주요 성과:
                        </span>{' '}
                        {profile.majorProjectsSummary}
                      </p>
                    )}
                  </section>
                )}

                {/* ③ 이런 질문에 답변할 수 있어요 */}
                {profile.expertiseKeywords.length > 0 && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                      이런 질문에 답변할 수 있어요
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {profile.expertiseKeywords.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => {
                            if (onTriggerAction) {
                              onTriggerAction({
                                type: 'ask',
                                mentorId: profile.userId,
                                mentorName: profile.name,
                                topic: kw,
                              });
                            } else {
                              showToast(
                                `'${kw}' 주제가 선택된 질문 작성창을 엽니다.`
                              );
                            }
                          }}
                          className="px-3 py-1.5 rounded-[6px] border border-[#D4D4D8] hover:border-[#254EDB] text-[14px] font-medium text-[#18181B] hover:text-[#254EDB] transition-colors"
                        >
                          {kw.startsWith('#') ? kw : `#${kw}`}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* ④ 이런 이야기를 나눌 수 있어요 */}
                {profile.mentoringTopics.length > 0 && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                      이런 이야기를 나눌 수 있어요
                    </h2>
                    <div className="divide-y divide-[#E4E4E7]">
                      {profile.mentoringTopics.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            if (onTriggerAction) {
                              onTriggerAction({
                                type: 'ask',
                                mentorId: profile.userId,
                                mentorName: profile.name,
                                topic: topic.title,
                              });
                            } else {
                              showToast(
                                `'${topic.title}' 상담 주제가 입력된 질문창을 엽니다.`
                              );
                            }
                          }}
                          className="w-full py-3.5 first:pt-0 last:pb-0 text-left group"
                        >
                          <div className="text-[16px] font-semibold text-[#18181B] group-hover:text-[#254EDB] transition-colors">
                            {topic.title} →
                          </div>
                          <p className="mt-1 text-[14px] leading-[1.6] text-[#3F3F46]">
                            {topic.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* ⑤ 대학생 때의 나 */}
                <section className="pb-8 border-b border-[#E4E4E7]">
                  <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                    대학생 때의 나
                  </h2>
                  <div className="space-y-1.5 text-[15px] text-[#3F3F46]">
                    <div>본전공: {profile.education.primaryMajor}</div>
                    {profile.education.doubleMajor && (
                      <div>이중전공: {profile.education.doubleMajor}</div>
                    )}
                    {profile.education.minor && (
                      <div>부전공: {profile.education.minor}</div>
                    )}
                    {profile.education.exchangeExperience && (
                      <div>
                        교환학생·해외연수:{' '}
                        {profile.education.exchangeExperience}
                      </div>
                    )}
                    {profile.experiences
                      .filter((e) => isOwner || e.isPublic)
                      .map((exp) => (
                        <div key={exp.id}>
                          {exp.type}: {exp.title} ({exp.organization}) —{' '}
                          {exp.description}
                        </div>
                      ))}
                  </div>
                </section>

                {/* ⑥ 나의 취업 준비 과정 */}
                {profile.jobPreparation &&
                  Object.values(profile.jobPreparation).some(Boolean) && (
                    <section className="pb-8 border-b border-[#E4E4E7]">
                      <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                        나의 취업 준비 과정
                      </h2>
                      <dl className="space-y-3 text-[15px] leading-[1.65]">
                        {profile.jobPreparation.prepPeriod && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              취업 준비 기간
                            </dt>
                            <dd className="text-[#18181B]">
                              {profile.jobPreparation.prepPeriod}
                            </dd>
                          </div>
                        )}
                        {profile.jobPreparation.certificationsSummary && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              어학 및 자격증
                            </dt>
                            <dd className="text-[#18181B]">
                              {profile.jobPreparation.certificationsSummary}
                            </dd>
                          </div>
                        )}
                        {profile.jobPreparation.internSummary && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              인턴 및 실무 경험
                            </dt>
                            <dd className="text-[#18181B]">
                              {profile.jobPreparation.internSummary}
                            </dd>
                          </div>
                        )}
                        {profile.jobPreparation.resumeTips && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              자기소개서 준비
                            </dt>
                            <dd className="text-[#3F3F46]">
                              {profile.jobPreparation.resumeTips}
                            </dd>
                          </div>
                        )}
                        {profile.jobPreparation.interviewTips && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              필기 및 면접 준비
                            </dt>
                            <dd className="text-[#3F3F46]">
                              {profile.jobPreparation.interviewTips}
                            </dd>
                          </div>
                        )}
                        {profile.jobPreparation.mostHelpful && (
                          <div>
                            <dt className="text-[13px] font-semibold text-[#71717A]">
                              가장 도움이 되었던 경험
                            </dt>
                            <dd className="text-[#3F3F46]">
                              {profile.jobPreparation.mostHelpful}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </section>
                  )}

                {/* ⑦ 후배들에게 전하는 말 (브랜드 블루 왼쪽 인용문 스타일) */}
                {profile.messageToJuniors && (
                  <section className="pb-8 border-b border-[#E4E4E7]">
                    <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                      후배들에게 전하는 말
                    </h2>
                    <blockquote className="pl-4 border-l-2 border-[#254EDB] text-[16px] leading-[1.7] font-medium text-[#18181B]">
                      “{profile.messageToJuniors}”
                    </blockquote>
                  </section>
                )}

                {/* ⑧ 외부 링크 */}
                {canView(profile.privacy.showExternalLinks) &&
                  profile.externalLinks.filter((l) => isOwner || l.isPublic)
                    .length > 0 && (
                    <section>
                      <h2 className="text-[20px] font-semibold text-[#18181B] mb-3">
                        외부 링크
                      </h2>
                      <div className="flex flex-wrap gap-5">
                        {profile.externalLinks
                          .filter((l) => isOwner || l.isPublic)
                          .map((link) => (
                            <a
                              key={link.id}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#254EDB] hover:underline"
                            >
                              {link.title || link.platform}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ))}
                      </div>
                    </section>
                  )}
              </>
            )}

            {/* 5. 커리어 여정 — Career Journey (세로형 타임라인) */}
            {!isStudent && mentorTab === 'journey' && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-[20px] font-semibold text-[#18181B]">
                      커리어 여정
                    </h2>
                    <p className="mt-0.5 text-[14px] text-[#71717A]">
                      대학생활부터 현재 직무까지 선배가 걸어온 시간의
                      흐름입니다.
                    </p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => openEditModal('history')}
                      className="h-9 px-3.5 rounded-[8px] border border-[#D4D4D8] hover:bg-[#F4F4F5] text-[13px] font-semibold text-[#18181B]"
                    >
                      + 커리어 추가
                    </button>
                  )}
                </div>

                {!canView(profile.privacy.showCareerJourney) ? (
                  <p className="py-10 text-[14px] text-[#71717A]">
                    비공개로 설정된 커리어 여정입니다.
                  </p>
                ) : sortedJourney.length === 0 ? (
                  <p className="py-10 text-[14px] text-[#71717A]">
                    아직 등록된 커리어 여정이 없습니다.
                  </p>
                ) : (
                  <div className="relative pl-2">
                    {sortedJourney.map((ev, idx) => {
                      const isLast = idx === sortedJourney.length - 1;
                      return (
                        <div
                          key={ev.id}
                          className="relative flex gap-5 sm:gap-7 pb-8 last:pb-0"
                        >
                          {/* 왼쪽: 연도·기간 */}
                          <div className="w-24 sm:w-28 shrink-0 text-right pt-0.5">
                            <div
                              className={`text-[13px] font-semibold ${
                                ev.isCurrent
                                  ? 'text-[#254EDB]'
                                  : 'text-[#18181B]'
                              }`}
                            >
                              {ev.isCurrent ? '현재' : ev.startDate}
                            </div>
                            {ev.gradeLabel && (
                              <div className="text-[12px] text-[#71717A] mt-0.5">
                                {ev.gradeLabel}
                              </div>
                            )}
                          </div>

                          {/* 중앙: 얇은 세로 연결선과 이벤트 표시점 */}
                          <div className="relative flex flex-col items-center">
                            <div
                              className={`w-2.5 h-2.5 rounded-full mt-1.5 z-10 ${
                                ev.isCurrent
                                  ? 'bg-[#254EDB] ring-4 ring-[#254EDB]/15'
                                  : 'bg-[#18181B]'
                              }`}
                            />
                            {!isLast && (
                              <div className="w-[1px] flex-1 bg-[#E4E4E7] mt-1" />
                            )}
                          </div>

                          {/* 오른쪽: 활동명, 소속 기관, 상세 설명 */}
                          <div className="flex-1 pb-2">
                            <div className="text-[12px] font-medium text-[#71717A]">
                              {ev.type} · {ev.startDate}
                              {ev.isCurrent
                                ? ' ~ 현재'
                                : ev.endDate
                                ? ` ~ ${ev.endDate}`
                                : ''}
                            </div>
                            <h3
                              className={`mt-0.5 text-[16px] font-semibold ${
                                ev.isCurrent
                                  ? 'text-[#254EDB]'
                                  : 'text-[#18181B]'
                              }`}
                            >
                              {ev.title}
                            </h3>
                            {ev.organization && (
                              <div className="text-[14px] font-medium text-[#3F3F46] mt-0.5">
                                {ev.organization}
                              </div>
                            )}
                            {ev.description && (
                              <p className="mt-2 text-[15px] leading-[1.65] text-[#3F3F46]">
                                {ev.description}
                              </p>
                            )}
                            {ev.learning && (
                              <p className="mt-1.5 text-[14px] text-[#71717A]">
                                배운 점: {ev.learning}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 6-1. 작성한 답변 탭 */}
            {!isStudent && mentorTab === 'answers' && (
              <section>
                <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7]">
                  <h2 className="text-[20px] font-semibold text-[#18181B]">
                    작성한 답변 ({profile.stats.answeredCount})
                  </h2>
                  <select
                    value={ansSort}
                    onChange={(e) => setAnsSort(e.target.value as any)}
                    className="h-8 px-2.5 border border-[#D4D4D8] rounded-[6px] text-[13px]"
                  >
                    <option value="최신순">최신순</option>
                    <option value="도움이 됐어요순">
                      도움이 됐어요가 많은 순
                    </option>
                  </select>
                </div>
                <div className="divide-y divide-[#E4E4E7]">
                  <div className="py-5">
                    <div className="text-[12px] text-[#71717A]">
                      {profile.currentJob || '커리어'} · 1일 전
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-1 text-left text-[16px] font-semibold text-[#18181B] hover:text-[#254EDB]"
                    >
                      후배들이 가장 많이 묻는 {profile.currentJob} 직무 준비
                      핵심 전략
                    </button>
                    <p className="mt-2 text-[15px] leading-[1.65] text-[#3F3F46] line-clamp-2">
                      단순 스펙 나열보다 본인이 전공과 경험을 통해 어떤 문제를
                      해결했는지 구체적인 수치와 맥락으로 연결하는 것이
                      중요합니다...
                    </p>
                    <div className="mt-2.5 text-[13px] text-[#71717A]">
                      도움이 됐어요 14 · 댓글 3
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 6-2. 멘토링·특강 탭 */}
            {!isStudent && mentorTab === 'mentoring' && (
              <section>
                <h2 className="text-[20px] font-semibold text-[#18181B] mb-4">
                  멘토링·특강 기록
                </h2>
                {profile.stats.mentoringCount === 0 ? (
                  <p className="py-8 text-[14px] text-[#71717A]">
                    참여한 아카이브 행사 기록이 없습니다.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E4E4E7]">
                    <div className="py-4">
                      <div className="text-[13px] text-[#71717A]">
                        2026-1학기 · 학과 멘토링 · {profile.currentJob}
                      </div>
                      <div className="mt-1 text-[16px] font-semibold text-[#18181B]">
                        {profile.currentJob} 실무 및 취업 준비 멘토링
                      </div>
                      <div className="mt-1.5 flex items-center gap-3 text-[13px] text-[#3F3F46]">
                        <span>멘토: {profile.name}</span>
                        <span>·</span>
                        <span>Q&A 8개</span>
                        <button
                          type="button"
                          onClick={onClose}
                          className="text-[#254EDB] hover:underline"
                        >
                          아카이브 보기 →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* 우측 보조 사이드바 (4컬럼) */}
          <aside className="lg:col-span-4 space-y-6">
            {/* 7. 신규 개인화 기능 — 나와 선배의 공통점 (로그인한 재학생이 졸업생 조회 시에만 표시) */}
            {viewerProfile &&
              viewerProfile.role === '재학생' &&
              !isStudent &&
              !isOwner &&
              commonPoints.length > 0 && (
                <div className="p-5 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA]">
                  <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#18181B]">
                    <Users className="w-4 h-4 text-[#18181B]" />
                    나와 선배의 공통점
                  </div>
                  <p className="mt-1.5 text-[14px] text-[#3F3F46]">
                    <span className="font-semibold text-[#18181B]">
                      {viewerProfile.name}
                    </span>
                    님과 이 선배는{' '}
                    <span className="font-semibold text-[#18181B]">
                      {commonPoints.length}가지 공통점
                    </span>
                    이 있어요.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {commonPoints.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-[13px] text-[#18181B]"
                      >
                        <Check className="w-4 h-4 text-[#254EDB] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            {/* 6-3. 멘토 활동 배지 (졸업생 프로필) */}
            {!isStudent && profile.stats.badges.length > 0 && (
              <div className="p-5 rounded-[10px] border border-[#E4E4E7] bg-[#FFFFFF]">
                <h3 className="text-[15px] font-semibold text-[#18181B] mb-3">
                  멘토 활동 배지
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.stats.badges.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBadge(b)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#D4D4D8] hover:border-[#254EDB] text-[13px] font-medium text-[#18181B]"
                    >
                      <Award className="w-3.5 h-3.5 text-[#254EDB]" />
                      {b.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 본인 전용 빠른 관리 요약 */}
            {isOwner && (
              <div className="p-5 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] space-y-2.5">
                <h3 className="text-[14px] font-semibold text-[#18181B]">
                  프로필 관리
                </h3>
                <p className="text-[13px] leading-[1.5] text-[#71717A]">
                  각 항목별 공개 범위를 설정하거나 경력·경험 항목을 추가할 수
                  있습니다.
                </p>
                <div className="pt-1 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal('history')}
                    className="w-full h-9 px-3 rounded-[7px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#18181B] text-left"
                  >
                    +{' '}
                    {isStudent
                      ? '학력·경험 및 자격증 관리'
                      : '커리어 여정·경력 관리'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal('privacy')}
                    className="w-full h-9 px-3 rounded-[7px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#18181B] text-left"
                  >
                    개인정보 및 공개 범위 설정
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      {/* ============================================================
          배지 상세 안내 모달
      ============================================================ */}
      {selectedBadge && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[12px] w-full max-w-[360px] p-6"
          >
            <div className="flex items-center gap-2 text-[17px] font-bold text-[#18181B]">
              <Award className="w-5 h-5 text-[#254EDB]" />
              {selectedBadge.title}
            </div>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#3F3F46]">
              {selectedBadge.description}
            </p>
            <div className="mt-3 pt-3 border-t border-[#E4E4E7] text-[12px] text-[#71717A]">
              획득 조건: {selectedBadge.condition}
            </div>
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="mt-4 w-full h-9 rounded-[8px] bg-[#18181B] text-[#FFFFFF] text-[13px] font-semibold"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* ============================================================
          8. 프로필 수정 모달 (카테고리별 4탭 구조)
      ============================================================ */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] w-full max-w-[760px] max-h-[90vh] flex flex-col">
            {/* 모달 헤더 */}
            <div className="shrink-0 px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <div>
                <h2 className="text-[18px] font-bold text-[#18181B]">
                  프로필 수정
                </h2>
                <p className="text-[12px] text-[#71717A]">
                  탭을 이동해도 입력한 내용이 유지되며, 하단 저장하기를 눌러야
                  반영됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="text-[#71717A] hover:text-[#18181B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 4개 카테고리 탭 */}
            <div className="shrink-0 bg-[#FFFFFF] px-6 border-b border-[#E4E4E7] flex gap-6 overflow-x-auto">
              {(
                [
                  { key: 'basic', label: '기본 정보' },
                  {
                    key: 'history',
                    label: isStudent ? '학력·경험' : '학력·경력',
                  },
                  {
                    key: 'focus',
                    label: isStudent ? '관심 분야' : '멘토링 설정',
                  },
                  { key: 'privacy', label: '공개 설정' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setEditTab(t.key)}
                  className={`py-3 text-[14px] whitespace-nowrap border-b-2 ${
                    editTab === t.key
                      ? 'border-[#254EDB] font-bold text-[#18181B]'
                      : 'border-transparent font-medium text-[#71717A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* 모달 본문 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {editError && (
                <div className="p-3 rounded-[8px] border border-[#B91C1C]/30 bg-[#FEF2F2] text-[13px] text-[#B91C1C]">
                  {editError}
                </div>
              )}

              {/* 탭 1: 기본 정보 */}
              {editTab === 'basic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium mb-1">
                        이름 *
                      </label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) =>
                          updateDraft((p) => ({ ...p, name: e.target.value }))
                        }
                        className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">
                        학번 *
                      </label>
                      <input
                        type="text"
                        value={draft.studentId}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            studentId: e.target.value,
                          }))
                        }
                        className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium mb-1">
                        학과 *
                      </label>
                      <input
                        type="text"
                        value={draft.department}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            department: e.target.value,
                          }))
                        }
                        className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                      />
                    </div>
                  </div>

                  {isStudent ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-medium mb-1">
                          현재 학년
                        </label>
                        <select
                          value={draft.grade || '2학년'}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              grade: e.target.value,
                            }))
                          }
                          className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px] bg-[#FFFFFF]"
                        >
                          {[
                            '1학년',
                            '2학년',
                            '3학년',
                            '4학년',
                            '수료·졸업유예',
                          ].map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium mb-1">
                          진로 준비 상태
                        </label>
                        <select
                          value={draft.careerStatus || '진로 탐색 중'}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              careerStatus: e.target
                                .value as CareerStatusOption,
                            }))
                          }
                          className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px] bg-[#FFFFFF]"
                        >
                          {CAREER_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12px] font-medium mb-1">
                          현재 기업명
                        </label>
                        <input
                          type="text"
                          value={draft.company || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              company: e.target.value,
                            }))
                          }
                          className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium mb-1">
                          현재 직무
                        </label>
                        <select
                          value={draft.currentJob || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              currentJob: e.target.value,
                            }))
                          }
                          className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px] bg-[#FFFFFF]"
                        >
                          <option value="">선택</option>
                          {JOB_CATEGORIES.map((j) => (
                            <option key={j} value={j}>
                              {j}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[12px] font-medium mb-1">
                          경력 연차
                        </label>
                        <input
                          type="text"
                          value={draft.careerYears || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              careerYears: e.target.value,
                            }))
                          }
                          placeholder="예: 4년 차"
                          className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[12px] font-medium mb-1">
                      한 줄 자기소개
                    </label>
                    <input
                      type="text"
                      value={draft.headline}
                      onChange={(e) =>
                        updateDraft((p) => ({ ...p, headline: e.target.value }))
                      }
                      className="w-full h-10 px-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium mb-1">
                      상세 자기소개 (About Me)
                    </label>
                    <textarea
                      rows={4}
                      value={draft.bio}
                      onChange={(e) =>
                        updateDraft((p) => ({ ...p, bio: e.target.value }))
                      }
                      className="w-full p-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                    />
                  </div>

                  {!isStudent && (
                    <div>
                      <label className="block text-[12px] font-medium mb-1">
                        현재 담당 업무 상세
                      </label>
                      <textarea
                        rows={3}
                        value={draft.jobDescription || ''}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            jobDescription: e.target.value,
                          }))
                        }
                        className="w-full p-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 탭 2: 학력·경험 (졸업생은 커리어 여정 포함) */}
              {editTab === 'history' && (
                <div className="space-y-6">
                  {/* 학력 세부 */}
                  <div className="space-y-3 pb-5 border-b border-[#E4E4E7]">
                    <h3 className="text-[15px] font-semibold text-[#18181B]">
                      학력 및 전공 세부
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={draft.education.doubleMajor || ''}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              doubleMajor: e.target.value,
                            },
                          }))
                        }
                        placeholder="이중전공 (선택)"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                      />
                      <input
                        type="text"
                        value={draft.education.minor || ''}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              minor: e.target.value,
                            },
                          }))
                        }
                        placeholder="부전공 (선택)"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                      />
                      <input
                        type="text"
                        value={draft.education.exchangeExperience || ''}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            education: {
                              ...p.education,
                              exchangeExperience: e.target.value,
                            },
                          }))
                        }
                        placeholder="교환학생·해외연수 경험 (선택)"
                        className="sm:col-span-2 h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                      />
                    </div>
                  </div>

                  {/* 졸업생 전용: 커리어 여정 타임라인 관리 */}
                  {!isStudent && (
                    <div className="space-y-3 pb-5 border-b border-[#E4E4E7]">
                      <h3 className="text-[15px] font-semibold text-[#18181B]">
                        커리어 여정 타임라인 관리
                      </h3>
                      <div className="space-y-2">
                        {draft.careerJourney.map((ev) => (
                          <div
                            key={ev.id}
                            className="p-3 rounded-[8px] border border-[#E4E4E7] flex items-center justify-between gap-2 text-[13px]"
                          >
                            <div>
                              <span className="font-semibold text-[#18181B]">
                                {ev.title}
                              </span>
                              <span className="text-[#71717A] ml-2">
                                ({ev.type} · {ev.startDate} ~{' '}
                                {ev.isCurrent ? '현재' : ev.endDate})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((p) => ({
                                  ...p,
                                  careerJourney: p.careerJourney.filter(
                                    (item) => item.id !== ev.id
                                  ),
                                }))
                              }
                              className="text-[#71717A] hover:text-[#B91C1C]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="p-3.5 rounded-[8px] bg-[#FAFAFA] border border-[#E4E4E7] space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={newJourney.type}
                            onChange={(e) =>
                              setNewJourney({
                                ...newJourney,
                                type: e.target.value as JourneyEventType,
                              })
                            }
                            className="h-9 px-2.5 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                          >
                            {JOURNEY_TYPES.map((jt) => (
                              <option key={jt} value={jt}>
                                {jt}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={newJourney.title}
                            onChange={(e) =>
                              setNewJourney({
                                ...newJourney,
                                title: e.target.value,
                              })
                            }
                            placeholder="활동명 또는 직책 *"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                          />
                          <input
                            type="text"
                            value={newJourney.organization}
                            onChange={(e) =>
                              setNewJourney({
                                ...newJourney,
                                organization: e.target.value,
                              })
                            }
                            placeholder="소속 기관"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                          />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 items-center">
                          <input
                            type="text"
                            value={newJourney.startDate}
                            onChange={(e) =>
                              setNewJourney({
                                ...newJourney,
                                startDate: e.target.value,
                              })
                            }
                            placeholder="시작일 (예: 2022.03) *"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                          />
                          <input
                            type="text"
                            disabled={newJourney.isCurrent}
                            value={newJourney.endDate}
                            onChange={(e) =>
                              setNewJourney({
                                ...newJourney,
                                endDate: e.target.value,
                              })
                            }
                            placeholder="종료일 (예: 2024.02)"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF] disabled:bg-[#F4F4F5]"
                          />
                          <label className="flex items-center gap-1.5 text-[12px] text-[#3F3F46]">
                            <input
                              type="checkbox"
                              checked={newJourney.isCurrent}
                              onChange={(e) =>
                                setNewJourney({
                                  ...newJourney,
                                  isCurrent: e.target.checked,
                                })
                              }
                            />
                            현재 진행 중
                          </label>
                        </div>
                        <input
                          type="text"
                          value={newJourney.description}
                          onChange={(e) =>
                            setNewJourney({
                              ...newJourney,
                              description: e.target.value,
                            })
                          }
                          placeholder="상세 설명"
                          className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              !newJourney.title.trim() ||
                              !newJourney.startDate.trim()
                            )
                              return;
                            updateDraft((p) => ({
                              ...p,
                              careerJourney: [
                                ...p.careerJourney,
                                {
                                  ...newJourney,
                                  id: `j-${Date.now()}`,
                                  userId: p.userId,
                                },
                              ],
                            }));
                            setNewJourney({
                              type: '첫 직장 입사',
                              title: '',
                              organization: '',
                              startDate: '',
                              endDate: '',
                              isCurrent: false,
                              gradeLabel: '',
                              description: '',
                              learning: '',
                              isPublic: true,
                            });
                          }}
                          className="h-8 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          커리어 이벤트 추가
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 주요 활동 및 경험 반복 입력 */}
                  <div className="space-y-3 pb-5 border-b border-[#E4E4E7]">
                    <h3 className="text-[15px] font-semibold text-[#18181B]">
                      주요 활동 및 경험
                    </h3>
                    {draft.experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="p-3 rounded-[8px] border border-[#E4E4E7] flex items-center justify-between text-[13px]"
                      >
                        <div>
                          <span className="font-semibold text-[#18181B]">
                            {exp.title}
                          </span>
                          <span className="text-[#71717A] ml-2">
                            ({exp.type} · {exp.organization})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              experiences: p.experiences.filter(
                                (i) => i.id !== exp.id
                              ),
                            }))
                          }
                          className="text-[#71717A] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <div className="p-3.5 rounded-[8px] bg-[#FAFAFA] border border-[#E4E4E7] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <select
                          value={newExp.type}
                          onChange={(e) =>
                            setNewExp({
                              ...newExp,
                              type: e.target.value as ExperienceType,
                            })
                          }
                          className="h-9 px-2.5 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        >
                          {EXPERIENCE_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={newExp.title}
                          onChange={(e) =>
                            setNewExp({ ...newExp, title: e.target.value })
                          }
                          placeholder="활동명 *"
                          className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        />
                        <input
                          type="text"
                          value={newExp.organization}
                          onChange={(e) =>
                            setNewExp({
                              ...newExp,
                              organization: e.target.value,
                            })
                          }
                          placeholder="소속 기관 *"
                          className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newExp.role}
                          onChange={(e) =>
                            setNewExp({ ...newExp, role: e.target.value })
                          }
                          placeholder="역할 (예: 기획 팀장)"
                          className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        />
                        <input
                          type="text"
                          value={newExp.startDate}
                          onChange={(e) =>
                            setNewExp({ ...newExp, startDate: e.target.value })
                          }
                          placeholder="기간 (예: 2026.03 ~ 현재)"
                          className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                        />
                      </div>
                      <input
                        type="text"
                        value={newExp.description}
                        onChange={(e) =>
                          setNewExp({ ...newExp, description: e.target.value })
                        }
                        placeholder="활동 내용 및 주요 성과"
                        className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px] bg-[#FFFFFF]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newExp.title.trim()) return;
                          updateDraft((p) => ({
                            ...p,
                            experiences: [
                              ...p.experiences,
                              { ...newExp, id: `exp-${Date.now()}` },
                            ],
                          }));
                          setNewExp({
                            type: '인턴',
                            title: '',
                            organization: '',
                            role: '',
                            startDate: '',
                            endDate: '',
                            isCurrent: false,
                            description: '',
                            isPublic: true,
                          });
                        }}
                        className="h-8 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        경험 추가
                      </button>
                    </div>
                  </div>

                  {/* 어학 및 자격증 반복 입력 */}
                  <div className="space-y-3">
                    <h3 className="text-[15px] font-semibold text-[#18181B]">
                      어학 및 자격증
                    </h3>
                    {draft.certifications.map((c) => (
                      <div
                        key={c.id}
                        className="p-2.5 rounded-[8px] border border-[#E4E4E7] flex items-center justify-between text-[13px]"
                      >
                        <div>
                          <span className="font-semibold text-[#18181B]">
                            {c.title}
                          </span>{' '}
                          · {c.scoreOrLevel} ({c.acquiredAt})
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => ({
                              ...p,
                              certifications: p.certifications.filter(
                                (i) => i.id !== c.id
                              ),
                            }))
                          }
                          className="text-[#71717A] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newCert.title}
                        onChange={(e) =>
                          setNewCert({ ...newCert, title: e.target.value })
                        }
                        placeholder="시험/자격증명"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                      />
                      <input
                        type="text"
                        value={newCert.scoreOrLevel}
                        onChange={(e) =>
                          setNewCert({
                            ...newCert,
                            scoreOrLevel: e.target.value,
                          })
                        }
                        placeholder="점수/등급"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                      />
                      <input
                        type="text"
                        value={newCert.acquiredAt}
                        onChange={(e) =>
                          setNewCert({ ...newCert, acquiredAt: e.target.value })
                        }
                        placeholder="취득일 (2026.05)"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newCert.title.trim()) return;
                          updateDraft((p) => ({
                            ...p,
                            certifications: [
                              ...p.certifications,
                              { ...newCert, id: `cert-${Date.now()}` },
                            ],
                          }));
                          setNewCert({
                            title: '',
                            scoreOrLevel: '',
                            acquiredAt: '',
                            issuer: '',
                            isPublic: false,
                          });
                        }}
                        className="h-9 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold"
                      >
                        + 추가
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 탭 3: 관심 분야 (재학생) / 멘토링 설정 (졸업생) */}
              {editTab === 'focus' && (
                <div className="space-y-5">
                  {isStudent ? (
                    <>
                      <div>
                        <label className="block text-[13px] font-semibold mb-2">
                          관심 직무 (복수 선택)
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {JOB_CATEGORIES.map((job) => {
                            const active = draft.interestedJobs.includes(job);
                            return (
                              <button
                                key={job}
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    interestedJobs: active
                                      ? p.interestedJobs.filter(
                                          (j) => j !== job
                                        )
                                      : [...p.interestedJobs, job],
                                  }))
                                }
                                className={`h-8 px-3 rounded-[6px] border text-[13px] ${
                                  active
                                    ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB] font-semibold'
                                    : 'border-[#D4D4D8] text-[#3F3F46]'
                                }`}
                              >
                                {job}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-2">
                          관심 산업 (복수 선택)
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {INDUSTRY_OPTIONS.map((ind) => {
                            const active =
                              draft.interestedIndustries.includes(ind);
                            return (
                              <button
                                key={ind}
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    interestedIndustries: active
                                      ? p.interestedIndustries.filter(
                                          (i) => i !== ind
                                        )
                                      : [...p.interestedIndustries, ind],
                                  }))
                                }
                                className={`h-8 px-3 rounded-[6px] border text-[13px] ${
                                  active
                                    ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB] font-semibold'
                                    : 'border-[#D4D4D8] text-[#3F3F46]'
                                }`}
                              >
                                {ind}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-1.5">
                          희망 기업 추가 (선택)
                        </label>
                        <div className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={newTargetCompany}
                            onChange={(e) =>
                              setNewTargetCompany(e.target.value)
                            }
                            placeholder="기업명 입력"
                            className="flex-1 h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newTargetCompany.trim()) return;
                              updateDraft((p) => ({
                                ...p,
                                targetCompanies: [
                                  ...p.targetCompanies,
                                  newTargetCompany.trim(),
                                ],
                              }));
                              setNewTargetCompany('');
                            }}
                            className="h-9 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold"
                          >
                            추가
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {draft.targetCompanies.map((tc) => (
                            <span
                              key={tc}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#D4D4D8] text-[12px]"
                            >
                              {tc}
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    targetCompanies: p.targetCompanies.filter(
                                      (x) => x !== tc
                                    ),
                                  }))
                                }
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-1">
                          요즘 나의 고민 (선배에게 어떤 조언을 받고 싶나요?)
                        </label>
                        <textarea
                          rows={3}
                          value={draft.currentConcerns || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              currentConcerns: e.target.value,
                            }))
                          }
                          className="w-full p-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 text-[14px] font-medium">
                          <input
                            type="checkbox"
                            checked={draft.questionAvailable}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                questionAvailable: e.target.checked,
                              }))
                            }
                          />
                          질문 수신 허용
                        </label>
                        <label className="flex items-center gap-2 text-[14px] font-medium">
                          <input
                            type="checkbox"
                            checked={draft.coffeeChatAvailable}
                            onChange={(e) =>
                              updateDraft((p) => ({
                                ...p,
                                coffeeChatAvailable: e.target.checked,
                              }))
                            }
                          />
                          커피챗 신청 허용
                        </label>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-1.5">
                          전문 분야 키워드
                        </label>
                        <div className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={newKeyword}
                            onChange={(e) => setNewKeyword(e.target.value)}
                            placeholder="예: #서비스기획"
                            className="flex-1 h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newKeyword.trim()) return;
                              updateDraft((p) => ({
                                ...p,
                                expertiseKeywords: [
                                  ...p.expertiseKeywords,
                                  newKeyword.trim(),
                                ],
                              }));
                              setNewKeyword('');
                            }}
                            className="h-9 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold"
                          >
                            추가
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {draft.expertiseKeywords.map((kw) => (
                            <span
                              key={kw}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#D4D4D8] text-[12px]"
                            >
                              {kw}
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    expertiseKeywords:
                                      p.expertiseKeywords.filter(
                                        (x) => x !== kw
                                      ),
                                  }))
                                }
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-1.5">
                          상담 가능 주제 추가
                        </label>
                        <div className="space-y-2 mb-2">
                          {draft.mentoringTopics.map((t) => (
                            <div
                              key={t.id}
                              className="p-2.5 rounded-[7px] border border-[#E4E4E7] flex items-center justify-between text-[13px]"
                            >
                              <span>
                                <strong>{t.title}</strong> — {t.description}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    mentoringTopics: p.mentoringTopics.filter(
                                      (x) => x.id !== t.id
                                    ),
                                  }))
                                }
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={newTopic.title}
                            onChange={(e) =>
                              setNewTopic({
                                ...newTopic,
                                title: e.target.value,
                              })
                            }
                            placeholder="주제 제목"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                          />
                          <input
                            type="text"
                            value={newTopic.description}
                            onChange={(e) =>
                              setNewTopic({
                                ...newTopic,
                                description: e.target.value,
                              })
                            }
                            placeholder="간단한 설명"
                            className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newTopic.title.trim()) return;
                              updateDraft((p) => ({
                                ...p,
                                mentoringTopics: [
                                  ...p.mentoringTopics,
                                  { ...newTopic, id: `top-${Date.now()}` },
                                ],
                              }));
                              setNewTopic({ title: '', description: '' });
                            }}
                            className="h-9 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold"
                          >
                            + 주제 추가
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold mb-1">
                          후배들에게 전하는 말
                        </label>
                        <textarea
                          rows={3}
                          value={draft.messageToJuniors || ''}
                          onChange={(e) =>
                            updateDraft((p) => ({
                              ...p,
                              messageToJuniors: e.target.value,
                            }))
                          }
                          className="w-full p-3 border border-[#D4D4D8] rounded-[8px] text-[14px]"
                        />
                      </div>
                    </>
                  )}

                  {/* 공통 외부 링크 검증 및 등록 */}
                  <div className="pt-4 border-t border-[#E4E4E7]">
                    <label className="block text-[13px] font-semibold mb-1.5">
                      외부 링크 (URL 검증 적용)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newLink.title}
                        onChange={(e) =>
                          setNewLink({ ...newLink, title: e.target.value })
                        }
                        placeholder="링크 제목 (예: LinkedIn)"
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                      />
                      <input
                        type="url"
                        value={newLink.url}
                        onChange={(e) =>
                          setNewLink({ ...newLink, url: e.target.value })
                        }
                        placeholder="https://..."
                        className="h-9 px-3 border border-[#D4D4D8] rounded-[7px] text-[13px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!isValidUrl(newLink.url)) {
                            setEditError(
                              '올바른 URL(https://...) 형식을 입력해 주세요.'
                            );
                            return;
                          }
                          setEditError(null);
                          updateDraft((p) => ({
                            ...p,
                            externalLinks: [
                              ...p.externalLinks,
                              { ...newLink, id: `lnk-${Date.now()}` },
                            ],
                          }));
                          setNewLink({
                            platform: 'LinkedIn',
                            title: '',
                            url: '',
                            isPublic: true,
                          });
                        }}
                        className="h-9 px-3 rounded-[7px] bg-[#18181B] text-[#FFFFFF] text-[12px] font-semibold"
                      >
                        + 링크 등록
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 탭 4: 개인정보 및 공개 범위 설정 */}
              {editTab === 'privacy' && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-[8px] bg-[#FAFAFA] border border-[#E4E4E7] text-[13px] text-[#3F3F46]">
                    <Lock className="w-4 h-4 inline mr-1.5 text-[#18181B]" />
                    이메일·비밀번호 등 인증 정보와 익명 질문은 항상 비공개로
                    보호되며, 비공개로 설정된 항목은 검색 및 공통점 비교에서도
                    제외됩니다.
                  </div>

                  <div className="divide-y divide-[#E4E4E7]">
                    {(
                      [
                        {
                          key: 'showDepartmentAndId',
                          label: '학과 및 학번 공개',
                        },
                        { key: 'showDetailedBio', label: '상세 자기소개 공개' },
                        {
                          key: 'showCertifications',
                          label: '어학 및 자격증 공개 (민감 정보)',
                        },
                        {
                          key: 'showExperiences',
                          label: '학부 활동 및 경험 공개',
                        },
                        { key: 'showExternalLinks', label: '외부 링크 공개' },
                        ...(isStudent
                          ? [
                              {
                                key: 'showInterestedJobs',
                                label: '관심 직무 공개',
                              },
                              {
                                key: 'showInterestedIndustries',
                                label: '관심 산업 공개',
                              },
                              {
                                key: 'showTargetCompanies',
                                label: '희망 기업 공개',
                              },
                              {
                                key: 'showCurrentConcerns',
                                label: '요즘 나의 고민 공개',
                              },
                              {
                                key: 'showPublicQuestions',
                                label: '실명 질문 활동 공개',
                              },
                              {
                                key: 'showMentoringRecords',
                                label: '멘토링 참여 기록 공개',
                              },
                            ]
                          : [
                              {
                                key: 'showCompanyName',
                                label:
                                  '현재 기업명 공개 (OFF 시 산업·직무만 표시)',
                              },
                              {
                                key: 'showCareerYears',
                                label: '경력 연차 공개',
                              },
                              {
                                key: 'showCareerJourney',
                                label: '커리어 여정 타임라인 공개',
                              },
                              {
                                key: 'showMentorPoints',
                                label: '누적 멘토 포인트 공개',
                              },
                            ]),
                      ] as {
                        key: keyof ExtendedCareerProfile['privacy'];
                        label: string;
                      }[]
                    ).map((item) => {
                      const checked = draft.privacy[item.key];
                      return (
                        <label
                          key={item.key}
                          className="py-3 flex items-center justify-between cursor-pointer text-[14px]"
                        >
                          <span className="text-[#18181B]">{item.label}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                privacy: { ...p.privacy, [item.key]: !checked },
                              }))
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border text-[12px] font-semibold ${
                              checked
                                ? 'border-[#254EDB] text-[#254EDB] bg-[#EEF2FF]'
                                : 'border-[#D4D4D8] text-[#71717A] bg-[#FFFFFF]'
                            }`}
                          >
                            {checked ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                            {checked ? '공개' : '비공개'}
                          </button>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 모달 하단 고정 저장 버튼 */}
            <div className="px-6 py-4 border-t border-[#E4E4E7] flex justify-end gap-2">
              <button
                type="button"
                onClick={closeEditModal}
                className="h-10 px-4 rounded-[8px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#3F3F46]"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="h-10 px-5 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
              >
                저장하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 저장 완료 / 액션 안내 Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#18181B] text-[#FFFFFF] px-4 py-2.5 rounded-[8px] text-[13px] font-medium">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
