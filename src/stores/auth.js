import { defineStore } from 'pinia'
import { api } from 'src/boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    email: null,
    name: null,
  }),
  persist: {
    key: 'auth',
    storage: localStorage,
    paths: ['token', 'email', 'name'],
  },
  getters: {
    isAuthenticated: (s) => !!s.token,
  },
  actions: {
    async login({ email, password }) {
      try {
        const { data } = await api.post('/api/Auth/login', { email, password })
        this.token = data.token
        this.email = data.user.email
        this.name = data.user.name
        return true
      } catch (e) {
        console.error('Erro ao realizar login:', e)
        this.logout()
        return false
      }
    },
    logout() {
      this.token = null
      this.email = null
      this.name = null
    },
  },
})
