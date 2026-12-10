import React, { useState, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  ChevronLeft,
  Check,
  LogOut,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import App from '../App';
import CareerProfileView from '../profile/CareerProfileView';
import {
  getAllExtendedProfiles,
  saveExtendedProfile,
} from '../profile/profileStorage';
import type { ExtendedCareerProfile } from '../profile/profileTypes';

const DEMO_LOGIN_ENABLED = true;

const SESSION_KEY = 'hufs_career_auth_session_v1';
const ACCOUNTS_KEY = 'hufs_career_auth_accounts_v1';

const DEPARTMENT_LIST = ['중국언어문화학부', '중국외교통상학부'];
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
const STUDENT_ID_OPTIONS = Array.from(
  { length: 18 },
  (_, i) => `${26 - i}학번`
);

interface StoredAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: '재학생' | '졸업생';
  name: string;
  department: string;
  studentId: string;
  targetJobs?: string[];
  targetCompany?: string;
  specsAndSkills?: string;
  currentCompany?: string;
  currentJob?: string;
  answerFields?: string[];
  pastCareer?: string;
  acceptingCoffeeChat?: boolean;
  showCompanyName?: boolean;
  bio: string;
  isDemo?: boolean;
}

function hashPassword(plain: string): string {
  const salted = `hufs_salt_2026_${plain}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (
    'sha256_' +
    (h2 >>> 0).toString(16).padStart(8, '0') +
    (h1 >>> 0).toString(16).padStart(8, '0')
  );
}

const DEMO_ACCOUNTS: StoredAccount[] = [
  {
    id: 'stu-1',
    email: 'student.demo@hufs.ac.kr',
    passwordHash: hashPassword('demo1234'),
    role: '재학생',
    name: '박정윤',
    department: '중국언어문화학부',
    studentId: '23학번',
    targetJobs: ['IT·기획/PM'],
    bio: '중어중문 단일전공으로 IT 서비스 기획(PM)을 준비하고 있습니다.',
    isDemo: true,
  },
  {
    id: 'men-1',
    email: 'mentor.demo@hufs.ac.kr',
    passwordHash: hashPassword('demo1234'),
    role: '졸업생',
    name: '김서연',
    department: '중국언어문화학부',
    studentId: '17학번',
    currentCompany: '판교 IT 플랫폼',
    currentJob: 'IT·기획/PM',
    answerFields: ['IT·기획/PM'],
    bio: '중국학 전공자로서 비전공자 IT 취업과 서비스 기획 경험을 나눕니다.',
    isDemo: true,
  },
];

function getAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const saved: StoredAccount[] = raw ? JSON.parse(raw) : [];
    const merged = [...saved];
    for (const demo of DEMO_ACCOUNTS) {
      if (!merged.some((a) => a.id === demo.id)) merged.push(demo);
    }
    return merged;
  } catch {
    return DEMO_ACCOUNTS;
  }
}

export default function AuthGate() {
  const [currentAccount, setCurrentAccount] = useState<StoredAccount | null>(
    () => {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const { userId } = JSON.parse(raw);
        return getAccounts().find((a) => a.id === userId) || null;
      } catch {
        return null;
      }
    }
  );

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [signupStep, setSignupStep] = useState<1 | 2>(1);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // 확장 커리어 프로필 상태
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [allProfiles, setAllProfiles] = useState<
    Record<string, ExtendedCareerProfile>
  >(() => getAllExtendedProfiles());

  // 사이드바 하단 <select> 실제 위치/너비를 측정해 로그아웃 버튼을 정확히 맞춤
  const [logoutBtnRect, setLogoutBtnRect] = useState<{
    left: number;
    width: number;
    top: number;
    height: number;
  } | null>(null);

  // 로그인 입력 상태
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // 회원가입 STEP 1 상태
  const [signEmail, setSignEmail] = useState('');
  const [signPassword, setSignPassword] = useState('');
  const [signPasswordConfirm, setSignPasswordConfirm] = useState('');
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // 회원가입 STEP 2 상태
  const [role, setRole] = useState<'재학생' | '졸업생'>('재학생');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState(DEPARTMENT_LIST[0]);
  const [studentId, setStudentId] = useState('23학번');
  const [targetJobs, setTargetJobs] = useState<string[]>([]);
  const [targetCompany, setTargetCompany] = useState('');
  const [specsAndSkills, setSpecsAndSkills] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentJob, setCurrentJob] = useState('');
  const [answerFields, setAnswerFields] = useState<string[]>([]);
  const [pastCareer, setPastCareer] = useState('');
  const [acceptingCoffeeChat, setAcceptingCoffeeChat] = useState(true);
  const [showCompanyName, setShowCompanyName] = useState(true);
  const [bio, setBio] = useState('');
  const [step2Error, setStep2Error] = useState<string | null>(null);

  // 비로그인 직접 URL 접근 차단
  useEffect(() => {
    if (!currentAccount && window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  }, [currentAccount]);

  // URL 경로(/profile/me 또는 /profile/:userId) 직접 진입 지원
  useEffect(() => {
    if (!currentAccount) return;
    const path = window.location.pathname;
    if (path === '/profile/me') {
      setActiveProfileId(currentAccount.id);
    } else if (path.startsWith('/profile/')) {
      const targetId = path.replace('/profile/', '');
      if (allProfiles[targetId]) setActiveProfileId(targetId);
    }
  }, [currentAccount, allProfiles]);

  // 1) App.tsx의 임시 계정 select를 현재 로그인한 계정(김서연/박정윤 등)으로 자동 동기화 & 투명 처리
  // 2) 사이드바 프로필 버튼(사람 아이콘) 클릭 가로채기 -> CareerProfileView 열기
  useEffect(() => {
    if (!currentAccount || activeProfileId) return;

    const syncDemoSelectAndMeasure = () => {
      const selects = Array.from(document.querySelectorAll('select'));
      for (const sel of selects) {
        if (!sel.textContent?.includes('학번)')) continue;

        // 현재 로그인한 계정과 App.tsx 내부 선택 계정이 다르면 자동 전환
        const options = Array.from(sel.options);
        const targetOpt =
          options.find((o) => o.value === currentAccount.id) ||
          options.find((o) => o.text.includes(currentAccount.name));

        if (targetOpt && sel.value !== targetOpt.value) {
          const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLSelectElement.prototype,
            'value'
          )?.set;
          nativeSetter?.call(sel, targetOpt.value);
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }

        // select의 실제 화면 좌표·너비를 측정해 로그아웃 버튼이 정확히 그 자리에 겹치도록 설정
        const rect = sel.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setLogoutBtnRect({
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          });
        }

        // 원래 select는 보이지 않게 처리
        sel.style.opacity = '0';
        sel.style.pointerEvents = 'none';
      }
    };

    const timer = setTimeout(syncDemoSelectAndMeasure, 30);
    window.addEventListener('resize', syncDemoSelectAndMeasure);
    const observer = new MutationObserver(syncDemoSelectAndMeasure);
    observer.observe(document.body, { childList: true, subtree: true });

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button');
      if (!btn || btn.dataset.authConfirm || btn.dataset.authLogoutBtn) return;

      // 로그아웃 버튼 가로채기
      if (btn.textContent?.trim() === '로그아웃') {
        e.preventDefault();
        e.stopPropagation();
        setLogoutModalOpen(true);
        return;
      }

      // 사이드바 하단 프로필 버튼(사람 아이콘 박스) 클릭 가로채기
      const rect = btn.getBoundingClientRect();
      const isInSidebarBottom =
        rect.left < 270 && rect.top > window.innerHeight - 180;
      const isIconOnlyBtn =
        btn.textContent?.trim() === '' && Boolean(btn.querySelector('svg'));

      if (isInSidebarBottom && isIconOnlyBtn) {
        e.preventDefault();
        e.stopPropagation();
        setAllProfiles(getAllExtendedProfiles());
        setActiveProfileId(currentAccount.id);
        window.history.replaceState(null, '', '/profile/me');
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', syncDemoSelectAndMeasure);
      observer.disconnect();
      document.removeEventListener('click', handleGlobalClick, true);
    };
  }, [currentAccount, activeProfileId]);

  const completeLogin = (acc: StoredAccount) => {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ userId: acc.id, loggedInAt: Date.now() })
    );
    setCurrentAccount(acc);
  };

  const executeLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setLogoutModalOpen(false);
    setActiveProfileId(null);
    setCurrentAccount(null);
    setMode('login');
    setSignupStep(1);
    setPassword('');
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      setLoginError('이메일과 비밀번호를 모두 입력해 주세요.');
      return;
    }
    const matched = getAccounts().find(
      (a) => a.email === normalized && a.passwordHash === hashPassword(password)
    );
    if (!matched) {
      setLoginError('등록되지 않은 이메일이거나 비밀번호가 일치하지 않습니다.');
      return;
    }
    completeLogin(matched);
  };

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);
    const normalized = signEmail.trim().toLowerCase();
    if (!normalized || !signPassword || !signPasswordConfirm) {
      setStep1Error('필수 항목을 모두 입력해 주세요.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setStep1Error('올바른 이메일 형식을 입력해 주세요.');
      return;
    }
    if (getAccounts().some((a) => a.email === normalized)) {
      setStep1Error('이미 가입된 이메일입니다. 로그인을 이용해 주세요.');
      return;
    }
    if (signPassword.length < 6) {
      setStep1Error('비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    if (signPassword !== signPasswordConfirm) {
      setStep1Error('비밀번호 확인이 일치하지 않습니다.');
      return;
    }
    setSignupStep(2);
  };

  const toggleItem = (list: string[], val: string) =>
    list.includes(val) ? list.filter((v) => v !== val) : [...list, val];

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Error(null);
    if (!name.trim()) {
      setStep2Error('이름을 입력해 주세요.');
      return;
    }
    if (role === '재학생' && targetJobs.length === 0) {
      setStep2Error('관심 직무를 1개 이상 선택해 주세요.');
      return;
    }
    if (
      role === '졸업생' &&
      (!currentJob || answerFields.length === 0 || !bio.trim())
    ) {
      setStep2Error(
        '현재 직무, 답변 가능한 분야, 한 줄 자기소개를 모두 입력해 주세요.'
      );
      return;
    }

    const newAccount: StoredAccount = {
      id: `user-${Date.now()}`,
      email: signEmail.trim().toLowerCase(),
      passwordHash: hashPassword(signPassword),
      role,
      name: name.trim(),
      department,
      studentId,
      targetJobs: role === '재학생' ? targetJobs : undefined,
      targetCompany: role === '재학생' ? targetCompany.trim() : undefined,
      specsAndSkills: role === '재학생' ? specsAndSkills.trim() : undefined,
      currentCompany: role === '졸업생' ? currentCompany.trim() : undefined,
      currentJob: role === '졸업생' ? currentJob : undefined,
      answerFields: role === '졸업생' ? answerFields : undefined,
      pastCareer: role === '졸업생' ? pastCareer.trim() : undefined,
      acceptingCoffeeChat: role === '졸업생' ? acceptingCoffeeChat : undefined,
      showCompanyName: role === '졸업생' ? showCompanyName : undefined,
      bio: bio.trim(),
      isDemo: false,
    };

    const nextAccounts = [...getAccounts(), newAccount];
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(nextAccounts));
    completeLogin(newAccount);
  };

  if (currentAccount) {
    const refreshedProfiles = getAllExtendedProfiles();
    const viewerExt = refreshedProfiles[currentAccount.id] || null;
    const targetExt = activeProfileId
      ? refreshedProfiles[activeProfileId]
      : null;

    if (targetExt) {
      return (
        <CareerProfileView
          profile={targetExt}
          viewerProfile={viewerExt}
          allProfiles={refreshedProfiles}
          onSelectProfile={(uid) => {
            setActiveProfileId(uid);
            window.history.replaceState(
              null,
              '',
              uid === currentAccount.id ? '/profile/me' : `/profile/${uid}`
            );
          }}
          onSaveProfile={(updated) => {
            saveExtendedProfile(updated);
            setAllProfiles(getAllExtendedProfiles());
          }}
          onClose={() => {
            setActiveProfileId(null);
            window.history.replaceState(null, '', '/');
          }}
        />
      );
    }

    return (
      <>
        <App />

        {/* 숨겨진 임시 select와 1px 오차 없이 정확히 일치하는 위치·크기의 로그아웃 버튼 */}
        <button
          type="button"
          data-auth-logout-btn="true"
          onClick={() => setLogoutModalOpen(true)}
          style={
            logoutBtnRect
              ? {
                  position: 'fixed',
                  left: `${logoutBtnRect.left}px`,
                  top: `${logoutBtnRect.top}px`,
                  width: `${logoutBtnRect.width}px`,
                  height: `${logoutBtnRect.height}px`,
                }
              : undefined
          }
          className={`${
            logoutBtnRect ? '' : 'fixed bottom-4 left-4 w-[200px] h-9'
          } z-40 rounded-[8px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#3F3F46] inline-flex items-center justify-center gap-1.5 transition-colors`}
        >
          <LogOut className="w-3.5 h-3.5" />
          로그아웃
        </button>

        {logoutModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
            onClick={() => setLogoutModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[12px] w-full max-w-[340px] p-6"
            >
              <h3 className="text-[17px] font-bold text-[#18181B]">
                로그아웃하시겠습니까?
              </h3>
              <p className="mt-1.5 text-[13px] text-[#71717A]">
                기존에 작성한 질문, 답변, 스크랩 및 포인트 데이터는 삭제되지
                않고 유지됩니다.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  className="h-9 px-4 rounded-[8px] border border-[#D4D4D8] bg-[#FFFFFF] hover:bg-[#F4F4F5] text-[13px] font-medium text-[#3F3F46]"
                >
                  취소
                </button>
                <button
                  type="button"
                  data-auth-confirm="true"
                  onClick={executeLogout}
                  className="h-9 px-4 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold"
                >
                  로그아웃
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B] flex flex-col justify-center px-4 py-5">
      <div className="w-full max-w-[368px] mx-auto">
        <div className="text-center mb-5">
          <div className="text-[30px] font-bold tracking-[-0.03em] leading-none text-[#18181B]">
            readme<span className="text-[#254EDB]">.</span>
          </div>
          <p className="mt-2.5 text-[15px] font-semibold tracking-[-0.01em] text-[#18181B]">
            선배의 오늘을 읽고, 나의 내일을 쓰다.
          </p>
          <p className="mt-0.5 text-[12px] text-[#71717A]">Read Me, Lead Me.</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4E4E7] rounded-[14px] p-5 sm:p-6">
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="block text-[12px] font-medium text-[#18181B] mb-1">
                  이메일
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@hufs.ac.kr"
                  className="w-full h-10 px-3.5 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] text-[#18181B] placeholder-[#A1A1AA] focus:border-[#254EDB] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#18181B] mb-1">
                  비밀번호
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호를 입력하세요."
                    className="w-full h-10 pl-3.5 pr-10 bg-[#FFFFFF] border border-[#D4D4D8] rounded-[8px] text-[13px] text-[#18181B] placeholder-[#A1A1AA] focus:border-[#254EDB] focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? '비밀번호 숨기기' : '비밀번호 보기'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#18181B] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="text-[12px] text-[#B91C1C]">{loginError}</p>
              )}

              <button
                type="submit"
                className="w-full h-10 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold transition-colors"
              >
                로그인
              </button>

              <div className="text-center text-[12px] text-[#71717A]">
                아직 계정이 없으신가요?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setSignupStep(1);
                    setLoginError(null);
                  }}
                  className="font-medium text-[#254EDB] hover:underline"
                >
                  회원가입
                </button>
              </div>

              {DEMO_LOGIN_ENABLED && (
                <div className="pt-3.5 mt-3.5 border-t border-[#E4E4E7]">
                  <p className="text-[11px] text-[#71717A] text-center mb-2">
                    서비스 미리 둘러보기
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => completeLogin(DEMO_ACCOUNTS[0])}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-[9px] border border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#A1A1AA] hover:bg-[#FAFAFA] transition-colors"
                    >
                      <GraduationCap
                        className="w-4 h-4 text-[#18181B] shrink-0"
                        strokeWidth={1.75}
                      />
                      <div className="text-left leading-tight">
                        <div className="text-[12px] font-semibold text-[#18181B]">
                          재학생
                        </div>
                        <div className="text-[10px] text-[#71717A]">
                          체험하기 →
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => completeLogin(DEMO_ACCOUNTS[1])}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-[9px] border border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#A1A1AA] hover:bg-[#FAFAFA] transition-colors"
                    >
                      <Briefcase
                        className="w-4 h-4 text-[#18181B] shrink-0"
                        strokeWidth={1.75}
                      />
                      <div className="text-left leading-tight">
                        <div className="text-[12px] font-semibold text-[#18181B]">
                          졸업생
                        </div>
                        <div className="text-[10px] text-[#71717A]">
                          체험하기 →
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          {mode === 'signup' && signupStep === 1 && (
            <form onSubmit={handleStep1} className="space-y-3.5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="inline-flex items-center gap-1 text-[12px] text-[#71717A] hover:text-[#18181B]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                로그인으로 돌아가기
              </button>
              <div>
                <h2 className="text-[17px] font-bold text-[#18181B]">
                  계정 생성
                </h2>
                <p className="text-[12px] text-[#71717A]">
                  STEP 1 / 2 · 로그인 정보를 입력해 주세요
                </p>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  이메일 *
                </label>
                <input
                  type="email"
                  value={signEmail}
                  onChange={(e) => setSignEmail(e.target.value)}
                  placeholder="example@hufs.ac.kr"
                  className="w-full h-10 px-3.5 border border-[#D4D4D8] rounded-[8px] text-[13px] focus:border-[#254EDB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  비밀번호 * (6자 이상)
                </label>
                <input
                  type="password"
                  value={signPassword}
                  onChange={(e) => setSignPassword(e.target.value)}
                  className="w-full h-10 px-3.5 border border-[#D4D4D8] rounded-[8px] text-[13px] focus:border-[#254EDB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">
                  비밀번호 확인 *
                </label>
                <input
                  type="password"
                  value={signPasswordConfirm}
                  onChange={(e) => setSignPasswordConfirm(e.target.value)}
                  className="w-full h-10 px-3.5 border border-[#D4D4D8] rounded-[8px] text-[13px] focus:border-[#254EDB] focus:outline-none"
                />
              </div>
              {step1Error && (
                <p className="text-[12px] text-[#B91C1C]">{step1Error}</p>
              )}
              <button
                type="submit"
                className="w-full h-10 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold transition-colors"
              >
                다음 단계로
              </button>
            </form>
          )}

          {mode === 'signup' && signupStep === 2 && (
            <form
              onSubmit={handleStep2Submit}
              className="space-y-3 max-h-[62vh] overflow-y-auto pr-1"
            >
              <button
                type="button"
                onClick={() => setSignupStep(1)}
                className="inline-flex items-center gap-1 text-[12px] text-[#71717A] hover:text-[#18181B]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                이전 단계
              </button>
              <div>
                <h2 className="text-[17px] font-bold text-[#18181B]">
                  프로필 설정
                </h2>
                <p className="text-[12px] text-[#71717A]">
                  STEP 2 / 2 · 유형 선택 후 프로필을 입력해 주세요
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['재학생', '졸업생'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`h-9 rounded-[8px] border text-[13px] font-semibold ${
                      role === r
                        ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB]'
                        : 'border-[#D4D4D8] text-[#3F3F46]'
                    }`}
                  >
                    {r === '재학생' ? '재학생' : '졸업생(멘토)'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    이름 *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium mb-1">
                    {role === '재학생' ? '소속 학과 *' : '졸업 학과 *'}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-9 px-2.5 border border-[#D4D4D8] rounded-[8px] text-[13px] bg-[#FFFFFF]"
                  >
                    {DEPARTMENT_LIST.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium mb-1">
                  학번 *
                </label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px] bg-[#FFFFFF]"
                >
                  {STUDENT_ID_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {role === '재학생' ? (
                <>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">
                      관심 직무 (복수 선택) *
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_CATEGORIES.map((job) => {
                        const active = targetJobs.includes(job);
                        return (
                          <button
                            key={job}
                            type="button"
                            onClick={() =>
                              setTargetJobs(toggleItem(targetJobs, job))
                            }
                            className={`h-7 px-2.5 rounded-[6px] border text-[12px] inline-flex items-center gap-1 ${
                              active
                                ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB]'
                                : 'border-[#D4D4D8] text-[#3F3F46]'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            {job}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    placeholder="목표 기업 및 산업 (선택)"
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                  />
                  <input
                    type="text"
                    value={specsAndSkills}
                    onChange={(e) => setSpecsAndSkills(e.target.value)}
                    placeholder="보유 어학 능력 및 활동 경험 (선택)"
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                  />
                </>
              ) : (
                <>
                  <input
                    type="text"
                    value={currentCompany}
                    onChange={(e) => setCurrentCompany(e.target.value)}
                    placeholder="현재 재직 기업 또는 산업 (선택)"
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                  />
                  <select
                    value={currentJob}
                    onChange={(e) => setCurrentJob(e.target.value)}
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px] bg-[#FFFFFF]"
                  >
                    <option value="">현재 직무 선택 *</option>
                    {JOB_CATEGORIES.map((job) => (
                      <option key={job} value={job}>
                        {job}
                      </option>
                    ))}
                  </select>
                  <div>
                    <label className="block text-[12px] font-medium mb-1">
                      답변 가능한 분야 (복수 선택) *
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {JOB_CATEGORIES.map((job) => {
                        const active = answerFields.includes(job);
                        return (
                          <button
                            key={job}
                            type="button"
                            onClick={() =>
                              setAnswerFields(toggleItem(answerFields, job))
                            }
                            className={`h-7 px-2.5 rounded-[6px] border text-[12px] inline-flex items-center gap-1 ${
                              active
                                ? 'border-[#254EDB] bg-[#EEF2FF] text-[#254EDB]'
                                : 'border-[#D4D4D8] text-[#3F3F46]'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            {job}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <input
                    type="text"
                    value={pastCareer}
                    onChange={(e) => setPastCareer(e.target.value)}
                    placeholder="주요 경력 및 경험 (선택)"
                    className="w-full h-9 px-3 border border-[#D4D4D8] rounded-[8px] text-[13px]"
                  />
                  <div className="flex gap-4 text-[12px] text-[#3F3F46]">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={acceptingCoffeeChat}
                        onChange={(e) =>
                          setAcceptingCoffeeChat(e.target.checked)
                        }
                      />
                      커피챗 가능 여부
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={showCompanyName}
                        onChange={(e) => setShowCompanyName(e.target.checked)}
                      />
                      기업명 공개 여부
                    </label>
                  </div>
                </>
              )}

              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  role === '졸업생'
                    ? '한 줄 자기소개 *'
                    : '한 줄 자기소개 (선택)'
                }
                className="w-full p-2.5 border border-[#D4D4D8] rounded-[8px] text-[13px]"
              />

              {step2Error && (
                <p className="text-[12px] text-[#B91C1C]">{step2Error}</p>
              )}

              <button
                type="submit"
                className="w-full h-10 rounded-[8px] bg-[#254EDB] hover:bg-[#1D3FB8] text-[#FFFFFF] text-[13px] font-semibold transition-colors"
              >
                회원가입 완료
              </button>
            </form>
          )}
        </div>

        <footer className="mt-4 text-center text-[11px] leading-[1.5] text-[#71717A]">
          <p>한국외국어대학교 중국학대학</p>
          <p className="text-[#A1A1AA]">© 2026 readme.</p>
        </footer>
      </div>
    </div>
  );
}
