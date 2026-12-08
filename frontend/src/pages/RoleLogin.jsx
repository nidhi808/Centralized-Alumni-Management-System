import { useParams, useNavigate } from 'react-router-dom';
import { FaGraduationCap, FaGoogle, FaLinkedinIn, FaFacebookF, FaUserShield, FaChalkboardTeacher, FaUserGraduate, FaUsers } from 'react-icons/fa';
import { FiMail, FiLock, FiArrowLeft, FiShield, FiClock, FiAlertTriangle, FiX, FiCheckCircle } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { API_BASE_URL } from '../config/api';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;
const LOCKOUT_DURATION_MS = LOCKOUT_MINUTES * 60 * 1000;

function getStorageKeys(emailStr) {
    const normalized = (emailStr || 'global_user').toLowerCase().trim();
    return {
        lockoutKey: `alumni_conn_lockout_${normalized}`,
        attemptsKey: `alumni_conn_attempts_${normalized}`
    };
}

function formatLockoutTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

const roleConfig = {
    admin: {
        label: 'Admin',
        icon: FaUserShield,
        gradient: 'from-rose-500 to-orange-500',
        accent: 'rose',
        bgAccent: 'bg-rose-500',
        textAccent: 'text-rose-600 dark:text-rose-400',
        ringAccent: 'focus:ring-rose-500',
        btnGradient: 'from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600',
    },
    faculty: {
        label: 'Faculty',
        icon: FaChalkboardTeacher,
        gradient: 'from-violet-500 to-purple-600',
        accent: 'violet',
        bgAccent: 'bg-violet-500',
        textAccent: 'text-violet-600 dark:text-violet-400',
        ringAccent: 'focus:ring-violet-500',
        btnGradient: 'from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700',
    },
    student: {
        label: 'Student',
        icon: FaUserGraduate,
        gradient: 'from-emerald-500 to-teal-500',
        accent: 'emerald',
        bgAccent: 'bg-emerald-500',
        textAccent: 'text-emerald-600 dark:text-emerald-400',
        ringAccent: 'focus:ring-emerald-500',
        btnGradient: 'from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600',
    },
    alumni: {
        label: 'Alumni',
        icon: FaUsers,
        gradient: 'from-blue-500 to-cyan-500',
        accent: 'blue',
        bgAccent: 'bg-blue-500',
        textAccent: 'text-blue-600 dark:text-blue-400',
        ringAccent: 'focus:ring-blue-500',
        btnGradient: 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600',
    },
};

const socialProviders = [
    { name: 'Google', icon: FaGoogle, bg: 'bg-white dark:bg-gray-800', border: 'border-gray-200 dark:border-gray-600', text: 'text-gray-700 dark:text-gray-200', hoverBg: 'hover:bg-gray-50 dark:hover:bg-gray-700', iconColor: 'text-red-500' },
    { name: 'LinkedIn', icon: FaLinkedinIn, bg: 'bg-[#0077b5]', border: 'border-[#0077b5]', text: 'text-white', hoverBg: 'hover:bg-[#006199]', iconColor: 'text-white' },
    { name: 'Facebook', icon: FaFacebookF, bg: 'bg-[#1877f2]', border: 'border-[#1877f2]', text: 'text-white', hoverBg: 'hover:bg-[#1565c0]', iconColor: 'text-white' },
];

