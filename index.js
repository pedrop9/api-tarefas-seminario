require('dotenv').config(); // Carrega as variáveis do arquivo .env
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors()); // Importante para a Vercel

// --- CONEXÃO COM MONGODB (Requisito B) ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Conectado ao MongoDB!'))
    .catch((err) => console.error('❌ Erro ao conectar no MongoDB:', err));

// --- MODELO DE DADOS (Schema) ---
const Tarefa = mongoose.model('Tarefa', new mongoose.Schema({
    titulo: { type: String, required: true },
    descricao: String,
    imagem: String, // Requisito C: URL da imagem na nuvem (ex: Google Images, Imgur)
    concluida: { type: Boolean, default: false }
}));

// Mock de usuário (mantido para o login funcionar simples)
const usuarioMockado = { email: 'aluno@exemplo.com', senha: '123' };

// --- MIDDLEWARES ---
// Verifica Token
const verificaToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ msg: 'Acesso negado' });

    try {
        const verificado = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verificado;
        next();
    } catch (err) {
        res.status(403).json({ msg: 'Token inválido' });
    }
};

// --- ROTAS ---

// Rota Raiz (Para testar se a API está viva)
app.get('/', (req, res) => {
    res.json({ msg: 'API V2 Online no Vercel!' });
});

// Login (Gera o Token)
app.post('/logar', (req, res) => {
    const { email, senha } = req.body;
    if (email === usuarioMockado.email && senha === usuarioMockado.senha) {
        const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.json({ token });
    }
    res.status(401).json({ msg: 'Credenciais inválidas' });
});

// --- REQUISITOS C, D, E, F ---

// C. POST /inserir (Insere no MongoDB com imagem)
app.post('/inserir', verificaToken, async (req, res) => {
    try {
        const { titulo, descricao, imagem } = req.body;
        // Aqui salvamos a URL da imagem.
        // Dica: Use uma URL de imagem do Google ou Imgur para testar.
        const novaTarefa = await Tarefa.create({ titulo, descricao, imagem });
        res.status(201).json(novaTarefa);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// D. GET /listar (Busca do MongoDB)
app.get('/listar', verificaToken, async (req, res) => {
    try {
        const tarefas = await Tarefa.find();
        res.json(tarefas);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// F. PUT /atualizar (Atualiza pelo ID)
// O ID no Mongo é _id. Vamos esperar receber o id no corpo ou na query.
// Padrão REST seria /atualizar/:id, mas o pedido diz '/atualizar'. Vamos usar Query Param (?id=...)
app.put('/atualizar', verificaToken, async (req, res) => {
    try {
        const { id } = req.query; // Ex: /atualizar?id=12345
        const { titulo, concluida } = req.body;
        
        const tarefaAtualizada = await Tarefa.findByIdAndUpdate(
            id, 
            { titulo, concluida },
            { new: true } // Retorna o dado atualizado
        );
        
        if (!tarefaAtualizada) return res.status(404).json({ msg: 'Tarefa não encontrada' });
        res.json(tarefaAtualizada);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// E. DELETE /excluir (Remove pelo ID)
app.delete('/excluir', verificaToken, async (req, res) => {
    try {
        const { id } = req.query; // Ex: /excluir?id=12345
        const tarefaRemovida = await Tarefa.findByIdAndDelete(id);
        
        if (!tarefaRemovida) return res.status(404).json({ msg: 'Tarefa não encontrada' });
        res.json({ msg: 'Tarefa excluída com sucesso!' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Exporta o app (Necessário para os Testes JEST e para o Vercel)
module.exports = app;

// Se não estivermos em ambiente de teste, iniciamos o servidor
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta ${PORT}`);
    });
}