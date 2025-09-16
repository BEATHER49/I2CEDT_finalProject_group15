// backend/storage.js

export async function fetchHistoryData() {
  const res = await fetch("/api/data");
  return await res.json();
}

export async function saveScold(scold) {
  const res = await fetch("/api/data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(scold),
  });
  return await res.json();
}

export async function updateScold(scoldId, updatedData) {
  const res = await fetch(`/api/data/${scoldId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData),
  });
  return await res.json();
}

export async function deleteScold(scoldId) {
  await fetch(`/api/data/${scoldId}`, { method: "DELETE" });
}