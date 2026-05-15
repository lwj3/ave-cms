import axios from 'axios'
import { CONFIG_API_BASE } from '~/utils/asset'

// 管理端独立实例：所有请求带 Bearer Token
// baseURL 与 site.ts 一致：开发 '/'，生产走 VITE_CONFIG_API
const adminService = axios.create({
  baseURL: CONFIG_API_BASE || '/',
  timeout: 30000,
})

adminService.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token') || ''
  if (token)
    config.headers.Authorization = `Bearer ${token}`
  return config
})

adminService.interceptors.response.use(
  (response) => {
    const data = response.data
    if (data?.status === 1)
      return data?.data
    return Promise.reject(new Error(data?.msg || 'error'))
  },
  (error) => {
    if (error?.response?.status === 401) {
      // token 失效
      localStorage.removeItem('admin_token')
    }
    return Promise.reject(new Error(error?.response?.data?.msg || error?.message || 'error'))
  },
)

export interface ConfigRow {
  id?: number
  activity_id?: string
  cfg_key: string
  locale: string
  value_type: 'text' | 'html' | 'json' | 'image'
  value: any
  updated_at?: string
}

export interface ActivityRow {
  id: string
  name: string
  created_at?: string
}

export function adminLogin(username: string, password: string): Promise<{ token: string; username: string }> {
  return adminService.post('/api/admin/login', { username, password })
}

export function getAdminConfig(activity = 'default'): Promise<ConfigRow[]> {
  return adminService.get('/api/admin/config', { params: { activity } })
}

export function saveAdminConfig(rows: ConfigRow[], activity = 'default'): Promise<{ updated: number }> {
  return adminService.put('/api/admin/config', rows, { params: { activity } })
}

export function getActivities(): Promise<ActivityRow[]> {
  return adminService.get('/api/admin/activities')
}

export function createActivity(payload: { id: string; name?: string; copyFrom?: string }): Promise<ActivityRow> {
  return adminService.post('/api/admin/activity', payload)
}

export function deleteActivity(id: string): Promise<{ id: string }> {
  return adminService.delete(`/api/admin/activity/${encodeURIComponent(id)}`)
}

export function uploadImage(file: File): Promise<{ url: string; name: string; size: number }> {
  const fd = new FormData()
  fd.append('file', file)
  return adminService.post('/api/admin/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export default adminService
