// Teste da Etapa 4E no navegador real (registro R08). Executado pela IA; NÃO faz parte do npm test (D-ARQ-6).
// Como repetir: npm run build && npm run preview  (em outro terminal)
//   node docs/evidencias/4E-teste-navegador.mjs "C:/Program Files/Google/Chrome/Application/chrome.exe" http://localhost:4173/ docs/evidencias <pasta-temporaria-de-perfil>
// Usa só o protocolo DevTools do Chrome e o WebSocket do Node 22+, sem dependências.
import { spawn } from "node:child_process";
import fs from "node:fs";

const [chrome, url, pastaEv, perfil] = process.argv.slice(2);
const PORTA = 9333;
const proc = spawn(chrome, [
  "--headless=new", `--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`,
  "--window-size=1000,760", "--no-first-run", "--no-default-browser-check", "about:blank",
]);

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 50 && !alvo; i++) {
  await espera(200);
  try {
    const lista = await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json();
    alvo = lista.find((t) => t.type === "page");
  } catch {}
}
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));

let id = 0;
const pendentes = new Map();
const errosConsole = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pendentes.has(msg.id)) { pendentes.get(msg.id)(msg); pendentes.delete(msg.id); }
  if (msg.method === "Runtime.exceptionThrown") errosConsole.push(msg.params.exceptionDetails.text);
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") errosConsole.push(JSON.stringify(msg.params.args));
  if (msg.method === "Page.javascriptDialogOpening") errosConsole.push("DIÁLOGO ABERTO: " + msg.params.message);
});
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; pendentes.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const avaliar = async (expr) => (await cdp("Runtime.evaluate", { expression: expr, returnByValue: true })).result.result.value;

await cdp("Page.enable"); await cdp("Runtime.enable");

const TECLAS = { Enter: 13, ArrowUp: 38, ArrowDown: 40 };
async function tecla(nome) {
  const base = { key: nome, code: nome, windowsVirtualKeyCode: TECLAS[nome] };
  await cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...base });
  await espera(30);
}
async function digitar(texto) { if (texto) await cdp("Input.insertText", { text: texto }); }
async function comando(texto) { await digitar(texto); await tecla("Enter"); }
const tela = () => avaliar(`({
  linhas: [...document.querySelectorAll("#saida > div")].map(d => d.textContent),
  prompt: document.querySelector("#prompt").textContent,
  valor: document.querySelector("#entrada").value,
  cursor: document.querySelector("#entrada").selectionStart,
  foco: document.activeElement && document.activeElement.id,
  elementosNaSaida: [...document.querySelectorAll("#saida *")].filter(e => e.tagName !== "DIV").length,
})`);
async function print(nome) {
  const { data } = (await cdp("Page.captureScreenshot", { format: "png" })).result;
  fs.writeFileSync(`${pastaEv}/${nome}`, Buffer.from(data, "base64"));
}
async function abrir() {
  await cdp("Page.navigate", { url });
  await espera(800);
}

const relatorio = [];
let ok = 0, falhas = 0;
function conferir(desc, esperado, observado) {
  const passou = JSON.stringify(esperado) === JSON.stringify(observado);
  passou ? ok++ : falhas++;
  relatorio.push(`${passou ? "OK   " : "FALHA"} ${desc}\n      esperado:  ${JSON.stringify(esperado)}\n      observado: ${JSON.stringify(observado)}`);
}

// 1. Início (RF01)
await abrir();
let t = await tela();
conferir("RF01: abertura com 3 linhas ao abrir a página", 3, t.linhas.length);
conferir("RF01: prompt inicial", "estagiario@servidor:/home/estagiario$", t.prompt);
conferir("foco já no campo ao abrir a página", "entrada", t.foco);
await print("4E-01-inicio.png");

// 2. Partida completa só pelo teclado (RF01-RF23)
const solucao = ["help", "ls", "cat LEIA-ME.txt", "cd /home/admin", "ls", "cat bilhete.txt", "unlock senha-errada", "unlock girassol",
  "ls", "ls -a", "cat .anotacoes", "grep CHAVE /var/log/sistema.log", "unlock pinguim", "hint",
  "cat instrucoes.txt", "cat /etc/fragmento1.txt", "cd /home/admin", "ls -a", "cat .fragmento2.txt", "grep FRAGMENTO /var/log/acessos.log"];
