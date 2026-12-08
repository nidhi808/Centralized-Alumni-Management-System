import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from 'recharts';
import { subscribeToLiveAnalytics } from '../../services/adminService';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md p-4 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl">
        <p className="font-semibold text-text dark:text-white mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="text-sm font-medium">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsCharts() {
  const [deptData, setDeptData] = useState([]);
  const [networkData, setNetworkData] = useState([]);
  const [ready, setReady] = useState({ users: false, jobs: false, events: false });
  const [errors, setErrors] = useState({ users: null, jobs: null, events: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const unsub = subscribeToLiveAnalytics(
      (summary) => {
        setDeptData(summary.deptData || []);
        const monthly = (summary.monthlyTrends || []).map((m) => ({
          name: m.month,
          members: m.registrations,
          interactions: m.placements + m.events,
        }));
        setNetworkData(monthly);
        setReady(summary.ready || { users: false, jobs: false, events: false });
        setErrors(summary.errors || { users: null, jobs: null, events: null });
      },
      { includeEvents: true, includeConnections: false }
    );
    return () => unsub();
  }, [retryToken]);

  const handleRetry = () => {
    setReady({ users: false, jobs: false, events: false });
    setErrors({ users: null, jobs: null, events: null });
    setRetryToken((prev) => prev + 1);
  };

  const trendError = errors.users || errors.jobs || errors.events;
  const trendReady = ready.users && ready.jobs && ready.events;
  const hasDeptMembers = deptData.some((d) => d.alumni > 0 || d.students > 0);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6"
    >
      {/* Line Chart: Real Monthly Registrations & Approved Jobs + Events */}
      <motion.div variants={item} className="glow-card bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <h3 className="text-xl font-bold text-text dark:text-white mb-6 relative z-10">Monthly Activity &amp; Growth</h3>
        <div className="h-72 w-full relative z-10">
          {trendError ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">Activity trends unavailable ({trendError}).</p>
              <button onClick={handleRetry} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white">
                Retry
              </button>
            </div>
          ) : !trendReady ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading activity metrics...</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={networkData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} opacity={0.5} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line type="monotone" dataKey="members" name="New Registrations" stroke="#086490" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#086490', strokeWidth: 2, fill: '#fff' }} animationDuration={1000} />
                <Line type="monotone" dataKey="interactions" name="Approved Jobs & Events" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#f59e0b', strokeWidth: 2, fill: '#fff' }} animationDuration={1000} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Bar Chart: Real Department Distribution */}
      <motion.div variants={item} className="glow-card bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        <h3 className="text-xl font-bold text-text dark:text-white mb-6 relative z-10">Department Members</h3>
        <div className="h-72 w-full relative z-10">
          {errors.users ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">Department counts unavailable ({errors.users}).</p>
              <button onClick={handleRetry} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white">
                Retry
              </button>
            </div>
          ) : !ready.users ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading department members...</div>
          ) : !hasDeptMembers ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No departmental member records yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} opacity={0.5} />
                <XAxis dataKey="dept" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(8, 100, 144, 0.05)' }} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="alumni" name="Alumni" fill="#086490" radius={[4, 4, 0, 0]} animationDuration={1000} />
                <Bar dataKey="students" name="Students" fill="#0ea5e9" radius={[4, 4, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
