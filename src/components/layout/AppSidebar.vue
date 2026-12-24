<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { useAuthStore } from '@/stores/auth'
import { appNavItems, canSeeNavItem, isNavItemActive } from './navigation'
import { AppRoute } from '@/types'
import logo from '@/assets/tuan-tram.png'
defineProps<{ open: boolean }>()
const emit = defineEmits<{ navigate: [] }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { t, locale } = useI18n()
const groups = [
  { labels: ['Tổng quan', 'Overview', '總覽'], paths: [AppRoute.DASHBOARD, AppRoute.HR_OVERVIEW] },
  { labels: ['Tổ chức', 'Organization', '組織'], paths: [AppRoute.COMPANIES, AppRoute.DEPARTMENTS, AppRoute.EMPLOYEES] },
  { labels: ['Thời gian làm việc', 'Working time', '工時'], paths: [AppRoute.CALENDARS, AppRoute.LOG_WORK_LIST, AppRoute.BULK_LOG_WORK] },
  { labels: ['Tiền lương', 'Payroll', '薪資'], paths: [AppRoute.PAYROLL_POLICIES, AppRoute.PAYROLL_COMPONENTS, AppRoute.PAYROLL_TEMPLATES, AppRoute.PAYROLL_RUNS, AppRoute.PAYROLL_RESULTS, AppRoute.SALARY_SLIP_LIST] },
]
const visibleGroups = computed(() => groups.map(group => ({
  label: group.labels[locale.value === 'vi' ? 0 : locale.value === 'zh-TW' ? 2 : 1],
  items: group.paths.map(path => appNavItems.find(item => item.to === path)).filter(item => !!item && !item.hidden && canSeeNavItem(item, auth.activeRole)),
})).filter(group => group.items.length))
function navigate(to: string) { emit('navigate'); router.push(to) }
</script>
<template>
  <aside id="hr-sidebar" class="tt-hr-sidebar" :class="{ 'is-open': open }">
    <div class="tt-hr-brand">
      <img :src="logo" alt="" width="48" height="48" />
      <div><strong>Tuấn Trâm</strong><small>{{ locale === 'vi' ? 'BÁNH NGỌT · ERP HR' : 'ERP HR' }}</small></div>
    </div>
    <nav class="tt-hr-nav" :aria-label="t('common.appName')">
      <section v-for="group in visibleGroups" :key="group.label">
        <h2>{{ group.label }}</h2>
        <button v-for="item in group.items" :key="item!.to" type="button"
          :class="{ 'is-active': isNavItemActive(item!, route.path) }"
          :aria-current="isNavItemActive(item!, route.path) ? 'page' : undefined"
          @click="navigate(item!.to)">
          <span class="material-symbols-outlined" aria-hidden="true">{{ item!.icon }}</span>
          <span>{{ t(item!.labelKey) }}</span>
        </button>
      </section>
    </nav>
  </aside>
</template>