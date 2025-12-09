# API de Tarefas (Seminário)

API RESTful desenvolvida para gerenciamento de tarefas, com integração ao MongoDB Atlas, Testes Automatizados e Hospedagem na Vercel.

## Funcionalidades

- **Autenticação JWT:** Proteção de rotas com token.
- **CRUD Completo:** Inserir, Listar, Atualizar e Excluir tarefas.
- **Banco de Dados:** Persistência de dados no MongoDB Atlas (Nuvem).
- **Upload de Imagem:** Suporte para salvar URL de imagens.
- **Testes:** Cobertura de testes automatizados com Jest.

## Tecnologias Utilizadas

- NodeJS
- Express
- MongoDB (Mongoose)
- JWT (JSON Web Tokens)
- Jest & Supertest
- Vercel

---

## Endpoints da API

**Base URL:** `https://api-tarefas-seminario.vercel.app` (Ou o seu link da Vercel)

### 1. Autenticação
**POST** `/logar`
- Envie `email` e `senha` para receber o token de acesso.
- **Body:**
  ```json
  {
    "email": "aluno@exemplo.com",
    "senha": "123"
  }