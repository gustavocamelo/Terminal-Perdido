// Gera a tabela de casos de teste de docs/03-testes.md (Etapa 5, registro R09).
// Cada caso é executado de verdade no código: a coluna "observado" é a saída real, não um texto copiado.
// Uso: node tests/tabela-testes.mjs > docs/evidencias/5-tabela-testes.md
// (não é um arquivo *.test.js, então não roda no npm test; os mesmos casos já são testados lá.)
import { criarJogo, executar, prompt } from "../src/game.js";
import { criarHistorico, adicionar, anterior, proximo } from "../src/historico.js";
import { FASES } from "../src/levels.js";
import { FT1, FT2 } from "./fixtures.js";

const jogo = (fases = [FT1, FT2]) => criarJogo(fases).estado;

// Executa as linhas em sequência; devolve a saída da última e o estado final.
function jogar(estado, linhas) {
  let r = { saida: [], novoEstado: estado };
  for (const linha of linhas) r = executar(r.novoEstado, linha);
  return r;
}

// Prepara: comandos digitados antes da ação. Ação: a linha testada. Ver: o que observar.
function caso(id, rf, tipo, estadoTexto, prepara, acao, esperado, ver = (r) => r.saida) {
  return { id, rf, tipo, estadoTexto, prepara, acao, esperado, ver };
}

const saidaJunta = (r) => r.saida.join(" / ");
const pwdDepois = (r) => executar(r.novoEstado, "pwd").saida[0];

