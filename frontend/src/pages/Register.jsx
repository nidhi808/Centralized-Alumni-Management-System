import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaGraduationCap, FaUserGraduate, FaChalkboardTeacher, FaUsers, FaUserShield,
  FaCamera, FaLinkedin, FaGlobe, FaBriefcase, FaBuilding, FaPhone, FaMapMarkerAlt,
  FaCheckCircle, FaSpinner, FaIdCard, FaLock, FaEnvelope, FaGithub, FaFlask
} from 'react-icons/fa';
import ThemeToggle from '../components/ThemeToggle';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, setDoc } from 'firebase/firestore';
import { storage, db } from '../firebase';
import { updateProfile } from 'firebase/auth';
import { API_BASE_URL } from '../config/api';

const DEPARTMENTS = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Applied Sciences & Humanities'
];

const STUDENT_YEARS = [
  'First Year (FE)',
  'Second Year (SE)',
  'Third Year (TE)',
  'Final Year (BE)'
];

const FACULTY_DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Head of Department (HOD)',
  'Visiting Faculty',
  'Adjunct Professor'
];

// Helper function to compress uploaded user photos to Base64 (lightweight & instant Firestore sync)
const compressImageToBase64 = (file, maxWidth = 350, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export default function Register() {
  const location = useLocation();
  const forcedRole = location.state?.role;
  const [role, setRole] = useState(forcedRole || 'alumni');
  
  // Common fields across all roles
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dept, setDept] = useState('Computer Engineering');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Creating Account...');
  
  // Photo upload
  const [photoBase64, setPhotoBase64] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const photoInputRef = useRef(null);

  // Social Links
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [website, setWebsite] = useState('');

  // 1. Alumni-specific fields
  const [batch, setBatch] = useState('2022');
  const [xieId, setXieId] = useState('');
  const [xieEmail, setXieEmail] = useState('');
  const [company, setCompany] = useState('');
  const [roleInCompany, setRoleInCompany] = useState('');

  // 2. Student-specific fields
  const [studentYear, setStudentYear] = useState('Third Year (TE)');
  const [expectedBatch, setExpectedBatch] = useState('2026');
  const [studentRollNo, setStudentRollNo] = useState('');
  const [studentCollegeEmail, setStudentCollegeEmail] = useState('');
  const [idCardFile, setIdCardFile] = useState(null);

  // 3. Faculty-specific fields
  const [designation, setDesignation] = useState('Assistant Professor');
  const [facultyId, setFacultyId] = useState('');
  const [facultyOfficialEmail, setFacultyOfficialEmail] = useState('');
  const [cabinLocation, setCabinLocation] = useState('');
  const [specialization, setSpecialization] = useState('');

  // Email OTP Verification state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');

  const { currentUser, userRole, userStatus, loading: authLoading, signup, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && currentUser && userRole) {
      if (userRole === 'student') {
        navigate(userStatus === 'approved' ? '/student/dashboard' : '/student/waiting-room', { replace: true });
      } else if (userRole === 'faculty') {
        navigate(userStatus === 'approved' ? '/faculty/dashboard' : '/faculty/verification', { replace: true });
      } else if (userRole === 'alumni') {
        navigate(userStatus === 'approved' ? '/alumni/portal' : '/alumni/verification', { replace: true });
      } else if (userRole === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      }
    }
  }, [currentUser, userRole, userStatus, authLoading, navigate]);

  // Handle Photo selection & compression
  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressed = await compressImageToBase64(file);
        setPhotoBase64(compressed);
        setPhotoPreview(compressed);
      } catch (err) {
        console.error("Failed to process photo:", err);
        setError("Could not process photo. Please choose a JPG or PNG file.");
      }
    }
  };

  // Trigger Send OTP via Backend
  const handleSendOtp = async () => {
    if (!email || !email.includes('@')) {
      return setError('Please enter a valid email address first to receive the OTP code.');
    }
    setError('');
    setSendingOtp(true);
    setOtpMessage('');
    setDevOtpHint('');
    setOtpCode('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || 'Failed to send OTP code');

      setOtpSent(true);
      setOtpMessage('✉️ Verification code sent! Please check your email inbox.');
    } catch (err) {
      setError(err.message || 'Failed to deliver verification email. Please check backend connection.');
    } finally {
      setSendingOtp(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      return setError('Please enter the 6-digit verification code from your email.');
    }
    setError('');
    setVerifyingOtp(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otpCode.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || 'Invalid verification code');
      }

      setIsEmailVerified(true);
      if (data.verificationToken) {
        setVerificationToken(data.verificationToken);
      }
      setOtpMessage('✅ Email successfully verified!');
    } catch (err) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setVerifyingOtp(false);
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    if (!isEmailVerified) {
      return setError('Please verify your email address with the OTP code before submitting registration.');
    }

    try {
      setError('');
      setLoading(true);
      setLoadingText('Registering Profile...');

      const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=086490&color=fff&size=200`;

      let additionalData = {
        name: fullName.trim(),
        role: role,
        department: dept,
        dept: dept,
        phone: phone.trim(),
        contactNumber: phone.trim(),
        address: address.trim(),
        linkedin: linkedin.trim(),
        website: website.trim(),
        github: github.trim(),
        photoURL: photoBase64 || defaultAvatar,
        image: photoBase64 || defaultAvatar,
        createdAt: new Date(),
      };

      // ─── ROLE-SPECIFIC DATA PAYLOADS ──────────────────────────────
      if (role === 'alumni') {
        additionalData = {
          ...additionalData,
          batch: batch.trim(),
          xieId: xieId.trim(),
          rollNumber: xieId.trim(),
          xieEmail: xieEmail.trim(),
          company: company.trim(),
          roleInCompany: roleInCompany.trim(),
          designation: roleInCompany.trim(),
          status: 'pending' // Pending admin verification
        };
      } else if (role === 'student') {
        if (!idCardFile) {
          setLoading(false);
          return setError('College ID Card PDF is required for students');
        }

        additionalData = {
          ...additionalData,
          year: studentYear,
          batch: expectedBatch.trim(),
          rollNumber: studentRollNo.trim(),
          prn: studentRollNo.trim(),
          xieId: studentRollNo.trim(),
          xieEmail: studentCollegeEmail.trim(),
          status: 'pending_admin_approval' // Student waiting room
        };
      } else if (role === 'faculty') {
        additionalData = {
          ...additionalData,
          designation: designation.trim(),
          facultyId: facultyId.trim(),
          rollNumber: facultyId.trim(),
          xieEmail: facultyOfficialEmail.trim(),
          cabinLocation: cabinLocation.trim(),
          specialization: specialization.trim(),
          status: 'pending' // Faculty waiting room/admin verification
        };
      }

      // 1. Validate OTP proof with backend and create account securely
      let user = null;
      if (verificationToken) {
        const regRes = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            password,
            role,
            verificationToken,
            additionalData
          })
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          throw new Error(regData.error || regData.message || 'Server verification failed during registration.');
        }

        if (regData.mode === 'server_provisioned') {
          const cred = await login(email.trim(), password);
          user = cred.user;
        }
      }

      if (!user) {
        user = await signup(email.trim(), password, role, additionalData);
      }

      // 2. If photo was selected, update Auth Profile
      if (photoBase64) {
        try {
          await updateProfile(user, { photoURL: photoBase64 });
        } catch (e) { /* ignore */ }
      }

      // 3. For students, handle ID card upload
      if (role === 'student' && idCardFile) {
        setLoadingText('Uploading Student ID...');
        const fileRef = ref(storage, `id_cards/${user.uid}_${idCardFile.name}`);
        try {
          await uploadBytes(fileRef, idCardFile);
          const url = await getDownloadURL(fileRef);
          await updateDoc(doc(db, "users", user.uid), { idCardUrl: url });
        } catch (e) {
          console.log("Storage skipped:", e.message);
        }
      }

      setLoadingText('Redirecting...');

      // Redirect based on role
      switch (role) {
        case 'student':
          navigate('/student/waiting-room');
          break;
        case 'faculty':
          navigate('/faculty/verification');
          break;
        case 'alumni':
          navigate('/alumni/verification');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      setError('Registration failed: ' + err.message);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-surface dark:bg-gray-950 flex flex-col">
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-md overflow-hidden border border-gray-100 dark:border-gray-700">
            <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
          <span className="text-xl font-extrabold text-primary dark:text-white tracking-tight">AlumniConneXIE</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* Main Container */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 p-6 md:p-10 transition-all">
          
          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
              {role === 'alumni' && 'Alumni Onboarding & Registration'}
              {role === 'student' && 'Student Portal Registration'}
              {role === 'faculty' && 'Faculty Member Registration'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {role === 'alumni' && 'Register your verified profile to connect with peers, mentor students, and post opportunities.'}
              {role === 'student' && 'Access student mentorship, career opportunities, event passes, and alumni guidance.'}
              {role === 'faculty' && 'Coordinate student departments, manage announcements, and connect with graduates.'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm px-4 py-3 rounded-2xl mb-5 flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Role Selection Switcher */}
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">Registering As</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('alumni')}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    role === 'alumni' 
                      ? 'border-primary bg-primary/10 text-primary shadow-sm font-bold' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <FaUsers className="text-xl mb-1" />
                  <span className="text-xs">Alumni</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    role === 'student' 
                      ? 'border-primary bg-primary/10 text-primary shadow-sm font-bold' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <FaUserGraduate className="text-xl mb-1" />
                  <span className="text-xs">Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('faculty')}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                    role === 'faculty' 
                      ? 'border-primary bg-primary/10 text-primary shadow-sm font-bold' 
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <FaChalkboardTeacher className="text-xl mb-1" />
                  <span className="text-xs">Faculty</span>
                </button>
              </div>
            </div>

            {/* Photo Upload Section (For All Roles) */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-700">
              <div className="relative group shrink-0">
                <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-200 dark:bg-gray-700 border-2 border-primary/30 flex items-center justify-center shadow-inner">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <FaCamera className="text-gray-400 text-2xl" />
                  )}
                </div>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">Upload Profile Photo</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">A clear photo for your verified institutional directory badge.</p>
                <input 
                  type="file" 
                  ref={photoInputRef}
                  onChange={handlePhotoSelect}
                  accept="image/*"
                  className="hidden" 
                />
                <button 
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-primary hover:bg-gray-50 shadow-sm transition-all"
                >
                  {photoPreview ? 'Change Photo' : 'Select Photo (JPG/PNG)'}
                </button>
              </div>
            </div>

            {/* Full Name & Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Dr. / Prof. / Mr. / Ms. Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Department *</label>
                <select
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                >
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ─── ROLE-SPECIFIC FIELDS ───────────────────────────────────── */}
            {role === 'alumni' && (
              <div className="space-y-4 pt-1">
                {/* Batch & XIE ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Graduation Batch (Passing Year) *</label>
                    <input
                      type="number"
                      required
                      min="1990"
                      max="2030"
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      placeholder="e.g. 2018"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">XIE ID / Roll Number *</label>
                    <input
                      type="text"
                      required
                      value={xieId}
                      onChange={(e) => setXieId(e.target.value)}
                      placeholder="e.g. 18BCE1025"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Company & Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Current Company / Organization *</label>
                    <input
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Google / Microsoft"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Role / Designation *</label>
                    <input
                      type="text"
                      required
                      value={roleInCompany}
                      onChange={(e) => setRoleInCompany(e.target.value)}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* XIE College Email */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">XIE College Email (Optional)</label>
                  <input
                    type="email"
                    value={xieEmail}
                    onChange={(e) => setXieEmail(e.target.value)}
                    placeholder="student.name@xavier.ac.in"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {role === 'student' && (
              <div className="space-y-4 pt-1">
                {/* Year & Expected Batch */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Current Academic Year *</label>
                    <select
                      value={studentYear}
                      onChange={(e) => setStudentYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    >
                      {STUDENT_YEARS.map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Expected Graduation Year *</label>
                    <input
                      type="number"
                      required
                      min="2025"
                      max="2032"
                      value={expectedBatch}
                      onChange={(e) => setExpectedBatch(e.target.value)}
                      placeholder="e.g. 2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Roll Number & College Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Student Roll No / PRN *</label>
                    <input
                      type="text"
                      required
                      value={studentRollNo}
                      onChange={(e) => setStudentRollNo(e.target.value)}
                      placeholder="e.g. 23BCE1042"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Official Student Email *</label>
                    <input
                      type="email"
                      required
                      value={studentCollegeEmail}
                      onChange={(e) => setStudentCollegeEmail(e.target.value)}
                      placeholder="aditya.joshi@xavier.ac.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* ID Card Upload (.pdf) */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Upload College ID Card (.pdf) *</label>
                  <input
                    type="file"
                    accept=".pdf"
                    required
                    onChange={(e) => setIdCardFile(e.target.files[0])}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs text-text dark:text-white outline-none"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">Required for student verification by college administration.</p>
                </div>
              </div>
            )}

            {role === 'faculty' && (
              <div className="space-y-4 pt-1">
                {/* Designation & Faculty ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Designation / Role *</label>
                    <select
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    >
                      {FACULTY_DESIGNATIONS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Faculty / Employee ID *</label>
                    <input
                      type="text"
                      required
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                      placeholder="e.g. XIE-FAC-102"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Official Email & Cabin Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Official Faculty Email *</label>
                    <input
                      type="email"
                      required
                      value={facultyOfficialEmail}
                      onChange={(e) => setFacultyOfficialEmail(e.target.value)}
                      placeholder="prof.name@xavier.ac.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Cabin / Office Room *</label>
                    <input
                      type="text"
                      required
                      value={cabinLocation}
                      onChange={(e) => setCabinLocation(e.target.value)}
                      placeholder="e.g. Room 402, CS Building"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Research Specialization */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Areas of Specialization / Research *</label>
                  <input
                    type="text"
                    required
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Machine Learning, Cloud Architecture, Cyber Security"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {/* Contact Phone & Residential/City Address (All Roles) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Contact Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Address / City *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Bandra, Mumbai"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Social Links (LinkedIn & GitHub / Website) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">LinkedIn Profile Link</label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  {role === 'faculty' ? 'Research Profile / Website' : 'GitHub / Portfolio URL'}
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://github.com/yourhandle"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* ─── EMAIL & OTP VERIFICATION SECTION (ALL ROLES) ─────────────── */}
            <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase">
                    Login Email Address *
                  </label>
                  {isEmailVerified && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <FaCheckCircle /> Email Verified
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    disabled={isEmailVerified}
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setIsEmailVerified(false); setOtpSent(false); }}
                    placeholder="you@gmail.com"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                  {!isEmailVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp || !email}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#086490] hover:bg-[#065074] text-white shadow-sm transition-all disabled:opacity-50 shrink-0"
                    >
                      {sendingOtp ? <FaSpinner className="animate-spin" /> : otpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  )}
                </div>
              </div>

              {/* OTP Input Field */}
              {otpSent && !isEmailVerified && (
                <div className="pt-2 border-t border-blue-100 dark:border-blue-900/40 space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                      Enter 6-Digit Email Code
                    </label>
                    {devOtpHint && (
                      <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-md">
                        {devOtpHint}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-36 text-center tracking-widest font-mono font-bold text-base px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={verifyingOtp || !otpCode}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all disabled:opacity-50"
                    >
                      {verifyingOtp ? <FaSpinner className="animate-spin" /> : 'Verify Code'}
                    </button>
                  </div>
                  
                  {otpMessage && (
                    <p className={`text-xs ${isEmailVerified ? 'text-emerald-600 font-bold' : 'text-blue-600'}`}>
                      {otpMessage}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Set Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Set Password *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Confirm Password *</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-text dark:text-white outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !role}
              className="w-full py-3.5 rounded-xl text-white font-bold flex justify-center items-center bg-gradient-to-r from-[#086490] to-cyan-600 hover:from-[#065074] hover:to-cyan-700 shadow-xl transition-all disabled:opacity-50 mt-6"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <FaSpinner className="animate-spin" />
                  {loadingText}
                </span>
              ) : (
                `Complete ${role.charAt(0).toUpperCase() + role.slice(1)} Registration`
              )}
            </button>
          </form>

          <p className="text-center mt-6 text-sm text-text-muted dark:text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
