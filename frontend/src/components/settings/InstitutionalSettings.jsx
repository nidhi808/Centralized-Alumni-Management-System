import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { db, auth } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import {
  FaUser, FaLock, FaShieldAlt, FaBell, FaGraduationCap,
  FaBriefcase, FaDownload, FaSignOutAlt, FaCheckCircle,
  FaExclamationTriangle, FaSave, FaEye, FaEyeSlash,
  FaBuilding, FaChalkboardTeacher, FaUserShield, FaGlobe, FaSlidersH
} from 'react-icons/fa';
import { FiClock, FiHardDrive, FiCheck, FiX } from 'react-icons/fi';

export default function InstitutionalSettings({ role }) {
  const { currentUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Main Profile State (Synced with Firestore users/{uid})
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    batch: '',
    rollNumber: '',
    employeeId: '',
    bio: '',
    company: '',
    designation: '',
    location: '',
    linkedin: '',
    github: '',
    researchAreas: '',
    targetCareer: 'Software Development',
    availableForMentoring: true,
    openForReferrals: true,
    willingToGuideProjects: true,
    maintenanceMode: false,
    systemBanner: '',
  });

  // Privacy Controls State
  const [privacy, setPrivacy] = useState({
    showInDirectory: true,
    hidePhoneNumber: true,
    showAcademicRecords: true,
    showResearchPublicly: true,
  });

  // Notification Preferences State
  const [notifications, setNotifications] = useState({
    emailMentorship: true,
    emailChatMessages: true,
    emailEvents: true,
    emailJobs: true,
    emailAnnouncements: true,
    browserPush: false,
  });

  // Password Change Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  // Real-Time Firestore Synchronization
  useEffect(() => {
    if (!currentUser?.uid) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setFormData(prev => ({
          ...prev,
          name: data.name || currentUser.displayName || '',
          email: data.email || currentUser.email || '',
          phone: data.phone || '',
          department: data.department || 'Computer Engineering',
          batch: data.batch || '',
          rollNumber: data.rollNumber || '',
          employeeId: data.employeeId || '',
          bio: data.bio || '',
          company: data.company || '',
          designation: data.designation || '',
          location: data.location || 'Mumbai, India',
          linkedin: data.linkedin || '',
          github: data.github || '',
          researchAreas: data.researchAreas || '',
          targetCareer: data.targetCareer || 'Software Development',
          availableForMentoring: data.availableForMentoring ?? true,
          openForReferrals: data.openForReferrals ?? true,
          willingToGuideProjects: data.willingToGuideProjects ?? true,
          maintenanceMode: data.maintenanceMode ?? false,
          systemBanner: data.systemBanner ?? '',
        }));

        if (data.privacySettings) {
          setPrivacy(prev => ({ ...prev, ...data.privacySettings }));
        }
        if (data.notificationPreferences) {
          setNotifications(prev => ({ ...prev, ...data.notificationPreferences }));
        }
      }
      setLoading(false);
    }, (error) => {
      console.warn('Real-time settings listener fallback:', error.message);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Save Profile & Academic Information to Firestore
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    setSaving(true);
    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        name: formData.name,
        phone: formData.phone,
        department: formData.department,
        batch: formData.batch,
        rollNumber: formData.rollNumber,
        employeeId: formData.employeeId,
        bio: formData.bio,
        company: formData.company,
        designation: formData.designation,
        location: formData.location,
        linkedin: formData.linkedin,
        github: formData.github,
        researchAreas: formData.researchAreas,
        targetCareer: formData.targetCareer,
        availableForMentoring: formData.availableForMentoring,
        openForReferrals: formData.openForReferrals,
        willingToGuideProjects: formData.willingToGuideProjects,
        maintenanceMode: formData.maintenanceMode,
        systemBanner: formData.systemBanner,
        updatedAt: new Date().toISOString(),
      });
      showToast('Profile and academic preferences saved in real-time!');
    } catch (err) {
      console.error('Error updating profile:', err);
      showToast('Failed to save settings: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Privacy Switch & Save Immediately
  const handleTogglePrivacy = async (key) => {
    const updated = { ...privacy, [key]: !privacy[key] };
    setPrivacy(updated);
    if (!currentUser?.uid) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        privacySettings: updated,
      });
      showToast(`Privacy updated: ${key} is now ${updated[key] ? 'Enabled' : 'Disabled'}`);
    } catch (err) {
      console.error('Privacy save error:', err);
    }
  };

  // Toggle Notification Switch & Save Immediately
  const handleToggleNotification = async (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    if (!currentUser?.uid) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        notificationPreferences: updated,
      });
      showToast('Notification preferences updated!');
    } catch (err) {
      console.error('Notification save error:', err);
    }
  };

  // Real Password Change Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords do not match!', 'error');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
      return;
    }

    setPasswordUpdating(true);
    try {
      const user = auth.currentUser;
      if (!user || !user.email) throw new Error('No authenticated user session found.');

      // Re-authenticate with current password before updating
      const credential = EmailAuthProvider.credential(user.email, passwordForm.currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Perform update
      await updatePassword(user, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully! Next login requires this new password.');
    } catch (err) {
      console.error('Password change error:', err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        showToast('Current password entered is incorrect.', 'error');
      } else if (err.code === 'auth/requires-recent-login') {
        showToast('Please log out and log back in before changing your password for security.', 'error');
      } else {
        showToast('Password update failed: ' + err.message, 'error');
      }
    } finally {
      setPasswordUpdating(false);
    }
  };

  // Export User Profile Data as JSON (GDPR / Institutional Data Compliance)
  const handleExportData = () => {
    const exportData = {
      institution: 'Xavier Institute of Engineering (XIE)',
      exportedAt: new Date().toISOString(),
      account: {
        uid: currentUser?.uid,
        email: currentUser?.email,
        role: role,
        creationTime: currentUser?.metadata?.creationTime,
        lastSignInTime: currentUser?.metadata?.lastSignInTime,
      },
      profile: formData,
      privacySettings: privacy,
      notificationPreferences: notifications,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AlumniConneXIE_${role}_${currentUser?.uid || 'profile'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Profile data exported successfully as JSON!');
  };

  const tabs = [
    { id: 'profile', label: 'Profile & Academics', icon: FaUser },
    { id: 'roleSettings', label: role === 'alumni' ? 'Mentorship & Referrals' : role === 'student' ? 'Career & Placement' : role === 'faculty' ? 'Research & Academic' : 'Global Site Config', icon: FaSlidersH },
    { id: 'security', label: 'Security & Password', icon: FaLock },
    { id: 'privacy', label: 'Directory & Privacy', icon: FaShieldAlt },
    { id: 'notifications', label: 'Email Notifications', icon: FaBell },
    { id: 'danger', label: 'Account Lifecycle', icon: FaExclamationTriangle },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl font-semibold text-sm flex items-center gap-3 text-white ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
          >
            {toast.type === 'error' ? <FaExclamationTriangle size={16} /> : <FaCheckCircle size={16} />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#086490] to-[#0ea5e9] rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-10">
          <FaGraduationCap size={200} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider backdrop-blur-sm mb-2">
              <FaShieldAlt size={12} /> Institutional Portal Settings
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Account & Application Preferences</h1>
            <p className="text-white/80 text-sm mt-1">
              Configure personal profile, change passwords, manage privacy, and tune notifications for Xavier Institute of Engineering.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 self-start md:self-auto">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold capitalize">{role} Verified</span>
          </div>
        </div>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-200 dark:border-gray-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? 'bg-[#086490] text-white shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Profile & Academic Information */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaUser className="text-[#086490]" /> Personal & Institutional Identity
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Keep your Xavier Institute of Engineering contact information verified and up-to-date.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Official Email (Read-Only)</label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Phone / WhatsApp Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Department / Engineering Branch</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                >
                  <option value="Computer Engineering">Computer Engineering</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics & Telecommunication">Electronics & Telecommunication</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Applied Sciences & Humanities">Applied Sciences & Humanities</option>
                </select>
              </div>

              {role === 'student' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">College Roll / PRN Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 202404055"
                      value={formData.rollNumber}
                      onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Expected Graduation Year</label>
                    <input
                      type="text"
                      placeholder="e.g. 2027"
                      value={formData.batch}
                      onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                </>
              )}

              {role === 'alumni' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Graduation Batch</label>
                    <input
                      type="text"
                      placeholder="e.g. 2023"
                      value={formData.batch}
                      onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Current Employer / Company</label>
                    <input
                      type="text"
                      placeholder="e.g. Google / Microsoft / TCS"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Current Designation</label>
                    <input
                      type="text"
                      placeholder="e.g. Senior Software Engineer"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">City & Country</label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai, India / London, UK"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                </>
              )}

              {role === 'faculty' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Employee ID / Faculty Code</label>
                    <input
                      type="text"
                      placeholder="e.g. XIE-FAC-042"
                      value={formData.employeeId}
                      onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Designation</label>
                    <input
                      type="text"
                      placeholder="e.g. Assistant Professor / HOD"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                    />
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Professional Summary / Bio</label>
              <textarea
                rows={3}
                placeholder="Share a short bio outlining your experience, academic interests, or achievements..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">LinkedIn Profile URL</label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">GitHub / Portfolio URL</label>
                <input
                  type="url"
                  placeholder="https://github.com/username"
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#086490] to-[#0ea5e9] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                <FaSave size={14} />
                {saving ? 'Updating Firestore...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Tab 2: Role-Specific Academic & Career Controls */}
      {activeTab === 'roleSettings' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaSlidersH className="text-[#086490]" /> {role === 'alumni' ? 'Mentorship & Industry Opportunities' : role === 'student' ? 'Career Track & Placement Aspirations' : role === 'faculty' ? 'Research & Academic Guidance' : 'Global Institutional Controls'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Specialized parameters tailored to your institutional role at Xavier Institute of Engineering.
              </p>
            </div>

            {/* ALUMNI SPECIFIC */}
            {role === 'alumni' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Active Mentor Status</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Allow current students to discover you in the Mentorship Hub and request 1-on-1 guidance.</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = !formData.availableForMentoring;
                      setFormData(prev => ({ ...prev, availableForMentoring: updated }));
                      updateDoc(doc(db, 'users', currentUser.uid), { availableForMentoring: updated });
                      showToast(`Mentorship status: ${updated ? 'Active & Discoverable' : 'Paused'}`);
                    }}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer ${formData.availableForMentoring ? 'bg-[#086490] justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Open to Company Referrals</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Display a referral badge on your profile so qualified students can reach out for job openings at {formData.company || 'your organization'}.</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = !formData.openForReferrals;
                      setFormData(prev => ({ ...prev, openForReferrals: updated }));
                      updateDoc(doc(db, 'users', currentUser.uid), { openForReferrals: updated });
                      showToast(`Referral badge: ${updated ? 'Active' : 'Hidden'}`);
                    }}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer ${formData.openForReferrals ? 'bg-emerald-600 justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>
              </div>
            )}

            {/* STUDENT SPECIFIC */}
            {role === 'student' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Target Engineering / Career Track</label>
                  <select
                    value={formData.targetCareer}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, targetCareer: e.target.value }));
                      updateDoc(doc(db, 'users', currentUser.uid), { targetCareer: e.target.value });
                      showToast(`Career preference saved: ${e.target.value}`);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                  >
                    <option value="Software Development">Software Development (Full-Stack / Backend / Mobile)</option>
                    <option value="Artificial Intelligence & Data Science">Artificial Intelligence & Data Science</option>
                    <option value="Cloud Architecture & DevOps">Cloud Architecture & DevOps</option>
                    <option value="Cybersecurity & Ethical Hacking">Cybersecurity & Ethical Hacking</option>
                    <option value="Higher Studies (MS / MBA)">Higher Studies (MS Abroad / MBA)</option>
                    <option value="Core Hardware & Embedded Systems">Core Hardware & Embedded Systems</option>
                  </select>
                </div>
              </div>
            )}

            {/* FACULTY SPECIFIC */}
            {role === 'faculty' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Academic Specializations & Research Areas</label>
                  <input
                    type="text"
                    placeholder="e.g. Distributed Systems, Neural Networks, IoT"
                    value={formData.researchAreas}
                    onChange={(e) => setFormData(prev => ({ ...prev, researchAreas: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Willing to Guide Student Projects & Papers</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Signal to students that your cabin is open for Final Year Project (BE Project) guidance and IEEE co-authorship.</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = !formData.willingToGuideProjects;
                      setFormData(prev => ({ ...prev, willingToGuideProjects: updated }));
                      updateDoc(doc(db, 'users', currentUser.uid), { willingToGuideProjects: updated });
                      showToast(`Project guidance signal: ${updated ? 'Open' : 'Closed'}`);
                    }}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer ${formData.willingToGuideProjects ? 'bg-purple-600 justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>
              </div>
            )}

            {/* ADMIN SPECIFIC */}
            {role === 'admin' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">Campus Maintenance Mode</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Toggle site-wide maintenance banner across all public student and alumni panels.</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = !formData.maintenanceMode;
                      setFormData(prev => ({ ...prev, maintenanceMode: updated }));
                      updateDoc(doc(db, 'users', currentUser.uid), { maintenanceMode: updated });
                      showToast(`Maintenance mode: ${updated ? 'Enabled' : 'Disabled'}`);
                    }}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer ${formData.maintenanceMode ? 'bg-amber-600 justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Tab 3: Security & Password */}
      {activeTab === 'security' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Active Session & Device Card */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <FiHardDrive className="text-[#086490]" /> Current Device & Security Authentication
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400">Authentication Channel</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {currentUser?.providerData?.[0]?.providerId === 'google.com' ? 'Google OAuth' : currentUser?.providerData?.[0]?.providerId === 'oidc.linkedin' ? 'LinkedIn OIDC' : 'Password & College Email'}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400">Network Transport</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                  TLS 1.3 (256-Bit Encrypted)
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400">Last Session Login</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                  {currentUser?.metadata?.lastSignInTime ? new Date(currentUser.metadata.lastSignInTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Active now'}
                </p>
              </div>
            </div>
          </div>

          {/* Change Password Form */}
          <form onSubmit={handleChangePassword} className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-5">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaLock className="text-[#086490]" /> Update Account Password
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Passwords are authenticated directly by Google Cloud Identity Platform (salted Scrypt hash).
              </p>
            </div>

            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">New Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Confirm New Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#086490]"
                />
              </div>

              <button
                type="submit"
                disabled={passwordUpdating}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#086490] hover:bg-[#075377] text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
              >
                <FaLock size={13} />
                {passwordUpdating ? 'Updating Secure Credentials...' : 'Save New Password'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Tab 4: Directory & Privacy Controls */}
      {activeTab === 'privacy' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaShieldAlt className="text-[#086490]" /> Privacy & Institutional Directory Visibility
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Control who can view your profile, phone number, and academic history within Xavier Institute of Engineering.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { key: 'showInDirectory', title: 'Public Directory Visibility', desc: 'Display your verified profile card in the search directory for students, alumni, and faculty.' },
                { key: 'hidePhoneNumber', title: 'Mask Phone Number & Personal Contact', desc: 'Hide phone number from unapproved connection requests; only authenticated peers can view.' },
                { key: 'showAcademicRecords', title: 'Academic History & Roll Number Visibility', desc: 'Show your engineering batch and verified roll number on your public Bento profile.' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                  <div className="pr-4">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => handleTogglePrivacy(item.key)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer shrink-0 ${privacy[item.key] ? 'bg-[#086490] justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Tab 5: Email Notifications */}
      {activeTab === 'notifications' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaBell className="text-[#086490]" /> Email Notification Dispatcher
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Manage transactional email dispatches delivered directly to your registered college email.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { key: 'emailMentorship', title: 'Mentorship Requests & Updates', desc: 'Receive real-time email alerts when a student or mentor sends a connection request.' },
                { key: 'emailChatMessages', title: '1-on-1 Direct Chat Notifications', desc: 'Get an email alert if you receive direct messages while offline.' },
                { key: 'emailEvents', title: 'College Events & Reunions', desc: 'Official updates regarding alumni meets, hackathons, and guest lectures.' },
                { key: 'emailJobs', title: 'Job & Internship Opportunities', desc: 'Daily/weekly digests of verified engineering vacancies posted by alumni.' },
                { key: 'emailAnnouncements', title: 'Official Campus Announcements', desc: 'Critical administrative broadcasts published by college authorities.' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                  <div className="pr-4">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    onClick={() => handleToggleNotification(item.key)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 duration-300 cursor-pointer shrink-0 ${notifications[item.key] ? 'bg-[#086490] justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Tab 6: Account Lifecycle & Data Export */}
      {activeTab === 'danger' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FaDownload className="text-[#086490]" /> Data Portability & Archive Export
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Download a complete, machine-readable snapshot of all your academic records, profiles, and preferences.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
              <div>
                <h3 className="font-bold text-sm text-blue-900 dark:text-blue-300">Export Institutional Profile (JSON)</h3>
                <p className="text-xs text-blue-700/80 dark:text-blue-400 mt-0.5">Download your profile data according to data portability standards.</p>
              </div>
              <button
                onClick={handleExportData}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
              >
                <FaDownload size={12} /> Export Data JSON
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-rose-50 dark:bg-rose-950/20 rounded-3xl p-6 md:p-8 border border-rose-200 dark:border-rose-900/40 space-y-4">
            <h2 className="text-base font-bold text-rose-700 dark:text-rose-400 flex items-center gap-2">
              <FaExclamationTriangle /> Account Suspension & Sign Out
            </h2>
            <p className="text-xs text-rose-600/90 dark:text-rose-300">
              Need to terminate your active sessions or request account deactivation from Xavier Institute of Engineering?
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={logout}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all"
              >
                <FaSignOutAlt size={12} /> Sign Out Current Session
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
