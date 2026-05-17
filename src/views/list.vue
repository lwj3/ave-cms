<script setup lang='ts'>
import { showToast } from 'vant'
import { useRouter } from 'vue-router'
import {
  adminLogin,
  createActivity,
  deleteActivity,
  getActivities,
} from '~/api/admin'
import type { ActivityRow } from '~/api/admin'

const router = useRouter()

// ===== 登录态 =====
const token = ref(localStorage.getItem('admin_token') || '')
const loginForm = reactive({ username: '', password: '' })
const logging = ref(false)

async function doLogin() {
  if (!loginForm.username || !loginForm.password) {
    showToast({ message: '账号密码必填' })
    return
  }
  logging.value = true
  try {
    const res = await adminLogin(loginForm.username, loginForm.password)
    localStorage.setItem('admin_token', res.token)
    token.value = res.token
    showToast({ message: '登录成功' })
    await loadActivities()
  }
  catch (e: any) {
    showToast({ message: e?.message || '登录失败' })
  }
  finally {
    logging.value = false
  }
}

function logout() {
  localStorage.removeItem('admin_token')
  token.value = ''
}

// ===== 活动列表 =====
const activities = ref<ActivityRow[]>([])

async function loadActivities() {
  if (!token.value)
    return
  try {
    const list = await getActivities()
    activities.value = list || []
  }
  catch (e: any) {
    showToast({ message: e?.message || '加载活动列表失败' })
    if (/Unauthorized|Token/i.test(e?.message || ''))
      logout()
  }
}

function enterEdit(id: string) {
  router.push({ name: 'edit', params: { id } })
}

// ===== 新建活动弹窗 =====
const createDialog = reactive({
  visible: false,
  id: '',
  name: '',
  copyFrom: 'default',
  submitting: false,
})

function openCreateDialog() {
  createDialog.id = ''
  createDialog.name = ''
  createDialog.copyFrom = activities.value.find(a => a.id === 'default') ? 'default' : ''
  createDialog.visible = true
}

function closeCreateDialog() {
  if (createDialog.submitting)
    return
  createDialog.visible = false
}

async function confirmCreate() {
  const id = createDialog.id.trim()
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    showToast({ message: '活动 id 仅允许字母数字下划线/短横线，1~64 字符' })
    return
  }
  if (activities.value.some(a => a.id === id)) {
    showToast({ message: '活动 id 已存在' })
    return
  }
  const name = (createDialog.name || id).trim()
  const copyFrom = createDialog.copyFrom.trim()
  createDialog.submitting = true
  try {
    await createActivity({ id, name, copyFrom })
    showToast({ message: '创建成功' })
    createDialog.visible = false
    await loadActivities()
    enterEdit(id)
  }
  catch (e: any) {
    showToast({ message: e?.message || '创建失败' })
  }
  finally {
    createDialog.submitting = false
  }
}

async function onDeleteActivityById(id: string) {
  if (!id || id === 'default') {
    showToast({ message: '不能删除默认活动' })
    return
  }
  // eslint-disable-next-line no-alert
  if (!confirm(`确定删除活动 ${id} 及其所有配置？`))
    return
  try {
    await deleteActivity(id)
    showToast({ message: '删除成功' })
    await loadActivities()
  }
  catch (e: any) {
    showToast({ message: e?.message || '删除失败' })
  }
}

