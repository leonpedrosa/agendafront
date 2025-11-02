<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="header">
      <q-toolbar>
        <q-toolbar-title>Agenda .NET</q-toolbar-title>
        <div>
          <q-btn icon="exit" label="Sair" @click="logout"></q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useAuthStore } from 'src/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function logout() {
  auth.logout()
  router.push('login')
}
</script>

<style>
.header {
  background-color: #1b1464;
}

.drawer-bg {
  background-color: #f5f7fa !important;
}

.logo {
  border-style: none;
  width: 10rem;
  padding: 20px 0 40px 0;
}
</style>
