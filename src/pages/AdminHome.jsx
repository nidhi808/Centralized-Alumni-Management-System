import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import AdminDashboardCharts from '../components/admin/AdminDashboardCharts';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

export default function AdminHome() {
    const { currentUser } = useAuth();
    const [clearing, setClearing] = useState(false);

    const handleClearDatabase = async () => {
        if (!window.confirm('WARNING: This will delete ALL users, connections, and chats. This cannot be undone!')) return;
        setClearing(true);
        try {
            // Delete Users
            const usersSnap = await getDocs(collection(db, 'users'));
            usersSnap.forEach(async (d) => await deleteDoc(doc(db, 'users', d.id)));

            // Delete Connections
            const connSnap = await getDocs(collection(db, 'connections'));
            connSnap.forEach(async (d) => await deleteDoc(doc(db, 'connections', d.id)));

            // Delete Admin Messages
            const adminMsgSnap = await getDocs(collection(db, 'admin_messages'));
            adminMsgSnap.forEach(async (d) => await deleteDoc(doc(db, 'admin_messages', d.id)));

            alert('Database cleared successfully! You still need to delete Auth users from Firebase Console.');
        } catch (error) {
            console.error('Failed to clear database', error);
            alert('Failed to clear database. Check console.');
        }
        setClearing(false);
    };

    return (
        <DashboardLayout role="admin">
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-text dark:text-white">Welcome, Admin {currentUser?.email?.split('@')[0]}</h1>
                    <p className="text-text-muted dark:text-gray-400 mt-2">Manage users, approve content, review statistics, and oversee platform activity.</p>
                </div>
                <button 
                    onClick={handleClearDatabase}
                    disabled={clearing}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold shadow transition-colors"
                >
                    {clearing ? 'Clearing...' : 'Clear All DB Data (Test)'}
                </button>
            </div>

            <AdminDashboardCharts />

            <div className="bg-card dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 text-center mt-8">
                <h3 className="text-lg font-bold text-text dark:text-white mb-2">Detailed Administrative Controls</h3>
                <p className="text-text-muted dark:text-gray-400">
                    Additional table-based data management and controls are currently under development. Use the sidebar to navigate specific areas.
                </p>
            </div>
        </DashboardLayout>
    );
}
