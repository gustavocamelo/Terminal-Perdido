// ÚNICO módulo que toca no DOM (D-ARQ-1). Toda a lógica fica em game.js e historico.js.
// Segurança: o texto vai para a tela só com textContent, nunca com innerHTML.
import { criarJogo, executar, prompt } from "./game.js";
import { MSG } from "./mensagens.js";
import { criarHistorico, adicionar, anterior, proximo } from "./historico.js";

export function iniciarUI(doc, fases) {
  const saida = doc.querySelector("#saida");
  const elPrompt = doc.querySelector("#prompt");
  const entrada = doc.querySelector("#entrada");

  // Uma linha de texto vira um <div>; textContent mostra "<b>" como texto, sem interpretar.
  function mostrar(linha, classe) {
    const div = doc.createElement("div");
    div.className = classe;
    div.textContent = linha;
    saida.append(div);
  }

  // Tela de fim: banner, campo de entrada travado e botão para recomeçar (recarrega a página).
  function mostrarFim() {
    for (const linha of MSG.fim(estado.fases.length)) mostrar(linha, "linha fim");
    entrada.disabled = true;
    entrada.placeholder = MSG.fimDeJogo;
    const botao = doc.createElement("button");
    botao.type = "button";
    botao.className = "reiniciar";
    botao.textContent = MSG.jogarDeNovo;
    botao.addEventListener("click", () => doc.defaultView.location.reload());
    saida.append(botao);
    botao.focus();
  }

  function atualizarPrompt() {
    elPrompt.textContent = prompt(estado);
  }

  const inicio = criarJogo(fases);
  let estado = inicio.estado;
  let historico = criarHistorico();

  for (const linha of inicio.saida) mostrar(linha, "linha");
  atualizarPrompt();

  function enviar() {
    const linha = entrada.value;
    historico = adicionar(historico, linha);

    // Eco da linha digitada, como num terminal de verdade (PROJETO.md, seção 6).
    mostrar(`${prompt(estado)} ${linha}`, "linha eco");

    const r = executar(estado, linha);
    // clear apaga tudo, inclusive o eco (RF14).
    if (r.limpar) saida.replaceChildren();
    for (const texto of r.saida) mostrar(texto, "linha");

    estado = r.novoEstado;
    atualizarPrompt();
    entrada.value = "";
    // A vitória na última fase encerra o jogo e mostra a tela de fim.
    if (estado.venceu) mostrarFim();
    // Rola até o fim da página, para o prompt continuar à vista com a margem de baixo
    // (scrollIntoView no campo o deixava colado na borda da janela; ver R08).
    const pagina = doc.scrollingElement;
    pagina.scrollTop = pagina.scrollHeight;
  }

  // Coloca o texto do histórico no campo, com o cursor no fim.
  function preencher({ historico: novo, texto }) {
    historico = novo;
    entrada.value = texto;
    entrada.setSelectionRange(texto.length, texto.length);
  }

  entrada.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      enviar();
    } else if (evento.key === "ArrowUp") {
      // preventDefault impede o navegador de levar o cursor para o início do campo.
      evento.preventDefault();
      preencher(anterior(historico));
    } else if (evento.key === "ArrowDown") {
      evento.preventDefault();
      preencher(proximo(historico));
    }
  });

  // Clicar em qualquer lugar da página volta o foco para o campo,
  // exceto quando o jogador está selecionando texto para copiar.
  doc.addEventListener("click", () => {
    if (doc.getSelection().toString() === "") entrada.focus();
  });

  entrada.focus();
}