// ============================================================
// restaurant.service.js — Service de gestion des restaurants
// Gère : lecture, écriture, recherche, classement, likes resto
// ============================================================

import { db } from "./firebase.config.js";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  getDocs,
  increment,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ─── Récupérer un restaurant par son ID ──────────────────────
export async function getRestaurant(restaurantId) {
  const snap = await getDoc(doc(db, "restaurants", restaurantId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

// ─── Créer / mettre à jour la fiche restaurant ───────────────
export async function saveRestaurant(restaurantId, data) {
  const ref = doc(db, "restaurants", restaurantId);
  await setDoc(ref, data, { merge: true });
}

// ─── Mettre à jour des champs spécifiques ────────────────────
export async function updateRestaurantFields(restaurantId, fields) {
  await updateDoc(doc(db, "restaurants", restaurantId), fields);
}

// ─── Charger tous les restaurants (triés par likes desc) ─────
export async function getAllRestaurants() {
  const q    = query(collection(db, "restaurants"), orderBy("likes", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─── Recherche côté client ────────────────────────────────────
// Filtre sur : nom, adresse, ville, et optionnellement les plats du menu
export function filterRestaurants(restaurants, { search = "", dish = "" } = {}) {
  let result = restaurants;

  if (search.trim()) {
    const s = search.toLowerCase();
    result = result.filter(r =>
      (r.name    || "").toLowerCase().includes(s) ||
      (r.address || "").toLowerCase().includes(s) ||
      (r.city    || "").toLowerCase().includes(s)
    );
  }

  if (dish.trim()) {
    const d = dish.toLowerCase();
    result = result.filter(r =>
      (r.menu || []).some(item =>
        (item.name        || "").toLowerCase().includes(d) ||
        (item.description || "").toLowerCase().includes(d) ||
        (item.category    || "").toLowerCase().includes(d)
      )
    );
  }

  return result;
}

// ─── Liker un restaurant (1 like par utilisateur) ─────────────
export async function likeRestaurant(restaurantId, userId, currentData) {
  const likedUsers = currentData.likedUsers || [];
  if (likedUsers.includes(userId)) {
    return { success: false, reason: "already_liked" };
  }

  await updateDoc(doc(db, "restaurants", restaurantId), {
    likes:      increment(1),
    likedUsers: arrayUnion(userId)
  });

  return { success: true };
}

// ─── Vérifier si l'utilisateur a déjà liké ───────────────────
export function hasUserLikedRestaurant(restaurantData, userId) {
  return (restaurantData.likedUsers || []).includes(userId);
}
