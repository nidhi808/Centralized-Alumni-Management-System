import React, { useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const AuthContext = React.createContext();

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userStatus, setUserStatus] = useState(null);
    const [loading, setLoading] = useState(true);

    async function signup(email, password, role, additionalData = {}) {
        const safeRole = ['student', 'alumni', 'faculty'].includes(role) ? role : 'student';
        const initialStatus = safeRole === 'student' ? 'pending_admin_approval' : 'pending';
        const sanitizedAdditional = { ...additionalData };
        delete sanitizedAdditional.role;
        delete sanitizedAdditional.status;
        delete sanitizedAdditional.verified;
        delete sanitizedAdditional.approvedAt;

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Update Auth Profile if name is provided
            if (sanitizedAdditional.name) {
                await updateProfile(user, { displayName: sanitizedAdditional.name });
            }

            // Store user role in Firestore
            await setDoc(doc(db, "users", user.uid), {
                ...sanitizedAdditional,
                email: user.email,
                role: safeRole,
                status: initialStatus,
                createdAt: new Date()
            });
            setUserRole(safeRole);
            setUserStatus(initialStatus);
            return user;
        } catch (err) {
            if (err.code === 'auth/email-already-in-use') {
                try {
                    // Try to sign in with the password provided
                    const cred = await signInWithEmailAndPassword(auth, email, password);
                    const user = cred.user;

                    if (sanitizedAdditional.name) {
                        await updateProfile(user, { displayName: sanitizedAdditional.name }).catch(() => {});
                    }

                    const existingSnap = await getDoc(doc(db, "users", user.uid));
                    if (!existingSnap.exists()) {
                        await setDoc(doc(db, "users", user.uid), {
                            ...sanitizedAdditional,
                            email: user.email,
                            role: safeRole,
                            status: initialStatus,
                            updatedAt: new Date()
                        });
                        setUserRole(safeRole);
                        setUserStatus(initialStatus);
                    } else {
                        const existingData = existingSnap.data();
                        setUserRole(existingData.role);
                        setUserStatus(existingData.status || 'pending');
                    }
                    return user;
                } catch (fallbackErr) {
                    console.warn("Direct signin fallback failed:", fallbackErr.message);
                    throw new Error("This email is already registered in Firebase Auth (likely via Google Login). Please delete it from Firebase Console > Authentication, or use another test email.");
                }
            }
            console.error("Signup failed.", err);
            throw err;
        }
    }

    async function login(email, password) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        try {
            const docRef = doc(db, "users", cred.user.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                setUserRole(data.role);
                setUserStatus(data.status || 'approved');
            } else {
                setUserRole(null);
                setUserStatus(null);
            }
            setCurrentUser(cred.user);
        } catch (err) {
            console.error("Failed to fetch user role during login.", err);
        }
        return cred;
    }

    function logout() {
        return signOut(auth);
    }

    async function loginWithGoogle(role) {
        const provider = new GoogleAuthProvider();
        const safeRole = ['student', 'alumni', 'faculty'].includes(role) ? role : 'student';
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Check if user document exists
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                // Determine initial status based on role
                const initialStatus = safeRole === 'student' ? 'pending_admin_approval' : 'pending';

                // Create new user document
                await setDoc(docRef, {
                    email: user.email,
                    role: safeRole,
                    status: initialStatus,
                    createdAt: new Date(),
                    displayName: user.displayName || '',
                    photoURL: user.photoURL || ''
                });
                setUserRole(safeRole);
                setUserStatus(initialStatus);
            } else {
                const data = docSnap.data();
                setUserRole(data.role);
                setUserStatus(data.status || 'pending');
            }
            setCurrentUser(user);
            return result;
        } catch (err) {
            console.error("Google sign-in failed", err);
            throw err;
        }
    }

    async function loginWithLinkedIn(role) {
        const provider = new OAuthProvider('oidc.linkedin');
        const safeRole = ['student', 'alumni', 'faculty'].includes(role) ? role : 'student';
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);

            if (!docSnap.exists()) {
                const initialStatus = safeRole === 'student' ? 'pending_admin_approval' : 'pending';

                await setDoc(docRef, {
                    email: user.email,
                    role: safeRole,
                    status: initialStatus,
                    createdAt: new Date(),
                    displayName: user.displayName || '',
                    photoURL: user.photoURL || ''
                });
                setUserRole(safeRole);
                setUserStatus(initialStatus);
            } else {
                const data = docSnap.data();
                setUserRole(data.role);
                setUserStatus(data.status || 'pending');
            }
            setCurrentUser(user);
            return result;
        } catch (err) {
            console.error("LinkedIn sign-in failed", err);
            throw err;
        }
    }

    function resetPassword(email) {
        // Implement reset password if needed
        return Promise.resolve();
    }

    async function updateDisplayName(newName) {
        if (!auth.currentUser) return;
        try {
            await updateProfile(auth.currentUser, { displayName: newName });
            setCurrentUser({ ...auth.currentUser, displayName: newName });
        } catch (err) {
            console.error("Failed to update display name", err);
            throw err;
        }
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Fetch user role from Firestore
                try {
                    const docRef = doc(db, "users", user.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setUserRole(data.role);
                        setUserStatus(data.status || 'approved');
                    } else {
                        setUserRole(null);
                        setUserStatus(null);
                    }
                } catch (err) {
                    console.error("Failed to fetch user role from Firestore. Check your Firestore Security Rules.", err);
                    setUserRole(null);
                    setUserStatus(null);
                }
                setCurrentUser(user);
            } else {
                setCurrentUser(null);
                setUserRole(null);
                setUserStatus(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userRole,
        userStatus,
        loading,
        signup,
        login,
        logout,
        resetPassword,
        updateDisplayName,
        loginWithGoogle,
        loginWithLinkedIn,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
