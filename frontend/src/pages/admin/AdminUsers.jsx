import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import { subscribeToUsersByRole, updateUserStatus, deleteUser } from '../../services/adminService';
import { 
  FaUserGraduate, FaChalkboardTeacher, FaUserTie, FaSearch, FaTimes, 
  FaEye, FaTrash, FaBan, FaCheck, FaSpinner, FaCheckCircle, FaExclamationCircle
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, safeExternalUrl } from '../../config/api';

const TABS = [
  { key: 'alumni', label: 'Alumni', icon: FaUserGraduate, color: 'from-[#086490] to-[#0ea5e9]' },
  { key: 'faculty', label: 'Faculty', icon: FaChalkboardTeacher, color: 'from-purple-500 to-purple-700' },
  { key: 'student', label: 'Students', icon: FaUserTie, color: 'from-emerald-500 to-teal-600' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const rowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40, scale: 0.95 }}
      className={`fixed top-6 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border ${
        type === 'success'
          ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
          : 'bg-red-50 dark:bg-red-950/80 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200'
      }`}
    >
      {type === 'success' ? (
        <FaCheckCircle className="text-emerald-600 dark:text-emerald-400 text-lg shrink-0" />
      ) : (
        <FaExclamationCircle className="text-red-600 dark:text-red-400 text-lg shrink-0" />
      )}
      <p className="text-sm font-semibold">{message}</p>
      <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600">
        <FaTimes size={12} />
      </button>
    </motion.div>
  );
}

