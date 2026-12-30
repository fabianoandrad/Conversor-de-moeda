# Conversor de Moeda — Dólar para Real

Página única (`index.html` + `app.js`) que consulta a API externa pública da AwesomeAPI
(`https://economia.awesomeapi.com.br/json/last/USD-BRL`), mostra a cotação na
tela e converte valores nos dois sentidos (USD ⇄ BRL).

## Como rodar

- **No computador:** baixe e descompacte o pacote mantendo `index.html` e
  `app.js` na mesma pasta, e abra o `index.html` com dois cliques — ele abre
  no navegador. Não precisa instalar nada nem de servidor.
- **No celular:** baixe o arquivo e abra com o navegador do aparelho.
- Precisa de internet, porque a cotação vem da API externa.

## O que a página mostra

- Cotação de compra e venda, máxima e mínima do dia, variação e horário
- Conversão ao digitar, nos dois sentidos
- Atalhos de valores (US$ 50 a US$ 1.000)
- Gráfico e lista dos últimos 7 dias (mesmo conteúdo no celular e no computador)
- Botão "Atualizar cotação"

## Estrutura

- `index.html` — estrutura da página
- `style.css` — estilo (modo dark) da aplicação toda
- `app.js` — script separado: consulta a API, mostra a cotação e converte
