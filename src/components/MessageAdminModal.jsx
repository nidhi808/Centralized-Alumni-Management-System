import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { sendMessageToAdmin } from '../services/adminService';

export default function MessageAdminModal({ isOpen, onClose, role }) {
  const { currentUser } = useAuth();
  const { addToast } = useToast();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await sendMessageToAdmin(
        text,
        currentUser.uid,
        currentUser.displayName || currentUser.email?.split('@')[0],
        currentUser.email,
        role
      );
      addToast('Message sent to Admin successfully!', 'success');
      setText('');
      onClose();
    } catch (error) {
      console.error(error);
      addToast('Failed to send message to Admin.', 'error');
    }
    setSending(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 40 }}
            className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6 w-full max-w-md"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Message Admin</h3>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <FaTimes size={16} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Send an urgent message or support request directly to the administration.
            </p>
            <textarea
              rows={5}
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Describe your issue or request here..."
              className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#086490]/30 resize-none"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSend}
              disabled={!text.trim() || sending}
              className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#086490] text-white font-semibold text-sm disabled:opacity-60 shadow-lg transition-all hover:bg-[#065478]"
            >
              {sending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FaPaperPlane size={14} />}
              {sending ? 'Sending...' : 'Send to Admin'}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
