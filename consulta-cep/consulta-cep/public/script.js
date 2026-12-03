const inputCep = document.getElementById('cep');
const botao = document.getElementById('btnConsultar');
const mensagem = document.getElementById('mensagem');
const resultado = document.getElementById('resultado');

const campos = {
  cep: document.getElementById('r-cep'),
  logradouro: document.getElementById('r-logradouro'),
  bairro: document.getElementById('r-bairro'),
  cidade: document.getElementById('r-cidade'),
  estado: document.getElementById('r-estado'),
};

function mostrarMensagem(texto, tipo = '') {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
}

function mostrarEndereco(dados) {
  for (const chave in campos) {
    campos[chave].textContent = dados[chave] || '—';
  }
  resultado.hidden = false;
}

async function consultarCep() {
  const cep = inputCep.value.trim(); // captura o valor informado

  resultado.hidden = true;
  mostrarMensagem('Carregando...', 'carregando');
  botao.disabled = true;

  try {
    const response = await fetch(`/api/cep/${encodeURIComponent(cep)}`);
    const dados = await response.json();

    if (!response.ok) {
      // Exibe a mensagem de erro enviada pelo backend
      mostrarMensagem(dados.erro || 'Erro ao consultar o CEP.', 'erro');
      return;
    }

    mostrarMensagem('');
    mostrarEndereco(dados);
  } catch (error) {
    mostrarMensagem('Não foi possível se comunicar com o servidor.', 'erro');
  } finally {
    botao.disabled = false; // reabilita o botão ao final
  }
}

botao.addEventListener('click', consultarCep);
inputCep.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !botao.disabled) consultarCep();
});
