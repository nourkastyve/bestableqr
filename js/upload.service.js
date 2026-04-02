// ============================================================
// upload.service.js — Service d'upload d'images à Firebase Storage
// Gère : upload restaurants, plats, validation fichiers
// ============================================================

import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const storage = getStorage();

// ─── Valider le fichier image ────────────────────────────────
export function validateImageFile(file) {
  const errors = [];
  const maxSize = 5 * 1024 * 1024; // 5 MB
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!file) {
    errors.push("Veuillez sélectionner une image");
  } else if (!allowedTypes.includes(file.type)) {
    errors.push("Format non autorisé (JPEG, PNG ou WebP seulement)");
  } else if (file.size > maxSize) {
    errors.push("L'image dépasse 5 MB");
  }

  return errors;
}

// ─── Upload image restaurant ──────────────────────────────────
export async function uploadRestaurantImage(restaurantId, file) {
  const errors = validateImageFile(file);
  if (errors.length > 0) {
    return { success: false, error: errors[0] };
  }

  try {
    const fileName = `${Date.now()}-${file.name}`;
    const storageRef = ref(storage, `restaurants/${restaurantId}/${fileName}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return { success: true, url: downloadURL };
  } catch (e) {
    console.error("Upload error:", e);
    return { success: false, error: "Erreur lors de l'upload" };
  }
}

// ─── Upload image plat ───────────────────────────────────────
export async function uploadDishImage(restaurantId, dishName, file) {
  const errors = validateImageFile(file);
  if (errors.length > 0) {
    return { success: false, error: errors[0] };
  }

  try {
    const sanitizedDishName = dishName.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    const fileName = `${Date.now()}-${file.name}`;
    const storageRef = ref(storage, `restaurants/${restaurantId}/dishes/${sanitizedDishName}/${fileName}`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    return { success: true, url: downloadURL };
  } catch (e) {
    console.error("Upload error:", e);
    return { success: false, error: "Erreur lors de l'upload" };
  }
}

// ─── Supprimer une image ─────────────────────────────────────
export async function deleteImage(imagePath) {
  try {
    const storageRef = ref(storage, imagePath);
    await deleteObject(storageRef);
    return { success: true };
  } catch (e) {
    console.error("Delete error:", e);
    return { success: false, error: "Erreur lors de la suppression" };
  }
}

// ─── Créer une prévisualisation (DataURL) ────────────────────
export function readImageAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
