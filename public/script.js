$(function () {
  // Background zoom effect
  let zoom = $(".feature").css("background-size");
  zoom = parseFloat(zoom) / 100;
  let size = zoom * $(".feature").width();

  $(window).on("scroll", function () {
    let fromTop = $(window).scrollTop();
    let newSize = size - fromTop / 3;

    if (newSize > $(".feature").width()) {
      $(".feature").css({
        "-webkit-background-size": newSize,
        "-moz-background-size": newSize,
        "-o-background-size": newSize,
        "background-size": newSize,
        "-webkit-filter": "blur(" + Math.min(fromTop / 100, 8) + "px)",
        opacity: Math.max(0.3, 1 - (fromTop / $("html").height()) * 1.3),
      });
    }
  });
});

$(function () {
  // Fallback overlay for non-Chrome/Safari
  var isChrome =
    /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
  var isSafari =
    /Safari/.test(navigator.userAgent) &&
    /Apple Computer/.test(navigator.vendor);

  if (!(isChrome || isSafari)) {
    $(".feature").append('<div class="opaque"></div>');
    $(window).on("scroll", function () {
      var opacity = $(window).scrollTop() / 5000;
      $(".opaque").css("opacity", Math.min(opacity, 0.5));
    });
  }
});

/* -------- App Logic -------- */
document.addEventListener("DOMContentLoaded", () => {
  const scoldForm = document.getElementById("scold-form");
  const originalTextInput = document.getElementById("original-text");
  const generateBtn = document.getElementById("generate-btn");
  const resultArea = document.getElementById("result-area");
  const politeResultSpan = document.getElementById("polite-result");
  const loader = document.getElementById("loader");
  const historyList = document.getElementById("history-list");
  const politenessLevelsContainer =
    document.getElementById("politeness-levels");
  const levelButtons = document.querySelectorAll(".level-btn");
  const editModal = document.getElementById("edit-modal");
  const editTextarea = document.getElementById("edit-text");
  const saveEditBtn = document.getElementById("save-edit-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  // Favorites sidebar
  const favoritesSidebar = document.getElementById("favorites-sidebar");
  const favoritesList = document.getElementById("favorites-list");
  const toggleFavoritesBtn = document.getElementById("toggle-favorites-btn");
  const showFavoritesBtn = document.getElementById("show-favorites-btn");

  let currentEditingId = null;

  const appState = {
    isLoading: false,
    scolds: [],
    selectedLevel: 1,
  };

  const setLoading = (isLoading) => {
    appState.isLoading = isLoading;
    generateBtn.disabled = isLoading;
    loader.style.display = isLoading ? "block" : "none";
  };

  const charCounter = document.getElementById("char-counter");

  // Character counter for textarea
  originalTextInput.addEventListener("input", () => {
    let text = originalTextInput.value;

    if (text.length > 200) {
      originalTextInput.value = text.substring(0, 200);
      text = originalTextInput.value;
    }

    charCounter.textContent = `${text.length} / 200`;
    charCounter.style.color =
      text.length >= 200 ? "var(--danger-color)" : "var(--secondary-color)";
  });

  // Create history/favorite item element
  const createHistoryItem = (scold, forSidebar = false) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.dataset.id = scold._id;

    // use DB field "favorite"
    const isFavorited = scold.favorite ? "favorited" : "";

    item.innerHTML = `
    <p><strong>ต้นฉบับ:</strong> ${scold.original_text}</p>
    <p><strong>ฉบับสุภาพ:</strong> ${scold.polite_text}</p>
    <div class="actions">
      <button class="favorite-btn ${isFavorited}" title="Favorite">
        <i class="fa-solid fa-heart"></i>
      </button>
      <button class="edit-btn">แก้ไข</button>
      <button class="delete-btn">ลบ</button>
    </div>`;

    // event delegation for each item
    item.addEventListener("click", async (e) => {
      const target = e.target;
      const id = scold._id;

      // --- Favorite toggle ---
      if (target.closest(".favorite-btn")) {
        const favoriteButton = target.closest(".favorite-btn");

        // toggle field
        scold.favorite = !scold.favorite;
        favoriteButton.classList.toggle("favorited", scold.favorite);

        if (forSidebar) {
          // update main history button
          const mainFavorite = historyList.querySelector(
            `.history-item[data-id="${id}"] .favorite-btn`
          );
          if (mainFavorite)
            mainFavorite.classList.toggle("favorited", scold.favorite);

          if (!scold.favorite) item.remove(); // remove from sidebar if unfav
        } else {
          // update sidebar list
          const favInSidebar = favoritesList.querySelector(
            `.history-item[data-id="${id}"]`
          );
          if (scold.favorite) {
            if (!favInSidebar) {
              const favItem = createHistoryItem(scold, true);
              favoritesList.append(favItem);
            }
          } else if (favInSidebar) {
            favInSidebar.remove();
          }
        }

        try {
          await fetch(`/api/data/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              original_text: scold.original_text,
              polite_text: scold.polite_text,
              level: scold.level,
              favorite: scold.favorite, // ✅ use DB field
            }),
          });
        } catch {
          alert("ไม่สามารถบันทึกรายการโปรดได้");
          // rollback on failure
          scold.favorite = !scold.favorite;
          favoriteButton.classList.toggle("favorited", scold.favorite);
        }
        return;
      }

      // --- Delete ---
      if (target.classList.contains("delete-btn")) {
        try {
          await fetch(`/api/data/${id}`, { method: "DELETE" });
          const mainItem = historyList.querySelector(
            `.history-item[data-id="${id}"]`
          );
          const favItem = favoritesList.querySelector(
            `.history-item[data-id="${id}"]`
          );
          if (mainItem) mainItem.remove();
          if (favItem) favItem.remove();
        } catch {
          alert("ไม่สามารถลบรายการได้");
        }
        return;
      }

      // --- Edit ---
      if (target.classList.contains("edit-btn")) {
        currentEditingId = id;
        editTextarea.value = scold.polite_text;
        editModal.style.display = "block";
        return;
      }
    });

    return item;
  };

  // Render history & sidebar
  const renderHistory = () => {
    historyList.innerHTML = "";
    favoritesList.innerHTML = "";

    if (appState.scolds.length === 0) {
      historyList.innerHTML =
        '<p style="text-align:center;color:var(--secondary-color);">ยังไม่มีประวัติการสร้าง</p>';
      return;
    }

    const reversedScolds = appState.scolds.slice().reverse();
    reversedScolds.forEach((scold) => {
      historyList.prepend(createHistoryItem(scold));
      if (scold.is_favorite) {
        favoritesList.append(createHistoryItem(scold, true));
      }
    });
  };

  async function renderFavorites() {
    favoritesList.innerHTML = "";
    try {
      const res = await fetch("/api/data");
      const records = await res.json();

      records
        .filter((item) => item.favorite)
        .forEach((fav) => {
          const favItem = createHistoryItem(fav, true);
          const favBtn = favItem.querySelector(".favorite-btn");
          if (favBtn && fav.favorite) {
            favBtn.classList.add("favorited");
          }

          favoritesList.append(favItem);
        });
    } catch (err) {
      console.error("Failed to load favorites", err);
    }
  }

  // Create scold
  const createScold = async (originalText) => {
    setLoading(true);
    resultArea.style.display = "none";

    try {
      const politePrefix = {
        1: "ทั่วไป",
        2: "ทางการ",
        3: "พิธีการ",
      };

      async function loadPrompt(originalText) {
        const res = await fetch("prompt.txt");
        let template = await res.text();

        // Replace placeholders with actual values
        template = template
          .replace("{{originalText}}", originalText)
          .replace("{{level}}", politePrefix[appState.selectedLevel]);

        return template;
        }

      // Usage
      const prompt = await loadPrompt(originalText);

      const aiRes = await fetch("/openai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const aiData = await aiRes.json();
      const politeText = aiData.data || "เกิดข้อผิดพลาดในการใช้ AI";

      const saveRes = await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          original_text: originalText,
          polite_text: politeText,
          level: appState.selectedLevel,
          is_favorite: false,
        }),
      });

      const saved = await saveRes.json();
      politeResultSpan.textContent = politeText;
      resultArea.style.display = "block";

      fetchHistory();
    } catch (err) {
      console.error(err);
      politeResultSpan.textContent =
        "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI หรือฐานข้อมูล";
      resultArea.style.display = "block";
    } finally {
      setLoading(false);
    }
  };

  // Fetch history
  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/data");
      const data = await res.json();
      appState.scolds = data;
      renderHistory();
      renderFavorites();
    } catch (err) {
      historyList.innerHTML =
        '<p style="text-align:center;color:var(--danger-color);">โหลดประวัติไม่สำเร็จ</p>';
    }
  };

  // Form submit
  scoldForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const text = originalTextInput.value.trim();
    if (text.length > 200) {
      alert("พี่ชายใจเย็นนะ หัวร้อนก็หยุดก่อน");
      return;
    }

    if (text && !appState.isLoading) {
      createScold(text);
      originalTextInput.value = "";
      charCounter.textContent = "0 / 200";
      charCounter.style.color = "var(--secondary-color)";
    }
  });

  // Select politeness level
  politenessLevelsContainer.addEventListener("click", (e) => {
    if (e.target.classList.contains("level-btn")) {
      levelButtons.forEach((btn) => btn.classList.remove("active"));
      e.target.classList.add("active");
      appState.selectedLevel = parseInt(e.target.dataset.level, 10);
    }
  });

  // Save edit
  saveEditBtn.addEventListener("click", () => {
    const newPoliteText = editTextarea.value.trim();
    if (!newPoliteText || !currentEditingId) return;

    const scoldToEdit = appState.scolds.find((s) => s._id === currentEditingId);
    if (!scoldToEdit) return;

    setLoading(true);

    fetch(`/api/data/${currentEditingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        original_text: scoldToEdit.original_text,
        polite_text: newPoliteText,
        level: scoldToEdit.level,
        is_favorite: scoldToEdit.is_favorite,
      }),
    })
      .then((res) => res.json())
      .then(() => {
        fetchHistory();
        editModal.style.display = "none";
        currentEditingId = null;
      })
      .catch(() => alert("เกิดข้อผิดพลาดในการแก้ไข"))
      .finally(() => setLoading(false));
  });

  cancelEditBtn.addEventListener("click", () => {
    editModal.style.display = "none";
    currentEditingId = null;
  });

  window.addEventListener("click", (e) => {
    if (e.target == editModal) editModal.style.display = "none";
  });

  // ---------- Sidebar + button connected ----------
  const toggleSidebar = () => {
    favoritesSidebar.classList.toggle("active");
    showFavoritesBtn.classList.toggle("active");
  };

  toggleFavoritesBtn.addEventListener("click", toggleSidebar);
  showFavoritesBtn.addEventListener("click", toggleSidebar);

  // ---------- Initial fetch ----------
  fetchHistory();
});
