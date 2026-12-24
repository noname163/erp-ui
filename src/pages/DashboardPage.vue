<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import { useAuthStore } from '@/stores/auth'
import { appNavItems, canSeeNavItem } from '@/components/layout/navigation'
import AppLayout from '@/components/layout/AppLayout.vue'
import { AppRoute } from '@/types'
const router=useRouter(),auth=useAuthStore()
const {t,locale}=useI18n()
const tr=(vi:string,en:string,zh:string)=>locale.value==='vi'?vi:locale.value==='zh-TW'?zh:en
const cards = computed(()=>[
 {route:AppRoute.COMPANIES,icon:'business',title:t('navigation.companies'),description:t('dashboard.cards.companies.description')},
 {route:AppRoute.DEPARTMENTS,icon:'apartment',title:t('navigation.departments'),description:t('dashboard.cards.departments.description')},
 {route:AppRoute.EMPLOYEES,icon:'badge',title:t('navigation.employeeDirectory'),description:tr('Tra cứu hồ sơ nhân viên','Browse employee records','查看員工資料')},
 {route:AppRoute.CALENDARS,icon:'calendar_today',title:t('navigation.calendars'),description:tr('Quản lý lịch và ngày công','Manage calendars and workdays','管理日曆與工作日')},
 {route:AppRoute.SALARY_SLIP_LIST,icon:'receipt_long',title:t('navigation.salarySlips'),description:tr('Xem phiếu lương','View salary slips','查看薪資單')},
].filter(card=>{const item=appNavItems.find(i=>i.to===card.route);return item&&canSeeNavItem(item,auth.activeRole)}))
</script>
<template>
 <AppLayout>
  <div class="space-y-4">

   <h1>{{ t('navigation.dashboard') }}</h1><p class="text-slate-500">{{ t('dashboard.subtitle') }}</p>
   <div class="tt-hr-hero"><div><small class="tt-hr-eyebrow">{{ tr('Không gian làm việc','Workspace','工作空間') }}</small><h2>{{ tr('Xin chào','Hello','您好') }}, {{ auth.user?.fullName || auth.user?.email || t('common.userFallback') }}!</h2><p>{{ tr('Quản lý tổ chức và nhân sự tại một nơi.','Manage your organization and staff in one place.','在同一處管理組織與人員。') }}</p></div></div>
   <section class="tt-hr-panel"><h2>{{ tr('Truy cập nhanh','Quick access','快速存取') }}</h2><div class="grid grid-cols-1 md:grid-cols-2 gap-3"><div class="tt-hr-quick" v-for="card in cards" :key="card.route"><button type="button" @click="router.push(card.route)"><span class="material-symbols-outlined text-primary" aria-hidden="true">{{ card.icon }}</span><span class="flex-1">{{ card.title }}<small>{{ card.description }}</small></span><span aria-hidden="true">→</span></button></div></div></section>
  </div>
 </AppLayout>
</template>