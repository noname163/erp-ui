<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import UiButton from '@/components/ui/UiButton.vue'
import { AppRoute, type RoleCode } from '@/types'
import { useI18n } from '@/i18n'
import { translateRole } from '@/i18n/role'
import { findCurrentNavItem } from './navigation'
import LocaleSwitcher from './LocaleSwitcher.vue'
defineProps<{ menuOpen: boolean }>()
const emit = defineEmits<{ toggleMenu: [] }>()
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()
const initials = computed(() => (auth.user?.fullName || auth.user?.email || 'U').trim().slice(0, 2).toUpperCase())
const current = computed(() => findCurrentNavItem(route.path))
function logout() { auth.logout(); router.replace(AppRoute.LOGIN) }
function selectRole(event: Event) {
  const role = (event.target as HTMLSelectElement).value as RoleCode
  if (!auth.availableRoles.includes(role)) return
  auth.setRole(role)
  router.push(role === 'HUMAN_RESOURCES' ? AppRoute.HR_OVERVIEW : role === 'EMPLOYEE' ? AppRoute.LOG_WORK_LIST : AppRoute.DASHBOARD)
}
</script>
<template>
  <header class="tt-hr-header">
    <div class="tt-hr-heading">
      <button type="button" class="tt-hr-menu-toggle" :aria-expanded="menuOpen" aria-controls="hr-sidebar" :aria-label="locale === 'vi' ? 'Mở menu' : 'Open menu'" @click="emit('toggleMenu')">
        <span class="material-symbols-outlined" aria-hidden="true">menu</span>
      </button>
      <span class="tt-hr-breadcrumb">{{ locale === 'vi' ? 'Trang chủ' : 'Home' }} / {{ current ? t(current.labelKey) : t('common.appName') }}</span>
    </div>
    <div class="tt-hr-account">
      <LocaleSwitcher />
      <label v-if="auth.availableRoles.length > 1" class="tt-hr-role">
        <span class="sr-only">{{ t('common.role.label') }}</span>
        <select :value="auth.activeRole" @change="selectRole"><option v-for="role in auth.availableRoles" :key="role" :value="role">{{ translateRole(t, role) }}</option></select>
      </label>
      <span v-else class="tt-hr-role-pill">{{ translateRole(t, auth.activeRole) }}</span>
      <div class="tt-hr-avatar" :title="auth.user?.email || ''">{{ initials }}</div>
      <UiButton variant="outline" @click="logout">{{ t('common.action.logout') }}</UiButton>
    </div>
  </header>
</template>