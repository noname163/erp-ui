<script setup lang="ts">
import {onMounted,ref} from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import {http} from '@/services/http'

type Grant={tripId:number; version:number; active:boolean; accountId:number; profileId:number}
const api='/api/store-manager/trips'
const rows=ref<Grant[]>([]), csrf=ref(''), next=ref(false), busy=ref(false), message=ref('')
const trip=ref(''), account=ref(''), profile=ref(''), reason=ref('')
const email=ref(''), candidateName=ref('')
function resetCandidate(){account.value='';profile.value='';candidateName.value=''}
async function resolveCandidate(){
  resetCandidate()
  const {data}=await http.post(api+'/candidate',{email:email.value.trim()},{headers:{'X-Store-Manager-CSRF':csrf.value}})
  account.value=String(data.accountId);profile.value=String(data.profileId);candidateName.value=data.name || email.value
}
const code=ref(''), tripLabel=ref('')
async function findTrip(){
  const {data}=await http.get(api+'/lookup',{params:{code:code.value.trim()}})
  trip.value=String(data.id);tripLabel.value=[data.code,data.route,data.date].join(' · ')
  selected.value=rows.value.find(row=>row.tripId===data.id)??null
  if(selected.value?.active){account.value=String(selected.value.accountId);profile.value=String(selected.value.profileId)}
}
const selected=ref<Grant|null>(null)
async function load(after=0) {
  const {data}=await http.get<{grants:Grant[],csrfToken:string}>(api,{params:{after}})
  if(!Array.isArray(data.grants)||!data.csrfToken)throw new Error()
  csrf.value=data.csrfToken
  rows.value=after?[...rows.value,...data.grants]:data.grants
  next.value=data.grants.length===100
}
async function run(fn:()=>Promise<void>) {
  if(busy.value)return
  busy.value=true;message.value=''
  try{await fn()}catch{csrf.value='';rows.value=[];clear();message.value='Không xác minh được quyền hoặc phiên bản hiện tại. Hãy tải lại danh sách.'}
  finally{busy.value=false}
}
function clear(){code.value='';tripLabel.value='';email.value='';resetCandidate();selected.value=null;trip.value='';account.value='';profile.value='';reason.value=''}
function choose(row:Grant){clear();selected.value=row;trip.value=String(row.tripId);if(row.active){account.value=String(row.accountId);profile.value=String(row.profileId)}}
async function change(){
  const values=[trip.value,account.value,profile.value].map(Number)
  if(values.some(v=>!Number.isSafeInteger(v)||v<=0)||!reason.value.trim()){message.value='Kiểm tra ID và lý do.';return}
  const revoke=selected.value?.active===true
  await http.put(api+'/'+values[0],{version:selected.value?.version??0,active:!revoke,accountId:values[1],profileId:values[2],reason:reason.value.trim()},
    {headers:{'X-Store-Manager-CSRF':csrf.value}})
  clear();await load();message.value=revoke?'Đã thu hồi quyền.':'Đã cấp quyền cho chuyến.'
}
onMounted(()=>run(()=>load()))
</script>
<template><AppLayout><main class="mx-auto max-w-4xl space-y-5 p-5">
<h1 class="text-2xl font-semibold">Quản lý đối soát chuyến</h1>
<button :disabled="busy" @click="run(()=>load())">Tải lại danh sách</button>
<ul><li v-for="row in rows" :key="row.tripId"><button :disabled="busy" @click="choose(row)">Chuyến {{row.tripId}} · Tài khoản {{row.accountId}} · {{row.active?'Đang có quyền':'Đã thu hồi'}} · Phiên bản {{row.version}}</button></li></ul>
<button v-if="next" :disabled="busy" @click="run(()=>load(rows[rows.length-1].tripId))">Xem thêm</button>
<form class="grid max-w-md gap-3" @submit.prevent="run(change)">
<h2 class="font-semibold">{{selected?.active?'Thu hồi quyền theo chuyến':'Cấp quyền theo chuyến'}}</h2>
<template v-if="!selected"><label>Mã chuyến Store <input v-model="code" required :disabled="busy" @input="trip='';tripLabel=''"></label><button type="button" :disabled="busy||!code.trim()" @click="run(findTrip)">Tìm chuyến</button></template>
<p v-if="tripLabel">{{tripLabel}}</p><p v-else-if="selected">Chuyến {{selected.tripId}}</p>
<template v-if="!selected?.active"><label>Email nhân viên HR <input v-model="email" type="email" required :disabled="busy" @input="resetCandidate"></label>
<button type="button" :disabled="busy||!email.trim()||!csrf" @click="run(resolveCandidate)">Kiểm tra nhân viên</button>
<p v-if="candidateName">Nhân viên đã xác minh: {{candidateName}}</p></template>
<label>Lý do <input v-model="reason" maxlength="500" required></label>
<button :disabled="busy||!csrf||!trip||!account||!profile||!reason.trim()">{{selected?.active?'Thu hồi quyền':'Cấp quyền'}}</button>
<button v-if="selected" type="button" @click="clear">Hủy chọn chuyến</button>
</form><p role="status">{{message}}</p>
</main></AppLayout></template>
