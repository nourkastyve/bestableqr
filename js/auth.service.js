// ============================================================
// auth.service.js — Service d'authentification
// Gère : connexion, inscription, déconnexion, reset password,
//        observation de l'état auth, redirection selon rôle
// ============================================================

import { auth, db } from "./firebase.config.js";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ─── Messages d'erreur Firebase lisibles ─────────────────────
const ERROR_MESSAGES = {
  "auth/user-not-found":     "Aucun compte associé à cet email.",
  "auth/wrong-password":     "Mot de passe incorrect.",
  "auth/invalid-email":      "Adresse email invalide.",
  "auth/email-already-in-use": "Cet email est déjà utilisé.",
  "auth/weak-password":      "Le mot de passe doit comporter au moins 6 caractères.",
  "auth/too-many-requests":  "Trop de tentatives. Réessayez dans quelques instants.",
  "auth/invalid-credential": "Identifiants incorrects.",
};

export function getErrorMessage(code) {
  return ERROR_MESSAGES[code] || "Une erreur inattendue s'est produite.";
}

// ─── Connexion ────────────────────────────────────────────────
export async function login(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ─── Inscription ──────────────────────────────────────────────
export async function register(name, email, password, role) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid  = cred.user.uid;

  // Créer le profil utilisateur dans Firestore
  await setDoc(doc(db, "users", uid), {
    name,
    email,
    role,
    createdAt: new Date().toISOString()
  });

  // Si restaurateur : initialiser une fiche restaurant vide
  if (role === "restaurateur") {
    await setDoc(doc(db, "restaurants", uid), {
      name:        "",
      address:     "",
      city:        "",
      description: "",
      imageUrl:    "",
      ownerId:     uid,
      likes:       0,
      likedUsers:  [],
      menu:        [],
      createdAt:   new Date().toISOString()
    });
  }

  return { user: cred.user, role };
}

// ─── Déconnexion ──────────────────────────────────────────────
export async function logout() {
  await signOut(auth);
}

// ─── Réinitialisation du mot de passe ────────────────────────
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

// ─── Récupérer le profil utilisateur ─────────────────────────
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}

// ─── Observer l'état de connexion ────────────────────────────
// callback(user | null)
export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

// ─── Utilisateur courant (synchrone) ─────────────────────────
export function getCurrentUser() {
  return auth.currentUser;
}

// ─── Guard : redirige vers auth.html si non connecté ─────────
export function requireAuth(redirectUrl = "auth.html") {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (!user) {
        window.location.href = redirectUrl;
      } else {
        resolve(user);
      }
    });
  });
}

// ─── Guard : redirige si déjà connecté ───────────────────────
export function redirectIfAuthenticated(redirectUrl = "dashboard.html") {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (user) {
        window.location.href = redirectUrl;
      } else {
        resolve(null);
      }
    });
  });
}