function formatTime(s?: string) {
  if (!s)
    return ''
  try {
    const d = new Date(s)
    if (Number.isNaN(d.getTime()))
      return s
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  catch (e) {
    return s
  }
}

onMounted(async () => {
  if (token.value)
    await loadActivities()
})
</script>

<template>
  <div class="admin-page">
    <!-- 未登录 -->
    <div v-if="!token" class="login-box">
      <h2 class="t-title flex items-center gap-8px justify-center">
        <img class="w-30px" src="../assets/images/logo-s.png">
        <span>Ave.ai · 活动配置</span>
      </h2>
      <div class="form">
        <input v-model="loginForm.username" placeholder="账号" class="ipt">
        <input v-model="loginForm.password" type="password" placeholder="密码" class="ipt">
        <button class="btn primary" :disabled="logging" @click="doLogin">
          {{ logging ? '登录中...' : '登录' }}
        </button>
      </div>
    </div>

    <!-- 已登录：活动列表 -->
    <div v-else class="admin-main">
      <header class="topbar">
        <span class="title">AVE活动配置 · 活动列表</span>
        <div class="actions">
          <button class="btn sm primary" @click="openCreateDialog">+ 新建活动</button>
          <button class="btn sm" @click="loadActivities">刷新</button>
          <button class="btn sm" @click="logout">退出</button>
        </div>
      </header>
      <p v-if="!activities.length" class="hint pad-16">暂无活动，点击右上 新建活动</p>
      <div class="act-grid">
        <div v-for="a in activities" :key="a.id" class="act-card" @click="enterEdit(a.id)">
          <div class="act-name">
            {{ a.name || a.id }}
            <span v-if="a.id === 'default'" class="act-badge">默认</span>
          </div>
          <div class="act-id">Id: {{ a.id }}</div>
          <div class="act-time">创建于 {{ formatTime(a.created_at) }}</div>
          <div class="act-ops" @click.stop>
            <button class="btn sm" @click="enterEdit(a.id)">编辑</button>
            <button class="btn sm danger" :disabled="a.id === 'default'" @click="onDeleteActivityById(a.id)">删除</button>
            <a target="_blank" class="btn sm" :href="`/?activity=${a.id}&lang=zh-cn`">预览中文</a>
            <a target="_blank" class="btn sm" :href="`/?activity=${a.id}&lang=en`">预览英文</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 新建活动弹窗 -->
    <div v-if="createDialog.visible" class="modal-mask" @click.self="closeCreateDialog">
      <div class="modal">
        <div class="modal-head">
          <span>新建活动</span>
          <span class="modal-close" :class="{ disabled: createDialog.submitting }" @click="closeCreateDialog">×</span>
        </div>
        <div class="modal-body">
          <label class="modal-field">
            <span class="field-label">活动 ID <em>*</em></span>
            <input v-model="createDialog.id" class="ipt" placeholder="字母数字下划线/短横线，唯一，1~64 字符" autofocus>
            <span class="field-tip">用于 URL 查询参数 ?activity=xxx，创建后不可修改</span>
          </label>
          <label class="modal-field">
            <span class="field-label">活动名称</span>
            <input v-model="createDialog.name" class="ipt" :placeholder="createDialog.id || '留空则与 id 相同'">
          </label>
          <label class="modal-field">
            <span class="field-label">从已有活动复制配置</span>
            <select v-model="createDialog.copyFrom" class="ipt">
              <option value="">不复制（空白配置）</option>
              <option v-for="a in activities" :key="a.id" :value="a.id">
                {{ a.name || a.id }} ({{ a.id }})
              </option>
            </select>
            <span class="field-tip">将复制所选活动的全部配置（主题、模块、文案等），创建后可继续编辑</span>
          </label>
        </div>
        <div class="modal-foot">
          <button class="btn ghost" :disabled="createDialog.submitting" @click="closeCreateDialog">取消</button>
          <button class="btn primary" :disabled="createDialog.submitting || !createDialog.id" @click="confirmCreate">
            {{ createDialog.submitting ? '创建中...' : '创建' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.admin-page {
  min-height: 100vh;
  color: #e6e6e6;
  background: #000 url('~/assets/images/bg.jpg') left top no-repeat fixed;
  background-size: cover;
  font-size: 14px;
  width: 100%;
}

.admin-main {
  margin: 0 5%;
  padding: 24px;
  position: relative;
  background: linear-gradient(180deg, #111111, #25272a6e);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  min-height: 100vh;
  box-sizing: border-box;
}

.login-box {
  background: linear-gradient(180deg, #111111, #25272a6e);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 420px;
  max-width: calc(100vw - 32px);
  padding: 40px;
  border-radius: 12px;
  border: 1px solid #2a2f37;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
  .t-title { font-size: 24px; margin-bottom: 24px; text-align: center; }
  .form { display: flex; flex-direction: column; gap: 20px; }
  .hint { color: #818e9d; font-size: 12px; margin-top: 16px; text-align: center; }
  .ipt, .btn { padding: 12px; }
}

.ipt {
  background: #0f1115;
  color: #e6e6e6;
  border: 1px solid #2a2f37;
  border-radius: 6px;
  padding: 10px 12px;
  outline: none;
  width: 100%;
  font-size: 14px;
}

.btn {
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid #2a2f37;
  background: #1a1d23;
  color: #e6e6e6;
  cursor: pointer;
  font-size: 13px;

  &.primary { background: #F49308; border-color: #F49308; color: #000; }
  &.ghost { background: transparent; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
  &.danger { color: #ff6b6b; border-color: #4a2a2a; }
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #2a2f37;
  flex-wrap: wrap;
  gap: 12px;

  .title { font-size: 20px; font-weight: 600; }
  .actions { display: flex; gap: 8px; }
}

.pad-16 { padding: 16px; }
.hint { color: #818e9d; }

.act-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
  padding: 20px 0;
}

.act-card {
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 12px;
  padding: 16px 18px;
  cursor: pointer;
  transition: border-color 0.15s, transform 0.15s;

  &:hover {
    border-color: #F49308;
    transform: translateY(-2px);
  }

  .act-name {
    font-size: 16px;
    color: #fff;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .act-badge {
    display: inline-block;
    padding: 1px 8px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 500;
    background: #F49308;
    color: #000;
  }

  .act-id {
    color: #818e9d;
    font-size: 12px;
    margin-top: 10px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  .act-time {
    color: #818e9d;
    font-size: 12px;
    margin-top: 4px;
  }

  .act-ops {
    margin-top: 14px;
    display: flex;
    gap: 4px;
  }
}

.sm { padding: 8px 12px !important; font-size: 12px !important; }

/* ===== 新建活动 Modal ===== */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  backdrop-filter: blur(4px);
  animation: fade-in 0.15s ease-out;
}

@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.modal {
  width: 100%;
  max-width: 480px;
  background: #1a1d23;
  border: 1px solid #2a2f37;
  border-radius: 14px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  overflow: hidden;
  animation: slide-up 0.2s ease-out;
}

@keyframes slide-up {
  from { transform: translateY(12px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #2a2f37;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.modal-close {
  width: 26px;
  height: 26px;
  line-height: 22px;
  text-align: center;
  border-radius: 50%;
  cursor: pointer;
  color: #818e9d;
  font-size: 20px;
  user-select: none;
  transition: background 0.15s, color 0.15s;

  &:hover { background: #2a2f37; color: #fff; }
  &.disabled { pointer-events: none; opacity: 0.5; }
}

.modal-body {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .field-label {
    color: #c2c8d0;
    font-size: 13px;
    font-weight: 500;

    em { color: #ff6b6b; font-style: normal; margin-left: 2px; }
  }

  .field-tip {
    color: #6b7785;
    font-size: 11px;
    line-height: 1.5;
  }

  select.ipt { appearance: none; cursor: pointer; }
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 16px;
  border-top: 1px solid #2a2f37;
  background: rgba(0, 0, 0, 0.15);
}

/* ===== 移动端适配 ===== */
@media (max-width: 768px) {
  .admin-page{
    background: #000;
  }
  .admin-main {
    margin: 0;
    padding: 16px 12px;
  }

  .topbar {
    padding: 8px 0;
    gap: 8px;

    .title { font-size: 16px; }
    .actions { flex-wrap: wrap; gap: 6px; }
  }

  .act-grid {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 14px 0;
  }

  .act-card {
    padding: 14px;

    .act-name { font-size: 15px; }
    .act-ops {
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 12px;
    }
  }

  .login-box {
    padding: 28px 20px;
    width: calc(100vw - 24px);

    .t-title { font-size: 20px; margin-bottom: 18px; }
    .form { gap: 14px; }
  }

  .modal {
    max-width: calc(100vw - 24px);
  }

  .modal-head { padding: 12px 14px; font-size: 14px; }
  .modal-body { padding: 14px; gap: 12px; }
  .modal-foot { padding: 10px 14px 14px; }
}

@media (max-width: 480px) {
  .admin-main {
    padding: 12px 10px;
  }

  .topbar {
    .title { font-size: 14px; }
  }

  .act-card .act-ops {
    .btn { flex: 1 1 calc(50% - 3px); text-align: center; }
  }

  .sm { padding: 6px 10px !important; }
}
</style>
