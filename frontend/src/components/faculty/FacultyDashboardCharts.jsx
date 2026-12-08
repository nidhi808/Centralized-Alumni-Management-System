import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { subscribeToLiveAnalytics } from '../../services/adminService';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#6b7280'];

export default function FacultyDashboardCharts() {
  const [batchData, setBatchData] = useState([]);
  const [engagementStats, setEngagementStats] = useState([]);

  useEffect(() => {
    const unsub = subscribeToLiveAnalytics((summary) => {
      setBatchData(summary.batchTrends || []);
      setEngagementStats((summary.engagementBreakdown || []).filter((e) => e.value > 0));
    });
    return () => unsub();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 mt-6">
      {/* Bar Chart: Batch-wise Registered Alumni & Students */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-text dark:text-white font-display">Cohort Distribution by Batch</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <div className="h-72 w-full">
          {batchData.length === 0 ? (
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

      {/* Pie Chart: Live Alumni Engagement Breakdown */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center">
        <div className="flex items-center justify-between w-full mb-6">
          <h3 className="text-lg font-bold text-text dark:text-white font-display">Alumni &amp; Faculty Engagement</h3>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">Live</span>
        </div>
        <div className="h-72 w-full flex justify-center">
          {engagementStats.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-400">No engagement activity yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={engagementStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={1000}
                >
                  {engagementStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff', fontWeight: 500 }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
