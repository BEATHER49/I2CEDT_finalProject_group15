// frontend/events.js

export function setupPolitenessLevelSelection(container, levelButtons, appState) {
  container.addEventListener("click", (e) => {
    if (e.target.classList.contains("level-btn")) {
      levelButtons.forEach((btn) => btn.classList.remove("active"));
      e.target.classList.add("active");
      appState.selectedLevel = parseInt(e.target.dataset.level, 10);
    }
  });
}

export function setupTextareaCounter(textarea, counter) {
  textarea.addEventListener("input", () => {
    let text = textarea.value;
    if (text.length > 200) textarea.value = text.substring(0, 200);
    counter.textContent = `${textarea.value.length} / 200`;
    counter.style.color =
      textarea.value.length >= 200 ? "var(--danger-color)" : "var(--secondary-color)";
  });
}