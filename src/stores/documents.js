import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { extractPdfText, truncateForContext, sanitizeForPostgres } from '../utils/procedureParser.js';
import { supabase, isSupabaseReady } from '../lib/supabase.js';
import { useSettingsStore } from './settings.js';

export const useDocumentsStore = defineStore('documents', () => {
  const documents = ref([]);
  const uploading = ref(false);
  const uploadProgress = ref(0);
  const uploadError = ref(null);
  const loading = ref(false);
  const loadError = ref(null);
  const initialized = ref(false);

  const activeDocuments = computed(() => {
    const settings = useSettingsStore();
    const dept = settings.department;
    return documents.value.filter(d => {
      if (!d.active) return false;
      if (d.is_public) return true;
      if (!dept) return true;
      return d.department === dept;
    });
  });

  const totalBytes = computed(() =>
    documents.value.reduce((sum, d) => sum + (d.size_bytes || 0), 0)
  );

  function applyActiveByDefault(doc) {
    return { ...doc, active: true };
  }

  async function fetchAll() {
    if (!isSupabaseReady) {
      loadError.value = "Supabase non configuré.";
      return;
    }
    loading.value = true;
    loadError.value = null;
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('id, name, content, department, is_public, uploaded_by, uploaded_by_department, size_bytes, file_path, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      documents.value = (data || []).map(applyActiveByDefault);
      initialized.value = true;
    } catch (err) {
      loadError.value = err.message || 'Erreur lors du chargement des documents.';
    } finally {
      loading.value = false;
    }
  }

  async function addPdf(file, { isPublic = false } = {}) {
    if (!isSupabaseReady) throw new Error('Supabase non configuré.');
    const settings = useSettingsStore();
    if (!settings.department) throw new Error("Sélectionnez d'abord votre département.");

    uploading.value = true;
    uploadProgress.value = 0;
    uploadError.value = null;
    try {
      uploadProgress.value = 0.05;
      const text = await extractPdfText(file, p => (uploadProgress.value = 0.05 + p * 0.55));
      const truncated = truncateForContext(text);

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_');
      const filePath = `${settings.department}/${Date.now()}_${safeName}`;

      uploadProgress.value = 0.65;
      const { error: uploadErr } = await supabase.storage
        .from('procedures')
        .upload(filePath, file, { contentType: 'application/pdf', upsert: false });
      if (uploadErr) throw uploadErr;

      uploadProgress.value = 0.85;
      const { data, error: insertErr } = await supabase
        .from('documents')
        .insert({
          name: sanitizeForPostgres(file.name),
          content: truncated,
          department: settings.department,
          is_public: isPublic,
          uploaded_by: sanitizeForPostgres(settings.userName || 'Anonyme'),
          uploaded_by_department: settings.department,
          size_bytes: file.size,
          file_path: filePath,
        })
        .select()
        .single();
      if (insertErr) throw insertErr;

      documents.value.unshift(applyActiveByDefault(data));
      uploadProgress.value = 1;
      return data;
    } catch (err) {
      uploadError.value = err?.message || 'Erreur lors de la lecture du PDF';
      throw err;
    } finally {
      uploading.value = false;
    }
  }

  async function removeDocument(id) {
    if (!isSupabaseReady) return;
    const doc = documents.value.find(d => d.id === id);
    if (!doc) return;
    try {
      if (doc.file_path) {
        await supabase.storage.from('procedures').remove([doc.file_path]);
      }
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) throw error;
      const idx = documents.value.findIndex(d => d.id === id);
      if (idx !== -1) documents.value.splice(idx, 1);
    } catch (err) {
      loadError.value = err?.message || 'Suppression impossible.';
      throw err;
    }
  }

  function toggleActive(id) {
    const doc = documents.value.find(d => d.id === id);
    if (doc) doc.active = !doc.active;
  }

  async function togglePublic(id) {
    const doc = documents.value.find(d => d.id === id);
    if (!doc || !isSupabaseReady) return;
    const newVal = !doc.is_public;
    const { error } = await supabase.from('documents').update({ is_public: newVal }).eq('id', id);
    if (error) {
      loadError.value = error.message;
      return;
    }
    doc.is_public = newVal;
  }

  return {
    documents,
    activeDocuments,
    totalBytes,
    uploading,
    uploadProgress,
    uploadError,
    loading,
    loadError,
    initialized,
    fetchAll,
    addPdf,
    removeDocument,
    toggleActive,
    togglePublic,
  };
});
