import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUserEdit, FaCamera, FaLinkedin, FaGlobe, FaGraduationCap, 
  FaSave, FaSpinner, FaMapMarkerAlt, FaEnvelope, FaPhone, 
  FaIdCard, FaCheckCircle, FaAward, FaExternalLinkAlt, FaTimes, 
  FaPlus, FaChalkboardTeacher, FaBookOpen, FaFlask
} from 'react-icons/fa';
import FacultyLayout from '../../components/faculty/FacultyLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { db } from '../../firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';

// Helper function to compress images to Base64 (lightweight & instant Firestore sync)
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

const FACULTY_DESIGNATIONS = [
  'Assistant Professor',
  'Associate Professor',
  'Professor',
  'Head of Department (HOD)',
  'Visiting Faculty',
  'Adjunct Professor'
];

export default function FacultyProfile() {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const coverInputRef = useRef(null);
  const profileInputRef = useRef(null);

  // Core Faculty profile state
  const [profileData, setProfileData] = useState({
    name: '',
    designation: '',
    department: '',
    facultyId: '',
    xieEmail: '',
    email: '',
    phone: '',
    cabinLocation: '',
    address: '',
    bio: '',
    linkedin: '',
    website: '',
    photoURL: '',
    coverURL: '',
    specializations: [],
    publications: []
  });

  const [newSpecialization, setNewSpecialization] = useState('');
  const [newPublication, setNewPublication] = useState('');

  // 1. Fetch real faculty profile from Firestore on mount and keep synchronized
  useEffect(() => {
    if (!currentUser?.uid) return;

    const userDocRef = doc(db, 'users', currentUser.uid);
    const unsub = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProfileData({
          name: data.name || currentUser.displayName || 'Faculty Member',
          designation: data.designation || data.roleInCompany || 'Professor',
          department: data.department || data.dept || 'Engineering',
          facultyId: data.facultyId || data.rollNumber || data.xieId || '',
          xieEmail: data.xieEmail || '',
          email: data.email || currentUser.email || '',
          phone: data.phone || data.contactNumber || '',
          cabinLocation: data.cabinLocation || '',
          address: data.address || '',
          bio: data.bio || '',
          linkedin: data.linkedin || '',
          website: data.website || '',
          photoURL: data.photoURL || data.image || currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || 'Faculty')}&background=086490&color=fff&size=200`,
          coverURL: data.coverURL || '',
          specializations: Array.isArray(data.specializations)
            ? data.specializations
            : (data.specialization ? [data.specialization] : []),
          publications: Array.isArray(data.publications)
            ? data.publications
            : (Array.isArray(data.achievements) ? data.achievements : [])
        });
      } else {
        setProfileData(prev => ({
          ...prev,
          name: currentUser.displayName || 'Faculty Member',
          email: currentUser.email || '',
          photoURL: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName || 'Faculty')}&background=086490&color=fff&size=200`
        }));
      }
      setLoading(false);
    }, (error) => {
      console.error("Error reading faculty profile:", error);
      setLoading(false);
    });

    return () => unsub();
  }, [currentUser]);

  // Handle Photo changes (Compressed to lightweight Base64 & uploaded to Firestore)
  const handleProfileImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      addToast("Processing faculty photo...", "info");
      const base64 = await compressImageToBase64(file, 400, 0.85);
      
      setProfileData(prev => ({ ...prev, photoURL: base64 }));

      if (currentUser?.uid) {
        await setDoc(doc(db, 'users', currentUser.uid), { photoURL: base64, image: base64 }, { merge: true });
        try {
          await updateProfile(currentUser, { photoURL: base64 });
        } catch (e) { /* ignore */ }
      }
      addToast("Faculty photo updated & saved!", "success");
    } catch (err) {
      console.error("Photo upload error:", err);
      addToast("Failed to process image", "error");
    }
  };

  const handleCoverImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      addToast("Processing banner photo...", "info");
      const base64 = await compressImageToBase64(file, 1000, 0.75);
      setProfileData(prev => ({ ...prev, coverURL: base64 }));

      if (currentUser?.uid) {
        await setDoc(doc(db, 'users', currentUser.uid), { coverURL: base64 }, { merge: true });
      }
      addToast("Faculty cover banner updated & saved!", "success");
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
        designation: profileData.designation,
        roleInCompany: profileData.designation,
        department: profileData.department.trim(),
        dept: profileData.department.trim(),
        facultyId: profileData.facultyId.trim(),
        rollNumber: profileData.facultyId.trim(),
        xieId: profileData.facultyId.trim(),
        xieEmail: profileData.xieEmail.trim(),
        cabinLocation: profileData.cabinLocation.trim(),
        phone: profileData.phone.trim(),
        contactNumber: profileData.phone.trim(),
        address: profileData.address.trim(),
        bio: profileData.bio.trim(),
        linkedin: profileData.linkedin.trim(),
        website: profileData.website.trim(),
        photoURL: profileData.photoURL,
        image: profileData.photoURL,
        coverURL: profileData.coverURL,
        specializations: profileData.specializations.filter(s => s && s.trim()),
        publications: profileData.publications.filter(p => p && p.trim()),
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
      addToast("🎉 Faculty profile updated and permanently saved in database!", "success");
    } catch (err) {
      console.error("Error saving faculty profile to Firestore:", err);
      addToast("Failed to save changes. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSpecialization = () => {
    if (!newSpecialization.trim()) return;
    if (!profileData.specializations.includes(newSpecialization.trim())) {
      setProfileData(prev => ({ ...prev, specializations: [...prev.specializations, newSpecialization.trim()] }));
    }
    setNewSpecialization('');
  };

  const handleRemoveSpecialization = (specToRemove) => {
    setProfileData(prev => ({
      ...prev,
      specializations: prev.specializations.filter(s => s !== specToRemove)
    }));
  };

  const handleAddPublication = () => {
    if (!newPublication.trim()) return;
    setProfileData(prev => ({ ...prev, publications: [...prev.publications, newPublication.trim()] }));
    setNewPublication('');
  };

  const handleRemovePublication = (index) => {
    setProfileData(prev => ({
      ...prev,
      publications: prev.publications.filter((_, i) => i !== index)
    }));
  };

  if (loading) {
    return (
      <FacultyLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <FaSpinner className="animate-spin text-4xl text-primary" />
            <p className="text-gray-500 font-medium text-sm">Loading verified faculty profile...</p>
          </div>
        </div>
      </FacultyLayout>
    );
  }

  return (
    <FacultyLayout>
      <div className="max-w-6xl mx-auto py-6 space-y-6">
        
        {/* Hidden File Inputs */}
        <input type="file" ref={coverInputRef} onChange={handleCoverImageUpload} className="hidden" accept="image/*" />
        <input type="file" ref={profileInputRef} onChange={handleProfileImageUpload} className="hidden" accept="image/*" />

        {/* ─── 1. EXECUTIVE HERO CARD ─────────────────────────────────── */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl overflow-hidden relative">
          
          {/* Cover Photo */}
          <div 
            className="h-44 md:h-52 w-full relative bg-gradient-to-r from-purple-800 via-indigo-800 to-[#086490]"
            style={profileData.coverURL ? { backgroundImage: `url(${profileData.coverURL})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
          >
            <div className="absolute inset-0 bg-black/15 backdrop-blur-[0.5px]"></div>
            
            <div className="absolute top-4 left-6 flex items-center gap-2 text-white/90 font-bold text-xs tracking-wider uppercase bg-black/30 px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
              🏛️ Xavier Institute of Engineering • Faculty Directory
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
            {/* 1. Avatar & Action Button Row: Only Avatar has negative top margin */}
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
                  title="Change Faculty Photo"
                  className="absolute bottom-1 right-1 bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-xl shadow-lg border-2 border-white dark:border-gray-800 transition-all hover:scale-105"
                >
                  <FaCamera size={13} />
                </button>
              </div>

              {/* Action Button */}
              <div className="pt-2 shrink-0">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-purple-600 to-[#086490] hover:from-purple-700 hover:to-[#065074] text-white shadow-lg shadow-purple-500/20 hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <FaUserEdit size={15} /> Edit Faculty Profile
                </button>
              </div>
            </div>

            {/* 2. User Info Section (Completely inside white card with zero overlap) */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {profileData.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 text-xs font-bold tracking-wide">
                  <FaChalkboardTeacher size={12} /> XIE Faculty Member
                </span>
              </div>

              <p className="text-base font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                <FaGraduationCap className="text-purple-600 text-sm shrink-0" />
                <span>{profileData.designation || 'Faculty Member'}</span>
                {profileData.department && (
                  <>
                    <span className="text-gray-400 font-normal">•</span>
                    <span className="text-primary font-bold">{profileData.department}</span>
                  </>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 font-medium pt-1">
                {profileData.facultyId && (
                  <span className="flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-300">
                    <FaIdCard className="text-gray-400" /> ID: {profileData.facultyId}
                  </span>
                )}
                {profileData.cabinLocation && (
                  <>
                    {profileData.facultyId && <span>•</span>}
                    <span>{profileData.cabinLocation}</span>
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

        {/* ─── 2. TWO-COLUMN BENTO GRID ───────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT 2 COLUMNS: About, Specializations, Publications */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* About Card */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-purple-600 rounded-full"></span>
                  Faculty Biography & Teaching Philosophy
                </h3>
                {!profileData.bio && (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                  >
                    <FaPlus size={10} /> Add Biography
                  </button>
                )}
              </div>
              {profileData.bio ? (
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-line">
                  {profileData.bio}
                </p>
              ) : (
                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">No biography added yet.</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Provide an overview of your academic background, areas of expertise, and teaching philosophy.</p>
                </div>
              )}
            </div>

            {/* Research & Specializations */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-indigo-500 rounded-full"></span>
                  Research Specializations & Subject Domains
                </h3>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <FaPlus size={10} /> Add Specialization
                </button>
              </div>

              {profileData.specializations.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profileData.specializations.map((spec, idx) => (
                    <span 
                      key={idx} 
                      className="px-3.5 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold shadow-sm"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">No subject specializations listed.</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Add subject domains such as AI, Computer Networks, VLSI, or Distributed Systems.</p>
                </div>
              )}
            </div>

            {/* Publications & Academic Milestones */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2 h-5 bg-amber-500 rounded-full"></span>
                  Publications, Books & Research Papers
                </h3>
                <button 
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                >
                  <FaPlus size={10} /> Add Publication
                </button>
              </div>
              
              {profileData.publications.length > 0 ? (
                <div className="space-y-3">
                  {profileData.publications.map((pub, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
                      <FaBookOpen className="text-amber-500 mt-1 shrink-0" size={16} />
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{pub}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/40 border border-dashed border-gray-200 dark:border-gray-700 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">No publications or research papers listed yet.</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Document your peer-reviewed papers, conference proceedings, or published books.</p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT 1 COLUMN: Institutional Credentials, Contact & Socials */}
          <div className="space-y-6">
            
            {/* Institutional Credentials */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <FaGraduationCap className="text-purple-600" size={15} /> XIE Institutional Credentials
              </h4>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Institution</p>
                  <p className="font-bold text-gray-800 dark:text-gray-200">Xavier Institute of Engineering</p>
                </div>
                {profileData.department && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Department</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 text-xs truncate">{profileData.department}</p>
                  </div>
                )}
                {profileData.facultyId && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Employee / Faculty ID</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 font-mono text-xs">{profileData.facultyId}</p>
                  </div>
                )}
                {profileData.cabinLocation && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Cabin Location</p>
                    <p className="font-semibold text-gray-700 dark:text-gray-300 text-xs">{profileData.cabinLocation}</p>
                  </div>
                )}
                {profileData.xieEmail && (
                  <div>
                    <p className="text-xs text-gray-400 font-medium">Official Faculty Email</p>
                    <p className="font-semibold text-gray-700 dark:text-gray-300 text-xs truncate">{profileData.xieEmail}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact & Office</h4>
              
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                  <FaEnvelope className="text-purple-600 shrink-0" size={14} />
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

            {/* Academic Profiles & Portfolios */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-md space-y-3">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Academic & Research Links</h4>
              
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
                  <p className="text-xs text-gray-400 italic">No LinkedIn profile linked</p>
                )}

                {profileData.website && (
                  <a 
                    href={profileData.website.startsWith('http') ? profileData.website : `https://${profileData.website}`}
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-purple-50/60 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition-colors text-xs font-bold"
                  >
                    <span className="flex items-center gap-2.5"><FaGlobe size={16} /> Research Profile / Website</span>
                    <FaExternalLinkAlt size={11} />
                  </a>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ─── 3. EDIT FACULTY PROFILE MODAL (SAVES DIRECTLY TO FIRESTORE) ─── */}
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
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Faculty Profile</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Updates will be saved permanently to your official college record.</p>
                  </div>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center transition-colors"
                  >
                    <FaTimes />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-5">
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
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Designation</label>
                      <select 
                        value={profileData.designation} 
                        onChange={(e) => setProfileData({ ...profileData, designation: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      >
                        {FACULTY_DESIGNATIONS.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Faculty ID</label>
                      <input 
                        type="text" 
                        value={profileData.facultyId} 
                        onChange={(e) => setProfileData({ ...profileData, facultyId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Cabin / Office Room</label>
                      <input 
                        type="text" 
                        value={profileData.cabinLocation} 
                        onChange={(e) => setProfileData({ ...profileData, cabinLocation: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Contact Phone</label>
                      <input 
                        type="text" 
                        value={profileData.phone} 
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Address / City</label>
                      <input 
                        type="text" 
                        value={profileData.address} 
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">LinkedIn Profile</label>
                      <input 
                        type="text" 
                        placeholder="https://linkedin.com/in/username"
                        value={profileData.linkedin} 
                        onChange={(e) => setProfileData({ ...profileData, linkedin: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Research Profile / Website</label>
                      <input 
                        type="text" 
                        placeholder="https://scholar.google.com/..."
                        value={profileData.website} 
                        onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Faculty Biography & Philosophy</label>
                    <textarea 
                      rows={3}
                      value={profileData.bio} 
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none resize-none"
                    />
                  </div>

                  {/* Specializations Editor */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Research Domains & Specializations</label>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        placeholder="Add domain (e.g. Machine Learning, VLSI, Networks)"
                        value={newSpecialization}
                        onChange={(e) => setNewSpecialization(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSpecialization(); } }}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                      <button 
                        type="button" 
                        onClick={handleAddSpecialization} 
                        className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-1"
                      >
                        <FaPlus size={11} /> Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {profileData.specializations.map((spec, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium">
                          {spec}
                          <button type="button" onClick={() => handleRemoveSpecialization(spec)} className="text-red-500 hover:text-red-700">
                            <FaTimes size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Publications Editor */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5">Publications & Research Papers</label>
                    <div className="flex gap-2 mb-2">
                      <input 
                        type="text" 
                        placeholder="Add publication citation or conference paper title"
                        value={newPublication}
                        onChange={(e) => setNewPublication(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddPublication(); } }}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary outline-none"
                      />
                      <button 
                        type="button" 
                        onClick={handleAddPublication} 
                        className="px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600 transition-colors flex items-center gap-1"
                      >
                        <FaPlus size={11} /> Add
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {profileData.publications.map((pub, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-gray-50 dark:bg-gray-900 text-xs">
                          <span className="text-gray-800 dark:text-gray-200">{pub}</span>
                          <button type="button" onClick={() => handleRemovePublication(idx)} className="text-red-500 hover:text-red-700 p-1">
                            <FaTimes size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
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
                      className="px-6 py-2.5 rounded-xl text-sm font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                      Save Faculty Profile
                    </button>
                  </div>

                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </FacultyLayout>
  );
}
