import { auth } from '../firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

function accountAuth() {
  if (!auth) throw Object.assign(new Error('Firebase is unavailable'), { code: 'auth/not-configured' });
  return auth;
}

export const loginUser = (email, password) =>
  signInWithEmailAndPassword(accountAuth(), email, password);

export const registerUser = (email, password) =>
  createUserWithEmailAndPassword(accountAuth(), email, password);

export const resetPassword = (email) =>
  sendPasswordResetEmail(accountAuth(), email);

export const logoutUser   = () => signOut(auth);

export const onAuthChange = (callback) => auth ? onAuthStateChanged(auth, callback) : undefined;
