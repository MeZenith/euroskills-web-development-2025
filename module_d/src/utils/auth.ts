import { reactive } from 'vue'

export const auth = reactive({
  token: localStorage.getItem('token') || '',
  role: localStorage.getItem('role') || '',
  username: localStorage.getItem('username') || ''
})

export function setAuth({ token, role, username }: { token: string; role: string; username: string }) {
  auth.token = token
  auth.role = role
  auth.username = username
  localStorage.setItem('token', token)
  localStorage.setItem('role', role)
  localStorage.setItem('username', username)
}

export function clearAuth() {
  auth.token = ''
  auth.role = ''
  auth.username = ''
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('username')
}