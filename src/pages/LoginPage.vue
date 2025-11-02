<template>
  <div class="flex flex-center fullscreen">
    <q-card class="login-card">
      <q-card-section class="text-center">
        <div class="text-h6">Entrar</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit.prevent="onSubmit" class="q-gutter-md column">
          <q-input
            filled
            v-model="username"
            label="Usuário"
            dense
            :rules="[(val) => !!val || 'Informe o usuário']"
            :disable="loadingAuth"
          />
          <q-input
            filled
            v-model="password"
            label="Senha"
            type="password"
            dense
            :rules="[(val) => !!val || 'Informe a senha']"
            :disable="loadingAuth"
          />

          <q-btn
            label="Entrar"
            type="submit"
            color="indigo-10"
            class="self-center"
            :loading="loadingAuth"
          />
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-section class="text-center text-caption text-grey-6">
        Leon Suite © 2025
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'

const $q = useQuasar()
const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const loadingAuth = ref(false)

async function onSubmit() {
  loadingAuth.value = true

  const ok = await auth.login({
    email: username.value,
    password: password.value,
  })

  if (ok) {
    router.push('/')
  } else {
    $q.notify({ message: 'Usuário ou senha incorretos', color: 'negative' })
    loadingAuth.value = false
  }

  loadingAuth.value = false
}
</script>

<style scoped>
.login-card {
  width: 100%;
  max-width: 380px;
  border-radius: 12px;
  box-shadow: 0px 4px 16px rgba(0, 0, 0, 0.2);
}
</style>
