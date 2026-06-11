import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { FaGraduationCap } from 'react-icons/fa';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';

const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Alumni', href: '#alumni' },
    { label: 'Map', href: '#map' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#footer' },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const { currentUser, userRole, logout } = useAuth();

    return (
        <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-100 dark:border-gray-800 shadow-sm">
            <div className="w-full px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <a href="#home" className="flex items-center gap-3 group">
                        <div className="w-11 h-11 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:-translate-y-0.5 overflow-hidden border border-gray-100 dark:border-gray-700">
                            <img src="/logo.jpeg" alt="University Logo" className="w-full h-full object-contain p-1" />
                        </div>
                        <div className="flex flex-col justify-center">
                            <span className="text-xl font-extrabold text-primary dark:text-white tracking-tight leading-none mb-[3px]">
                                AlumniConneXIE
                            </span>
                            <span className="text-[11px] text-primary/70 dark:text-blue-400/80 font-bold tracking-[0.2em] uppercase leading-none">
                                University Portal
                            </span>
                        </div>
                    </a>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 hover:bg-primary/5 dark:hover:bg-blue-500/10 transition-all duration-200"
                            >
                                {link.label}
                            </a>
                        ))}
                        <div className="ml-2">
                            <ThemeToggle />
                        </div>
                        {currentUser ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    to={
                                        userRole === 'student' ? '/student/dashboard' :
                                        userRole === 'faculty' ? '/faculty/dashboard' :
                                        userRole === 'alumni' ? '/alumni/portal' :
                                        userRole === 'admin' ? '/admin/dashboard' : '/'
                                    }
                                    className="ml-3 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#086490] to-cyan-500 hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-300"
                                >
                                    Dashboard
                                </Link>
                                <button
                                    onClick={logout}
                                    className="ml-2 px-4 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors border border-red-200 dark:border-red-500/20"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="ml-3 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-primary-light hover:shadow-lg hover:shadow-primary/25 transition-all duration-300"
                            >
                                Login
                            </Link>
                        )}
                    </div>

                    {/* Mobile Hamburger */}
                    <div className="md:hidden flex items-center gap-2">
                        <ThemeToggle />
                        <button
                            onClick={() => setOpen(!open)}
                            className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                            {open ? <FiX size={22} /> : <FiMenu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <div
                className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}
            >
                <div className="px-4 py-3 space-y-1 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 hover:bg-primary/5 dark:hover:bg-blue-500/10 transition-all"
                        >
                            {link.label}
                        </a>
                    ))}
                    {currentUser ? (
                        <div className="space-y-2 mt-2">
                            <Link
                                to={
                                    userRole === 'student' ? '/student/dashboard' :
                                    userRole === 'faculty' ? '/faculty/dashboard' :
                                    userRole === 'alumni' ? '/alumni/portal' :
                                    userRole === 'admin' ? '/admin/dashboard' : '/'
                                }
                                onClick={() => setOpen(false)}
                                className="block text-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#086490] to-cyan-500"
                            >
                                Dashboard
                            </Link>
                            <button
                                onClick={() => { logout(); setOpen(false); }}
                                className="w-full text-center px-5 py-2.5 rounded-xl text-sm font-semibold text-red-500 border border-red-200 dark:border-red-500/20 hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            onClick={() => setOpen(false)}
                            className="block text-center mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary to-primary-light"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
