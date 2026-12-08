const API_URL = "https://dog.ceo/api/breeds/image/random";
const TIMEOUT_MS = 8000;

const RARIDADES = [
  { nome: "Comum", chance: 70, classeCss: "comum" },
  { nome: "Raro", chance: 20, classeCss: "raro" },
  { nome: "Épico", chance: 8, classeCss: "epico" },
  { nome: "Lendário", chance: 2, classeCss: "lendario" },
];

const botaoAbrir = document.querySelector("#btn-abrir");
const cartaElemento = document.querySelector("#carta");
const fotoElemento = document.querySelector("#foto");
const racaElemento = document.querySelector("#raca");
const raridadeElemento = document.querySelector("#raridade");
const statusElemento = document.querySelector("#status");

// TODO 1: Buscar cachorro na API com fetch, timeout e verificação de status
async function buscarCachorro(url = API_URL, timeoutMs = TIMEOUT_MS) {
  const resposta = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status} ao consultar a API.`);
  }

  const dados = await resposta.json();

  if (dados.status !== "success" || typeof dados.message !== "string") {
    throw new Error(dados.message || "Resposta inválida da Dog CEO API.");
  }

  return dados.message;
}

// TODO 2: Extrair raça e variação da URL após /breeds/
function extrairRaca(urlImagem) {
  const match = urlImagem.match(/\/breeds\/([^/]+)\//i);
  if (!match) {
    return "raça desconhecida";
  }

  const slug = match[1].toLowerCase();
  const partes = slug.split("-");

  if (partes.length > 1) {
    const racaPrincipal = partes[0];
    const variacao = partes.slice(1).join(" ");
    return `${racaPrincipal} (${variacao})`;
  }

  return partes[0];
}

// TODO 3: Sortear raridade (70% Comum, 20% Raro, 8% Épico, 2% Lendário)
function sortearRaridade() {
  const sorteio = Math.random() * 100;
  let acumulado = 0;

  for (const item of RARIDADES) {
    acumulado += item.chance;
    if (sorteio < acumulado) {
      return item;
    }
  }

  return RARIDADES[0];
}

function carregarImagem(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => reject(new Error("Não foi possível carregar a imagem do cachorro."));
    img.src = url;
  });
}

function limparClassesRaridade(elemento) {
  if (!elemento) return;
  for (const item of RARIDADES) {
    elemento.classList.remove(item.classeCss);
  }
}

function atualizarStatus(texto) {
  if (statusElemento) {
    statusElemento.textContent = texto;
  }
}

// TODO 4 e TODO 5: Abrir pacote, revelar carta e tratar falhas com try/catch/finally
async function abrirPacote() {
  if (botaoAbrir) {
    botaoAbrir.disabled = true;
  }

  atualizarStatus("A abrir pacote...");

  if (cartaElemento) {
    cartaElemento.classList.remove("revelada");
    cartaElemento.classList.add("tremendo");
  }

  try {
    const urlImagem = await buscarCachorro();
    const racaFormatada = extrairRaca(urlImagem);
    const raridade = sortearRaridade();

    await carregarImagem(urlImagem);

    if (fotoElemento) {
      fotoElemento.src = urlImagem;
      fotoElemento.alt = `Fotografia de um cachorro da raça ${racaFormatada}`;
    }

    if (racaElemento) {
      racaElemento.textContent = racaFormatada;
    }

    if (raridadeElemento) {
      raridadeElemento.textContent = raridade.nome;
      limparClassesRaridade(raridadeElemento);
      raridadeElemento.classList.add(raridade.classeCss);
    }

    if (cartaElemento) {
      limparClassesRaridade(cartaElemento);
      cartaElemento.classList.add(raridade.classeCss, "revelada");
    }

    atualizarStatus(`Carta revelada: ${racaFormatada} (${raridade.nome})`);
  } catch (erro) {
    console.error("Erro ao abrir o pacote:", erro);

    let mensagemErro = "Ocorreu um erro ao abrir o pacote. Tenta novamente.";

    if (erro && (erro.name === "TimeoutError" || erro.name === "AbortError")) {
      mensagemErro = "A requisição demorou demasiado e atingiu o tempo limite (timeout).";
    } else if (erro instanceof TypeError) {
      mensagemErro = "Sem ligação à rede ou falha ao comunicar com a API.";
    } else if (erro && erro.message) {
      mensagemErro = erro.message;
    }

    atualizarStatus(mensagemErro);
  } finally {
    if (cartaElemento) {
      cartaElemento.classList.remove("tremendo");
    }

    if (botaoAbrir) {
      botaoAbrir.disabled = false;
    }
  }
}

if (botaoAbrir) {
  botaoAbrir.addEventListener("click", abrirPacote);
}
