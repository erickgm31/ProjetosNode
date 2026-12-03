const express = require('express');
const router = express.Router();

const TIMEOUT_MS = 5000;

// GET /api/cep/:cep
router.get('/cep/:cep', async (req, res) => {
  // Remove o hífen e valida: exatamente 8 dígitos
  const cep = req.params.cep.replace('-', '');

  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({
      erro: 'CEP inválido. Informe exatamente 8 dígitos (com ou sem hífen).',
    });
  }

  // Tempo máximo de 5 segundos para a API externa
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`https://viacep-invalido-teste.com.br/ws/${cep}/json/`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      return res.status(502).json({
        erro: `A API ViaCEP respondeu com erro (status ${response.status}).`,
      });
    }

    const dados = await response.json();

    // O ViaCEP retorna { "erro": true } para CEPs inexistentes
    if (dados.erro) {
      return res.status(404).json({ erro: 'CEP não encontrado.' });
    }

    // Apenas as informações relevantes
    return res.status(200).json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      estado: dados.uf,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      return res.status(504).json({
        erro: 'Tempo limite excedido ao consultar o ViaCEP (5 segundos).',
      });
    }
    console.error('Erro ao consultar o ViaCEP:', error);
    return res.status(500).json({
      erro: 'Erro interno ao consultar o CEP. Tente novamente mais tarde.',
    });
  } finally {
    clearTimeout(timer);
  }
});

module.exports = router;
