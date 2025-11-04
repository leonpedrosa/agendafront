# 📘 Agenda Frontend

Frontend desenvolvido em **Vue 3 + Quasar Framework**, responsável pela interface da aplicação **Agenda**.  
A aplicação consome a API desenvolvida em **.NET 9** e exibe os contatos com funcionalidades de **CRUD** e **autenticação**.

---

## 🚀 Tecnologias utilizadas

- [Vue.js 3](https://vuejs.org/)
- [Quasar Framework](https://quasar.dev/)
- [Axios](https://axios-http.com/)
- [Pinia](https://pinia.vuejs.org/) — gerenciamento de estado
- [Nginx](https://www.nginx.com/) — servidor para produção
- [Docker](https://www.docker.com/)

---

## 🧩 Estrutura básica

src/
├── pages/ # Telas principais (Login, Contatos)
├── components/ # Componentes reutilizáveis
├── stores/ # Pinia stores (ex: auth.js)
├── router/ # Rotas e guards
├── boot/ # Configurações iniciais (ex: axios.js)
└── assets/ # Imagens e ícones

---

## 🧰 Desenvolvimento local

Para rodar localmente sem Docker:

```bash
# instalar dependências
yarn

# rodar ambiente dev
quasar dev
```

or

```
yarn dev
```

## 🐳 Execução com Docker

### 🔨 Build da imagem

```
docker build -t agenda-front .
```

### ▶️ Rodar o container

```
docker run -d -p 9000:80 --name agenda-front agenda-front
```

### Compose

```
version: "3.8"

services:
  front:
    image: agenda-front
    container_name: agenda-front
    ports:
      - "8080:80"
    depends_on:
      - api
    restart: always
```
