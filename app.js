// API externa pública de cotação (AwesomeAPI) — sem chave.
const API_URL = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';
const API_HISTORICO_URL = 'https://economia.awesomeapi.com.br/json/daily/USD-BRL/7';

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
function desenharGrafico(pontos) {
  const canvas = document.getElementById('grafico');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, pad = 36;
  ctx.clearRect(0, 0, W, H);
  const valores = pontos.map(p => p.valor);
  const min = Math.min(...valores), max = Math.max(...valores);
  const faixa = (max - min) || 0.01;
  const x = i => pad + (i * (W - pad * 2)) / (pontos.length - 1 || 1);
  const y = v => H - pad - ((v - min) / faixa) * (H - pad * 2);

  ctx.strokeStyle = '#3fa97c'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath();
  pontos.forEach((p, i) => i === 0 ? ctx.moveTo(x(i), y(p.valor)) : ctx.lineTo(x(i), y(p.valor)));
  ctx.stroke();

  ctx.fillStyle = '#7fd6ae'; ctx.font = '22px system-ui, sans-serif'; ctx.textAlign = 'center';
  pontos.forEach((p, i) => {
    ctx.beginPath(); ctx.arc(x(i), y(p.valor), 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillText(p.rotulo, x(i), H - 8);
  });
}

async function buscarHistorico() {
  const lista = document.getElementById('lista-historico');
  try {
    const resposta = await fetch(API_HISTORICO_URL);
    if (!resposta.ok) throw new Error('HTTP ' + resposta.status);
    const dados = await resposta.json();
    // A API devolve do mais recente para o mais antigo; invertemos para o gráfico.
    const pontos = dados.slice().reverse().map(d => {
      const data = new Date(Number(d.timestamp) * 1000);
      return {
        valor: parseFloat(d.bid),
        rotulo: data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        dataCompleta: data.toLocaleDateString('pt-BR')
      };
    });
    desenharGrafico(pontos);
    lista.innerHTML = pontos.slice().reverse()
      .map(p => '<li><span>' + p.dataCompleta + '</span><b>' + fmtBRL(p.valor) + '</b></li>')
      .join('');
  } catch (erro) {
    lista.innerHTML = '<li>Histórico indisponível no momento.</li>';
  }
}

document.getElementById('atualizar').addEventListener('click', () => { buscarCotacao(); buscarHistorico(); });

buscarCotacao();
buscarHistorico();
