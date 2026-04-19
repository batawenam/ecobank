<script setup>
import { ref, watch, onMounted } from 'vue';
import SidebarHistory from './components/SidebarHistory.vue';
import ChatWindow from './components/ChatWindow.vue';
import UploadPanel from './components/UploadPanel.vue';
import SettingsModal from './components/SettingsModal.vue';
import DepartmentSelector from './components/DepartmentSelector.vue';
import { useSettingsStore } from './stores/settings.js';
import { useDocumentsStore } from './stores/documents.js';
import { isSupabaseReady } from './lib/supabase.js';

const settings = useSettingsStore();
const documents = useDocumentsStore();

const sidebarOpen = ref(false);
const uploadOpen = ref(false);
const settingsOpen = ref(false);
const showDeptSelector = ref(!settings.hasDepartment);

onMounted(() => {
  if (isSupabaseReady && settings.hasDepartment) {
    documents.fetchAll();
  }
});

watch(() => settings.hasDepartment, (val) => {
  showDeptSelector.value = !val;
  if (val && isSupabaseReady) documents.fetchAll();
});
</script>

<template>
  <div class="h-screen w-screen flex overflow-hidden">
    <div class="hidden md:block h-full">
      <SidebarHistory
        @open-upload="uploadOpen = true"
        @open-settings="settingsOpen = true"
        @close="sidebarOpen = false"
      />
    </div>

    <transition name="drawer">
      <div v-if="sidebarOpen" class="md:hidden fixed inset-0 z-40 flex">
        <div class="flex-shrink-0 h-full">
          <SidebarHistory
            @open-upload="uploadOpen = true; sidebarOpen = false"
            @open-settings="settingsOpen = true; sidebarOpen = false"
            @close="sidebarOpen = false"
          />
        </div>
        <div class="flex-1 bg-black/40" @click="sidebarOpen = false"></div>
      </div>
    </transition>

    <ChatWindow
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
      @open-upload="uploadOpen = true"
      @open-settings="settingsOpen = true"
    />

    <UploadPanel :open="uploadOpen" @close="uploadOpen = false" />
    <SettingsModal :open="settingsOpen" @close="settingsOpen = false" />
    <DepartmentSelector v-if="showDeptSelector" @done="showDeptSelector = false" />
  </div>
</template>

<style>
.drawer-enter-active, .drawer-leave-active { transition: opacity 0.25s; }
.drawer-enter-from, .drawer-leave-to { opacity: 0; }
</style>
