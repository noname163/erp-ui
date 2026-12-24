<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from '@/i18n'
import UiInput from '@/components/ui/UiInput.vue'
import UiButton from '@/components/ui/UiButton.vue'
import logo from '@/assets/tuan-tram.png'
import LocaleSwitcher from '@/components/layout/LocaleSwitcher.vue'
import { useAuthStore } from '@/stores/auth'
import { AppRoute, type RoleCode } from '@/types'

const router = useRouter()
const auth = useAuthStore()
const { t, locale } = useI18n()

const LS_REMEMBER_EMAIL = 'erp.login.rememberEmail'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const remember = ref(false)
const loading = ref(false)
const error = ref('')

onMounted(() => {
  const remembered = localStorage.getItem(LS_REMEMBER_EMAIL)
  if (remembered) {
    email.value = remembered
    remember.value = true
  }
})

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const { firstLogin } = await auth.login(email.value, password.value)
    if (remember.value) localStorage.setItem(LS_REMEMBER_EMAIL, email.value)
    else localStorage.removeItem(LS_REMEMBER_EMAIL)

    if (firstLogin) {
      router.push(AppRoute.RESET_PASSWORD)
      return
    }

    router.push(homeForRole(auth.activeRole))
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? t('login.failed')
  } finally {
    loading.value = false
  }
}

function homeForRole(role: RoleCode | null) {
  if (role === 'HUMAN_RESOURCES') return AppRoute.HR_OVERVIEW
  if (role === 'EMPLOYEE') return AppRoute.LOG_WORK_LIST
  return AppRoute.DASHBOARD
}
</script>

<template>
  <div class="tt-hr-login">
    <div class="tt-hr-login-brand">
      <img :src="logo" alt="" width="96" height="96" />
      <h1>Tuấn Trâm</h1>
      <p>{{ locale === 'vi' ? 'Quản lý nhân sự · ERP HR' : locale === 'zh-TW' ? '人力資源管理 · ERP HR' : 'Human resources · ERP HR' }}</p>
      <p class="mt-4">{{ locale === 'vi' ? 'Một không gian làm việc thống nhất cho đội ngũ.' : locale === 'zh-TW' ? '團隊的統一工作空間。' : 'One workspace for your team.' }}</p>
    </div>
    <section class="tt-hr-login-panel">
      <div class="flex justify-end mb-5"><LocaleSwitcher /></div>
      <div class="tt-hr-eyebrow">ERP HR</div>
      <h1 class="mt-1">{{ t('login.title') }}</h1><p class="mt-2 text-slate-500">{{ t('login.subtitle') }}</p>
      <form @submit.prevent="submit">
        <UiInput v-model="email" :label="t('login.emailLabel')" type="email" :placeholder="t('login.emailPlaceholder')" required autocomplete="username" name="email" />
        <UiInput v-model="password" :label="t('login.passwordLabel')" :type="showPassword ? 'text' : 'password'" :placeholder="t('login.passwordPlaceholder')" required autocomplete="current-password" name="password" :trailing-icon="showPassword ? 'visibility_off' : 'visibility'" @trailing-click="showPassword = !showPassword" />
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="inline-flex items-center gap-2 text-sm"><input v-model="remember" type="checkbox" class="w-4 h-4 text-primary rounded" />{{ locale === 'vi' ? 'Ghi nhớ email' : locale === 'zh-TW' ? '記住電子郵件' : 'Remember email' }}</label>
          <button type="button" class="text-sm text-primary font-semibold" @click="error = t('login.forgotPasswordNotImplemented')">{{ t('login.forgotPassword') }}</button>
        </div>
        <p v-if="error" class="text-sm text-red-700" role="alert">{{ error }}</p>
        <UiButton type="submit" variant="primary" block :disabled="loading" class="h-12" trailing-icon="login">{{ loading ? t('login.signingIn') : t('login.signIn') }}</UiButton>
      </form>
      <p class="text-xs text-slate-500">{{ t('login.restrictedAccess') }}</p>
    </section>
  </div>
</template>
