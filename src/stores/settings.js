import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';

const STORAGE_KEY = 'ecobank-settings';

const defaults = {
  apiKey: '',
  userName: '',
  department: '',
  theme: 'light',
  language: 'fr',
  tokensUsed: 0,
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return { ...defaults };
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const initial = load();
  const apiKey = ref(initial.apiKey);
  const userName = ref(initial.userName);
  const department = ref(initial.department);
  const theme = ref(initial.theme);
  const language = ref(initial.language);
  const tokensUsed = ref(initial.tokensUsed);

  const effectiveApiKey = computed(() => apiKey.value || import.meta.env.VITE_ANTHROPIC_API_KEY || '');

  const hasApiKey = computed(() => Boolean(effectiveApiKey.value && effectiveApiKey.value.startsWith('sk-ant-')));

  const hasDepartment = computed(() => Boolean(department.value));

  function applyTheme() {
    const root = document.documentElement;
    if (theme.value === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark';
  }

  function addTokens(n) {
    tokensUsed.value += n;
  }

  function resetTokens() {
    tokensUsed.value = 0;
  }

  function clearAll() {
    apiKey.value = '';
    userName.value = '';
    department.value = '';
    theme.value = 'light';
    language.value = 'fr';
    tokensUsed.value = 0;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('ecobank-chat');
    localStorage.removeItem('ecobank-documents');
  }

  watch([apiKey, userName, department, theme, language, tokensUsed], () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      apiKey: apiKey.value,
      userName: userName.value,
      department: department.value,
      theme: theme.value,
      language: language.value,
      tokensUsed: tokensUsed.value,
    }));
    applyTheme();
  }, { deep: true });

  applyTheme();

  return {
    apiKey,
    userName,
    department,
    theme,
    language,
    tokensUsed,
    effectiveApiKey,
    hasApiKey,
    hasDepartment,
    toggleTheme,
    addTokens,
    resetTokens,
    clearAll,
  };
});
