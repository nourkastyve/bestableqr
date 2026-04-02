// ============================================================
// menu.service.js — Service de gestion du menu (plats + likes)
// Gère : ajout, modification, suppression de plats,
//        likes sur les plats, catégories
// ============================================================

import { db } from "./firebase.config.js";
import {
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ─── Sauvegarder l'intégralité du menu ───────────────────────
export async function saveMenu(restaurantId, menuItems) {
  await updateDoc(doc(db, "restaurants", restaurantId), { menu: menuItems });
}

// ─── Ajouter un plat ─────────────────────────────────────────
export function addDish(menuItems, dish) {
  const newDish = {
    name:        dish.name.trim(),
    category:    dish.category?.trim() || "Plats",
    description: dish.description?.trim() || "",
    price:       parseFloat(dish.price) || 0,
    imageUrl:    dish.imageUrl || null,
    likes:       0
  };
  return [...menuItems, newDish];
}

// ─── Modifier un plat (par index) ────────────────────────────
export function updateDish(menuItems, index, updatedDish) {
  const updated = [...menuItems];
  updated[index] = {
    ...updated[index],
    name:        updatedDish.name.trim(),
    category:    updatedDish.category?.trim() || "Plats",
    description: updatedDish.description?.trim() || "",
    price:       parseFloat(updatedDish.price) || 0,
    imageUrl:    updatedDish.imageUrl || updated[index].imageUrl || null
  };
  return updated;
}

// ─── Supprimer un plat (par index) ───────────────────────────
export function removeDish(menuItems, index) {
  return menuItems.filter((_, i) => i !== index);
}

// ─── Valider un plat avant sauvegarde ────────────────────────
export function validateDish(dish) {
  const errors = [];
  if (!dish.name?.trim())        errors.push("Le nom du plat est obligatoire.");
  if (!dish.price || dish.price <= 0) errors.push("Le prix doit être supérieur à 0.");
  return errors;
}

// ─── Extraire les catégories uniques du menu ─────────────────
export function getCategories(menuItems) {
  return [...new Set(menuItems.map(item => item.category || "Plats"))];
}

// ─── Filtrer les plats par catégorie ─────────────────────────
export function filterByCategory(menuItems, category) {
  if (!category || category === "all") return menuItems;
  return menuItems.filter(item => (item.category || "Plats") === category);
}

// ─── Liker un plat (1 like par utilisateur par plat) ─────────
export async function likeDish(restaurantId, menuItems, dishIndex, userId, likedDishes = {}) {
  const dishLikers = likedDishes[dishIndex] || [];

  if (dishLikers.includes(userId)) {
    return { success: false, reason: "already_liked" };
  }

  const updatedMenu = [...menuItems];
  updatedMenu[dishIndex] = {
    ...updatedMenu[dishIndex],
    likes: (updatedMenu[dishIndex].likes || 0) + 1
  };

  const updatedLikedDishes = {
    ...likedDishes,
    [dishIndex]: [...dishLikers, userId]
  };

  await updateDoc(doc(db, "restaurants", restaurantId), {
    menu:        updatedMenu,
    likedDishes: updatedLikedDishes
  });

  return {
    success:     true,
    updatedMenu,
    updatedLikedDishes
  };
}

// ─── Vérifier si l'utilisateur a déjà liké un plat ──────────
export function hasUserLikedDish(likedDishes, dishIndex, userId) {
  return (likedDishes?.[dishIndex] || []).includes(userId);
}

// ─── Statistiques du menu ────────────────────────────────────
export function getMenuStats(menuItems) {
  const categories = getCategories(menuItems);
  const totalLikes = menuItems.reduce((sum, item) => sum + (item.likes || 0), 0);
  const avgPrice   = menuItems.length
    ? Math.round(menuItems.reduce((s, i) => s + (i.price || 0), 0) / menuItems.length)
    : 0;

  return {
    totalDishes:    menuItems.length,
    totalCategories: categories.length,
    totalLikes,
    avgPrice
  };
}
