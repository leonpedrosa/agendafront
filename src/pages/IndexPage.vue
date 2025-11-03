<template>
  <q-page class="flex flex-center">
    <q-table
      class="q-ma-lg q-pa-lg window-width window-height"
      title="Contatos"
      desnse
      flat
      :filter="tableFilter"
      :filter-method="filterMethod"
      :rows-per-page-options="[0]"
      :loading="loadingContainers"
      no-data-label="Não há contratos cadastrados"
      :rows="allContacts"
      :columns="columns"
      virtual-scroll
      hide-bottom
    >
      <!-- Barra de busca no topo da tabela -->
      <template #top
        ><div class="row items-center full-width q-gutter-sm">
          <div class="text-subtitle2">Contatos</div>
          <q-space />
          <q-input
            v-model="search"
            dense
            outlined
            debounce="250"
            clearable
            placeholder="Search Nome, email ou Fone"
            style="width: 220px"
            @update:model-value="fetchAllContacts((q = true))"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn color="primary" icon="add" label="Novo" @click="onCreate" class="q-ml-sm" />
        </div>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-tr :props="props">
          <q-btn icon="edit" round size="small" flat @click="onEdit(props.row)" />
          <q-btn icon="info" round size="small" flat color="blue" @click="onDetails(props.row)" />
          <q-btn icon="delete" round size="small" flat color="red" @click="onDelete(props.row)" />
        </q-tr>
      </template>
    </q-table>

    <!-- Dialog para editar contato -->
    <q-dialog v-model="dialogVisible" persistent>
      <q-card style="min-width: 600px; max-width: 90vw">
        <q-card-section>
          <div class="text-h6">
            {{ form.id ? 'Editar contato' : 'Novo contato' }}
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <q-form ref="formRef" class="q-gutter-md">
            <!-- Nome: obrigatório -->
            <q-input
              filled
              v-model="form.name"
              label="Nome"
              :rules="nameRules"
              :lazy-rules="true"
            />
            <!-- E-mail: válido se preenchido -->
            <q-input
              filled
              v-model="form.email"
              label="E-mail"
              type="email"
              autocomplete="email"
              :rules="emailRules"
              :lazy-rules="true"
              @blur="form.email = form.email?.trim().toLowerCase()"
            />
            <!-- Telefone: válido se preenchido -->
            <q-input
              filled
              v-model="form.phone"
              label="Telefone"
              :rules="phoneRules"
              :lazy-rules="true"
            />

            <!-- Regra cruzada: pelo menos e-mail OU telefone -->
            <q-banner v-if="!emailOrPhoneOk" class="bg-red-1 text-negative q-pa-sm" rounded>
              Informe ao menos <b>E-mail</b> ou <b>Telefone</b>.
            </q-banner>
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="negative" v-close-popup />
          <q-btn
            flat
            label="Salvar"
            color="primary"
            :loading="loadingSave"
            :disable="!emailOrPhoneOk"
            @click="onSubmit"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { api } from 'src/boot/axios'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const allContacts = ref([])

const dialogVisible = ref(false)

const loadingSave = ref(false)

const formRef = ref(null)

const form = ref({ name: '', email: '', phone: '' })

const search = ref('')

// const tableFilter = ref('')

const columns = [
  { name: 'name', align: 'center', label: 'Nome', field: 'name', sortable: true },
  { name: 'email', align: 'center', label: 'Email', field: 'email', sortable: true },
  { name: 'phone', align: 'center', label: 'Fone', field: 'phone' },
  { name: 'actions', align: 'center', label: 'Ações', field: 'actions' },
]

function onCreate() {
  form.value = { id: null, name: '', email: '', phone: '' }
  dialogVisible.value = true
}

async function fetchAllContacts(q = false) {
  if (q) {
    const { data } = await api.get('/api/Contacts', { params: { search: search.value } })
    allContacts.value = data
  } else {
    const { data } = await api.get('/api/Contacts')
    allContacts.value = data
  }
}