const CASOS = [
  caso("T01", "RF01", "típico", "jogo criado com FT1", [], null, "Você está preso no servidor. | estagiario@servidor:/home/estagiario$"),
  caso("T02", "RF02", "típico", "FT1", [], "help", "9 linhas: ls, cd, pwd, cat, grep, clear, help, hint, unlock", (r) => `${r.saida.length} linhas: ${r.saida.map((l) => l.split(" - ")[0]).join(", ")}`),
  caso("T03", "RF03", "típico", "FT1, /home/estagiario", [], "pwd", "/home/estagiario", saidaJunta),
  caso("T04", "RF04", "típico", "FT1, /home/estagiario", [], "ls", "docs/ / LEIA-ME.txt", saidaJunta),
  caso("T05", "RF05", "típico", "FT1, /home/estagiario", [], "ls -a", ".segredo.txt / docs/ / LEIA-ME.txt", saidaJunta),
  caso("T06", "RF06", "típico", "FT1, /home/estagiario", [], "cd docs", "/home/estagiario/docs", pwdDepois),
  caso("T07", "RF06", "fronteira", "FT1, /home/admin", ["cd /home/admin"], "cd .backup", "/home/admin/.backup", pwdDepois),
  caso("T08", "RF07", "fronteira", "FT1, /", ["cd /"], "cd ..", "sem saída; pwd = /", (r) => `${r.saida.length ? saidaJunta(r) : "sem saída"}; pwd = ${pwdDepois(r)}`),
  caso("T09", "RF07", "fronteira", "FT1, /home", ["cd /home"], "cd ../../..", "sem saída; pwd = /", (r) => `${r.saida.length ? saidaJunta(r) : "sem saída"}; pwd = ${pwdDepois(r)}`),
  caso("T10", "RF08", "erro", "FT1, /home/estagiario", [], "cd nada", "cd: nada: diretório não encontrado; pwd = /home/estagiario", (r) => `${saidaJunta(r)}; pwd = ${pwdDepois(r)}`),
  caso("T11", "RF08", "erro", "FT1, /home/estagiario", [], "cd LEIA-ME.txt", "cd: LEIA-ME.txt: não é um diretório", saidaJunta),
  caso("T12", "RF09", "típico", "FT1, /home/estagiario", [], "cat .segredo.txt", "A palavra é capivara.", saidaJunta),
  caso("T13", "RF10", "erro", "FT1, /home/estagiario", [], "cat docs", "cat: docs: é um diretório", saidaJunta),
  caso("T14", "RF11", "típico", "FT1, /home/estagiario", [], "grep senha docs/log.txt", "SENHA: capivara / senhas antigas apagadas", saidaJunta),
  caso("T15", "RF12", "erro", "FT1, /home/estagiario", [], "grep senha nada.txt", "grep: nada.txt: arquivo não encontrado", saidaJunta),
  caso("T16", "RF13", "erro", "FT1", [], "grep senha", "uso: grep <palavra> <arquivo>", saidaJunta),
  caso("T17", "RF14", "típico", "FT1, /home/estagiario/docs", ["cd docs"], "clear", "limpar = true; pwd = /home/estagiario/docs", (r) => `limpar = ${r.limpar}; pwd = ${pwdDepois(r)}`),
  caso("T18", "RF15", "erro", "FT1", [], "abc", "abc: comando não encontrado. Digite help para ver os comandos.", saidaJunta),
  caso("T19", "RF15", "fronteira", "FT1", [], "constructor", "constructor: comando não encontrado. Digite help para ver os comandos.", saidaJunta),
  caso("T20", "RF16", "típico", "FT1, /home/estagiario", [], "LS", "docs/ / LEIA-ME.txt", saidaJunta),
  caso("T21", "RF17", "fronteira", "FT1, /home/estagiario", [], "   cat    LEIA-ME.txt  ", "Bem-vindo ao servidor.", saidaJunta),
  caso("T22", "RF18", "fronteira", "FT1", [], "   ", "sem saída; estado igual", (r) => `${r.saida.length ? saidaJunta(r) : "sem saída"}; estado ${r.novoEstado === r.antes ? "igual" : "mudou"}`),
  caso("T23", "RF19", "típico", "FT1", [], "hint", "Leia o LEIA-ME.", saidaJunta),
  caso("T24", "RF20", "típico", "FT1", [], "unlock CapiVara", "Senha correta! Indo para a fase 2. / Fase 2: a sala do admin.", saidaJunta),
  caso("T25", "RF20", "fronteira", "FT1", [], "unlock capi vara", "unlock: senha incorreta", saidaJunta),
  caso("T26", "RF21", "típico", "FT1, /home/estagiario/docs", ["cd docs"], "unlock capivara", "pwd = /home/admin; ls = fim.txt; hint = Leia o fim.", (r) => `pwd = ${pwdDepois(r)}; ls = ${executar(r.novoEstado, "ls").saida.join(", ")}; hint = ${executar(r.novoEstado, "hint").saida[0]}`),
  caso("T27", "RF22", "fronteira", "FT1", Array(10).fill("unlock tatu"), "unlock capivara", "10 recusas e depois a fase 2", (r) => `${r.recusas} recusas e depois ${r.saida[0] === "Senha correta! Indo para a fase 2." ? "a fase 2" : r.saida[0]}`),
  caso("T28", "RF23", "típico", "FT2 (última fase)", ["unlock capivara"], "unlock tatu", "Parabéns! Você escapou do servidor.", saidaJunta),
  caso("T29", "D-ARQ-7", "fronteira", "depois da vitória", ["unlock capivara", "unlock tatu"], "unlock xyz", "Parabéns! Você escapou do servidor.", saidaJunta),
  caso("T30", "RF25", "típico", "FT1, /home/admin", ["cd /home/admin"], "cd", "/home/estagiario", pwdDepois),
  caso("T31", "RF26", "erro", "FT1, /home/estagiario", [], "grep tatu docs/log.txt", "grep: nenhuma linha encontrada", saidaJunta),
  caso("T32", "RF27", "típico", "FT1, /home/estagiario", [], "ls -a /home/admin", ".backup/ / bilhete.txt", saidaJunta),
  caso("T33", "RF28", "fronteira", "FT1, /home/estagiario", [], "cd DOCS", "/home/estagiario/docs", pwdDepois),
  caso("T34", "RF29", "fronteira", "FT1, /home/estagiario", [], "cat LEIA-ME.txt outro.txt", "Bem-vindo ao servidor.", saidaJunta),
  caso("T35", "RF30", "fronteira", "FT1, /home/estagiario", [], "ls leia-me.txt", "LEIA-ME.txt", saidaJunta),
  caso("T36", "RF31", "fronteira", "FT1, /home/estagiario", [], "LS -LA", ".segredo.txt / docs/ / LEIA-ME.txt", saidaJunta),
  caso("T37", "RF32", "típico", "fase com abertura \"linha 1\\nlinha 2\"", [], null, "2 linhas: linha 1 | linha 2"),
  caso("T38", "RF21–RF23", "típico", "fases reais (src/levels.js)", ["(solução das 5 fases, 30 comandos)"], "unlock meianoite", "Parabéns! Você escapou do servidor.", saidaJunta),
];

