const request = require('supertest');
const app = require('./index'); // Importa sua API
const mongoose = require('mongoose');

let token; // Vamos guardar o token aqui para usar nos testes
let idTarefa; // Vamos guardar o ID da tarefa criada para testar a edição e exclusão

// O JEST roda isso antes de começar tudo
describe('Testes da API de Tarefas', () => {

    // 1. Teste de Login (Para pegar o Token)
    it('Deve fazer login e receber um token', async () => {
        const res = await request(app)
            .post('/logar')
            .send({
                email: 'aluno@exemplo.com',
                senha: '123'
            });
        
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
        token = res.body.token; // Salva o token para os próximos testes
    });

    // 2. Teste de Inserir (POST)
    it('Deve inserir uma nova tarefa no MongoDB', async () => {
        const res = await request(app)
            .post('/inserir')
            .set('Authorization', `Bearer ${token}`) // Usa o token
            .send({
                titulo: 'Tarefa de Teste JEST',
                descricao: 'Criada automaticamente pelo robô',
                imagem: 'https://via.placeholder.com/150'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('_id'); // Verifica se o MongoDB criou o ID
        idTarefa = res.body._id; // Salva o ID para usar depois
    });

    // 3. Teste de Listar (GET)
    it('Deve listar as tarefas', async () => {
        const res = await request(app)
            .get('/listar')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBe(true); // Verifica se retornou um Array
    });

    // 4. Teste de Atualizar (PUT)
    it('Deve atualizar a tarefa criada', async () => {
        const res = await request(app)
            .put(`/atualizar?id=${idTarefa}`) // Usa o ID salvo
            .set('Authorization', `Bearer ${token}`)
            .send({
                titulo: 'Tarefa Atualizada pelo JEST',
                concluida: true
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body.titulo).toBe('Tarefa Atualizada pelo JEST');
    });

    // 5. Teste de Excluir (DELETE)
    it('Deve excluir a tarefa criada', async () => {
        const res = await request(app)
            .delete(`/excluir?id=${idTarefa}`) // Usa o ID salvo
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toEqual(200);
    });

    // Depois de todos os testes, fecha a conexão com o banco para não travar o terminal
    afterAll(async () => {
        await mongoose.connection.close();
    });
});