import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { subscribeToLiveAnalytics } from '../../services/adminService';

const ENGAGEMENT_COLORS = ['#8b5cf6', '#0ea5e9', '#10b981', '#6b7280'];

export default function FacultyDashboardCharts() {
  const [batchData, setBatchData] = useState([]);
  const [engagementStats, setEngagementStats] = useState([]);
  const [ready, setReady] = useState({ users: false, jobs: false, events: false });
  const [errors, setErrors] = useState({ users: null, jobs: null, events: null });
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const unsub = subscribeToLiveAnalytics(
      (summary) => {
        setBatchData(summary.batchTrends || []);
        setEngagementStats(summary.engagementBreakdown || []);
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

  const engagementError = errors.users || errors.jobs || errors.events;
  const engagementReady = ready.users && ready.jobs && ready.events;
  const hasEngagement = engagementStats.some((e) => e.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 mt-6">
      {/* Bar Chart: Batch-wise Registered Alumni & Students */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-text dark:text-white font-display">Cohort Distribution by Batch</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <div className="h-72 w-full">
          {errors.users ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">Batch metrics unavailable ({errors.users}).</p>
              <button onClick={handleRetry} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white">
                Retry
              </button>
            </div>
          ) : !ready.users ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading cohort distribution...</div>
          ) : batchData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No batch records yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batchData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }}
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '12px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '15px' }} />
                <Bar dataKey="alumni" name="Alumni" fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="students" name="Students" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bar Chart: Independent Engagement Metrics (Non-exclusive member counts) */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between w-full mb-2">
          <h3 className="text-lg font-bold text-text dark:text-white font-display">Alumni &amp; Faculty Engagement</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Independent counts per activity (members may participate in multiple roles)</p>
        <div className="h-64 w-full">
          {engagementError ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm text-rose-500 font-medium">Engagement metrics unavailable ({engagementError}).</p>
              <button onClick={handleRetry} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#086490] text-white">
                Retry
              </button>
            </div>
          ) : !engagementReady ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">Loading engagement counts...</div>
          ) : !hasEngagement ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No engagement activity yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagementStats} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(14, 165, 233, 0.08)' }}
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '12px' }}
                />
                <Bar dataKey="value" name="Members" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {engagementStats.map((_, index) => (
                    <Cell key={`eng-${index}`} fill={ENGAGEMENT_COLORS[index % ENGAGEMENT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
