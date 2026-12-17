// Histórico das setas ↑/↓ (RF24). Separado da tela para poder ser testado sem navegador.
// Historico = { itens: string[], posicao: number }
// posicao === itens.length significa "fora do histórico", com o campo de entrada vazio.

export function criarHistorico() {
  return { itens: [], posicao: 0 };
}

export function adicionar(h, linha) {
  // Entradas vazias ou só com espaços não entram (A7), como no RF18.
  if (linha.trim() === "") return { ...h, posicao: h.itens.length };

  const itens = [...h.itens, linha];
  // Depois de um novo comando, a próxima ↑ começa do mais recente.
  return { itens, posicao: itens.length };
}

export function anterior(h) {
  if (h.itens.length === 0) return { historico: h, texto: "" };

  // No primeiro item, continua nele.
  const posicao = Math.max(0, h.posicao - 1);
  return { historico: { ...h, posicao }, texto: h.itens[posicao] };
}

export function proximo(h) {
  // Depois do último item, volta ao campo vazio e para ali.
  const posicao = Math.min(h.itens.length, h.posicao + 1);
  const texto = posicao < h.itens.length ? h.itens[posicao] : "";
  return { historico: { ...h, posicao }, texto };
}
