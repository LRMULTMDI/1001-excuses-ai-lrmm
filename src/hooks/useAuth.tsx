'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
  type User
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<any>;
  signInWithEmail: (email: string, password: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
  signOut: () => Promise<void>;
  updateUserProfile: (displayName: string, photoURL?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUser({
            ...user,
            ...userDoc.data(),
          } as User);
        } else {
           await createUserProfile(user, user.displayName || 'New User');
           const newUserDoc = await getDoc(doc(db, 'users', user.uid));
           setUser({ ...user, ...newUserDoc.data() } as User);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const createUserProfile = async (user: User, displayName: string) => {
      const userRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userRef);

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: displayName,
          photoURL: user.photoURL,
          createdAt: serverTimestamp(),
          favorites: [],
          excuse_history: []
        });
      }
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await updateProfile(user, { displayName });
    await createUserProfile(user, displayName);
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    setUser({ ...user, ...userDoc.data() } as User);
    return userCredential;
  };

  const signInWithEmail = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    await createUserProfile(user, user.displayName || "Google User");
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    setUser({ ...user, ...userDoc.data() } as User);
    return result;
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    router.push('/');
  };
  
  const updateUserProfile = async (displayName: string, photoURL?: string) => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      await updateProfile(currentUser, { displayName, photoURL });
      const userRef = doc(db, 'users', currentUser.uid);
      await setDoc(userRef, { displayName, photoURL }, { merge: true });
      setUser({ ...currentUser, displayName, photoURL } as User);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUpWithEmail, signInWithEmail, signInWithGoogle, signOut, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
