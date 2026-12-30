// API externa pública de cotação (AwesomeAPI) — sem chave.
const API_URL = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';

const usdInput = document.getElementById('usd');
const brlInput = document.getElementById('brl');
const cotacaoEl = document.getElementById('cotacao');
const statusEl = document.getElementById('status');
let taxa = null; // cotação de compra (bid)

const fmtBRL = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtUSD = v => v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const fmtNum = v => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

function converter(origem) {
  if (!taxa) return;
  if (origem === 'usd') {
    const v = parseFloat(usdInput.value);
    brlInput.value = isNaN(v) ? '' : (v * taxa).toFixed(2);
  } else {
    const v = parseFloat(brlInput.value);
    usdInput.value = isNaN(v) ? '' : (v / taxa).toFixed(2);
  }
}

async function buscarCotacao() {
  statusEl.textContent = 'Consultando a API…';
  statusEl.classList.remove('erro');
  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
    const dados = await resposta.json();
    const c = dados.USDBRL;

    taxa = parseFloat(c.bid);
    const variacao = parseFloat(c.pctChange);
    const sinal = variacao >= 0 ? '▲' : '▼';

    cotacaoEl.innerHTML =
      '<b>' + c.name + '</b><br>' +
      'Compra: <b>' + fmtBRL(taxa) + '</b> · Venda: <b>' + fmtBRL(parseFloat(c.ask)) + '</b><br>' +
      'Máxima do dia: ' + fmtBRL(parseFloat(c.high)) +
      ' · Mínima: ' + fmtBRL(parseFloat(c.low)) + '<br>' +
      'Variação: ' + sinal + ' ' + variacao.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + '%<br>' +
      'Cotação de: ' + c.create_date;

    statusEl.textContent = '1 dólar = ' + fmtBRL(taxa) + ' · 1 real = ' + fmtUSD(1 / taxa);
    converter('usd');
  } catch (erro) {
    statusEl.textContent = 'Não consegui consultar a API agora. Verifique sua conexão e tente atualizar.';
    statusEl.classList.add('erro');
    if (!taxa) cotacaoEl.textContent = 'Cotação indisponível no momento.';
  }
}

usdInput.addEventListener('input', () => converter('usd'));
brlInput.addEventListener('input', () => converter('brl'));
document.querySelectorAll('.atalhos button').forEach(botao => {
  botao.addEventListener('click', () => {
    usdInput.value = botao.dataset.valor;
    converter('usd');
  });
});
document.getElementById('atualizar').addEventListener('click', buscarCotacao);

buscarCotacao();
