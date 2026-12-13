const STORAGE_KEYS = {
  FEEDBACK: 'campusvoice_feedback_v1',
  COURSES: 'campusvoice_courses_v1',
  TEACHERS: 'campusvoice_teachers_v1',
  SETTINGS: 'campusvoice_settings_v1',
};

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export function clearAppStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  });
}

export { STORAGE_KEYS };
