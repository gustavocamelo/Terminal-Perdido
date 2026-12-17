// Motor do jogo: cria o estado, despacha cada linha digitada e implementa help, hint e unlock.
import { analisar } from "./parser.js";
import { COMANDOS } from "./commands.js";
import { MSG } from "./mensagens.js";

function resultado(saida, novoEstado) {
  return { saida, novoEstado, limpar: false };
}

// Abertura e dica podem ter várias linhas; a saída é sempre uma lista de linhas, como no cat (RF32).
function emLinhas(texto) {
  return texto.split("\n");
}

export function faseAtual(estado) {
  return estado.fases[estado.indiceFase];
}

export function prompt(estado) {
  return MSG.prompt(estado.diretorio);
}

export function criarJogo(fases) {
  const estado = { fases, indiceFase: 0, diretorio: fases[0].diretorioInicial, venceu: false };
  return { estado, saida: emLinhas(fases[0].abertura) };
}

function help(estado) {
  // Uma linha por comando, na ordem de TODOS_COMANDOS (RF02).
  const linhas = Object.entries(TODOS_COMANDOS).map(
    ([nome, comando]) => `${nome} - ${comando.descricao}`,
  );
  return resultado(linhas, estado);
}

function hint(estado) {
  return resultado(emLinhas(faseAtual(estado).dica), estado);
}

function unlock(estado, args) {
  // Depois da vitória, qualquer unlock só repete a mensagem de vitória (D-ARQ-7, A16).
  if (estado.venceu) return resultado([MSG.vitoria], estado);

  if (args.length === 0) return resultado([MSG.uso("unlock", TODOS_COMANDOS.unlock.uso)], estado);

  // O parser separou a senha em palavras; juntamos de volta com um espaço (RF20).
  const tentativa = args.join(" ").trim().toLowerCase();
  if (tentativa !== faseAtual(estado).senha.toLowerCase()) {
    return resultado([MSG.senhaIncorreta], estado);
  }

  const ultima = estado.indiceFase === estado.fases.length - 1;
  if (ultima) return resultado([MSG.vitoria], { ...estado, venceu: true });

  // Próxima fase: nova árvore, novo diretório inicial e nova dica (RF21).
  const indiceFase = estado.indiceFase + 1;
  const novaFase = estado.fases[indiceFase];
  return resultado([MSG.senhaCorreta(indiceFase + 1), ...emLinhas(novaFase.abertura)], {
    ...estado,
    indiceFase,
    diretorio: novaFase.diretorioInicial,
  });
}

export const TODOS_COMANDOS = {
  ...COMANDOS,
  help: { executar: help, descricao: "mostra esta lista de comandos", uso: null },
  hint: { executar: hint, descricao: "mostra uma dica da fase atual", uso: null },
  unlock: { executar: unlock, descricao: "tenta a senha para passar de fase", uso: "<senha>" },
};

export function executar(estado, linha) {
  const { comando, args } = analisar(linha);

  // Enter com a linha vazia: só um novo prompt, sem erro (RF18).
  if (comando === null) return resultado([], estado);

  // Object.hasOwn evita que nomes herdados do JavaScript, como "constructor", virem comandos.
  if (!Object.hasOwn(TODOS_COMANDOS, comando)) {
    return resultado([MSG.comandoDesconhecido(comando)], estado);
  }

  return TODOS_COMANDOS[comando].executar(estado, args);
}