function ProfileModal({ user, onClose, onApprove, onDelete, isApproving }) {
  if (!user) return null;
  const initials = (user.name || user.email || '?').charAt(0).toUpperCase();
  const isPending = user.status === 'pending' || user.status === 'pending_admin_approval';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6 w-full max-w-md relative max-h-[90vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <FaTimes size={13} />
        </button>

        <div className="text-center shrink-0">
          {user.photoURL || user.image ? (
            <img 
              src={user.photoURL || user.image} 
              alt={user.name} 
              className="w-20 h-20 rounded-2xl mx-auto mb-3 object-cover shadow-xl border-2 border-[#086490]"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl mx-auto mb-3 flex items-center justify-center text-white text-2xl font-extrabold shadow-xl"
              style={{ background: 'linear-gradient(135deg, #086490, #0ea5e9)' }}>
              {initials}
            </div>
          )}
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{user.name || 'N/A'}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="px-3 py-1 bg-[#086490]/10 text-[#086490] dark:text-blue-400 rounded-full text-xs font-semibold capitalize">{user.role}</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              user.status === 'approved' || user.status === 'active'
                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                : user.status === 'suspended'
                ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300'
                : 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300'
            }`}>
              {user.status || 'pending'}
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-2 overflow-y-auto pr-1 flex-1">
          {[
            ['Department', user.dept || user.department],
            ['Academic Year', user.year],
            ['Batch', user.batch ? `Class of ${user.batch}` : null],
            ['Designation / Role', user.designation || user.roleInCompany],
            ['Company', user.company],
            ['XIE Roll No / ID', user.rollNumber || user.xieId || user.facultyId],
            ['Cabin Location', user.cabinLocation],
            ['Specialization', user.specialization],
            ['College Email', user.xieEmail],
            ['Phone', user.phone || user.contactNumber],
            ['Address / City', user.address],
            ['Status', user.status || 'pending'],
            ['Joined', user.createdAt?.toDate ? user.createdAt.toDate().toLocaleDateString() : (user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A')],
          ].map(([label, val]) => val && (
            <div key={label} className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-700 last:border-0 text-xs">
              <span className="font-semibold text-gray-500 dark:text-gray-400">{label}</span>
              <span className="font-bold text-gray-900 dark:text-white text-right truncate max-w-[200px]">{val}</span>
            </div>
          ))}

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {user.linkedin && (
              <a href={safeExternalUrl(user.linkedin)} target="_blank" rel="noreferrer" className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
                🔗 LinkedIn
              </a>
            )}
            {user.github && (
              <a href={safeExternalUrl(user.github)} target="_blank" rel="noreferrer" className="text-xs text-gray-800 dark:text-gray-200 font-bold hover:underline">
                💻 GitHub
              </a>
            )}
            {user.website && (
              <a href={safeExternalUrl(user.website)} target="_blank" rel="noreferrer" className="text-xs text-teal-600 dark:text-teal-400 font-bold hover:underline">
                🌐 Portfolio / Website
              </a>
            )}
          </div>

          {user.idCardUrl && (
            <div className="pt-2 flex justify-center">
              <a href={safeExternalUrl(user.idCardUrl)} target="_blank" rel="noreferrer" className="text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                <FaEye /> View College ID
              </a>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-2 shrink-0">
          {isPending && (
            <button
              disabled={isApproving}
              onClick={() => onApprove(user)}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 disabled:opacity-60 transition-all"
            >
              {isApproving ? <FaSpinner className="animate-spin" /> : <FaCheck />}
              Approve Registration
            </button>
          )}
          <button
            onClick={() => onDelete(user)}
            className="px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-bold text-xs hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors flex items-center gap-1.5"
          >
            <FaTrash size={11} /> Delete
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AdminUsers() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('alumni');
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [approvingIds, setApprovingIds] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const unsub = subscribeToUsersByRole(activeTab, (data) => {
      setUsers(data);
      setLoading(false);
    });
    return () => unsub();
  }, [activeTab]);

  const filtered = users.filter(u =>
    !search ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.dept?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSuspend = async (u) => {
    const newStatus = u.status === 'suspended' ? 'active' : 'suspended';
    try {
      await updateUserStatus(u.id, newStatus);
      setToast({
        message: newStatus === 'suspended' ? `User ${u.name || u.email} suspended.` : `User ${u.name || u.email} reactivated.`,
        type: 'success'
      });
    } catch (e) {
      setToast({ message: `Action failed: ${e.message}`, type: 'error' });
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Are you sure you want to completely delete ${u.name || u.email}? This cannot be undone.`)) {
      return;
    }
    try {
      // 1. Delete from Firestore first so live listeners update immediately
      await deleteUser(u.id);

      // 2. Synchronize deletion to Firebase Auth via secured backend endpoint (VULN-07 fix)
      if (currentUser) {
        const token = await currentUser.getIdToken().catch(() => '');
        fetch(`${API_BASE_URL}/api/admin/delete-user`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ userId: u.id })
        }).catch(() => {});
      }

      if (selectedUser?.id === u.id) setSelectedUser(null);
      setToast({ message: `🗑️ User ${u.name || u.email} deleted successfully.`, type: 'success' });
    } catch (e) {
      setToast({ message: `Delete failed: ${e.message}`, type: 'error' });
    }
  };

  const handleApprove = async (u) => {
    setApprovingIds(prev => ({ ...prev, [u.id]: true }));
    try {
      // 1. Direct real-time Firestore update first (instant, guaranteed to succeed)
      await updateUserStatus(u.id, 'approved');

      // Update selectedUser if modal is currently open
      if (selectedUser?.id === u.id) {
        setSelectedUser(prev => ({ ...prev, status: 'approved', verified: true }));
      }

      setToast({
        message: `✅ "${u.name || u.email}" has been approved! Dashboard access granted.`,
        type: 'success'
      });

      // 2. Background email trigger (non-blocking)
      const token = currentUser ? await currentUser.getIdToken().catch(() => '') : '';
      const endpoint = u.role === 'student' ? 'approve-student' : u.role === 'alumni' ? 'approve-alumni' : 'approve-faculty';
      fetch(`${API_BASE_URL}/api/admin/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: u.id,
          alumniId: u.id,
          facultyId: u.id,
          email: u.email,
          name: u.name
        })
      }).catch(err => {
        console.log('[Background Email Offline]:', err.message);
      });

    } catch (err) {
      console.error('Approve failed:', err);
      setToast({ message: `Failed to approve user: ${err.message}`, type: 'error' });
    } finally {
      setApprovingIds(prev => ({ ...prev, [u.id]: false }));
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">User Directory & Verification</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Review pending registrations and grant dashboard access instantly</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {TABS.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <motion.button
                key={tab.key}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all
                  ${isActive
                    ? 'bg-gradient-to-r ' + tab.color + ' text-white shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-[#086490] dark:hover:border-blue-500'
                  }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            type="text"
            placeholder={`Search ${activeTab}s by name, email, or department...`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#086490]/30 focus:border-[#086490] transition-all"
          />
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-2 border-[#086490]/30 border-t-[#086490] rounded-full animate-spin mx-auto" />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">Loading users...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-3">
                <FaUserGraduate className="text-gray-300 dark:text-gray-500" size={24} />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {search ? `No results for "${search}"` : `No ${activeTab}s registered yet.`}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-3 border-b border-gray-100 dark:border-gray-700 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-gray-50 dark:bg-gray-900/40">
                <div className="col-span-4">User</div>
                <div className="col-span-2">Dept / Details</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Joined</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>
              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                {filtered.map(user => {
                  const initials = (user.name || user.email || '?').charAt(0).toUpperCase();
                  const isPending = user.status === 'pending' || user.status === 'pending_admin_approval';
                  const suspended = user.status === 'suspended';
                  const isApproved = user.status === 'approved' || user.status === 'active';
                  const isApproving = Boolean(approvingIds[user.id]);
                  
                  let statusUI = { label: 'Active', bg: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400' };
                  if (suspended) statusUI = { label: 'Suspended', bg: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' };
                  else if (isPending) statusUI = { label: 'Pending Approval', bg: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' };

                  return (
                    <motion.div
                      key={user.id}
                      variants={rowVariants}
                      whileHover={{ backgroundColor: 'rgba(8,100,144,0.03)' }}
                      className="grid grid-cols-12 gap-3 px-5 py-3.5 border-b border-gray-50 dark:border-gray-700/50 last:border-0 transition-colors items-center"
                    >
                      <div className="col-span-8 md:col-span-4 flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-sm shadow-sm"
                          style={{ background: 'linear-gradient(135deg, #086490, #0ea5e9)' }}>
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user.name || '—'}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                        </div>
                      </div>
                      <div className="hidden md:block col-span-2">
                        <span className="text-sm text-gray-600 dark:text-gray-300 font-medium truncate block">
                          {user.dept || user.department || user.company || '—'}
                        </span>
                        {user.rollNumber && (
                          <span className="text-xs text-gray-400 block">ID: {user.rollNumber}</span>
                        )}
                      </div>
                      <div className="hidden md:block col-span-2">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusUI.bg}`}>
                          {statusUI.label}
                        </span>
                      </div>
                      <div className="hidden md:block col-span-2 text-xs text-gray-500 dark:text-gray-400">
                        {user.createdAt?.toDate ? user.createdAt.toDate().toLocaleDateString() : (user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A')}
                      </div>
                      <div className="col-span-4 md:col-span-2 flex items-center justify-end gap-1.5">
                        <motion.button 
                          whileTap={{ scale: 0.9 }} 
                          onClick={() => setSelectedUser(user)}
                          title="View Full Details"
                          className="p-2 rounded-lg bg-[#086490]/10 text-[#086490] dark:text-blue-400 hover:bg-[#086490]/20 transition-colors"
                        >
                          <FaEye size={13} />
                        </motion.button>
                        
                        {isPending && (
                          <motion.button 
                            whileTap={{ scale: 0.9 }} 
                            disabled={isApproving}
                            onClick={() => handleApprove(user)} 
                            title="Approve User & Unlock Dashboard"
                            className="p-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold shadow-md shadow-emerald-500/20 disabled:opacity-50 transition-colors"
                          >
                            {isApproving ? <FaSpinner className="animate-spin" size={13} /> : <FaCheck size={13} />}
                          </motion.button>
                        )}
                        
                        {!isPending && (
                          <motion.button 
                            whileTap={{ scale: 0.9 }} 
                            onClick={() => handleSuspend(user)} 
                            title={suspended ? "Reactivate User" : "Suspend User"}
                            className={`p-2 rounded-lg transition-colors ${suspended
                              ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400'
                              : 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400'}`}
                          >
                            {suspended ? <FaCheck size={13} /> : <FaBan size={13} />}
                          </motion.button>
                        )}

                        <motion.button 
                          whileTap={{ scale: 0.9 }} 
                          onClick={() => handleDelete(user)} 
                          title="Delete User Permanently"
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 transition-colors"
                        >
                          <FaTrash size={12} />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </>
          )}
        </div>

        <p className="text-right text-xs text-gray-400 dark:text-gray-500">{filtered.length} users shown</p>
      </div>

      {/* Profile Modal */}
      <AnimatePresence>
        {selectedUser && (
          <ProfileModal 
            user={selectedUser} 
            onClose={() => setSelectedUser(null)} 
            onApprove={handleApprove}
            onDelete={handleDelete}
            isApproving={Boolean(approvingIds[selectedUser.id])}
          />
        )}
      </AnimatePresence>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
