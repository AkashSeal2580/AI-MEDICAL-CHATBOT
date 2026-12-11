
const STORAGE_PREFIX = "medai_history_";
const GUEST_KEY = `${STORAGE_PREFIX}guest`;
const MAX_HISTORY = 100;

function getStorageKey() {
  try {
    const user = JSON.parse(localStorage.getItem("medai_user") || "null");
    const email = user?.email?.trim()?.toLowerCase();

    return email
      ? `${STORAGE_PREFIX}${email}`
      : GUEST_KEY;
  } catch {
    return GUEST_KEY;
  }
}

function read() {
  try {
    const data = JSON.parse(
      localStorage.getItem(getStorageKey()) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save(records) {
  try {
    localStorage.setItem(
      getStorageKey(),
      JSON.stringify(records)
    );

    window.dispatchEvent(
      new CustomEvent("medai-history-updated")
    );

    return true;
  } catch (error) {
    console.error("Unable to save consultation history:", error);
    return false;
  }
}

// Get all consultation history
export function getHistory() {
  return read()
    .filter(item => item && item.id != null)
    .sort((a, b) => Number(b.id) - Number(a.id))
    .map(item => ({
      ...item,
      timestamp: Number(item.id),
      date: new Date(Number(item.id)).toLocaleString()
    }));
}

// Add new consultation history
export function addHistory(
  type,
  title,
  status = "Completed"
) {
  const records = read();

  const row = {
    id: Date.now() + Math.random(),
    type,
    title: String(title || "Consultation").slice(0, 60),
    status,
    timestamp: Date.now()
  };

  const updated = [row, ...records].slice(0, MAX_HISTORY);

  const success = save(updated);

  if (success) {
    window.dispatchEvent(
      new CustomEvent("medai-notify", {
        detail: `${type}: ${status}`
      })
    );
  }

  return success ? row : null;
}

// Delete one consultation
export function deleteHistory(id) {
  const records = read();

  const updated = records.filter(
    item => String(item.id) !== String(id)
  );

  if (updated.length === records.length) {
    return false;
  }

  return save(updated);
}

// Delete all consultation history
export function clearHistory() {
  return save([]);
}

// Filter history by date
export function filterHistory(startDate, endDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return getHistory().filter(item => {
    const date = new Date(item.timestamp);
    return date >= start && date <= end;
  });
}
