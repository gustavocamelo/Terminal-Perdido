// Comandos de terminal que não dependem de fases: ls, cd, pwd, cat, grep e clear.
// help, hint e unlock ficam em game.js (D-ARQ-5).
import { resolverCaminho, listar, ehDiretorio } from "./vfs.js";
import { MSG } from "./mensagens.js";

// Monta o Resultado. Sem novo estado, o comando devolve o mesmo objeto recebido.
function resultado(saida, novoEstado, limpar = false) {
  return { saida, novoEstado, limpar };
}

// Cada fase tem a sua árvore; os comandos sempre olham a da fase atual.
function faseDoEstado(estado) {
  return estado.fases[estado.indiceFase];
}

function resolver(estado, caminho) {
  return resolverCaminho(faseDoEstado(estado).raiz, estado.diretorio, caminho);
}

// Último nome do caminho absoluto: "/home/estagiario/LEIA-ME.txt" → "LEIA-ME.txt".
function nomeFinal(caminho) {
  return caminho.split("/").pop();
}

// Usado por cat e grep: devolve o nó do arquivo ou a linha de erro pronta.
function abrirArquivo(estado, cmd, caminho) {
  const r = resolver(estado, caminho);
  if (!r.ok) return { erro: MSG.naoEncontrado(cmd, caminho) };
  if (ehDiretorio(r.no)) return { erro: MSG.ehDiretorio(cmd, caminho) };
  return { no: r.no };
}

function ls(estado, args) {
  // "-a", "-la", "-al" e "-A" mostram os ocultos (RF05, RF31); outras opções são ignoradas.
  const incluirOcultos = args.some((arg) => arg.startsWith("-") && arg.toLowerCase().includes("a"));
  // Sem caminho, lista o diretório atual (RF04); argumentos a mais são ignorados (RF29).
  const caminho = args.find((arg) => !arg.startsWith("-")) ?? ".";

  const r = resolver(estado, caminho);
  if (!r.ok) return resultado([MSG.dirNaoEncontrado("ls", caminho)], estado);

  // Arquivo: como no Linux, mostra só o nome dele (RF30).
  if (!ehDiretorio(r.no)) return resultado([nomeFinal(r.caminho)], estado);

  return resultado(listar(r.no, incluirOcultos), estado);
}

function cd(estado, args) {
  // cd sem argumento volta ao diretório inicial da fase atual (RF25).
  if (args.length === 0) {
    return resultado([], { ...estado, diretorio: faseDoEstado(estado).diretorioInicial });
  }

  const caminho = args[0];
  const r = resolver(estado, caminho);
  if (!r.ok) return resultado([MSG.dirNaoEncontrado("cd", caminho)], estado);
  if (!ehDiretorio(r.no)) return resultado([MSG.naoEhDiretorio("cd", caminho)], estado);

  // r.caminho já vem com os nomes reais (RF28), então o prompt mostra "docs" mesmo após "cd DOCS".
  return resultado([], { ...estado, diretorio: r.caminho });
}

function pwd(estado) {
  return resultado([estado.diretorio], estado);
}

function cat(estado, args) {
  if (args.length === 0) return resultado([MSG.uso("cat", COMANDOS.cat.uso)], estado);

  const { no, erro } = abrirArquivo(estado, "cat", args[0]);
  if (erro) return resultado([erro], estado);

  // Cada linha do conteúdo vira uma linha da saída.
  return resultado(no.conteudo.split("\n"), estado);
}

function grep(estado, args) {
  if (args.length < 2) return resultado([MSG.uso("grep", COMANDOS.grep.uso)], estado);

  const [palavra, caminho] = args;
  const { no, erro } = abrirArquivo(estado, "grep", caminho);
  if (erro) return resultado([erro], estado);

  // Busca por trecho, sem diferenciar maiúsculas (D3), mantendo a ordem do arquivo (RF11).
  const procurada = palavra.toLowerCase();
  const linhas = no.conteudo
    .split("\n")
    .filter((linha) => linha.toLowerCase().includes(procurada));

  if (linhas.length === 0) return resultado([MSG.grepVazio], estado);
  return resultado(linhas, estado);
}

function clear(estado) {
  // Quem apaga a tela é ui.js; aqui só avisamos com limpar: true (RF14).
  return resultado([], estado, true);
}

export const COMANDOS = {
  ls: { executar: ls, descricao: "lista os arquivos (use -a para ver os ocultos)", uso: null },
  cd: { executar: cd, descricao: "entra em um diretório", uso: null },
  pwd: { executar: pwd, descricao: "mostra o diretório atual", uso: null },
  cat: { executar: cat, descricao: "mostra o conteúdo de um arquivo", uso: "<arquivo>" },
  grep: {
    executar: grep,
    descricao: "procura uma palavra dentro de um arquivo",
    uso: "<palavra> <arquivo>",
  },
  clear: { executar: clear, descricao: "limpa a tela", uso: null },
};
