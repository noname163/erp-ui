<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from '@/i18n'
import { AppRoute } from '@/types'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiTable from '@/components/ui/UiTable.vue'
import { employeeService } from '@/services/employee.service'
import { payrollRunService } from '@/services/payroll-run.service'
const { t, locale } = useI18n()
const auth = useAuthStore(), router = useRouter()
const tr = (vi: string,en: string,zh: string) => locale.value === 'vi' ? vi : locale.value === 'zh-TW' ? zh : en
const rows = ref<Record<string, unknown>[]>([]), total = ref<number|null>(null), run = ref<string|null>(null)
const employeeLoading = ref(true), employeeFailed = ref(false), payrollLoading = ref(true), payrollFailed = ref(false)
function rec(v: unknown): Record<string,unknown> | null { return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string,unknown> : null }
function unpack(value: unknown): { rows: Record<string,unknown>[]; total: number|null } {
  if(Array.isArray(value)) return { rows: value.map(rec).filter((r): r is Record<string,unknown> => r !== null), total: null }
  const obj=rec(value)
  if(!obj) throw Error('Invalid collection')
  const direct=[obj.content,obj.data,obj.employees,obj.items,obj.results,obj.rows,obj.records].find(Array.isArray)
  if(Array.isArray(direct)) return { rows:direct.map(rec).filter((r): r is Record<string,unknown> => r !== null), total:typeof obj.totalElements === 'number' && Number.isInteger(obj.totalElements) && obj.totalElements >= direct.length ? obj.totalElements : null }
  if(rec(obj.data)) return unpack(obj.data)
  throw Error('Invalid collection')
}
function str(v:unknown){ return typeof v === 'string' ? v : '' }
const employeeRows = computed(()=>rows.value.map(r=>({
  name:str(r.name)||str(r.fullName)||[str(r.firstName),str(r.lastName)].filter(Boolean).join(' ')||'—',
  code:str(r.code)||str(r.employeeCode)||'—',
  department:str(r.departmentName)||str(r.department)||'—',
  status:str(r.status),
})))
const groups = computed(()=>{const counts = new Map<string,number>(); employeeRows.value.forEach(r=>counts.set(r.department,(counts.get(r.department)||0)+1));return [...counts].sort((a,b)=>b[1]-a[1])})
const maxGroup = computed(()=>Math.max(1,...groups.value.map(g=>g[1])))
const active = computed(()=>employeeRows.value.filter(r=>r.status.toUpperCase()==='ACTIVE').length)
const onLeave = computed(()=>employeeRows.value.filter(r=>['ON_LEAVE','ON LEAVE'].includes(r.status.toUpperCase())).length)
const dateText=computed(()=>new Intl.DateTimeFormat(locale.value,{dateStyle:'full'}).format(new Date()))
const countLabel = computed(()=> tr('Trong 100 bản ghi đầu','First 100 records','前 100 筆資料'))
const employeeValue = computed(()=>employeeLoading.value?'…':employeeFailed.value?'—':total.value??rows.value.length)
const showCount = computed(()=>!employeeLoading.value&&!employeeFailed.value)
const metrics = computed(()=>[
  { label:t('hrOverview.metrics.totalEmployees'), value:employeeValue.value, icon:'groups', note:total.value!==null?tr('Tổng từ API','API total','API 總數'):countLabel.value },
  { label:tr('Đang làm việc','Active employees','在職員工'), value:showCount.value?active.value:'—', icon:'badge', note:countLabel.value },
  { label:t('hrOverview.metrics.onLeave'), value:showCount.value?onLeave.value:'—', icon:'event_available', note:countLabel.value },
  { label:tr('Kỳ lương gần nhất','Latest payroll run','最近薪資週期'), value:payrollLoading.value?'…':run.value||'—', icon:'payments', note:payrollFailed.value?t('payrollRuns.messages.loadFailed'):tr('Theo dữ liệu hệ thống','System data','系統資料') },
])
const headers = computed(()=>[
  { key:'name',label:t('common.field.employee')},{key:'code',label:t('common.field.employeeCode')},{key:'department',label:t('common.field.department')},{key:'status',label:t('common.field.status')}
])
const quick = computed(()=>[
 {route:AppRoute.EMPLOYEES,title:t('navigation.employeeDirectory'),sub:tr('Xem hồ sơ và phòng ban','Browse profiles and departments','查看員工資料與部門')},
 {route:AppRoute.LOG_WORK_LIST,title:t('navigation.workingLogs'),sub:t('logWorkList.subtitle')},
 {route:AppRoute.PAYROLL_RUNS,title:t('navigation.payrollRuns'),sub:t('payrollRuns.subtitle')},
 {route:AppRoute.SALARY_SLIP_LIST,title:t('navigation.salarySlips'),sub:t('salarySlips.list.subtitle')},
 {route:AppRoute.PAYROLL_COMPONENTS,title:t('navigation.payrollComponents'),sub:t('salaryComponents.subtitle')},
 {route:AppRoute.PAYROLL_TEMPLATES,title:t('navigation.salaryTemplate'),sub:t('salaryTemplates.list.subtitle')},
])
function statusLabel(v:string){ return v==='ACTIVE'?t('common.status.active'):v==='ON_LEAVE'||v==='ON LEAVE'?t('common.status.onLeave'):v==='INACTIVE'?t('common.status.inactive'):v||'—' }
function exportReport() {
  const cells=[headers.value.map(h=>h.label),...employeeRows.value.map(r=>[r.name,r.code,r.department,statusLabel(r.status)])]
  const csv='\uFEFF'+cells.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""').replace(/^[=+@-]/,"'$&")+'"').join(',')).join('\n')
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='hr-employee-overview.csv';a.click();URL.revokeObjectURL(url)
}
onMounted(async()=>{
  await Promise.all([
    (async()=>{try{const r=unpack(await employeeService.list({page:0,size:100}));rows.value=r.rows;total.value=r.total}catch{employeeFailed.value=true}finally{employeeLoading.value=false}})(),
    (async()=>{try{const data=unpack(await payrollRunService.list({page:0,size:1,sortBy:'runAt',sortDir:'DESC'}));const item=data.rows[0];if(item){const raw=str(item.runDate)||str(item.period)||str(item.runAt)||str(item.startedAt)||str(item.createdAt);run.value=raw?raw.slice(0,10):null}}catch{payrollFailed.value=true}finally{payrollLoading.value=false}})()
  ])
})
</script>
<template>
 <AppLayout>
  <div class="space-y-4">

   <div class="flex flex-wrap justify-between items-end gap-3"><div><h1>{{ t('hrOverview.title') }}</h1><p class="text-slate-500 mt-1">{{ dateText }}</p></div><div class="flex flex-wrap gap-2"><UiButton variant="outline" leading-icon="file_download" :disabled="!showCount||!rows.length" @click="exportReport">{{ t('hrOverview.actions.exportReport') }}</UiButton><UiButton leading-icon="person_add" @click="router.push(AppRoute.CREATE_EMPLOYEE)">{{ t('hrOverview.actions.addEmployee') }}</UiButton></div></div>
   <div class="tt-hr-hero"><div><small class="tt-hr-eyebrow">{{ tr('Không gian làm việc','Workspace','工作空間') }}</small><h2>{{ tr('Xin chào','Hello','您好') }}, {{ auth.user?.fullName || t('common.role.humanResources') }}!</h2><p>{{ tr('Quản lý con người, thời gian và tiền lương trong một nơi.','Manage people, time and payroll in one place.','在同一處管理人員、工時及薪資。') }}</p></div><UiButton @click="router.push(AppRoute.EMPLOYEES)">{{ t('navigation.employeeDirectory') }}</UiButton></div>
   <div v-if="employeeFailed" role="alert" class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800">{{ t('employees.list.loadFailed') }}</div>
   <div class="tt-hr-metrics"><div class="tt-hr-metric" v-for="m in metrics" :key="m.label"><div class="tt-hr-metric-title">{{ m.label }}<span aria-hidden="true" class="material-symbols-outlined">{{ m.icon }}</span></div><strong>{{ m.value }}</strong><small>{{ m.note }}</small></div></div>
   <div class="tt-hr-dash-split">
    <section class="tt-hr-panel"><h2>{{ t('hrOverview.departments.title') }}</h2><p class="text-sm text-slate-500">{{ countLabel }}</p><p v-if="employeeLoading">{{ t('common.state.loading') }}</p><p v-else-if="!groups.length">{{ employeeFailed?t('employees.list.loadFailed'):t('common.state.noData') }}</p><div v-for="[name,count] in groups" :key="name" class="tt-hr-bar-row"><span>{{ name }}</span><div class="tt-hr-track"><i :style="{ width: count/maxGroup*100+'%' }"/></div><strong>{{ count }}</strong></div></section>
    <section class="tt-hr-panel"><h2>{{ tr('Truy cập nhanh','Quick access','快速存取') }}</h2><div class="tt-hr-quick"><button v-for="q in quick" :key="q.route" type="button" @click="router.push(q.route)"><span>{{ q.title }}<small>{{ q.sub }}</small></span><span aria-hidden="true">→</span></button></div></section>
   </div>
   <section class="tt-hr-panel"><div class="flex justify-between flex-wrap gap-2 items-center mb-3"><h2 class="!mb-0">{{ t('navigation.employeeDirectory') }}</h2><UiButton variant="outline" @click="router.push(AppRoute.EMPLOYEES)">{{ t('common.action.view') }}</UiButton></div><p v-if="employeeLoading">{{ t('common.state.loading') }}</p><UiTable v-else :headers="headers" :rows="employeeRows.slice(0,5)"><template #cell-status="{row}">{{ statusLabel(row.status) }}</template></UiTable></section>
  </div>
 </AppLayout>
</template>