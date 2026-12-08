import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaMapMarkerAlt, FaBriefcase, FaGraduationCap, FaSpinner, FaUsers, FaFilter, FaLinkedin, FaEnvelope, FaCode } from 'react-icons/fa';
import DashboardLayout from '../../components/DashboardLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { subscribeToAllAlumni } from '../../services/studentService';
import { sendConnectionRequest } from '../../services/facultyService';
import { safeExternalUrl } from '../../config/api';

export default function AlumniDirectory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [connectingId, setConnectingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = subscribeToAllAlumni((data) => {
      const normalized = (data || [])
        .filter((u) => u.id !== currentUser?.uid)
        .map((u) => ({
          id: u.id,
          name: u.name || u.displayName || u.email?.split('@')[0] || 'Alumni Member',
          batch: u.batch || 'N/A',
          department: u.department || u.dept || 'Engineering',
          company: u.company || 'XIE Alumni Network',
          location: u.location || 'Mumbai',
          role: u.designation || u.roleInCompany || 'Alumni',
          skills: Array.isArray(u.skills) ? u.skills : [],
          linkedin: u.linkedin || '',
          email: u.email || '',
          image: u.photoURL || u.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || 'Alumni')}&background=086490&color=fff`,
        }));
      setAlumniList(normalized);
      setLoading(false);
    });
    return () => unsub();
  }, [currentUser]);

  const handleConnect = async (alum) => {
    if (!currentUser) {
      alert("Please login first to connect with alumni.");
      return;
    }

    setConnectingId(alum.id);

    try {
      await sendConnectionRequest(currentUser.uid, alum.id, 'alumni');
      setTimeout(() => {
        setConnectingId(null);
        navigate('/alumni/chat');
      }, 600);
    } catch (err) {
      console.error("Failed to connect:", err);
      setConnectingId(null);
    }
  };

  const filteredAlumni = alumniList.filter(alum => {
    const matchesSearch = alum.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          alum.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'All' || alum.department.includes(activeFilter) || alum.location.includes(activeFilter);
    return matchesSearch && matchesFilter;
  });

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } };

  return (
    <DashboardLayout role="alumni">
      <div className="max-w-7xl mx-auto py-8 px-4">
        
        {/* Advanced Hero Header */}
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 md:p-12 mb-10 overflow-hidden shadow-2xl border border-slate-700">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-blue-300 text-sm font-semibold tracking-wide uppercase mb-6 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                Global Network
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight">
                Connect with world-class <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Alumni</span>
              </h1>
              <p className="text-slate-300 text-lg">Discover mentors, find job opportunities, and build your professional network across the globe.</p>
            </div>

            <div className="w-full md:w-96 relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
              <div className="relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
                <input 
                  type="text" 
                  placeholder="Search by name or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-400 focus:border-transparent outline-none backdrop-blur-md shadow-inner transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Advanced Sidebar Filters */}
          <div className="w-full lg:w-64 shrink-0 space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm sticky top-24">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6 text-lg">
                <FaFilter className="text-primary" /> Quick Filters
              </h3>
              
              <div className="space-y-2">
                {['All', 'Computer Engineering', 'Information Tech', 'Bangalore', 'USA'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      activeFilter === filter 
                        ? 'bg-primary text-white shadow-md shadow-primary/20' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Premium Directory Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-3xl text-primary" /></div>
            ) : (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 xl:grid-cols-2 gap-6"
            >
              <AnimatePresence>
                {filteredAlumni.map((alum) => (
                  <motion.div
                    key={alum.id}
                    variants={item}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group bg-white dark:bg-gray-800 rounded-2xl p-1 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-2xl transition-all duration-300 relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                    <div className="bg-white dark:bg-gray-800 rounded-[14px] p-6 h-full relative z-10 flex flex-col justify-between">
                      
                      <div>
                        <div className="flex justify-between items-start mb-5">
                          <div className="flex gap-4 items-center">
                            <div className="relative">
                              <img src={alum.image} alt={alum.name} className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-700 shadow-lg object-cover" />
                              <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" title="Verified" />
                            </div>
                            <div>
                              <h3 className="font-bold text-xl text-gray-900 dark:text-white group-hover:text-primary transition-colors">{alum.name}</h3>
                              <p className="text-primary font-medium text-sm">{alum.role}</p>
                              <p className="text-xs text-gray-500 mt-0.5">Class of {alum.batch}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {alum.linkedin && (
                              <a href={safeExternalUrl(alum.linkedin)} target="_blank" rel="noreferrer" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"><FaLinkedin size={18} /></a>
                            )}
                            {alum.email && (
                              <a href={`mailto:${alum.email}`} className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-full transition-colors"><FaEnvelope size={18} /></a>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-3 gap-x-2 mb-6">
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-lg">
                            <FaBriefcase className="text-gray-400 shrink-0" /> <span className="truncate font-medium">{alum.company}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-lg">
                            <FaMapMarkerAlt className="text-gray-400 shrink-0" /> <span className="truncate font-medium">{alum.location}</span>
                          </div>
                        </div>

                        <div className="mb-6">
                          <div className="flex flex-wrap gap-2">
                            {alum.skills.map((skill, i) => (
                              <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50">
                                <FaCode /> {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleConnect(alum)}
                        disabled={connectingId === alum.id}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-gray-900 text-white hover:bg-primary transition-colors disabled:opacity-70 group-hover:shadow-lg group-hover:shadow-primary/20"
                      >
                        {connectingId === alum.id ? (
                          <><FaSpinner className="animate-spin" /> Establishing Connection...</>
                        ) : (
                          'Request Mentorship'
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
            )}

            {!loading && filteredAlumni.length === 0 && (
              <div className="text-center py-20 bg-white/50 dark:bg-gray-800/50 rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 backdrop-blur-sm">
                <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 text-gray-400 shadow-inner">
                  <FaSearch size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No alumni found</h3>
                <p className="text-gray-500">Try adjusting your filters or search terms.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
