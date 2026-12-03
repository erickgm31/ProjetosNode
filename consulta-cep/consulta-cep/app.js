const express = require('express');
const path = require('path');
const router = require('./router');

const app = express();
const PORT = process.env.PORT || 3000;

// Front-end estático (pasta public)
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/api', router);

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
