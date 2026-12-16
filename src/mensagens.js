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
  prompt: (dir) => `estagiario@servidor:${dir}$`,
};