export default function RoleLogin() {
    const { role } = useParams();
    const navigate = useNavigate();
    const config = roleConfig[role] || roleConfig.alumni;
    const RoleIcon = config.icon;
    const [showEmail, setShowEmail] = useState(false);

    // Auth logic
    const { currentUser, userRole, userStatus, loading: authLoading, login, loginWithGoogle, loginWithLinkedIn } = useAuth();
    const [email, setEmail] = useState('');
    const [rollNumber, setRollNumber] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // DigiLocker-style Account Lockout states
    const [isLocked, setIsLocked] = useState(false);
    const [lockRemainingSec, setLockRemainingSec] = useState(0);
    const [failedAttempts, setFailedAttempts] = useState(0);

    // Forgot Password modal states
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);
    const [forgotMessage, setForgotMessage] = useState({ type: '', text: '' });

    // Lockout countdown timer listener + Server Lockout Sync (VULN-04 mitigation)
    useEffect(() => {
        const syncLocalLockout = () => {
            const { lockoutKey, attemptsKey } = getStorageKeys(email);
            const storedLockout = localStorage.getItem(lockoutKey);
            const storedAttempts = parseInt(localStorage.getItem(attemptsKey) || '0', 10);
            setFailedAttempts(storedAttempts);

            if (storedLockout) {
                const expiry = parseInt(storedLockout, 10);
                const remaining = Math.max(0, Math.ceil((expiry - Date.now()) / 1000));
                if (remaining > 0) {
                    setIsLocked(true);
                    setLockRemainingSec(remaining);
                } else {
                    localStorage.removeItem(lockoutKey);
                    localStorage.removeItem(attemptsKey);
                    setIsLocked(false);
                    setLockRemainingSec(0);
                    setFailedAttempts(0);
                }
            } else {
                setIsLocked(false);
                setLockRemainingSec(0);
            }
        };

        const checkServerLockout = async () => {
            if (!email || !email.includes('@')) return;
            try {
                const res = await fetch(`${API_BASE_URL}/api/auth/login-status`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email.trim().toLowerCase() })
                });
                if (!res.ok) return;
                const data = await res.json();
                const { lockoutKey, attemptsKey } = getStorageKeys(email);
                if (data.isLocked && data.remainingSeconds > 0) {
                    const expiry = Date.now() + data.remainingSeconds * 1000;
                    localStorage.setItem(lockoutKey, expiry.toString());
                    localStorage.setItem(attemptsKey, MAX_LOGIN_ATTEMPTS.toString());
                    setIsLocked(true);
                    setLockRemainingSec(data.remainingSeconds);
                    setFailedAttempts(MAX_LOGIN_ATTEMPTS);
                } else if (typeof data.attempts === 'number' && data.attempts > 0) {
                    localStorage.setItem(attemptsKey, data.attempts.toString());
                    setFailedAttempts(data.attempts);
                }
            } catch {
                // Backend unreachable: local lockout guard remains active
            }
        };

        syncLocalLockout();
        const debouncedServerCheck = setTimeout(checkServerLockout, 350);
        const timer = setInterval(syncLocalLockout, 1000);
        return () => {
            clearTimeout(debouncedServerCheck);
            clearInterval(timer);
        };
    }, [email]);

    useEffect(() => {
        if (!authLoading && currentUser && userRole) {
            if (userRole === 'student') navigate(userStatus === 'approved' ? '/student/dashboard' : '/student/waiting-room', { replace: true });
            else if (userRole === 'faculty') navigate(userStatus === 'approved' ? '/faculty/dashboard' : '/faculty/verification', { replace: true });
            else if (userRole === 'alumni') navigate(userStatus === 'approved' ? '/alumni/portal' : '/alumni/verification', { replace: true });
            else if (userRole === 'admin') navigate('/admin/dashboard', { replace: true });
        }
    }, [currentUser, userRole, userStatus, authLoading, navigate]);

    async function handleLogin(e) {
        e.preventDefault();
        const { lockoutKey, attemptsKey } = getStorageKeys(email);

        if (isLocked) {
            setError(`Security Lockout Active: Please wait ${formatLockoutTime(lockRemainingSec)} before attempting to sign in.`);
            return;
        }

        // Pre-check authoritative backend lockout before querying Firebase Auth
        try {
            const statusRes = await fetch(`${API_BASE_URL}/api/auth/login-status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase() })
            });
            if (statusRes.ok) {
                const statusData = await statusRes.json();
                if (statusData.isLocked && statusData.remainingSeconds > 0) {
                    const lockExpiry = Date.now() + statusData.remainingSeconds * 1000;
                    localStorage.setItem(lockoutKey, lockExpiry.toString());
                    localStorage.setItem(attemptsKey, MAX_LOGIN_ATTEMPTS.toString());
                    setIsLocked(true);
                    setLockRemainingSec(statusData.remainingSeconds);
                    setFailedAttempts(MAX_LOGIN_ATTEMPTS);
                    setError(`Security Lockout Active: Please wait ${formatLockoutTime(statusData.remainingSeconds)} before attempting to sign in.`);
                    return;
                }
            }
        } catch {
            // Backend offline fallback continues to client lockout check
        }

        try {
            setError('');
            setLoading(true);
            await login(email, password);

            // Login successful: Clear both local and server lockout records
            localStorage.removeItem(lockoutKey);
            localStorage.removeItem(attemptsKey);
            setFailedAttempts(0);
            fetch(`${API_BASE_URL}/api/auth/clear-login-failures`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase() })
            }).catch(() => {});

            if (role === 'student') navigate('/student/dashboard');
            else if (role === 'faculty') navigate('/faculty/dashboard');
            else if (role === 'alumni') navigate('/alumni/portal');
            else if (role === 'admin') navigate('/admin/dashboard');
            else navigate('/');
        } catch (err) {
            console.warn('[Login Failure]:', err.code, err.message);
            const isAuthFail = 
                err.code === 'auth/wrong-password' || 
                err.code === 'auth/invalid-credential' || 
                err.code === 'auth/user-not-found' ||
                err.message?.includes('invalid-credential') ||
                err.message?.includes('wrong-password');

            const isTooManyRequests = err.code === 'auth/too-many-requests' || err.message?.includes('too-many-requests');

            if (isTooManyRequests) {
                const lockExpiry = Date.now() + LOCKOUT_DURATION_MS;
                localStorage.setItem(lockoutKey, lockExpiry.toString());
                localStorage.setItem(attemptsKey, MAX_LOGIN_ATTEMPTS.toString());
                setIsLocked(true);
                setLockRemainingSec(LOCKOUT_MINUTES * 60);
                setFailedAttempts(MAX_LOGIN_ATTEMPTS);
                setError('Account temporarily suspended for 30 minutes due to multiple failed authentication attempts.');
            } else if (isAuthFail) {
                let updatedCount = failedAttempts + 1;
                let serverLocked = false;
                let remainingSeconds = LOCKOUT_MINUTES * 60;

                try {
                    const failRes = await fetch(`${API_BASE_URL}/api/auth/record-login-failure`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: email.trim().toLowerCase() })
                    });
                    if (failRes.ok) {
                        const failData = await failRes.json();
                        updatedCount = failData.attempts ?? updatedCount;
                        serverLocked = !!failData.isLocked;
                        if (failData.remainingSeconds) remainingSeconds = failData.remainingSeconds;
                    }
                } catch {
                    // Use client calculation when backend offline
                }

                setFailedAttempts(updatedCount);
                localStorage.setItem(attemptsKey, updatedCount.toString());

                if (serverLocked || updatedCount >= MAX_LOGIN_ATTEMPTS) {
                    const lockExpiry = Date.now() + remainingSeconds * 1000;
                    localStorage.setItem(lockoutKey, lockExpiry.toString());
                    setIsLocked(true);
                    setLockRemainingSec(remainingSeconds);
                    setError(`Security Lockout: 5 consecutive failed attempts detected (DigiLocker protocol). Account suspended for 30 minutes.`);
                } else {
                    const remaining = MAX_LOGIN_ATTEMPTS - updatedCount;
                    setError(`Invalid credentials. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining before a 30-minute security lockout.`);
                }
            } else {
                setError('Failed to log in: ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleLogin() {
        try {
            setError('');
            setLoading(true);
            await loginWithGoogle(role);
            if (role === 'student') navigate('/student/dashboard');
            else if (role === 'faculty') navigate('/faculty/dashboard');
            else if (role === 'alumni') navigate('/alumni/portal');
            else if (role === 'admin') navigate('/admin/dashboard');
            else navigate('/');
        } catch (err) {
            setError('Failed to log in with Google: ' + err.message);
        }
        setLoading(false);
    }

    async function handleLinkedInLogin() {
        try {
            setError('');
            setLoading(true);
            await loginWithLinkedIn(role);
            if (role === 'student') navigate('/student/dashboard');
            else if (role === 'faculty') navigate('/faculty/dashboard');
            else if (role === 'alumni') navigate('/alumni/portal');
            else if (role === 'admin') navigate('/admin/dashboard');
            else navigate('/');
        } catch (err) {
            setError('Failed to log in with LinkedIn: ' + err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleForgotPassword(e) {
        e.preventDefault();
        if (!forgotEmail || !forgotEmail.includes('@')) {
            setForgotMessage({ type: 'error', text: 'Please enter a valid email address.' });
            return;
        }

        try {
            setForgotLoading(true);
            setForgotMessage({ type: '', text: '' });
            await sendPasswordResetEmail(auth, forgotEmail.trim().toLowerCase());

            // Clear lockout since user is verifying via their authorized email channel
            const cleanForgotEmail = forgotEmail.trim().toLowerCase();
            const { lockoutKey, attemptsKey } = getStorageKeys(cleanForgotEmail);
            localStorage.removeItem(lockoutKey);
            localStorage.removeItem(attemptsKey);
            setIsLocked(false);
            setFailedAttempts(0);
            fetch(`${API_BASE_URL}/api/auth/clear-login-failures`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: cleanForgotEmail })
            }).catch(() => {});

            setForgotMessage({
                type: 'success',
                text: 'Password reset link sent! Check your inbox to set a new password and restore access immediately.'
            });
        } catch (err) {
            setForgotMessage({ type: 'error', text: 'Failed to send reset email: ' + err.message });
        } finally {
            setForgotLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-surface dark:bg-gray-950 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4">
                <a href="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-md overflow-hidden border border-gray-100 dark:border-gray-700">
                        <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-contain p-1" />
                    </div>
                    <span className="text-xl font-extrabold text-primary dark:text-white tracking-tight">AlumniConneXIE</span>
                </a>
                <ThemeToggle />
            </div>

            {/* Main */}
            <div className="flex-1 flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md">
                    {/* Back button */}
                    <button
                        onClick={() => navigate('/login')}
                        className="flex items-center gap-2 text-sm text-text-muted dark:text-gray-400 hover:text-primary dark:hover:text-blue-400 mb-6 transition-colors"
                    >
                        <FiArrowLeft size={16} />
                        Back to role selection
                    </button>

                    {/* Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                        {/* Gradient header */}
                        <div className={`bg-gradient-to-r ${config.gradient} px-8 py-8 text-center`}>
                            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-3">
                                <RoleIcon className="text-white text-2xl" />
                            </div>
                            <h1 className="text-2xl font-bold text-white">
                                {config.label} Login
                            </h1>
                            <p className="text-white/80 text-sm mt-1">
                                Sign in to your {config.label.toLowerCase()} account
                            </p>
                        </div>

                        <div className="px-8 py-8">
                            {/* DigiLocker-Style 30-Minute Security Lockout Banner */}
                            {isLocked && (
                                <div className="mb-6 p-4 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 shadow-sm animate-fadeIn">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                                            <FiShield size={22} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="font-bold text-rose-700 dark:text-rose-300 text-sm">
                                                    Account Temporarily Locked
                                                </h3>
                                                <span className="inline-flex items-center gap-1 font-mono font-bold text-xs bg-rose-600 text-white px-2 py-0.5 rounded shadow-sm">
                                                    <FiClock size={12} /> {formatLockoutTime(lockRemainingSec)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-rose-600 dark:text-rose-300 mt-1 leading-relaxed">
                                                5 consecutive failed login attempts detected. Per institutional security protocol (similar to DigiLocker), login access is suspended for 30 minutes.
                                            </p>
                                            <div className="mt-3 pt-2 border-t border-rose-200 dark:border-rose-900 flex items-center justify-between text-xs">
                                                <span className="text-rose-500 dark:text-rose-400">Need immediate access?</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setForgotEmail(email);
                                                        setShowForgotModal(true);
                                                    }}
                                                    className="font-bold text-rose-700 dark:text-rose-200 underline hover:text-rose-900 dark:hover:text-white"
                                                >
                                                    Reset password via email →
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {error && !isLocked && (
                                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 mb-4 rounded-xl text-sm flex items-start gap-2" role="alert">
                                    <FiAlertTriangle className="shrink-0 mt-0.5 text-red-500" />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Social buttons */}
                            <div className="space-y-3">
                                {socialProviders.map((provider) => (
                                    <button
                                        key={provider.name}
                                        disabled={isLocked}
                                        onClick={() => {
                                            if (provider.name === 'Google') handleGoogleLogin();
                                            else if (provider.name === 'LinkedIn') handleLinkedInLogin();
                                        }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border ${provider.bg} ${provider.border} ${provider.text} ${provider.hoverBg} transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        <provider.icon size={18} className={provider.iconColor} />
                                        Continue with {provider.name}
                                    </button>
                                ))}
                            </div>

                            {/* Divider */}
                            <div className="flex items-center gap-4 my-6">
                                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                                <span className="text-xs text-text-muted dark:text-gray-500 font-medium uppercase tracking-wider">or</span>
                                <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                            </div>

                            {/* Email toggle */}
                            {!showEmail ? (
                                <button
                                    onClick={() => setShowEmail(true)}
                                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all text-sm font-medium shadow-sm hover:shadow-md`}
                                >
                                    <FiMail size={18} />
                                    Continue with Email
                                </button>
                            ) : (
                                <form onSubmit={handleLogin} className="space-y-4 animate-fadeIn">
                                    <div>
                                        <label className="block text-sm font-medium text-text dark:text-gray-300 mb-1.5">Email address</label>
                                        <div className="relative">
                                            <FiMail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted dark:text-gray-500" />
                                            <input
                                                type="email"
                                                required
                                                disabled={isLocked}
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="you@university.edu"
                                                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-text dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm ${config.ringAccent} focus:ring-2 focus:border-transparent outline-none transition-all disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800`}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-text dark:text-gray-300 mb-1.5">Institute Roll Number</label>
                                        <div className="relative">
                                            <FaGraduationCap size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted dark:text-gray-500" />
                                            <input
                                                type="text"
                                                disabled={isLocked}
                                                value={rollNumber}
                                                onChange={(e) => setRollNumber(e.target.value)}
                                                placeholder="e.g. 21BCE1023 (Optional for some roles)"
                                                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-text dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm ${config.ringAccent} focus:ring-2 focus:border-transparent outline-none transition-all disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800`}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-text dark:text-gray-300 mb-1.5">Password</label>
                                        <div className="relative">
                                            <FiLock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted dark:text-gray-500" />
                                            <input
                                                type="password"
                                                required
                                                disabled={isLocked}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="••••••••"
                                                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-text dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm ${config.ringAccent} focus:ring-2 focus:border-transparent outline-none transition-all disabled:opacity-50 disabled:bg-gray-100 dark:disabled:bg-gray-800`}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2 text-sm text-text-muted dark:text-gray-400 cursor-pointer">
                                            <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600" />
                                            Remember me
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setForgotEmail(email);
                                                setShowForgotModal(true);
                                            }}
                                            className={`text-sm font-medium ${config.textAccent} hover:underline`}
                                        >
                                            Forgot password?
                                        </button>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading || isLocked}
                                        className={`w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r ${config.btnGradient} shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        {isLocked
                                            ? `Account Locked (${formatLockoutTime(lockRemainingSec)})`
                                            : loading ? 'Signing In...' : `Sign In as ${config.label}`}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    <p className="text-center mt-6 text-sm text-text-muted dark:text-gray-500">
                        Don't have an account?{' '}
                        <button onClick={() => navigate('/register', { state: { role: role } })} className={`font-semibold ${config.textAccent} hover:underline`}>
                            Register as {config.label}
                        </button>
                    </p>
                </div>
            </div>

            {/* Forgot Password Recovery Modal */}
            {showForgotModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                    <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 relative">
                        <button
                            onClick={() => {
                                setShowForgotModal(false);
                                setForgotMessage({ type: '', text: '' });
                            }}
                            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                        >
                            <FiX size={20} />
                        </button>

                        <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                            <FiLock size={22} />
                        </div>

                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            Reset Your Password
                        </h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Enter your registered email address. We'll send an official recovery link to reset your password and restore access immediately.
                        </p>

                        {forgotMessage.text && (
                            <div className={`mt-4 p-3 rounded-xl text-xs flex items-start gap-2 ${
                                forgotMessage.type === 'success' 
                                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                            }`}>
                                {forgotMessage.type === 'success' ? <FiCheckCircle className="shrink-0 text-emerald-500" size={16} /> : <FiAlertTriangle className="shrink-0 text-rose-500" size={16} />}
                                <span>{forgotMessage.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleForgotPassword} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                    Registered College / Personal Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                    placeholder="name@student.xavier.ac.in"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={forgotLoading}
                                className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all disabled:opacity-50"
                            >
                                {forgotLoading ? 'Dispatching Link...' : 'Send Recovery Link'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
