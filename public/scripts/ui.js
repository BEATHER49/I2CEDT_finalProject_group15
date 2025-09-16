// frontend/ui.js

export function createHistoryItem(scold, forSidebar = false) {
  const item = document.createElement("div");
  item.className = "history-item";
  item.dataset.id = scold._id;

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

  return item;
}

export function renderHistory(listElement, scolds) {
  listElement.innerHTML = "";
  if (scolds.length === 0) {
    listElement.innerHTML =
      '<p style="text-align:center;color:var(--secondary-color);">ยังไม่มีประวัติการสร้าง</p>';
    return;
  }

  const reversedScolds = scolds.slice().reverse();
  reversedScolds.forEach((scold) => {
    listElement.prepend(createHistoryItem(scold));
  });
}

export function renderFavorites(listElement, scolds) {
  listElement.innerHTML = "";
  scolds
    .filter((s) => s.favorite)
    .forEach((fav) => {
      const favItem = createHistoryItem(fav, true);
      listElement.append(favItem);
    });
}