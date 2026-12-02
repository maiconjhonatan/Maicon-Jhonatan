/**
 * Pulse Store: vitrine dinâmica
 * Fluxo: fetch(produtos.json) -> estado -> filtrar/ordenar -> renderizar cards no DOM.
 */
'use strict';

const CAMINHO_JSON = 'produtos.json';
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const vitrine = document.getElementById('vitrine');
const filtros = document.getElementById('filtros');
const campoBusca = document.getElementById('busca');
const campoOrdem = document.getElementById('ordem');
const contador = document.getElementById('contador');
const sacola = document.getElementById('sacola');
const toast = document.getElementById('toast');

const estado = { produtos: [], categoria: 'Todos', termo: '', ordem: 'padrao', itensNaSacola: 0 };
let temporizadorToast;

/* Evita que texto do JSON vire HTML (XSS) ao usar innerHTML */
function escapar(texto) {
  const mapa = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(texto).replace(/[&<>"']/g, (c) => mapa[c]);
}

/* Remove acentos e caixa para a busca ("audio" encontra "Áudio") */
function normalizar(texto) {
  return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/* ---------- Carregamento ---------- */
function mostrarEsqueletos() {
  vitrine.innerHTML = '<div class="esqueleto"></div>'.repeat(8);
}

function mostrarErro(mensagem) {
  vitrine.setAttribute('aria-busy', 'false');
  vitrine.innerHTML = `<div class="vazio"><strong>Não foi possível carregar a vitrine</strong>${escapar(mensagem)}<br><button type="button" class="chip" id="tentar">Tentar de novo</button></div>`;
  document.getElementById('tentar').addEventListener('click', iniciar);
}

async function carregarProdutos() {
  const resposta = await fetch(CAMINHO_JSON);
  if (!resposta.ok) throw new Error(`O servidor respondeu com erro ${resposta.status}.`);
  const dados = await resposta.json();
  if (!Array.isArray(dados)) throw new Error('O catálogo precisa ser uma lista de produtos.');
  return dados;
}

async function iniciar() {
  vitrine.setAttribute('aria-busy', 'true');
  mostrarEsqueletos();
  try {
    estado.produtos = await carregarProdutos();
    montarFiltros();
    renderizar();
  } catch (erro) {
    console.error(erro);
    const local = location.protocol === 'file:'
      ? 'Abra o projeto com a extensão Live Server do VS Code: o navegador bloqueia fetch() em arquivos abertos direto da pasta.'
      : 'Confira se o arquivo produtos.json está na mesma pasta do index.html.';
    mostrarErro(local);
  }
}

/* ---------- Filtros ---------- */
function montarFiltros() {
  const categorias = ['Todos', ...new Set(estado.produtos.map((p) => p.categoria))];
  filtros.innerHTML = categorias
    .map((c) => `<button type="button" class="chip" data-categoria="${escapar(c)}" aria-pressed="${c === estado.categoria}">${escapar(c)}</button>`)
    .join('');
}

function produtosVisiveis() {
  const termo = normalizar(estado.termo);
  let lista = estado.produtos
    .filter((p) => estado.categoria === 'Todos' || p.categoria === estado.categoria)
    .filter((p) => normalizar(p.nome).includes(termo));

  if (estado.ordem === 'menor') lista = [...lista].sort((a, b) => a.preco - b.preco);
  if (estado.ordem === 'maior') lista = [...lista].sort((a, b) => b.preco - a.preco);
  if (estado.ordem === 'nome') lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return lista;
}

/* ---------- Renderização ---------- */
function criarCard(produto) {
  const card = document.createElement('article');
  card.classList.add('card');
  if (!produto.emEstoque) card.classList.add('card--esgotado');

  const parcela = moeda.format(produto.preco / 10);
  card.innerHTML = `
    <div class="card__imagem">
      <img src="${escapar(produto.imagem)}" alt="${escapar(produto.nome)}" width="600" height="600" loading="lazy">
      ${produto.emEstoque ? '' : '<span class="etiqueta">Esgotado</span>'}
    </div>
    <div class="card__corpo">
      <p class="card__categoria">${escapar(produto.categoria)}</p>
      <h2>${escapar(produto.nome)}</h2>
      <p class="card__preco">${moeda.format(produto.preco)}<small>ou 10x de ${parcela} sem juros</small></p>
      <button type="button" class="comprar" data-id="${produto.id}" ${produto.emEstoque ? '' : 'disabled'}>
        ${produto.emEstoque ? 'Comprar' : 'Indisponível'}
      </button>
    </div>`;
  return card;
}

function renderizar() {
  const lista = produtosVisiveis();
  vitrine.setAttribute('aria-busy', 'false');
  vitrine.replaceChildren();

  if (lista.length === 0) {
    vitrine.innerHTML = '<div class="vazio"><strong>Nenhum produto encontrado</strong>Tente outro nome ou volte para todas as categorias.<br><button type="button" class="chip" id="limpar">Limpar filtros</button></div>';
    document.getElementById('limpar').addEventListener('click', limparFiltros);
    return;
  }
  const fragmento = document.createDocumentFragment();
  lista.forEach((produto) => fragmento.appendChild(criarCard(produto)));
  vitrine.appendChild(fragmento);
}

function limparFiltros() {
  estado.categoria = 'Todos';
  estado.termo = '';
  campoBusca.value = '';
  montarFiltros();
  renderizar();
}

/* ---------- Sacola ---------- */
function avisar(texto) {
  toast.textContent = texto;
  toast.classList.add('visivel');
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.remove('visivel'), 2200);
}

function adicionarAoCarrinho(id, botao) {
  const produto = estado.produtos.find((p) => p.id === id);
  if (!produto || !produto.emEstoque) return;

  estado.itensNaSacola += 1;
  contador.textContent = estado.itensNaSacola;
  contador.classList.add('visivel');
  contador.classList.remove('pulo');
  void contador.offsetWidth; // reinicia a animação
  contador.classList.add('pulo');
  sacola.setAttribute('aria-label', `Sacola: ${estado.itensNaSacola} ${estado.itensNaSacola === 1 ? 'item' : 'itens'}`);

  botao.textContent = 'Adicionado';
  botao.classList.add('ok');
  setTimeout(() => { botao.textContent = 'Comprar'; botao.classList.remove('ok'); }, 1200);
  avisar(`${produto.nome} foi adicionado à sacola.`);
}

/* ---------- Eventos ---------- */
filtros.addEventListener('click', (e) => {
  const botao = e.target.closest('[data-categoria]');
  if (!botao) return;
  estado.categoria = botao.dataset.categoria;
  filtros.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === botao)));
  renderizar();
});

campoBusca.addEventListener('input', () => { estado.termo = campoBusca.value; renderizar(); });
campoOrdem.addEventListener('change', () => { estado.ordem = campoOrdem.value; renderizar(); });

vitrine.addEventListener('click', (e) => {
  const botao = e.target.closest('.comprar');
  if (botao && !botao.disabled) adicionarAoCarrinho(Number(botao.dataset.id), botao);
});

iniciar();
