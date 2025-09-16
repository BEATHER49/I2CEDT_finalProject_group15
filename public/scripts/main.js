// frontend/main.js

import { politePrefix } from "./constants.js";
import { generatePoliteText, loadPrompt } from "./api.js";
import { fetchHistoryData, saveScold, updateScold, deleteScold } from "./storage.js";
import { createHistoryItem, renderHistory, renderFavorites } from "./ui.js";
import { setupPolitenessLevelSelection, setupTextareaCounter } from "./events.js";

document.addEventListener("DOMContentLoaded", () => {
  const scoldForm = document.getElementById("scold-form");
  const originalTextInput = document.getElementById("original-text");
  const generateBtn = document.getElementById("generate-btn");
  const resultArea = document.getElementById("result-area");
  const politeResultSpan = document.getElementById("polite-result");
  const loader = document.getElementById("loader");
  const historyList = document.getElementById("history-list");
  const politenessLevelsContainer = document.getElementById("politeness-levels");
  const levelButtons = document.querySelectorAll(".level-btn");
  const charCounter = document.getElementById("char-counter");
  const favoritesSidebar = document.getElementById("favorites-sidebar");
  const favoritesList = document.getElementById("favorites-list");
  const toggleFavoritesBtn = document.getElementById("toggle-favorites-btn");
  const showFavoritesBtn = document.getElementById("show-favorites-btn");
  const editModal = document.getElementById("edit-modal");
  const editTextarea = document.getElementById("edit-text");
  const saveEditBtn = document.getElementById("save-edit-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  let currentEditingId = null;
  const appState = { isLoading: false, scolds: [], selectedLevel: 1 };

  const setLoading = (isLoading) => {
    appState.isLoading = isLoading;
    generateBtn.disabled = isLoading;
    loader.style.display = isLoading ? "block" : "none";
  };

  setupPolitenessLevelSelection(politenessLevelsContainer, levelButtons, appState);
  setupTextareaCounter(originalTextInput, charCounter);

  // ---------- Fetch history ----------
  const fetchHistory = async () => {
    try {
      const data = await fetchHistoryData();
      appState.scolds = data;
      renderHistory(historyList, appState.scolds);
      renderFavorites(favoritesList, appState.scolds);
    } catch {
      historyList.innerHTML =
        '<p style="text-align:center;color:var(--danger-color);">โหลดประวัติไม่สำเร็จ</p>';
    }
  };

  fetchHistory();

  // ---------- Form submit ----------
  scoldForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = originalTextInput.value.trim();
    if (!text || appState.isLoading) return;
    if (text.length > 200) return alert("พี่ชายใจเย็นนะ หัวร้อนก็หยุดก่อน");

    setLoading(true);
    resultArea.style.display = "none";

    try {
      const politeText = await generatePoliteText(text, appState.selectedLevel);

      await saveScold({
        original_text: text,
        polite_text: politeText,
        level: appState.selectedLevel,
        favorite: false,
      });

      politeResultSpan.textContent = politeText;
      resultArea.style.display = "block";
      fetchHistory();
      originalTextInput.value = "";
      charCounter.textContent = "0 / 200";
      charCounter.style.color = "var(--secondary-color)";
    } catch {
      politeResultSpan.textContent = "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI หรือฐานข้อมูล";
      resultArea.style.display = "block";
    } finally {
      setLoading(false);
    }
  });

  // ---------- Sidebar toggle ----------
  const toggleSidebar = () => {
    favoritesSidebar.classList.toggle("active");
    showFavoritesBtn.classList.toggle("active");
  };
  toggleFavoritesBtn.addEventListener("click", toggleSidebar);
  showFavoritesBtn.addEventListener("click", toggleSidebar);

  // ---------- Edit Modal ----------
  saveEditBtn.addEventListener("click", async () => {
    if (!currentEditingId) return;
    const newPoliteText = editTextarea.value.trim();
    if (!newPoliteText) return;

    const scoldToEdit = appState.scolds.find((s) => s._id === currentEditingId);
    if (!scoldToEdit) return;

    setLoading(true);
    try {
      await updateScold(currentEditingId, {
        original_text: scoldToEdit.original_text,
        polite_text: newPoliteText,
        level: scoldToEdit.level,
        favorite: !!scoldToEdit.favorite,
      });
      fetchHistory();
      editModal.style.display = "none";
      currentEditingId = null;
    } catch {
      alert("เกิดข้อผิดพลาดในการแก้ไข");
    } finally {
      setLoading(false);
    }
  });

  cancelEditBtn.addEventListener("click", () => {
    editModal.style.display = "none";
    currentEditingId = null;
  });

  window.addEventListener("click", (e) => {
    if (e.target === editModal) editModal.style.display = "none";
  });

  // ---------- Favorite toggle (History list) ----------
  historyList.addEventListener("click", async (e) => {
    const item = e.target.closest(".history-item");
    if (!item) return;
    const scoldId = item.dataset.id;
    const scold = appState.scolds.find((s) => s._id === scoldId);
    if (!scold) return;

    // Favorite
    if (e.target.closest(".favorite-btn")) {
      setLoading(true);
      try {
        await updateScold(scoldId, {
          original_text: scold.original_text,
          polite_text: scold.polite_text,
          level: scold.level,
          favorite: !scold.favorite,
        });
        await fetchHistory();
      } catch {
        alert("อัพเดตรายการโปรดไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Edit
    if (e.target.closest(".edit-btn")) {
      currentEditingId = scoldId;
      editTextarea.value = scold.polite_text || "";
      editModal.style.display = "block";
      return;
    }

    // Delete
    if (e.target.closest(".delete-btn")) {
      const ok = confirm("ลบรายการนี้หรือไม่?");
      if (!ok) return;
      setLoading(true);
      try {
        await deleteScold(scoldId);
        await fetchHistory();
      } catch {
        alert("ลบไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
      return;
    }
  });

  // ---------- Favorite toggle (Favorites sidebar) ----------
  favoritesList.addEventListener("click", async (e) => {
    const favBtn = e.target.closest(".favorite-btn");
    if (!favBtn) return;
    const item = e.target.closest(".history-item");
    if (!item) return;
    const scoldId = item.dataset.id;
    const scold = appState.scolds.find((s) => s._id === scoldId);
    if (!scold) return;

    setLoading(true);
    try {
      await updateScold(scoldId, {
        original_text: scold.original_text,
        polite_text: scold.polite_text,
        level: scold.level,
        favorite: !scold.favorite,
      });
      await fetchHistory();
    } catch {
      alert("อัพเดตรายการโปรดไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  });
});