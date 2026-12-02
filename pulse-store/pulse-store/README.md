# Pulse Store: vitrine de e-commerce com JSON e DOM

Atividade: Vitrine de E-commerce com JSON e Manipulação do DOM. Nicho: periféricos de computador.

## Como rodar (VS Code)
1. Abra a pasta `pulse-store` no VS Code.
2. Instale a extensão **Live Server** (Ritwick Dey).
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

Abrir o `index.html` direto pela pasta (file://) não funciona: o navegador bloqueia o `fetch()`. A página mostra um aviso explicando isso.

## Arquivos
| Arquivo | Papel |
|---|---|
| `produtos.json` | 10 produtos com id, nome, categoria, preco, emEstoque, imagem |
| `index.html` | Esqueleto: header, main vazio e footer (nenhum card escrito à mão) |
| `style.css` | Visual estilo Apple: tokens, vidro, grid responsivo, modo escuro |
| `script.js` | fetch + try/catch, renderização por DOM, estoque, filtros, busca, carrinho |
| `images/` | Ilustrações dos produtos em SVG |

## Requisitos da atividade
- fetch() com try/catch e mensagem amigável: `carregarProdutos` e `iniciar`.
- Preço em R$: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Estoque: `emEstoque: false` gera card com opacidade reduzida, etiqueta "Esgotado" e botão `disabled`.
- Bônus feitos: filtro por categoria (`.filter()`), busca em tempo real (evento `input`), contador de carrinho. Extra: ordenação por preço e nome.

## Segurança
Os textos do JSON passam por `escapar()` antes do `innerHTML`, para nunca virarem código HTML.
