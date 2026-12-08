# Loot Box de Cachorros

## O que a página faz
Abre pacotes virtuais consultando a **Dog CEO API** (`GET https://dog.ceo/api/breeds/image/random`), extrai a raça (e variação, quando existir) a partir da URL da imagem, sorteia uma raridade segundo as probabilidades definidas (**Comum** 70%, **Raro** 20%, **Épico** 8% e **Lendário** 2%) e revela a carta com animação e tratamento de erros.

## Como abrir
1. Acede à pasta `atividades/semana-final/loot-box/`.
2. Abre o ficheiro `index.html` num navegador web (ou utiliza um servidor local, como o Live Server) e abre as Ferramentas de Desenvolvedor (`F12`) para inspecionar consola e rede.

## Resultado das falhas simuladas
1. **Endereço que não existe (`https://dog.ceo/api/breed/xyz/images/random`):** *(preencher com o status HTTP/mensagem obtida e confirmar que o botão volta a ficar ativo)*.
2. **Sem rede (`F12` > aba Rede > `Offline`):** *(preencher com a mensagem de erro exibida na página e o comportamento após desativar o modo offline)*.
3. **Demora (`AbortSignal.timeout(1)`):** *(preencher com o erro de timeout registado e a mensagem apresentada ao utilizador)*.
