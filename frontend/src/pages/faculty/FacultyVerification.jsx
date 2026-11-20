import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaChalkboardTeacher, FaCheckCircle, FaHourglassHalf, FaShieldAlt } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function FacultyVerification() {
  const { currentUser, userStatus, logout } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(2);
  const [userData, setUserData] = useState(null);

  // Real-time listener: The exact second admin clicks "Approve", automatically redirect into Faculty Dashboard!
  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        if (data.status === 'approved' || data.status === 'active') {
          navigate('/faculty/dashboard');
        }
      }
    });
    return () => unsub();
  }, [currentUser, navigate]);

  useEffect(() => {
    if (userStatus === 'approved' || userStatus === 'active') {
      navigate('/faculty/dashboard');
    }
  }, [userStatus, navigate]);

  const steps = [
    {
      id: 1,
      title: 'Registration Submitted',
      description: 'Your faculty profile and institutional credentials have been received.',
      icon: FaCheckCircle,
      status: 'complete'
    },
    {
      id: 2,
      title: 'Administration Verification',
      description: 'The college administration is verifying your faculty employee records.',
      icon: FaHourglassHalf,
      status: 'current'
    },
    {
      id: 3,
      title: 'Dashboard Access Granted',
      description: 'Unlock department management, student networking, and event publishing.',
      icon: FaShieldAlt,
      status: 'pending'
    }
  ];

  return (
    <div className="min-h-screen bg-surface dark:bg-gray-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glowing effects */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl opacity-50 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="max-w-xl w-full"
      >
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 md:p-10 border border-gray-200/50 dark:border-gray-800/50 shadow-2xl relative z-10">
          
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
              className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-600 via-indigo-600 to-[#086490] rounded-2xl flex items-center justify-center shadow-lg shadow-purple-600/30 mb-5"
            >
              <FaChalkboardTeacher className="text-white text-3xl" />
            </motion.div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-text dark:text-white mb-2">Faculty Verification in Progress</h1>
            <p className="text-sm text-text-muted dark:text-gray-400">
              Welcome, <span className="font-semibold text-purple-600 dark:text-purple-400">{currentUser?.email}</span>. We are currently verifying your appointment with institutional records.
            </p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-800" />
            
            <div className="space-y-7 relative">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = step.id <= activeStep;
                const isCurrent = step.status === 'current';

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (index * 0.2) }}
                    className="flex gap-5 relative"
                  >
                    <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors duration-500 ${
                      isActive 
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' 
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                    }`}>
                      <Icon className={isCurrent ? 'animate-pulse' : ''} />
                      {isActive && step.id !== activeStep && (
                         <motion.div 
                          layoutId="pulse-faculty"
                          className="absolute inset-0 rounded-full border-2 border-purple-600"
                          animate={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                         />
                      )}
                    </div>
                    
                    <div className="pt-1.5">
                      <h3 className={`font-semibold text-base ${isActive ? 'text-text dark:text-white' : 'text-gray-400'}`}>
                        {step.title}
                      </h3>
                      <p className="text-xs text-text-muted dark:text-gray-500 mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {userData && (
            <div className="my-6 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700 text-left text-xs space-y-2">
              <p className="font-bold text-gray-400 uppercase tracking-wider text-[11px] mb-1">Your Submitted Registration</p>
              <div className="flex justify-between py-1 border-b border-gray-200/50 dark:border-gray-700/50">
                <span className="text-gray-500">Name</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{userData.name || 'Faculty Member'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/50 dark:border-gray-700/50">
                <span className="text-gray-500">Designation</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{userData.designation || 'Faculty'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/50 dark:border-gray-700/50">
                <span className="text-gray-500">Department</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{userData.dept || userData.department || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/50 dark:border-gray-700/50">
                <span className="text-gray-500">Faculty ID</span>
                <span className="font-bold text-gray-800 dark:text-gray-200 font-mono">{userData.facultyId || userData.rollNumber || 'N/A'}</span>
              </div>
              {userData.xieEmail && (
                <div className="flex justify-between py-1 border-b border-gray-200/50 dark:border-gray-700/50">
                  <span className="text-gray-500">Official College Email</span>
                  <span className="font-bold text-gray-800 dark:text-gray-200 truncate">{userData.xieEmail}</span>
                </div>
              )}
              {userData.cabinLocation && (
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Cabin / Office Room</span>
                  <span className="font-bold text-gray-800 dark:text-gray-200">{userData.cabinLocation}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 text-center border-t border-gray-100 dark:border-gray-800 pt-6">
            <p className="text-xs text-text-muted dark:text-gray-500 mb-5">
              This usually takes 1-2 business days. We will notify you via official email once approved.
            </p>

            <button
              onClick={() => logout()}
              className="text-purple-600 dark:text-purple-400 font-medium hover:underline transition-colors text-sm"
            >
              Sign out for now
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