const SOLUCAO_REAL = ["help", "ls", "cat LEIA-ME.txt", "cd /home/admin", "ls", "cat bilhete.txt", "unlock girassol",
  "ls", "ls -a", "cat .anotacoes", "grep CHAVE /var/log/sistema.log", "unlock pinguim",
  "cat instrucoes.txt", "ls /etc", "cat /etc/fragmento1.txt", "cd /home/admin", "ls", "ls -a", "cat .fragmento2.txt",
  "grep FRAGMENTO /var/log/acessos.log", "unlock liberdade",
  "cat LEIA-ME.txt", "grep OK inventario.txt", "cd fev", "ls -a", "cat .chave.txt", "unlock tartaruga",
  "ls -a", "cat .aviso", "grep 23:59 /var/log/desligamento.log"];

function observar(c) {
  if (c.id === "T01") {
    const { estado, saida } = criarJogo([FT1, FT2]);
    return `${saida.join(" / ")} | ${prompt(estado)}`;
  }
  if (c.id === "T37") {
    const fase = { ...FT1, abertura: "linha 1\nlinha 2" };
    const { saida } = criarJogo([fase, FT2]);
    return `${saida.length} linhas: ${saida.join(" | ")}`;
  }
  if (c.id === "T38") return c.ver(jogar(jogo(FASES), [...SOLUCAO_REAL, c.acao]));

  const antes = jogar(jogo(), c.prepara).novoEstado;
  const r = executar(antes, c.acao);
  r.antes = antes;
  if (c.id === "T27") {
    let e = jogo(), recusas = 0;
    for (const l of c.prepara) { const x = executar(e, l); if (x.saida[0] === "unlock: senha incorreta") recusas++; e = x.novoEstado; }
    r.recusas = recusas;
  }
  return Array.isArray(c.ver(r)) ? c.ver(r).join(" / ") : c.ver(r);
}

// RF24: o histórico é testado pela função, com as entradas do critério.
function observarHistorico() {
  let h = ["ls", "", "pwd"].reduce(adicionar, criarHistorico());
  const vistos = [];
  for (const seta of ["↑", "↑", "↑", "↓", "↓"]) {
    const r = seta === "↑" ? anterior(h) : proximo(h);
    vistos.push(r.texto === "" ? "(vazio)" : r.texto);
    h = r.historico;
  }
  return vistos.join(", ");
}

const esc = (t) => String(t).replace(/\|/g, "\\|");
const linhas = ["| ID | RF | Tipo | Estado inicial | Ação | Esperado | Observado | Resultado |", "| --- | --- | --- | --- | --- | --- | --- | --- |"];
let passou = 0;
for (const c of CASOS) {
  const obs = observar(c);
  const ok = obs === c.esperado;
  if (ok) passou++;
  const acao = c.acao === null ? "iniciar o jogo" : `\`${c.acao}\``;
  const prep = c.prepara.length ? ` (antes: ${c.prepara.length > 3 ? `${c.prepara.length}× \`${c.prepara[0]}\`` : c.prepara.map((p) => `\`${p}\``).join(", ")})` : "";
  linhas.push(`| ${c.id} | ${c.rf} | ${c.tipo} | ${esc(c.estadoTexto)}${prep} | ${esc(acao)} | ${esc(c.esperado)} | ${esc(obs)} | ${ok ? "passou" : "**FALHOU**"} |`);
}
const hist = observarHistorico();
const histOk = hist === "pwd, ls, ls, pwd, (vazio)";
if (histOk) passou++;
linhas.push(`| T39 | RF24 | fronteira | histórico com \`ls\`, \`""\`, \`pwd\` | ↑ ↑ ↑ ↓ ↓ | pwd, ls, ls, pwd, (vazio) | ${hist} | ${histOk ? "passou" : "**FALHOU**"} |`);

console.log(linhas.join("\n"));
console.log(`\n${passou} de ${CASOS.length + 1} casos passaram (gerado em ${new Date().toISOString().slice(0, 10)}).`);