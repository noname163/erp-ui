<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
const open = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })
function onKey(e: KeyboardEvent) { if (e.key === 'Escape') open.value = false }
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>
<template>
  <div class="tt-hr-shell">
    <AppSidebar :open="open" @navigate="open = false" />
    <button v-if="open" type="button" class="tt-hr-backdrop" aria-label="Close navigation" @click="open = false" />
    <div class="tt-hr-frame">
      <AppHeader :menu-open="open" @toggle-menu="open = !open" />
      <main class="tt-hr-main"><div class="tt-hr-eyebrow mb-2">TUẤN TRÂM / ERP HR</div><slot /></main>
    </div>
  </div>
</template>