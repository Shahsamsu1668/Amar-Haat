import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MotionPage, MotionButton, MODAL_SPRING } from './ui/MotionPrimitives';
import {
  DesktopLiquidWaveBackground,
  LiquidWelcomePanelContent,
  MobileLiquidWaveHeader,
  PublicAuthRole,
  ROLE_WAVE_THEMES,
} from './illustrations/LiquidAuthWavePanel';
import paddyFieldHero from '../assets/paddy-field-hero.jpg';
import { Language, User } from '../types';
import { AuthStore, LoginResult } from '../data/store';
import {
  getDefaultUpazilaForDistrict,
  isValidUpazilaForDistrict,
} from '../utils/bdGeoData';
import { DistrictSelect, UpazilaSelect } from './SearchableSelect';
import { authApi, ApiError } from '../services/api';
import {
  signInWithGoogle,
  isFirebaseClientConfigured,
  mapGoogleAuthError,
  normalizeDigits,
  formatPhoneToE164,
} from '../services/firebaseClient';
import {
  Sprout,
  Briefcase,
  Store,
  ShoppingCart,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  User as UserIcon,
  KeyRound,
  Sparkles,
  RefreshCw,
  Clock,
  CheckCircle2,
  Mail,
} from 'lucide-react';

interface AuthPageProps {
  language: Language;
  onLanguageToggle: () => void;
  onAuthSuccess: (user: User) => void;
  onBack?: () => void;
  initialMode?: 'login' | 'register';
  initialRole?: 'farmer' | 'wholesaler' | 'retailer' | 'consumer';
  adminOnly?: boolean;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  language,
  onLanguageToggle,
  onAuthSuccess,
  onBack,
  initialMode = 'login',
  initialRole = 'farmer',
  adminOnly = false,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  useEffect(() => {
    if (initialMode) setMode(initialMode);
  }, [initialMode]);

  // ONLY 4 public roles
  const [selectedRole, setSelectedRole] = useState<'farmer' | 'wholesaler' | 'retailer' | 'consumer'>(initialRole);
  useEffect(() => {
    if (initialRole) setSelectedRole(initialRole);
  }, [initialRole]);

