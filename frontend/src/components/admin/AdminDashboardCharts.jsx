import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { subscribeToLiveAnalytics } from '../../services/adminService';

const COLORS = ['#086490', '#0ea5e9', '#6366f1', '#10b981', '#f59e0b'];

export default function AdminDashboardCharts() {
  const [deptData, setDeptData] = useState([]);
  const [userRoles, setUserRoles] = useState([]);
  const [ready, setReady] = useState({ users: false, jobs: false });
  const [errors, setErrors] = useState({ users: null, jobs: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const unsub = subscribeToLiveAnalytics(
      (summary) => {
        setDeptData(summary.deptData || []);
        setUserRoles((summary.roleDistribution || []).filter((r) => r.value > 0));
        setReady(summary.ready || { users: false, jobs: false });
        setErrors(summary.errors || { users: null, jobs: null });
      },
      { includeEvents: false, includeConnections: false }
    );
    return () => unsub();
  }, [retryToken]);

  const handleRetry = () => {
    setReady({ users: false, jobs: false });
    setErrors({ users: null, jobs: null });
    setRetryToken((prev) => prev + 1);
  };

  const deptError = errors.users || errors.jobs;
  const deptReady = ready.users && ready.jobs;
  const hasDeptData = deptData.some((d) => d.alumni > 0 || d.placements > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Bar Chart: Live Approved Jobs vs Alumni by Department */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-text dark:text-white">Approved Jobs vs Alumni by Department</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <div className="h-80 w-full">
          {deptError ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">Department metrics unavailable ({deptError}).</p>
              <button
                onClick={handleRetry}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white hover:bg-[#065478]"
              >
                Retry
              </button>
            </div>
          ) : !deptReady ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading department metrics...</div>
          ) : !hasDeptData ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No departmental records yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="dept" stroke="#086490" />
                <YAxis stroke="#086490" allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ color: '#e5e7eb' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="placements" name="Approved Jobs" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="alumni" name="Total Alumni" fill="#086490" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pie Chart: Live User Distribution */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center">
        <div className="flex items-center justify-between w-full mb-6">
          <h3 className="text-lg font-bold text-text dark:text-white">Platform User Distribution</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <div className="h-80 w-full flex justify-center">
          {errors.users ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">User distribution unavailable ({errors.users}).</p>
              <button
                onClick={handleRetry}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white hover:bg-[#065478]"
              >
                Retry
              </button>
            </div>
          ) : !ready.users ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading user distribution...</div>
          ) : userRoles.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No registered users yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={userRoles}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#086490"
                  dataKey="value"
                  animationDuration={1000}
                >
                  {userRoles.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
