import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUserEdit, FaCamera, FaLinkedin, FaGithub, FaGlobe, FaBriefcase, 
  FaGraduationCap, FaSave, FaSpinner, FaMapMarkerAlt, FaEnvelope, 
  FaPhone, FaIdCard, FaCheckCircle, FaAward, FaExternalLinkAlt, FaTimes, FaPlus, FaBuilding
} from 'react-icons/fa';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { db } from '../../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';

// Helper function to compress images to Base64 (fast, permanent in Firestore without storage limits)
const compressImageToBase64 = (file, maxWidth = 400, quality = 0.8) => {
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

export default function AlumniProfile() {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const coverInputRef = useRef(null);
  const profileInputRef = useRef(null);

  // Core profile state with defaults
  const [profileData, setProfileData] = useState({
    name: '',
    role: '',
    company: '',
    experience: '',
    batch: '',
    department: '',
    xieId: '',
    xieEmail: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    linkedin: '',
    github: '',
    website: '',
    photoURL: '',
    coverURL: '',
    skills: [],
    achievements: []
  });

  const [newSkill, setNewSkill] = useState('');
  const [newAchievement, setNewAchievement] = useState('');

  // 1. Fetch real user profile from Firestore on load and keep synchronized
  useEffect(() => {
    if (!currentUser?.uid) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsub = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const userExp = data.experience || '';
        setProfileData({
          name: data.name || currentUser.displayName || 'Alumni Member',
          role: data.roleInCompany || data.role || data.designation || 'Software Engineer',
          company: data.company || '',
          experience: userExp,
          batch: data.batch || '',
          department: data.department || data.dept || 'Engineering',
          xieId: data.xieId || data.rollNumber || '',
          xieEmail: data.xieEmail || '',
          email: data.email || currentUser.email || '',
          phone: data.phone || data.contactNumber || '',
          address: data.address || '',
          bio: data.bio || '',
          linkedin: data.linkedin || '',
          github: data.github || '',
          website: data.website || '',
          photoURL: data.photoURL || data.image || currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'Alumni')}&background=086490&color=fff&size=200`,
          coverURL: data.coverURL || '',
          skills: Array.isArray(data.skills) ? data.skills : [],
          achievements: Array.isArray(data.achievements) ? data.achievements : []
        });
      } else {
        // Fallback to Auth data if document doesn't exist yet
        setProfileData(prev => ({
          ...prev,
          name: currentUser.displayName || 'Alumni Member',
          email: currentUser.email || '',
          photoURL: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName || 'Alumni')}&background=086490&color=fff&size=200`
        }));
      }
      setLoading(false);
    }, (error) => {
      console.error("Error reading profile:", error);
      setLoading(false);
    });

    return () => unsub();
  }, [currentUser]);

  // Handle Photo changes (Compressed to lightweight Base64 & uploaded to Firestore)
  const handleProfileImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      addToast("Processing profile photo...", "info");
      const base64 = await compressImageToBase64(file, 400, 0.85);
      
      // Update local state immediately
      setProfileData(prev => ({ ...prev, photoURL: base64 }));

      // Save directly to Firestore
      if (currentUser?.uid) {
        await setDoc(doc(db, 'users', currentUser.uid), { photoURL: base64, image: base64 }, { merge: true });
        try {
          await updateProfile(currentUser, { photoURL: base64 });
        } catch (e) { /* ignore */ }
      }
      addToast("Profile photo updated & saved!", "success");
    } catch (err) {
      console.error("Photo upload error:", err);
      addToast("Failed to process image", "error");
    }
  };

  const handleCoverImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      addToast("Processing cover photo...", "info");
      const base64 = await compressImageToBase64(file, 1000, 0.75);
      setProfileData(prev => ({ ...prev, coverURL: base64 }));

      if (currentUser?.uid) {
        await setDoc(doc(db, 'users', currentUser.uid), { coverURL: base64 }, { merge: true });
      }
      addToast("Cover banner updated & saved!", "success");
    } catch (err) {
      console.error("Cover upload error:", err);
      addToast("Failed to process cover image", "error");
    }
  };

  // Save all profile changes directly into Firestore
  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!currentUser?.uid) return;

    setSaving(true);
    try {
      const updatedFields = {
        name: profileData.name.trim(),
        roleInCompany: profileData.role.trim(),
        role: 'alumni', // Keep user system role
        designation: profileData.role.trim(),
        company: profileData.company.trim(),
        experience: profileData.experience.trim(),
        batch: profileData.batch.trim(),
        department: profileData.department.trim(),
        dept: profileData.department.trim(),
        xieId: profileData.xieId.trim(),
        rollNumber: profileData.xieId.trim(),
        xieEmail: profileData.xieEmail.trim(),
        phone: profileData.phone.trim(),
        contactNumber: profileData.phone.trim(),
        address: profileData.address.trim(),
        bio: profileData.bio.trim(),
        linkedin: profileData.linkedin.trim(),
        github: profileData.github.trim(),
        website: profileData.website.trim(),
        photoURL: profileData.photoURL,
        image: profileData.photoURL,
        coverURL: profileData.coverURL,
        skills: profileData.skills.filter(s => s && s.trim()),
        achievements: profileData.achievements.filter(a => a && a.trim()),
        updatedAt: new Date()
      };

      // 1. Write to Firestore `users/{uid}`
      await setDoc(doc(db, 'users', currentUser.uid), updatedFields, { merge: true });

      // 2. Sync Auth display name if changed
      if (profileData.name && profileData.name !== currentUser.displayName) {
        try {
          await updateProfile(currentUser, { displayName: profileData.name });
        } catch (e) { /* ignore */ }
      }

      setIsEditing(false);
      addToast("🎉 Profile updated and permanently saved in database!", "success");
    } catch (err) {
      console.error("Error saving profile to Firestore:", err);
      addToast("Failed to save changes. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (!profileData.skills.includes(newSkill.trim())) {
      setProfileData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove)
    }));
  };

  const handleAddAchievement = () => {
    if (!newAchievement.trim()) return;
    setProfileData(prev => ({ ...prev, achievements: [...prev.achievements, newAchievement.trim()] }));
    setNewAchievement('');
  };

  const handleRemoveAchievement = (index) => {
    setProfileData(prev => ({
      ...prev,
      achievements: prev.achievements.filter((_, i) => i !== index)
    }));
  };

  if (loading) {
    return (
      <DashboardLayout role="alumni">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <FaSpinner className="animate-spin text-4xl text-primary" />
            <p className="text-gray-500 font-medium text-sm">Loading your verified alumni profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="alumni">
      <div className="max-w-6xl mx-auto py-6 space-y-6">
        
        {/* Hidden File Inputs */}
        <input type="file" ref={coverInputRef} onChange={handleCoverImageUpload} className="hidden" accept="image/*" />
        <input type="file" ref={profileInputRef} onChange={handleProfileImageUpload} className="hidden" accept="image/*" />

        {/* ─── 1. EXECUTIVE HERO CARD ─────────────────────────────────── */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden relative">
          
          {/* Cover Photo with Institutional Watermark */}
          <div 
            className="h-44 md:h-52 w-full relative bg-gradient-to-r from-[#064260] via-[#086490] to-[#0284c7]"
            style={profileData.coverURL ? { backgroundImage: `url(${profileData.coverURL})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
          >
            <div className="absolute inset-0 bg-black/15 backdrop-blur-[0.5px]"></div>
            
            <div className="absolute top-4 left-6 flex items-center gap-2 text-white/90 font-bold text-xs tracking-wider uppercase bg-black/30 px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
              🏛️ Xavier Institute of Engineering • Alumni Directory
            </div>

            <button 
              onClick={() => coverInputRef.current?.click()}
              className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white px-3.5 py-1.5 rounded-xl backdrop-blur-md flex items-center gap-2 text-xs font-semibold shadow-md transition-all border border-white/10"
            >
              <FaCamera size={13} /> Change Cover
            </button>
          </div>

          {/* Profile Header Details */}
          <div className="px-6 md:px-10 pb-7 relative">
            {/* 1. Avatar & Action Button Row: Only the Avatar has negative top margin */}
            <div className="flex items-end justify-between -mt-16 md:-mt-20 mb-3">
              <div className="relative group shrink-0">
                <div className="w-32 h-32 md:w-36 md:h-36 rounded-3xl p-1 bg-white dark:bg-gray-800 shadow-2xl overflow-hidden border-4 border-white dark:border-gray-800">
                  <img 
                    src={profileData.photoURL} 
                    alt={profileData.name} 
                    className="w-full h-full rounded-2xl object-cover bg-gray-100 dark:bg-gray-700"
                  />
                </div>
                
                <button 
                  onClick={() => profileInputRef.current?.click()}
                  title="Change Profile Photo"
                  className="absolute bottom-1 right-1 bg-[#086490] hover:bg-[#065074] text-white p-2 rounded-xl shadow-lg border-2 border-white dark:border-gray-800 transition-all hover:scale-105"
                >
                  <FaCamera size={13} />
                </button>
              </div>

              {/* Action Button */}
              <div className="pt-2 shrink-0">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#086490] to-cyan-600 hover:from-[#065074] hover:to-cyan-700 text-white shadow-lg shadow-cyan-500/20 hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <FaUserEdit size={15} /> Edit Profile
                </button>
              </div>
            </div>

            {/* 2. User Info Section (100% cleanly on the white card background with zero overlap) */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {profileData.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-xs font-bold tracking-wide">
                  <FaCheckCircle size={12} /> Verified Alumni
                </span>
              </div>

              <p className="text-base font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                <FaBriefcase className="text-[#086490] text-sm shrink-0" />
                <span>{profileData.role || 'Alumnus'}</span>
                {profileData.company && (
                  <>
                    <span className="text-gray-400 font-normal">at</span>
                    <span className="text-[#086490] font-bold">{profileData.company}</span>
                  </>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 font-medium pt-1">
                {profileData.batch && (
                  <span className="flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300">
                    <FaGraduationCap className="text-[#086490]" /> Class of {profileData.batch}
                  </span>
                )}
                {profileData.department && (
                  <>
                    <span>•</span>
                    <span>{profileData.department}</span>
                  </>
                )}
                {profileData.address && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <FaMapMarkerAlt className="text-red-500" /> {profileData.address}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ─── 2. TWO-COLUMN BALANCED BENTO GRID ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT 2 COLUMNS: Experience, About & Achievements */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Current Work & Experience Card */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-[#086490] rounded-full"></span>
                  Work & Professional Experience
                </h3>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-[#086490] dark:text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <FaUserEdit size={12} /> Edit
                </button>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-gray-100 dark:border-gray-800">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-[#086490] dark:text-cyan-400 flex items-center justify-center font-bold text-xl shrink-0 shadow-sm">
                  <FaBuilding />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap justify-between items-baseline gap-2">
                    <h4 className="font-extrabold text-gray-900 dark:text-white text-base">{profileData.role || 'Software Professional'}</h4>
                    {profileData.experience && (
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                        {profileData.experience}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#086490] dark:text-cyan-400 mt-0.5">{profileData.company || 'Company'}</p>
                  {profileData.address && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1">
                      <FaMapMarkerAlt size={11} className="text-red-400" /> {profileData.address}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* About Card */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-cyan-500 rounded-full"></span>
                  About & Professional Summary
                </h3>
                {!profileData.bio && (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="text-xs font-bold text-[#086490] dark:text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <FaPlus size={10} /> Add Summary
                  </button>
                )}
              </div>
              
              {profileData.bio ? (
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-line">
                  {profileData.bio}
                </p>
              ) : (
                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">No summary added yet.</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Introduce yourself to the Xavier alumni community. Click 'Edit Profile' to write a bio.</p>
                </div>
              )}
            </div>

            {/* Key Achievements & Milestones */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-amber-500 rounded-full"></span>
                  Key Achievements & Honors
                </h3>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                >
                  <FaPlus size={10} /> Add Milestone
                </button>
              </div>
              
              <div className="space-y-3">
                {profileData.achievements && profileData.achievements.length > 0 ? (
                  profileData.achievements.map((ach, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
                      <FaAward className="text-amber-500 mt-1 shrink-0" size={16} />
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{ach}</p>
                    </div>
                  ))
                ) : (
                  <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">No achievements added yet.</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Highlight certifications, institutional honors, promotions, or publications.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT 1 COLUMN: Academic Credentials, Contact, Socials, Skills */}
          <div className="space-y-6">
            
            {/* Academic Credentials */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <FaGraduationCap className="text-[#086490]" size={16} /> Institutional Credentials
              </h4>

              <div className="space-y-3 text-sm divide-y divide-gray-100 dark:divide-gray-700/60">
                <div className="pt-1">
                  <p className="text-[11px] text-gray-400 font-semibold uppercase">Institution</p>
                  <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">Xavier Institute of Engineering</p>
                </div>
                <div className="pt-2 grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[11px] text-gray-400 font-semibold uppercase">Batch</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">Class of {profileData.batch || '—'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-400 font-semibold uppercase">Department</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 text-sm truncate">{profileData.department || '—'}</p>
                  </div>
                </div>
                {profileData.xieId && (
                  <div className="pt-2">
                    <p className="text-[11px] text-gray-400 font-semibold uppercase">Roll No / XIE ID</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 font-mono text-sm">{profileData.xieId}</p>
                  </div>
                )}
                {profileData.xieEmail && (
                  <div className="pt-2">
                    <p className="text-[11px] text-gray-400 font-semibold uppercase">Official College Email</p>
                    <p className="font-semibold text-gray-700 dark:text-gray-300 text-xs truncate">{profileData.xieEmail}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Contact & Location Details */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact & Location</h4>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                  <FaEnvelope className="text-[#086490] shrink-0" size={14} />
                  <span className="truncate text-xs font-medium">{profileData.email}</span>
                </div>
                {profileData.phone && (
                  <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <FaPhone className="text-emerald-500 shrink-0" size={14} />
                    <span className="text-xs font-medium">{profileData.phone}</span>
                  </div>
                )}
                {profileData.address && (
                  <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                    <FaMapMarkerAlt className="text-red-500 shrink-0" size={14} />
                    <span className="text-xs font-medium">{profileData.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Social & Portfolio Links */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Social Links & Portfolios</h4>
              
              <div className="space-y-2">
                {profileData.linkedin ? (
                  <a 
                    href={profileData.linkedin.startsWith('http') ? profileData.linkedin : `https://${profileData.linkedin}`}
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition-colors text-xs font-bold"
                  >
                    <span className="flex items-center gap-2.5"><FaLinkedin size={16} /> LinkedIn Profile</span>
                    <FaExternalLinkAlt size={11} />
                  </a>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="w-full text-left p-2.5 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-xs text-gray-400 hover:text-[#086490] transition-colors"
                  >
                    + Add LinkedIn link
                  </button>
                )}

                {profileData.github && (
                  <a 
                    href={profileData.github.startsWith('http') ? profileData.github : `https://${profileData.github}`}
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 transition-colors text-xs font-bold"
                  >
                    <span className="flex items-center gap-2.5"><FaGithub size={16} /> GitHub Profile</span>
                    <FaExternalLinkAlt size={11} />
                  </a>
                )}

                {profileData.website && (
                  <a 
                    href={profileData.website.startsWith('http') ? profileData.website : `https://${profileData.website}`}
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-cyan-50/60 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-100 transition-colors text-xs font-bold"
                  >
                    <span className="flex items-center gap-2.5"><FaGlobe size={16} /> Portfolio Website</span>
                    <FaExternalLinkAlt size={11} />
                  </a>
                )}
              </div>
            </div>

            {/* Skills & Specializations */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Skills & Tech Stack</h4>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-[#086490] dark:text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <FaPlus size={10} /> Add
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {profileData.skills && profileData.skills.length > 0 ? (
                  profileData.skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-semibold border border-gray-200 dark:border-gray-600 shadow-sm"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <div className="w-full p-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 text-center">
                    <p className="text-xs text-gray-400">No skills added yet.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ─── 3. SLICK EDIT PROFILE MODAL (SAVES DIRECTLY TO FIRESTORE) ─── */}
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Your Alumni Profile</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">All updates will be permanently stored in your account database.</p>
                  </div>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
                  >
                    <FaTimes />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-5">
                  
                  {/* Row 1: Name, Role, Company */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Full Name</label>
                      <input 
                        type="text" 
                        required
                        value={profileData.name} 
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Role / Designation</label>
                      <input 
                        type="text" 
                        required
                        value={profileData.role} 
                        onChange={(e) => setProfileData({ ...profileData, role: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Company Name</label>
                      <input 
                        type="text" 
                        required
                        value={profileData.company} 
                        onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 2: Batch, Department, Experience */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Graduation Batch</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 2018"
                        value={profileData.batch} 
                        onChange={(e) => setProfileData({ ...profileData, batch: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Department</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Computer Engineering"
                        value={profileData.department} 
                        onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Total Experience</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 5+ years"
                        value={profileData.experience} 
                        onChange={(e) => setProfileData({ ...profileData, experience: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 3: XIE ID, Phone, City / Address */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">XIE ID / Roll Number</label>
                      <input 
                        type="text" 
                        value={profileData.xieId} 
                        onChange={(e) => setProfileData({ ...profileData, xieId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Contact Number</label>
                      <input 
                        type="text" 
                        placeholder="+91 98765 43210"
                        value={profileData.phone} 
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Address / City</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Mumbai, Maharashtra"
                        value={profileData.address} 
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 4: LinkedIn, GitHub, Website */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">LinkedIn URL</label>
                      <input 
                        type="text" 
                        placeholder="https://linkedin.com/in/username"
                        value={profileData.linkedin} 
                        onChange={(e) => setProfileData({ ...profileData, linkedin: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">GitHub URL</label>
                      <input 
                        type="text" 
                        placeholder="https://github.com/username"
                        value={profileData.github} 
                        onChange={(e) => setProfileData({ ...profileData, github: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Portfolio / Website</label>
                      <input 
                        type="text" 
                        placeholder="https://yourportfolio.com"
                        value={profileData.website} 
                        onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Executive Summary / About</label>
                    <textarea 
                      rows={3}
                      value={profileData.bio} 
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none resize-none"
                    />
                  </div>

                  {/* Skills Editor */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Manage Skills</label>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        placeholder="Add a new skill (e.g. Kubernetes, React, Python)"
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                      <button 
                        type="button" 
                        onClick={handleAddSkill} 
                        className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary-light transition-colors flex items-center gap-1"
                      >
                        <FaPlus size={11} /> Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {profileData.skills.map((skill, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium">
                          {skill}
                          <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-red-500 hover:text-red-700">
                            <FaTimes size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Achievements Editor */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Manage Achievements</label>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        placeholder="Add achievement or milestone"
                        value={newAchievement}
                        onChange={(e) => setNewAchievement(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddAchievement(); } }}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                      <button 
                        type="button" 
                        onClick={handleAddAchievement} 
                        className="px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600 transition-colors flex items-center gap-1"
                      >
                        <FaPlus size={11} /> Add
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {profileData.achievements.map((ach, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-gray-900 text-xs">
                          <span className="text-gray-800 dark:text-gray-200">{ach}</span>
                          <button type="button" onClick={() => handleRemoveAchievement(idx)} className="text-red-500 hover:text-red-700 p-1">
                            <FaTimes size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Modal Action Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(false)}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={saving}
                      className="px-6 py-2.5 rounded-xl text-sm font-bold bg-primary hover:bg-primary-light text-white shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                      Save Changes to Database
                    </button>
                  </div>

                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </DashboardLayout>
  );
}
