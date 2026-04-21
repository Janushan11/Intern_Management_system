import {
  createInitialBuilderSettings,
  createInitialCVData,
  mergeWithInitialBuilderSettings,
  mergeWithInitialCVData,
} from "./cvBuilderConfig";

const AUTOSAVE_KEY = "rr_cv_builder_autosave_v2";
const DRAFTS_KEY = "rr_cv_builder_named_drafts_v2";

const safeParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const sanitizeFilename = (value, fallback = "Resume") => {
  const clean = (value || "")
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean || fallback;
};

export const buildDraftPayload = (formData, settings, meta = {}) => ({
  version: 2,
  savedAt: new Date().toISOString(),
  formData: mergeWithInitialCVData(formData),
  settings: mergeWithInitialBuilderSettings(settings),
  meta,
});

export const loadAutosavedDraft = () => {
  if (typeof window === "undefined") return null;
  const parsed = safeParse(window.localStorage.getItem(AUTOSAVE_KEY), null);
  return validateImportedDraft(parsed) ? parsed : null;
};

export const saveAutosavedDraft = (payload) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
};

export const clearAutosavedDraft = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTOSAVE_KEY);
};

export const listNamedDrafts = () => {
  if (typeof window === "undefined") return [];
  const parsed = safeParse(window.localStorage.getItem(DRAFTS_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
};

const persistNamedDrafts = (drafts) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
};

export const saveNamedDraft = (name, payload) => {
  const drafts = listNamedDrafts();
  const draftName = (name || "").trim() || "Untitled CV";
  const draftId = payload.meta?.draftId || `draft_${Date.now()}`;
  const existingIndex = drafts.findIndex((draft) => draft.id === payload.meta?.draftId);
  const record = {
    id: draftId,
    name: draftName,
    savedAt: new Date().toISOString(),
    payload: buildDraftPayload(payload.formData, payload.settings, {
      ...payload.meta,
      draftId,
      name: draftName,
    }),
  };

  if (existingIndex >= 0) {
    drafts[existingIndex] = record;
  } else {
    drafts.unshift(record);
  }

  persistNamedDrafts(drafts);
  return record;
};

export const renameNamedDraft = (draftId, nextName) => {
  const drafts = listNamedDrafts().map((draft) =>
    draft.id === draftId
      ? {
          ...draft,
          name: (nextName || "").trim() || draft.name,
          payload: {
            ...draft.payload,
            meta: {
              ...(draft.payload?.meta || {}),
              name: (nextName || "").trim() || draft.name,
              draftId,
            },
          },
        }
      : draft
  );
  persistNamedDrafts(drafts);
  return drafts;
};

export const deleteNamedDraft = (draftId) => {
  const drafts = listNamedDrafts().filter((draft) => draft.id !== draftId);
  persistNamedDrafts(drafts);
  return drafts;
};

export const loadNamedDraft = (draftId) => {
  const draft = listNamedDrafts().find((item) => item.id === draftId);
  return draft?.payload || null;
};

export const validateImportedDraft = (data) => {
  if (!data || typeof data !== "object") return false;
  if (!data.formData || !data.settings) return false;
  const baseForm = createInitialCVData();
  const baseSettings = createInitialBuilderSettings();
  return (
    typeof data.formData === "object" &&
    typeof data.settings === "object" &&
    typeof data.formData.personal === "object" &&
    typeof data.formData.skills === "object" &&
    Object.keys(baseForm).every((key) => key in data.formData) &&
    Object.keys(baseSettings).every((key) => key in mergeWithInitialBuilderSettings(data.settings))
  );
};

export const normalizeImportedDraft = (data) => ({
  formData: mergeWithInitialCVData(data?.formData || {}),
  settings: mergeWithInitialBuilderSettings(data?.settings || {}),
  meta: data?.meta || {},
});

const triggerDownload = (filename, blob, mimeType) => {
  const url = URL.createObjectURL(new Blob([blob], { type: mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadJsonBackup = (filename, payload) => {
  triggerDownload(`${sanitizeFilename(filename)}.json`, JSON.stringify(payload, null, 2), "application/json");
};

export const downloadTextSummary = (filename, text) => {
  triggerDownload(`${sanitizeFilename(filename)}.txt`, text, "text/plain;charset=utf-8");
};
