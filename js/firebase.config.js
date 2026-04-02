// ============================================================
// firebase.config.js — Configuration Firebase centralisée
// ⚠️  Remplacez TOUTES les valeurs ci-dessous par celles de
//     votre projet Firebase (Console → Paramètres → Généralités)
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCZqBv0j7zKtVVG0KBQvXoftH7b4JmJvDk",

    authDomain: "menuresto-78901.firebaseapp.com",

    projectId: "menuresto-78901",

    storageBucket: "menuresto-78901.firebasestorage.app",

    messagingSenderId: "352079725153",

    appId: "1:352079725153:web:d813674bcce8306b25a020",

    measurementId: "G-MSGV67XB28"
};

const app = initializeApp(firebaseConfig);

export const db      = getFirestore(app);
export const auth    = getAuth(app);
export const storage = getStorage(app);
