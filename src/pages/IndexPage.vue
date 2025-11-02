<template>
  <q-page class="flex flex-center">
    <q-table
      class="q-ma-lg q-pa-lg window-width window-height"
      title="Contatos"
      desnse
      flat
      :rows-per-page-options="[0]"
      :loading="loadingContainers"
      no-data-label="Não há contratos cadastrados"
      :rows="allContacts"
      :columns="columns"
      virtual-scroll
      hide-bottom
    >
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
          <div class="text-h6">editSalve</div>
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-md">
          <q-input filled v-model="form.name" label="Nome" />
          <q-input filled v-model="form.email" label="Email" :rules="emailRules" />
          <q-input filled v-model="form.phone" label="Telefone" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="negative" v-close-popup />
          <q-btn flat label="Salvar" color="primary" @click="saveContact" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { api } from 'src/boot/axios'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const allContacts = ref([])

const dialogVisible = ref(false)

const form = ref({ name: '', email: '', phone: '' })

const columns = [
  { name: 'name', align: 'center', label: 'Nome', field: 'name', sortable: true },
  { name: 'email', align: 'center', label: 'Email', field: 'email', sortable: true },
  { name: 'phone', align: 'center', label: 'Fone', field: 'phone' },
  { name: 'actions', align: 'center', label: 'Ações', field: 'actions' },
]

async function fetchAllContacts() {
  const { data } = await api.get('/api/Contacts')
  allContacts.value = data
}

const emailRules = [
  // (v) => !!(v && v.trim()) || 'Informe o e-mail',
  (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'E-mail inválido',
]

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

async function saveContact() {
  try {
    await api.put(`/api/Contacts/${form.value.id}`, form.value)
    $q.notify({ message: 'Contato atualizado com sucesso', color: 'positive' })
    dialogVisible.value = false
    await fetchAllContacts()
  } catch (error) {
    console.error(error)
    $q.notify({ message: 'Erro ao salvar contato', color: 'negative' })
  }
}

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
