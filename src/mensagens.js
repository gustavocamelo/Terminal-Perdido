// Todos os textos exibidos ao jogador (D5: português; pendência A8: revisar).
export const MSG = {
  naoEncontrado: (cmd, alvo) => `${cmd}: ${alvo}: arquivo não encontrado`,
  dirNaoEncontrado: (cmd, alvo) => `${cmd}: ${alvo}: diretório não encontrado`,
  naoEhDiretorio: (cmd, alvo) => `${cmd}: ${alvo}: não é um diretório`,
  ehDiretorio: (cmd, alvo) => `${cmd}: ${alvo}: é um diretório`,
  uso: (cmd, sintaxe) => `uso: ${cmd} ${sintaxe}`,
  comandoDesconhecido: (cmd) =>
    `${cmd}: comando não encontrado. Digite help para ver os comandos.`,
  grepVazio: "grep: nenhuma linha encontrada",
  senhaIncorreta: "unlock: senha incorreta",
  senhaCorreta: (n) => `Senha correta! Indo para a fase ${n}.`,
  vitoria: "Parabéns! Você escapou do servidor.",
  // Tela de fim de jogo, mostrada pela interface depois da vitória (n = número de fases).
  fim: (n) => [
    "",
    "==============================",
    "          FIM DE JOGO",
    "==============================",
    `Você resolveu as ${n} fases e escapou do servidor.`,
    "O desligamento foi cancelado e os dados estão salvos.",
    "Obrigado por jogar Terminal Perdido!",
    "",
  ],
  jogarDeNovo: "Jogar de novo",
  fimDeJogo: "fim de jogo",
  prompt: (dir) => `estagiario@servidor:${dir}$`,
  // Descrições mostradas pelo help, uma por comando (A13: estavam em commands.js e game.js).
  descricao: {
    ls: "lista os arquivos (use -a para ver os ocultos)",
    cd: "entra em um diretório",
    pwd: "mostra o diretório atual",
    cat: "mostra o conteúdo de um arquivo",
    grep: "procura uma palavra dentro de um arquivo",
    clear: "limpa a tela",
    help: "mostra esta lista de comandos",
    hint: "mostra uma dica da fase atual",
    unlock: "tenta a senha para passar de fase",
  },
};