for (const c of solucao) await comando(c);
t = await tela();
conferir("eco da linha digitada com o prompt", true, t.linhas.includes("estagiario@servidor:/home/admin$ grep FRAGMENTO /var/log/acessos.log"));
conferir("RF22: senha errada na tela", true, t.linhas.includes("unlock: senha incorreta"));
conferir("RF21: troca para a fase 3", true, t.linhas.includes("Senha correta! Indo para a fase 3."));
conferir("RF11: grep do 3º fragmento na tela", "[11:51] FRAGMENTO 3/3: de", t.linhas.at(-1));
await print("4E-02-fase3-fragmentos.png");
await comando("unlock liberdade");
t = await tela();
conferir("RF23: vitória como última linha", "Parabéns! Você escapou do servidor.", t.linhas.at(-1));
conferir("campo limpo depois do Enter", "", t.valor);
const rolagem = await avaliar(`Math.abs(window.scrollY + innerHeight - document.documentElement.scrollHeight) < 4`);
conferir("rolou até o fim depois do comando", true, rolagem);
await print("4E-03-vitoria.png");

// 3. clear (RF14): na fase 1, em /home/admin, com várias linhas na tela
await abrir();
for (const c of ["ls", "cd /home/admin", "cat bilhete.txt"]) await comando(c);
const antes = (await tela()).linhas.length;
await comando("clear");
t = await tela();
conferir(`RF14: clear apaga as ${antes} linhas da saída, inclusive o eco`, 0, t.linhas.length);
conferir("RF14: prompt continua em /home/admin", "estagiario@servidor:/home/admin$", t.prompt);
await print("4E-04-clear.png");
await comando("pwd");
conferir("RF14: pwd depois do clear", "/home/admin", (await tela()).linhas.at(-1));
await tecla("ArrowUp"); await tecla("ArrowUp");
conferir("RF14: clear não apaga o histórico (↑↑ mostra clear)", "clear", (await tela()).valor);

// 4. Setas (RF24): critério com ls, "" e pwd
await abrir();
await comando("ls"); await comando(""); await comando("pwd");
const vistos = [];
for (const s of ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown"]) { await tecla(s); vistos.push((await tela()).valor); }
conferir("RF24: ↑ ↑ ↑ ↓ ↓ com ls, vazio e pwd", ["pwd", "ls", "ls", "pwd", ""], vistos);
t = await tela();
conferir("RF18: Enter vazio só ecoa o prompt, sem erro", [true, false],
  [t.linhas.includes("estagiario@servidor:/home/estagiario$ "), t.linhas.some((l) => l.includes("não encontrado"))]);
await tecla("ArrowUp");
t = await tela();
conferir("RF24: cursor no fim do texto trazido pela ↑", t.valor.length, t.cursor);
await print("4E-05-setas.png");

// 5. Segurança: texto com HTML aparece como texto, sem criar elementos
await abrir();
await comando('<img src=x onerror="alert(1)"><b>negrito</b>');
t = await tela();
conferir("segurança: HTML digitado não vira elemento", 0, t.elementosNaSaida);
conferir("segurança: aparece como texto na mensagem de erro", true, t.linhas.at(-1).startsWith("<img"));
await print("4E-06-seguranca.png");

// 6. Clique na página devolve o foco ao campo
await avaliar(`document.querySelector("#entrada").blur()`);
await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: 500, y: 600, button: "left", clickCount: 1 });
await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: 500, y: 600, button: "left", clickCount: 1 });
await espera(50);
conferir("clique na página devolve o foco ao campo", "entrada", (await tela()).foco);

conferir("nenhum erro no console nem diálogo aberto", [], errosConsole);

const versao = (await cdp("Browser.getVersion")).result.product;
console.log(`Navegador: ${versao} (headless)\nURL: ${url}\n`);
console.log(relatorio.join("\n"));
console.log(`\n${ok} verificações OK, ${falhas} falhas`);
ws.close(); proc.kill();
