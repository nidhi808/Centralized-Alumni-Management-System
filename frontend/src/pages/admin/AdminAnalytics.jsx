import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  subscribeToTotalAlumni, subscribeToTotalStudents, subscribeToTotalFaculty, subscribeToLiveAnalytics
} from '../../services/adminService';
import { FaChartBar, FaChartLine } from 'react-icons/fa';

const PIE_COLORS = ['#086490', '#0ea5e9', '#6366f1', '#f59e0b', '#10b981'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-sm font-bold text-gray-900 dark:text-white mb-1">{label}</p>
        {payload.map((p, i) => <p key={i} className="text-xs" style={{ color: p.color }}>{p.name}: {p.value}</p>)}
      </div>
    );
  }
  return null;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function AdminAnalytics() {
  const [alumni, setAlumni] = useState(0);
  const [students, setStudents] = useState(0);
  const [faculty, setFaculty] = useState(0);
  const [deptData, setDeptData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [ready, setReady] = useState({ users: false, jobs: false });
  const [errors, setErrors] = useState({ users: null, jobs: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const u1 = subscribeToTotalAlumni(setAlumni);
    const u2 = subscribeToTotalStudents(setStudents);
    const u3 = subscribeToTotalFaculty(setFaculty);
    const u4 = subscribeToLiveAnalytics(
      (summary) => {
        setDeptData(summary.deptData || []);
        setMonthlyData(summary.monthlyTrends || []);
        setReady(summary.ready || { users: false, jobs: false });
        setErrors(summary.errors || { users: null, jobs: null });
      },
      { includeEvents: false, includeConnections: false }
    );
    return () => { u1(); u2(); u3(); u4(); };
  }, [retryToken]);

  const handleRetry = () => {
    setReady({ users: false, jobs: false });
    setErrors({ users: null, jobs: null });
    setRetryToken((prev) => prev + 1);
  };

  const analyticsError = errors.users || errors.jobs;
  const analyticsReady = ready.users && ready.jobs;
  const hasDeptData = deptData.some((d) => d.alumni > 0 || d.placements > 0);

  const pieData = [
    { name: 'Alumni', value: alumni },
    { name: 'Students', value: students },
    { name: 'Faculty', value: faculty },
  ].filter((d) => d.value > 0);

  return (
    <AdminLayout>
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Analytics</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Real-time platform growth and engagement metrics</p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-full">
            Live Firestore Sync
          </span>
        </motion.div>

        {/* Summary row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Alumni', value: alumni, color: 'from-[#086490] to-[#0ea5e9]' },
            { label: 'Students', value: students, color: 'from-emerald-500 to-teal-500' },
            { label: 'Faculty', value: faculty, color: 'from-purple-500 to-indigo-500' },
          ].map(({ label, value, color }) => (
            <motion.div key={label} variants={itemVariants}
              className={`bg-gradient-to-br ${color} text-white rounded-2xl p-4 text-center shadow-lg`}>
              <p className="text-3xl font-extrabold">{value}</p>
              <p className="text-xs font-semibold text-white/80 mt-1">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Monthly trends */}
        <motion.div variants={itemVariants}
          className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FaChartLine className="text-[#086490] dark:text-blue-400" size={16} />
            <h3 className="text-base font-bold text-gray-900 dark:text-white">6-Month Registration &amp; Approved Job Trends</h3>
          </div>
          <div style={{ height: 220 }}>
            {analyticsError ? (
              <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
                <p className="text-sm text-rose-500 font-medium">Trends unavailable ({analyticsError}).</p>
                <button onClick={handleRetry} className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#086490] text-white">Retry</button>
              </div>
            ) : !analyticsReady ? (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading trend data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#086490" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#086490" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="registrations" name="Registrations" stroke="#086490" fill="url(#grad1)" strokeWidth={2} dot={{ r: 4, fill: '#086490' }} />
                  <Area type="monotone" dataKey="placements" name="Approved Jobs" stroke="#10b981" fill="url(#grad2)" strokeWidth={2} dot={{ r: 4, fill: '#10b981' }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Dept chart + Pie */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <motion.div variants={itemVariants}
            className="lg:col-span-3 bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <FaChartBar className="text-[#086490] dark:text-blue-400" size={16} />
              <h3 className="text-base font-bold text-gray-900 dark:text-white">Approved Jobs vs Alumni by Department</h3>
            </div>
            <div style={{ height: 200 }}>
              {analyticsError ? (
                <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
                  <p className="text-sm text-rose-500 font-medium">Department chart unavailable ({analyticsError}).</p>
                  <button onClick={handleRetry} className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#086490] text-white">Retry</button>
                </div>
              ) : !analyticsReady ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading department metrics...</div>
              ) : !hasDeptData ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">No departmental records yet.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis dataKey="dept" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="alumni" name="Alumni" fill="#086490" radius={[6, 6, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="placements" name="Approved Jobs" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>

          <motion.div variants={itemVariants}
            className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">User Split</h3>
            <div style={{ height: 200 }}>
              {errors.users ? (
                <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
                  <p className="text-sm text-rose-500 font-medium">User split unavailable ({errors.users}).</p>
                  <button onClick={handleRetry} className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#086490] text-white">Retry</button>
                </div>
              ) : !ready.users ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading user split...</div>
              ) : pieData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">No registered users yet.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value"
                      animationBegin={100} animationDuration={800}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend formatter={(v) => <span className="text-xs font-medium">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