  // Login credentials - completely blank by default (NO hardcoded demo passwords)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Admin access portal state (isolated to dedicated /amarhaatadmin route)
  const [isAdminMode, setIsAdminMode] = useState<boolean>(Boolean(adminOnly));
  useEffect(() => {
    setIsAdminMode(Boolean(adminOnly));
  }, [adminOnly]);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPin, setAdminPin] = useState('');

  // Login Lockout State
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Registration Step 1 fields
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDistrict, setRegDistrict] = useState('Bogura');
  const [regUpazila, setRegUpazila] = useState('Shibganj');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Role-specific registration fields
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Wholesaler');
  const [shopName, setShopName] = useState('');
  const [tradeAddress, setTradeAddress] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');

  // Registration verification (Google / Email OTP)
  const [showValidation, setShowValidation] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailOtpInfo, setEmailOtpInfo] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState('');
  const [isConflictError, setIsConflictError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [roleConflict, setRoleConflict] = useState<{
    type: 'register_exists' | 'login_missing';
    existingRoles: PublicAuthRole[];
    availableRoles: PublicAuthRole[];
    email: string;
  } | null>(null);
  const [multiRoleNewNotice, setMultiRoleNewNotice] = useState<{
    existingRoles: PublicAuthRole[];
    targetRole: PublicAuthRole;
  } | null>(null);

  const t = (en: string, bn: string) => (language === 'bn' ? bn : en);

  const ROLE_LABELS: Record<PublicAuthRole, { en: string; bn: string }> = {
    farmer: { en: 'Farmer', bn: 'কৃষক' },
    wholesaler: { en: 'Wholesaler', bn: 'পাইকার' },
    retailer: { en: 'Retailer', bn: 'খুচরা বিক্রেতা' },
    consumer: { en: 'Consumer', bn: 'ভোক্তা' },
  };

  const formatRoleList = (roles: PublicAuthRole[]) =>
    roles.map((r) => (language === 'bn' ? ROLE_LABELS[r].bn : ROLE_LABELS[r].en)).join(language === 'bn' ? ' ও ' : ', ');


  // Countdown timer for login lockout
  useEffect(() => {
    if (lockoutSeconds > 0) {
      const lockTimer = setInterval(() => {
        setLockoutSeconds((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(lockTimer);
    }
  }, [lockoutSeconds]);

  // Resend cooldown countdown for email OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Dynamically keep regUpazila valid whenever regDistrict changes
  useEffect(() => {
    if (!isValidUpazilaForDistrict(regDistrict, regUpazila)) {
      const def = getDefaultUpazilaForDistrict(regDistrict);
      if (def) setRegUpazila(def);
    }
  }, [regDistrict, regUpazila]);

  // Handle Standard Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsConflictError(false);
    setRoleConflict(null);
    setLoading(true);

    try {
      // 1. Try persistent backend API
      try {
        const res = await authApi.login({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
          role: selectedRole,
        });
        if (res && res.success && res.user) {
          AuthStore.setCurrentUser(res.user);
          setLoading(false);
          onAuthSuccess(res.user);
          return;
        }
      } catch (backendErr: any) {
        if (backendErr instanceof ApiError && backendErr.code === 'ROLE_NOT_FOUND') {
          setRoleConflict({
            type: 'login_missing',
            existingRoles: (backendErr.existingRoles || []) as PublicAuthRole[],
            availableRoles: (backendErr.availableRoles || []) as PublicAuthRole[],
            email: loginIdentifier.trim().toLowerCase(),
          });
          setLoading(false);
          return;
        }
        // Strictly respect backend credential and verification rejections (401 / 403)
        const msg: string = (backendErr?.message || '').toLowerCase();
        const isAuthRejection =
          msg.includes('not verified') ||
          msg.includes('otp') ||
          msg.includes('invalid') ||
          msg.includes('incorrect') ||
          msg.includes('wrong password') ||
          msg.includes('unauthorized') ||
          msg.includes('no account found') ||
          msg.includes('forbidden') ||
          msg.includes('401') ||
          msg.includes('403');
        if (isAuthRejection && !msg.includes('failed to fetch') && !msg.includes('networkerror')) {
          setError(backendErr.message);
          setLoading(false);
          return;
        }
        // Only fall through to local store on genuine offline/network failure
      }

      // 2. Fallback to client-side store verification (offline dev only)
      const localResult: LoginResult = AuthStore.login(
        loginIdentifier.trim(),
        loginPassword,
        undefined,
        selectedRole
      );

      setLoading(false);
      if (localResult.locked) {
        setIsLocked(true);
        setLockoutSeconds(localResult.remainingSeconds || 180);
        setError(
          language === 'bn'
            ? `একাধিক ভুল চেষ্টার কারণে অ্যাকাউন্ট সাময়িকভাবে লক করা হয়েছে। ${localResult.remainingSeconds} সেকেন্ড পর চেষ্টা করুন।`
            : `Account locked due to 3 failed attempts. Please retry in ${localResult.remainingSeconds}s.`
        );
        return;
      }

      if (!localResult.success || !localResult.user) {
        setError(
          language === 'bn'
            ? 'মোবাইল নম্বর অথবা পাসওয়ার্ড সঠিক নয়। দয়া করে আবার চেষ্টা করুন।'
            : 'Incorrect credentials. Please verify your phone number and password.'
        );
        return;
      }

      if (!localResult.user.verified) {
        setError(
          language === 'bn'
            ? 'আপনার মোবাইল নম্বরটি যাচাইকৃত নয়। লগইন করার আগে OTP যাচাই সম্পন্ন করুন।'
            : 'Your phone number is not verified. Please complete OTP verification before logging in.'
        );
        return;
      }

      onAuthSuccess(localResult.user);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Login failed.');
    }
  };

  // Handle Admin Login (Restricted to Authorized Administrators only)
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authApi.adminLogin({
        username: adminUsername.trim(),
        password: adminPassword,
        securityPin: adminPin.trim(),
      });

      setLoading(false);
      if (res && res.success && res.user) {
        AuthStore.setCurrentUser(res.user);
        onAuthSuccess(res.user);
      } else {
        setError(language === 'bn' ? 'অ্যাডমিন এক্সেস প্রত্যাখ্যাত।' : 'Admin Access Denied.');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || (language === 'bn' ? 'অনুমোদিত অ্যাডমিন তথ্য সঠিক নয়।' : 'Invalid admin authorization credentials.'));
    }
  };

  // ───────── Free Email + Google registration (no SMS / billing) ─────────
  const validateRegistration = (): string | null => {
    if (!regName.trim()) return t('Please enter your full name.', 'আপনার পূর্ণ নাম লিখুন।');
    const p = formatPhoneToE164(regPhone);
    if (!p.valid || !/^01[3-9]\d{8}$/.test(p.local)) {
      return t(
        'Enter a valid 11-digit Bangladeshi mobile number (e.g. 017XXXXXXXX).',
        'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।'
      );
    }
    if (!regDistrict || !regUpazila || !isValidUpazilaForDistrict(regDistrict, regUpazila)) {
      return t('Select your district and upazila.', 'জেলা ও উপজেলা নির্বাচন করুন।');
    }
    if (selectedRole === 'wholesaler' && !businessName.trim()) {
      return t('Enter your wholesale business / arat name.', 'আপনার আড়ত বা প্রতিষ্ঠানের নাম লিখুন।');
    }
    if (selectedRole === 'retailer' && !shopName.trim()) {
      return t('Enter your retail shop name.', 'আপনার খুচরা দোকানের নাম লিখুন।');
    }
    if (selectedRole === 'retailer' && tradeAddress.trim().length < 3) {
      return t('Enter your shop address.', 'আপনার দোকানের ঠিকানা লিখুন।');
    }
    if (selectedRole === 'consumer' && deliveryAddress.trim().length < 3) {
      return t('Enter your delivery address.', 'আপনার ডেলিভারির ঠিকানা লিখুন।');
    }
    if (regPassword.length < 6) return t('Password must be at least 6 characters.', 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
    if (regPassword !== regConfirmPassword) return t('Passwords do not match.', 'উভয় পাসওয়ার্ড একই হতে হবে।');
    return null;
  };

  const registrationError = validateRegistration();
  const isFormValid = registrationError === null;

  const buildRegPayload = () => ({
    role: selectedRole,
    name: regName.trim(),
    phone: formatPhoneToE164(regPhone).local,
    district: regDistrict,
    upazila: regUpazila,
    password: regPassword,
    businessName: selectedRole === 'wholesaler' ? businessName.trim() : undefined,
    businessType: selectedRole === 'wholesaler' ? businessType : undefined,
    shopName: selectedRole === 'retailer' ? shopName.trim() : undefined,
    tradeAddress: selectedRole === 'retailer' ? tradeAddress.trim() : undefined,
    deliveryAddress: selectedRole === 'consumer' ? deliveryAddress.trim() : undefined,
  });

  // Clicking the locked Google section shows exactly what is missing
  const handleLockedClick = () => {
    setShowValidation(true);
    if (registrationError) setError(registrationError);
  };

  const finishAuth = (res: any): boolean => {
    if (res && res.success && res.user) {
      AuthStore.setCurrentUser(res.user);
      setLoading(false);
      onAuthSuccess(res.user);
      return true;
    }
    return false;
  };

  const handleRegError = (err: any) => {
    if (err instanceof ApiError && err.code === 'ROLE_ALREADY_EXISTS') {
      setRoleConflict({
        type: 'register_exists',
        existingRoles: (err.existingRoles || []) as PublicAuthRole[],
        availableRoles: (err.availableRoles || []) as PublicAuthRole[],
        email: emailInput.trim().toLowerCase(),
      });
      setLoading(false);
      return;
    }
    const msg = String(err?.message || 'Registration failed.');
    if (msg.toLowerCase().includes('already exists') || msg.includes('409')) {
      setIsConflictError(true);
      setError(
        t(
          'An account with this number already exists for this role. Please sign in instead.',
          'এই মোবাইল নম্বর দিয়ে এই ভূমিকায় ইতিমধ্যেই একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন।'
        )
      );
    } else {
      setError(msg);
    }
    setLoading(false);
  };

  // Option A: Sign in with Google
  const handleGoogleRegister = async () => {
    setError('');
    setIsConflictError(false);
    setRoleConflict(null);
    if (!isFormValid) {
      handleLockedClick();
      return;
    }
    if (!isFirebaseClientConfigured()) {
      setError(
        t(
          'Google sign-in is not configured. Add VITE_FIREBASE_* keys to your environment.',
          'গুগল সাইন-ইন কনফিগার করা হয়নি। পরিবেশ ভেরিয়েবলে VITE_FIREBASE_* যুক্ত করুন।'
        )
      );
      return;
    }
    setLoading(true);
    let idToken = '';
    try {
      idToken = (await signInWithGoogle()).idToken;
    } catch (gErr: any) {
      setError(mapGoogleAuthError(gErr, language));
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.googleRegisterLogin({ ...buildRegPayload(), idToken, intent: 'register' });
      if (!finishAuth(res)) {
        setError(t('Registration failed. Please try again.', 'নিবন্ধন সম্পন্ন হয়নি। আবার চেষ্টা করুন।'));
        setLoading(false);
      }
    } catch (err: any) {
      handleRegError(err);
    }
  };

  // Option B step 1: check multi-role uniqueness on backend, then send OTP scoped by (email, role, 'register')
  const handleSendEmailOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setIsConflictError(false);
    setRoleConflict(null);
    setMultiRoleNewNotice(null);
    setEmailOtpInfo('');
    if (!isFormValid) {
      handleLockedClick();
      setRegStep(1);
      return;
    }
    const email = emailInput.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError(t('Please enter a valid email address.', 'সঠিক ইমেইল ঠিকানা লিখুন।'));
      return;
    }
    setEmailInput(email);
    setEmailOtpCode('');
    setSendingOtp(true);
    setLoading(true);

    try {
      const res = await authApi.sendEmailOtp(email, selectedRole, 'register');
      if (res.existingRoles && res.existingRoles.length > 0) {
        setMultiRoleNewNotice({
          existingRoles: res.existingRoles as PublicAuthRole[],
          targetRole: selectedRole,
        });
      }
      setResendCooldown(res.cooldownSeconds ?? 60);
      setEmailOtpInfo(t(`Code sent to ${email}.`, 'কোড পাঠানো হয়েছে'));
      setRegStep(3);
    } catch (err: any) {
      setResendCooldown(0);
      if (err instanceof ApiError && err.code === 'ROLE_ALREADY_EXISTS') {
        setRoleConflict({
          type: 'register_exists',
          existingRoles: (err.existingRoles || []) as PublicAuthRole[],
          availableRoles: (err.availableRoles || []) as PublicAuthRole[],
          email,
        });
      } else {
        setError(err?.message || t('Could not send the code.', 'কোড পাঠানো যায়নি।'));
      }
    } finally {
      setSendingOtp(false);
      setLoading(false);
    }
  };

  // Option B step 2: verify OTP and create new role account
  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsConflictError(false);
    setRoleConflict(null);
    const code = normalizeDigits(emailOtpCode).replace(/\D/g, '');
    if (code.length !== 6) {
      setError(t('Paste the exact 6-digit code from your email.', 'ইমেইলে পাওয়া সঠিক ৬ সংখ্যার কোডটি লিখুন।'));
      return;
    }
    if (!isFormValid) {
      handleLockedClick();
      setRegStep(1);
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.verifyEmailOtp({
        ...buildRegPayload(),
        email: emailInput,
        otp: code,
        role: selectedRole,
        intent: 'register',
      });
      if (!finishAuth(res)) {
        setError(t('Verification failed. Please try again.', 'যাচাই সম্পন্ন হয়নি। আবার চেষ্টা করুন।'));
        setLoading(false);
      }
    } catch (err: any) {
      if (err instanceof ApiError && err.code === 'ROLE_ALREADY_EXISTS') {
        setRegStep(2);
      }
      handleRegError(err);
    }
  };



  return (
    <div className="landing-public-shell relative isolate min-h-screen flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 font-sans overflow-x-hidden">
      {/* Subtle Blurred Paddy-Field + Ambient Emerald Backdrop (Matches LandingPage in Light & Dark modes) */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <img
          src={paddyFieldHero}
          alt=""
          className="w-full h-full object-cover scale-105 blur-[7px]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/35 via-teal-950/25 to-stone-950/40 dark:from-[#03120d]/82 dark:via-emerald-950/76 dark:to-[#04100c]/88 transition-colors duration-300" />
      </div>

      {/* Top Bar with Back and Language switch */}
      <div className={`${isAdminMode ? 'max-w-xl' : 'max-w-5xl'} w-full mx-auto flex items-center justify-between mb-4`}>
        {onBack ? (
          <MotionButton
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-200 hover:text-emerald-700 dark:hover:text-emerald-400 bg-white/80 dark:bg-stone-800/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('Back to Marketplace', 'মার্কেটপ্লেসে ফিরুন')}</span>
          </MotionButton>
        ) : <div />}

        <MotionButton
          onClick={onLanguageToggle}
          className="text-xs font-bold text-stone-700 dark:text-stone-200 bg-white/80 dark:bg-stone-800/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors shadow-2xs cursor-pointer"
        >
          {language === 'bn' ? 'English' : 'বাংলা'}
        </MotionButton>
      </div>

      {/* Admin Portal Toggle View (Isolated /amarhaatadmin) */}
      {isAdminMode ? (
        <MotionPage className="max-w-xl w-full mx-auto glass-luxury glass-no-clip bg-[#f6fbf8]/85 dark:bg-[#051610]/75 backdrop-blur-xl backdrop-saturate-150 rounded-3xl shadow-xl">
          {/* Header Ribbon */}
          <div className="bg-gradient-to-r from-emerald-800 via-emerald-900 to-stone-900 px-6 py-6 text-white text-center relative rounded-t-3xl">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-3 shadow-inner">
              <Sprout className="w-7 h-7 text-emerald-300" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {language === 'bn' ? 'আমার হাট' : 'Amar Haat'} • {t('Agricultural Platform', 'আমার হাট কৃষি প্ল্যাটফর্ম')}
            </h1>
            <p className="text-xs text-emerald-100/90 mt-1 max-w-sm mx-auto font-medium">
              {t(
                'Secure agricultural supply chain connecting Farmers, Wholesalers, Retailers & Consumers.',
                'কৃষক, পাইকার, খুচরা বিক্রেতা ও ভোক্তাদের সরাসরি নিরাপদ কৃষি বাজার।'
              )}
            </p>
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-700 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-slate-800 dark:text-emerald-400" />
                <h2 className="text-base font-bold text-stone-900 dark:text-white">
                  {t('Authorized Administrator Access', 'অনুমোদিত অ্যাডমিন পোর্টাল')}
                </h2>
              </div>
              {onBack && (
                <button
                  onClick={() => {
                    setError('');
                    onBack();
                  }}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {t('Return to Public Login', 'সাধারণ লগইনে ফিরুন')}
                </button>
              )}
            </div>

            <div className="p-3 bg-slate-50 dark:bg-stone-800/70 border border-slate-200 dark:border-stone-700 rounded-xl text-xs text-slate-700 dark:text-stone-200 font-medium">
              {t(
                'This section is strictly restricted to certified platform administrators. Unauthorized access attempts are monitored and logged.',
                'এই সেকশনটি শুধুমাত্র প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটরদের জন্য সংরক্ষিত। অননুমোদিত প্রচেষ্টা নিরীক্ষিত হয়।'
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                  {t('Admin ID / Username', 'অ্যাডমিন আইডি')}
                </label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="NativeBazarAdmin"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                  {t('Secret Password', 'গোপন পাসওয়ার্ড')}
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                  {t('Clearance 2FA Security PIN', 'সিকিউরিটি পিন')}
                </label>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="883650"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-stone-900 hover:bg-stone-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400 dark:text-white" />
                <span>{loading ? t('Authenticating...', 'যাচাই করা হচ্ছে...') : t('Verify Admin Clearance', 'অ্যাডমিন যাচাই ও প্রবেশ')}</span>
              </button>
            </form>
          </div>
        </MotionPage>
      ) : (
        <MotionPage className="max-w-5xl w-full mx-auto glass-luxury glass-no-clip bg-[#f6fbf8]/82 dark:bg-[#051610]/74 backdrop-blur-2xl backdrop-saturate-150 rounded-3xl shadow-2xl relative">
          {/* Clipped Liquid Wave Background Layer */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <DesktopLiquidWaveBackground mode={mode} role={selectedRole} />
          </div>

          {/* Mobile Liquid Wave Header (< md) */}
          <div className="md:hidden rounded-t-3xl overflow-hidden">
            <MobileLiquidWaveHeader mode={mode} role={selectedRole} language={language} />
          </div>

          {/* Balanced Split-Panel Grid: Login = [38% Welcome | 62% Form], Register = [62% Form | 38% Welcome] */}
          <div
            className={`relative grid grid-cols-1 ${
              mode === 'login' ? 'md:grid-cols-[38%_62%]' : 'md:grid-cols-[62%_38%]'
            } md:h-[640px]`}
          >
            {/* Welcome Panel Column (Desktop) */}
            <div
              className={`hidden md:block relative z-30 h-full ${
                mode === 'login' ? 'md:order-1' : 'md:order-2'
              }`}
            >
              <LiquidWelcomePanelContent
                mode={mode}
                role={selectedRole}
                language={language}
                onSwitchMode={(nextMode) => {
                  setMode(nextMode);
                  setRegStep(1);
                  setError('');
                  setIsConflictError(false);
                  setRoleConflict(null);
                  setMultiRoleNewNotice(null);
                }}
              />
            </div>

            {/* Form Column (fixed balanced height on desktop with clean internal scroll if needed) */}
            <motion.div
              key={`form-col-${mode}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`relative z-10 p-6 sm:p-7 md:h-full md:overflow-y-auto scrollbar-hide space-y-4 ${
                mode === 'login' ? 'md:order-2' : 'md:order-1'
              }`}
            >
            {/* Mode Selector: Login vs Register */}
            <div className="flex bg-stone-100/90 dark:bg-stone-800/90 p-1 rounded-2xl border border-stone-200/70 dark:border-stone-700">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setRegStep(1);
                  setError('');
                  setIsConflictError(false);
                  setRoleConflict(null);
                  setMultiRoleNewNotice(null);
                }}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'text-stone-900 dark:text-white'
                    : 'text-stone-500 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {mode === 'login' && (
                  <motion.span
                    layoutId="authModePill"
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-stone-900 shadow-xs"
                  />
                )}
                <span className="relative z-10">{t('Sign In (Existing Account)', 'লগইন করুন')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                  setIsConflictError(false);
                  setRoleConflict(null);
                  setMultiRoleNewNotice(null);
                }}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'text-stone-900 dark:text-white'
                    : 'text-stone-500 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {mode === 'register' && (
                  <motion.span
                    layoutId="authModePill"
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-stone-900 shadow-xs"
                  />
                )}
                <span className="relative z-10">{t('Create New Account', 'নতুন অ্যাকাউন্ট খুলুন')}</span>
              </button>
            </div>

            {/* Liquid Pill-Bar Role Selector (visible on Login and Register Step 1) */}
            {(mode === 'login' || regStep === 1) && (
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-2">
                  {t('Select Your Role in Supply Chain:', 'আপনার ভূমিকা নির্বাচন করুন:')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-stone-100/90 dark:bg-stone-900/75 border border-stone-200/80 dark:border-stone-700/80">
                  {([
                    { id: 'farmer', en: 'Farmer', bn: 'কৃষক', icon: <Sprout className="w-4 h-4" /> },
                    { id: 'wholesaler', en: 'Wholesaler', bn: 'পাইকার', icon: <Briefcase className="w-4 h-4" /> },
                    { id: 'retailer', en: 'Retailer', bn: 'খুচরা বিক্রেতা', icon: <Store className="w-4 h-4" /> },
                    { id: 'consumer', en: 'Consumer', bn: 'ভোক্তা', icon: <ShoppingCart className="w-4 h-4" /> },
                  ] as const).map((r) => {
                    const isSelected = selectedRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setSelectedRole(r.id as PublicAuthRole);
                          setError('');
                          setRoleConflict(null);
                          setMultiRoleNewNotice(null);
                        }}
                        className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-colors cursor-pointer ${
                          isSelected
                            ? 'text-white font-black'
                            : 'text-stone-700 dark:text-stone-200 hover:text-stone-950 dark:hover:text-white font-semibold'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="authRoleLiquidPill"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className={`absolute inset-0 rounded-xl bg-gradient-to-br ${ROLE_WAVE_THEMES[selectedRole].pillGradient} ${ROLE_WAVE_THEMES[selectedRole].pillGlow}`}
                          />
                        )}
                        <div className={`relative z-10 w-7 h-7 rounded-lg flex items-center justify-center mb-1 transition-colors ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200'
                        }`}>
                          {r.icon}
                        </div>
                        <span className="relative z-10 text-[11px] leading-tight font-bold">
                          {language === 'bn' ? r.bn : r.en}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="flex items-center justify-between gap-2 bg-stone-50 dark:bg-stone-900/70 border border-stone-200 dark:border-stone-700 rounded-2xl p-3">
                <div className={`flex items-center gap-2 text-xs font-bold ${regStep === 1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-emerald-600 dark:text-emerald-300'}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                    regStep === 1 ? 'bg-emerald-600 text-white' : 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {regStep >= 2 ? <CheckCircle2 className="w-3.5 h-3.5" /> : '1'}
                  </span>
                  <span>{t('Account Details', 'অ্যাকাউন্ট তথ্য')}</span>
                </div>
                <div className="flex-1 h-0.5 bg-stone-200 dark:bg-stone-700 mx-1 rounded-full overflow-hidden">
                  <div className={`h-full bg-emerald-600 transition-all duration-300 ${regStep >= 2 ? 'w-full' : 'w-1/2'}`} />
                </div>
                <div className={`flex items-center gap-2 text-xs font-bold ${regStep >= 2 ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400 dark:text-stone-500'}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                    regStep >= 2 ? 'bg-emerald-600 text-white' : 'bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                  }`}>
                    2
                  </span>
                  <span>{t('Google / Email Verify', 'গুগল / ইমেইল যাচাই')}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold space-y-2">
                <div className="flex items-start gap-2">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
                {isConflictError && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginIdentifier(regPhone);
                      setMode('login');
                      setRegStep(1);
                      setError('');
                      setIsConflictError(false);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 underline cursor-pointer"
                  >
                    <span>{t('Switch to Sign In with this number', 'এই নম্বর দিয়ে লগইন করুন')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                    {t('Mobile Phone Number or Email', 'মোবাইল নম্বর অথবা ইমেইল')}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 dark:text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => {
                        setLoginIdentifier(e.target.value);
                        if (roleConflict?.type === 'login_missing') setRoleConflict(null);
                      }}
                      placeholder="017XXXXXXXX / email@example.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  {roleConflict?.type === 'login_missing' && (
                    <div
                      role="alert"
                      data-testid="login-role-not-found-warning"
                      className="mt-2.5 p-3.5 rounded-2xl bg-amber-50/95 dark:bg-amber-950/75 border border-amber-400/80 dark:border-amber-500/60 text-amber-950 dark:text-amber-100 text-xs space-y-2 shadow-sm backdrop-blur-md"
                    >
                      <p className="font-bold leading-relaxed">
                        {roleConflict.existingRoles.length > 0
                          ? t(
                              `No ${ROLE_LABELS[selectedRole].en} account found for this email. Existing account(s): ${formatRoleList(roleConflict.existingRoles)}.`,
                              `এই ইমেইল দিয়ে "${ROLE_LABELS[selectedRole].bn}" অ্যাকাউন্ট পাওয়া যায়নি। আপনার বিদ্যমান অ্যাকাউন্ট: ${formatRoleList(roleConflict.existingRoles)}।`
                            )
                          : t(
                              `No ${ROLE_LABELS[selectedRole].en} account found for this email.`,
                              `এই ইমেইল দিয়ে কোনো "${ROLE_LABELS[selectedRole].bn}" অ্যাকাউন্ট পাওয়া যায়নি।`
                            )}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {roleConflict.existingRoles.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              setSelectedRole(r);
                              setRoleConflict(null);
                              setError('');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            {t(`Sign in as ${ROLE_LABELS[r].en}`, `${ROLE_LABELS[r].bn} হিসেবে লগইন`)}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setEmailInput(roleConflict.email);
                            setMode('register');
                            setRegStep(1);
                            setRoleConflict(null);
                            setError('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-800 border border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 font-bold text-[11px] hover:bg-amber-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                        >
                          {t(`Register ${ROLE_LABELS[selectedRole].en}`, `${ROLE_LABELS[selectedRole].bn} নিবন্ধন করুন`)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                    {t('Password', 'পাসওয়ার্ড')}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 dark:text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t('Enter your password', 'পাসওয়ার্ড লিখুন')}
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-2.5 text-stone-400 dark:text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <MotionButton
                  type="submit"
                  disabled={loading || isLocked}
                  className="cta-shimmer w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{loading ? t('Signing in...', 'প্রবেশ করা হচ্ছে...') : t(`Sign In as ${selectedRole}`, 'লগইন করুন')}</span>
                  <ArrowRight className="w-4 h-4" />
                </MotionButton>
              </form>
            ) : regStep === 1 ? (
              /* REGISTRATION STEP 1: User Details */
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                {roleConflict?.type === 'register_exists' && (
                  <div
                    role="alert"
                    data-testid="google-role-conflict-warning"
                    className="p-3.5 rounded-2xl bg-amber-50/95 dark:bg-amber-950/75 border border-amber-400/80 dark:border-amber-500/60 text-amber-950 dark:text-amber-100 text-xs space-y-2 shadow-sm backdrop-blur-md"
                  >
                    <p className="font-bold leading-relaxed">
                      {roleConflict.availableRoles.length > 0
                        ? t(
                            `This email already has ${formatRoleList(roleConflict.existingRoles)} account(s). You can still open a ${formatRoleList(roleConflict.availableRoles)} account.`,
                            `এই ইমেইল দিয়ে ইতিমধ্যেই ${formatRoleList(roleConflict.existingRoles)} অ্যাকাউন্ট খোলা আছে। আপনি চাইলে ${formatRoleList(roleConflict.availableRoles)} অ্যাকাউন্ট খুলতে পারবেন।`
                          )
                        : t(
                            'All 4 role accounts are already registered with this email. Please sign in instead.',
                            'এই ইমেইল দিয়ে ইতিমধ্যেই কৃষক, পাইকার, খুচরা বিক্রেতা ও ভোক্তা—সবগুলো অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে সাইন ইন করুন।'
                          )}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {roleConflict.availableRoles.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setSelectedRole(r);
                            setRoleConflict(null);
                            setError('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition-colors cursor-pointer"
                        >
                          {t(`Switch to ${ROLE_LABELS[r].en}`, `${ROLE_LABELS[r].bn} নির্বাচন করুন`)}
                        </button>
                      ))}
                      {roleConflict.existingRoles.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setLoginIdentifier(roleConflict.email || regPhone);
                            setSelectedRole(roleConflict.existingRoles[0]);
                            setMode('login');
                            setRegStep(1);
                            setRoleConflict(null);
                            setError('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-800 border border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 font-bold text-[11px] hover:bg-amber-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                        >
                          {t('Sign In Instead', 'সাইন ইন করুন')}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {selectedRole === 'farmer' && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-xs text-emerald-900 dark:text-emerald-200 font-medium flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      {t(
                        'Easy & secure registration! Fill in your details, then verify with your Google account.',
                        'সহজ ও নিরাপদ নিবন্ধন! আপনার তথ্য দিন এবং গুগল অ্যাকাউন্ট দিয়ে যাচাই করুন।'
                      )}
                    </span>
                  </div>
                )}

                {selectedRole === 'consumer' && (
                  <div className="p-3 bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800/60 rounded-xl text-xs text-purple-900 dark:text-purple-200 font-medium">
                    {t(
                      'Tip: Consumers can also browse and place orders as guests, or create a Google-verified account below.',
                      'পরামর্শ: ভোক্তারা নিবন্ধন ছাড়াই পণ্য দেখতে পারেন, অথবা গুগল যাচাই করে স্থায়ী অ্যাকাউন্ট খুলতে পারেন।'
                    )}
                  </div>
                )}

                {/* Full Name + Mobile Phone Number (Compact 2-Column Grid) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('Full Name', 'পূর্ণ নাম')} *
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-stone-400 dark:text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={selectedRole === 'farmer' ? 'Md. Rafiqul Islam' : 'Your Name'}
                        className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('Mobile Phone Number', 'মোবাইল নম্বর')} *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-400 dark:text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="017XXXXXXXX (+880)"
                        className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* District and Upazila (All 64 Districts & 495 Upazilas) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('District', 'জেলা')} *
                    </label>
                    <DistrictSelect
                      value={regDistrict}
                      onChange={(newDist) => {
                        setRegDistrict(newDist);
                        const defUpz = getDefaultUpazilaForDistrict(newDist);
                        if (defUpz) setRegUpazila(defUpz);
                      }}
                      language={language}
                      variant="dark-aware"
                      showIcon
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('Upazila / Area', 'উপজেলা')} *
                    </label>
                    <UpazilaSelect
                      district={regDistrict}
                      value={regUpazila}
                      onChange={setRegUpazila}
                      language={language}
                      variant="dark-aware"
                      dropdownAlign="right"
                    />
                  </div>
                </div>

                {/* Role-Specific Inputs */}
                <AnimatePresence initial={false} mode="wait">
                  {selectedRole === 'wholesaler' && (
                    <motion.div
                      key="role-wholesaler"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 p-3.5 bg-blue-50/50 dark:bg-blue-950/40 rounded-2xl border border-blue-100 dark:border-blue-900/50">
                        <div>
                          <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                            {t('Wholesale Business / Arat Name', 'পাইকারি প্রতিষ্ঠান / আড়তের নাম')} *
                          </label>
                          <input
                            type="text"
                            required
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Karwan Bazar Agro Arat"
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                            {t('Procurement Scale', 'ব্যবসার ধরণ')}
                          </label>
                          <select
                            value={businessType}
                            onChange={(e) => setBusinessType(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white font-semibold cursor-pointer"
                          >
                            <option value="Wholesaler" className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">Bulk Wholesaler (মোকাম পাইকার)</option>
                            <option value="Aratdar" className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">Aratdar Syndicate (আড়তদার সিন্ডিকেট)</option>
                            <option value="Processor" className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">Agro Food Processor (খাদ্য প্রক্রিয়াজাতকারী)</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {selectedRole === 'retailer' && (
                    <motion.div
                      key="role-retailer"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 p-3.5 bg-amber-50/50 dark:bg-amber-950/40 rounded-2xl border border-amber-100 dark:border-amber-900/50">
                        <div>
                          <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                            {t('Retail Shop / Outlet Name', 'খুচরা দোকান / আউটলেটের নাম')} *
                          </label>
                          <input
                            type="text"
                            required
                            value={shopName}
                            onChange={(e) => setShopName(e.target.value)}
                            placeholder="Bismillah Krishi Corner"
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                            {t('Shop Address / Location', 'দোকানের ঠিকানা')} *
                          </label>
                          <input
                            type="text"
                            value={tradeAddress}
                            onChange={(e) => setTradeAddress(e.target.value)}
                            placeholder="Station Road Market #12"
                            className="w-full px-3.5 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {selectedRole === 'consumer' && (
                    <motion.div
                      key="role-consumer"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24 }}
                      className="overflow-hidden"
                    >
                      <div>
                        <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                          {t('Home / Office Delivery Address', 'ডেলিভারির ঠিকানা')} *
                        </label>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="House #12, Road #4, Jaleswaritola"
                          className="w-full px-3.5 py-2 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Passwords */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('Password', 'পাসওয়ার্ড')} *
                    </label>
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1">
                      {t('Confirm Password', 'পুনরায় পাসওয়ার্ড')} *
                    </label>
                    <input
                      type="password"
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Confirm"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                </div>

                {/* Google / Email verification gate (locked until the form is valid) */}
                <div
                  data-testid="google-gate"
                  onClick={!isFormValid ? handleLockedClick : undefined}
                  className={`rounded-2xl border-2 p-4 space-y-3 transition-colors ${
                    isFormValid
                      ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-dashed border-stone-300 dark:border-stone-600 bg-stone-50 dark:bg-stone-900/60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start gap-2 text-xs font-bold text-stone-800 dark:text-stone-100">
                    {isFormValid ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                    )}
                    <span>
                      {isFormValid
                        ? t('Form complete! Verify your email with Google to finish registration.', 'ফর্ম সম্পূর্ণ! রেজিস্ট্রেশন শেষ করতে গুগল দিয়ে ইমেইল যাচাই করুন।')
                        : t('Complete all required fields above to unlock Google sign-in.', 'গুগল সাইন-ইন চালু করতে উপরের সব প্রয়োজনীয় তথ্য পূরণ করুন।')}
                    </span>
                  </div>
                  {!isFormValid && showValidation && registrationError && (
                    <p className="text-[11px] font-bold text-red-700 dark:text-red-300">⚠️ {registrationError}</p>
                  )}
                  <div className={`space-y-2 ${!isFormValid ? 'pointer-events-none opacity-50' : ''}`}>
                    <button
                      type="button"
                      data-testid="google-signin-btn"
                      disabled={!isFormValid || loading}
                      onClick={handleGoogleRegister}
                      className="w-full py-3 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-600 hover:bg-stone-50 dark:hover:bg-stone-700 disabled:cursor-not-allowed text-stone-900 dark:text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-full bg-white border border-stone-200 text-[13px] font-black text-blue-600 flex items-center justify-center">G</span>
                      <span>
                        {loading ? t('Please wait...', 'অপেক্ষা করুন...') : t('Sign in with Google', 'সাইন ইন উইথ গুগল')}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="google-another-btn"
                      disabled={!isFormValid || loading}
                      onClick={() => {
                        setError('');
                        setIsConflictError(false);
                        setRegStep(2);
                      }}
                      className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{t('Sign in with Another Google Account', 'সাইন ইন উইথ অ্যানাদার গুগল অ্যাকাউন্ট')}</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : regStep === 2 ? (
              /* OPTION B – STEP 1: enter email */
              <form onSubmit={handleSendEmailOtp} className="space-y-4">
                <button
                  type="button"
                  onClick={() => { setRegStep(1); setError(''); setRoleConflict(null); }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('Back to details', 'তথ্যে ফিরে যান')}</span>
                </button>
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1.5">
                    {t('Email for verification code', 'যাচাইকরণ কোডের জন্য ইমেইল')} *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      autoFocus
                      data-testid="email-otp-input"
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (roleConflict) setRoleConflict(null);
                      }}
                      placeholder="Write the email"
                      className="w-full pl-10 pr-3.5 py-3 text-sm rounded-xl border-2 border-emerald-300 dark:border-emerald-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    />
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                    {t(
                      'Enter the Google/Gmail address that should receive your 6-digit code.',
                      'যে গুগল/জিমেইল ঠিকানায় ৬ সংখ্যার কোড পেতে চান সেটি লিখুন।'
                    )}
                  </p>

                  {roleConflict?.type === 'register_exists' && (
                    <div
                      role="alert"
                      data-testid="register-role-conflict-warning"
                      className="mt-3 p-3.5 rounded-2xl bg-amber-50/95 dark:bg-amber-950/75 border border-amber-400/80 dark:border-amber-500/60 text-amber-950 dark:text-amber-100 text-xs space-y-2.5 shadow-sm backdrop-blur-md"
                    >
                      <div className="flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                        <p className="font-bold leading-relaxed">
                          {roleConflict.availableRoles.length > 0
                            ? t(
                                `This email already has ${formatRoleList(roleConflict.existingRoles)} account(s). You can still open a ${formatRoleList(roleConflict.availableRoles)} account.`,
                                `এই ইমেইল দিয়ে ইতিমধ্যেই ${formatRoleList(roleConflict.existingRoles)} অ্যাকাউন্ট খোলা আছে। আপনি চাইলে ${formatRoleList(roleConflict.availableRoles)} অ্যাকাউন্ট খুলতে পারবেন।`
                              )
                            : t(
                                'All 4 role accounts are already registered with this email. Please sign in instead.',
                                'এই ইমেইল দিয়ে ইতিমধ্যেই কৃষক, পাইকার, খুচরা বিক্রেতা ও ভোক্তা—সবগুলো অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে সাইন ইন করুন।'
                              )}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {roleConflict.availableRoles.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              setSelectedRole(r);
                              setRoleConflict(null);
                              setError('');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition-colors cursor-pointer"
                          >
                            {t(`Open ${ROLE_LABELS[r].en}`, `${ROLE_LABELS[r].bn} অ্যাকাউন্ট খুলুন`)}
                          </button>
                        ))}
                        {roleConflict.existingRoles.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setLoginIdentifier(roleConflict.email);
                              setSelectedRole(roleConflict.existingRoles[0]);
                              setMode('login');
                              setRegStep(1);
                              setRoleConflict(null);
                              setError('');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-stone-800 border border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 font-bold text-[11px] hover:bg-amber-100 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                          >
                            {t(
                              `Sign In (${ROLE_LABELS[roleConflict.existingRoles[0]].en})`,
                              `সাইন ইন (${ROLE_LABELS[roleConflict.existingRoles[0]].bn})`
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading || !emailInput.trim()}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{loading ? t('Sending...', 'পাঠানো হচ্ছে...') : 'OK'}</span>
                </button>
              </form>
            ) : (
              /* OPTION B – STEP 2: OTP verification view */
              <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                <div
                  role="alert"
                  data-testid="otp-security-warning"
                  className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/70 border-2 border-amber-400 dark:border-amber-500/80 text-amber-950 dark:text-amber-100 shadow-sm"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-red-600 dark:text-amber-300 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm font-black leading-snug text-red-800 dark:text-amber-200">
                      NativeBazar কর্তৃপক্ষ বা অন্য কাউকে আপনার OTP পিন বলবেন না। পিন শেয়ার করলে আপনার অ্যাকাউন্ট হ্যাক হতে পারে।
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-between gap-3">
                  <div className="text-xs min-w-0">
                    <span className="text-stone-500 dark:text-stone-400 block font-medium">{t('Code sent to:', 'কোড পাঠানো হয়েছে:')}</span>
                    <span className="font-mono font-black text-emerald-800 dark:text-emerald-300 text-sm break-all">{emailInput}</span>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => { setRegStep(2); setError(''); setEmailOtpInfo(''); }}
                    className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
                  >
                    {t('Change Email', 'ইমেইল পরিবর্তন')}
                  </button>
                </div>

                {sendingOtp ? (
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
                    <span>{t('Sending code...', 'কোড পাঠানো হচ্ছে...')}</span>
                  </div>
                ) : emailOtpInfo ? (
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{emailOtpInfo}</span>
                  </div>
                ) : null}

                {multiRoleNewNotice && (
                  <div
                    role="status"
                    data-testid="multi-role-new-account-notice"
                    className="p-3 rounded-xl bg-emerald-50/95 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 text-xs font-semibold flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      {t(
                        `This email already has ${formatRoleList(multiRoleNewNotice.existingRoles)} account(s). Verifying this OTP will create a new "${ROLE_LABELS[multiRoleNewNotice.targetRole].en}" account.`,
                        `এই ইমেইলে ইতিমধ্যেই ${formatRoleList(multiRoleNewNotice.existingRoles)} অ্যাকাউন্ট আছে। এই OTP যাচাই করলে একটি নতুন "${ROLE_LABELS[multiRoleNewNotice.targetRole].bn}" অ্যাকাউন্ট তৈরি হবে।`
                      )}
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-200 mb-1.5">
                    {t('Paste the 6-digit code', 'কপি করা ৬ সংখ্যার কোড পেস্ট করুন')} *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    autoFocus
                    data-testid="email-otp-code-input"
                    value={emailOtpCode}
                    onChange={(e) => setEmailOtpCode(normalizeDigits(e.target.value).replace(/\D/g, '').slice(0, 6))}
                    placeholder="• • • • • •"
                    className="w-full px-4 py-3 text-center text-xl tracking-[0.45em] font-mono font-black rounded-xl border-2 border-emerald-300 dark:border-emerald-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-stone-50 dark:bg-stone-900/70 border border-stone-200 dark:border-stone-700 text-xs">
                  <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300 font-semibold">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('Code valid for 10 minutes', 'কোড ১০ মিনিট বৈধ')}</span>
                  </div>
                  <button
                    type="button"
                    data-testid="resend-otp-btn"
                    disabled={loading || sendingOtp || resendCooldown > 0}
                    onClick={() => handleSendEmailOtp()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-600 text-emerald-700 dark:text-emerald-300"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading || sendingOtp ? 'animate-spin' : ''}`} />
                    <span>
                      {sendingOtp
                        ? t('Sending...', 'পাঠানো হচ্ছে...')
                        : resendCooldown > 0
                          ? t(`Resend (${resendCooldown}s)`, `পুনরায় পাঠান (${resendCooldown}s)`)
                          : t('Resend code', 'পুনরায় কোড পাঠান')}
                    </span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading || emailOtpCode.length < 6}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{loading ? t('Verifying...', 'যাচাই হচ্ছে...') : t('OK / Verify', 'OK / যাচাই করুন')}</span>
                </button>
              </form>
            )}

            {/* Footer Note (Public Admin Login link removed; Admin Login isolated at /amarhaatadmin) */}
            <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-center text-[11px] text-stone-500 dark:text-stone-400">
              <span>{language === 'bn' ? 'আমার হাট পাইলট • বাংলাদেশ' : 'Amar Haat Pilot • Bangladesh'}</span>
            </div>
            </motion.div>
          </div>
        </MotionPage>
      )}
    </div>
  );
};

export const AdminLoginPage: React.FC<Omit<AuthPageProps, 'adminOnly' | 'initialMode' | 'initialRole'>> = (props) => (
  <AuthPage {...props} adminOnly />
);