// filtro customizado: procura Nome, email ou Fone
// function filterMethod(rows, terms) {
//   const needle = String(terms || '')
//     .trim()
//     .toLowerCase()
//   if (!needle) return rows

//   return rows.filter((row) => {
//     const name = String(row?.name ?? '').toLowerCase()
//     const email = String(row?.email ?? '').toLowerCase()
//     const phone = String(row?.phone ?? '').toLowerCase()
//     return name.includes(needle) || email.includes(needle) || phone.includes(needle)
//   })
// }
const nameRules = [(v) => !!String(v || '').trim() || 'Informe o nome']

const phoneRules = [(v) => !v || /^[0-9()+\-.\s]{6,}$/.test(v) || 'Telefone inválido']

const emailRules = [
  // (v) => !!(v && v.trim()) || 'Informe o e-mail',
  (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'E-mail inválido',
]

const emailOrPhoneOk = computed(() => {
  const hasEmail = !!String(form.value.email || '').trim()
  const hasPhone = !!String(form.value.phone || '').trim()
  return hasEmail || hasPhone
})

function onEdit(row) {
  form.value = { ...row }
  dialogVisible.value = true
}

function onDelete(row) {
  $q.dialog({
    title: 'Excluir',
    message: `Deseja realmente excluir <b>${row.name}</b>?`,
    html: true,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    await api.delete(`/api/Contacts/${row.id}`)
    $q.notify({ message: 'Contato removido', color: 'positive' })
    await fetchAllContacts()
  })
}

async function onSubmit() {
  // valida campos individuais
  const ok = await formRef.value.validate()
  if (!ok) return

  // valida cruzada (email OR phone)
  if (!emailOrPhoneOk.value) {
    $q.notify({ message: 'Informe ao menos E-mail ou Telefone', color: 'negative' })
    return
  }

  loadingSave.value = true
  try {
    if (form.value.id) {
      await api.put(`/api/Contacts/${form.value.id}`, form.value)
      $q.notify({ message: 'Contato atualizado com sucesso', color: 'positive' })
    } else {
      const payload = {
        name: form.value.name,
        phone: form.value.phone,
        email: form.value.email,
      }

      await api.post('/api/Contacts', payload)
      $q.notify({ message: 'Contato criado com sucesso', color: 'positive' })
    }
    dialogVisible.value = false
    await fetchAllContacts() // sua função já existente
  } catch (e) {
    console.error(e)
    $q.notify({ message: 'Erro ao salvar contato', color: 'negative' })
  } finally {
    loadingSave.value = false
  }
}

// async function saveContact() {
//   loadingSave.value = true
//   try {
//     if (form.value.id) {
//       // Atualizar
//       await api.put(`/api/Contacts/${form.value.id}`, form.value)
//       $q.notify({ message: 'Contato atualizado com sucesso', color: 'positive' })
//     } else {
//       // Criar
//       await api.post('/api/Contacts', form.value)
//       $q.notify({ message: 'Contato criado com sucesso', color: 'positive' })
//     }

//     dialogVisible.value = false
//     await fetchAllContacts()
//   } catch (error) {
//     console.error(error)
//     $q.notify({ message: 'Erro ao salvar contato', color: 'negative' })
//   } finally {
//     loadingSave.value = false
//   }

// try {
//   await api.put(`/api/Contacts/${form.value.id}`, form.value)
//   $q.notify({ message: 'Contato atualizado com sucesso', color: 'positive' })
//   dialogVisible.value = false
//   await fetchAllContacts()
// } catch (error) {
//   console.error(error)
//   $q.notify({ message: 'Erro ao salvar contato', color: 'negative' })
// }
// }

function onDetails(row) {
  $q.dialog({
    title: 'Detalhes',
    message: `
      <b>Nome:</b> ${row.name}<br>
      <b>Email:</b> ${row.email}<br>
      <b>Telefone:</b> ${row.phone}
    `,
    html: true,
  })
}

onMounted(async () => {
  await fetchAllContacts()
})
//
</script>
