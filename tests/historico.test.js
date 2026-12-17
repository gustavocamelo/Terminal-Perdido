import { describe, it, expect } from "vitest";
import { criarHistorico, adicionar, anterior, proximo } from "../src/historico.js";

// Adiciona várias linhas em sequência, como se o jogador apertasse Enter em cada uma.
const com = (...linhas) => linhas.reduce(adicionar, criarHistorico());

// Aperta uma sequência de setas ("↑" ou "↓") e devolve os textos mostrados no campo.
function apertar(h, ...setas) {
  const textos = [];
  for (const seta of setas) {
    const r = seta === "↑" ? anterior(h) : proximo(h);
    textos.push(r.texto);
    h = r.historico;
  }
  return { textos, historico: h };
}

describe("criarHistorico", () => {
  it("RF24: começa vazio", () => {
    expect(criarHistorico()).toEqual({ itens: [], posicao: 0 });
  });
});

describe("critério do RF24", () => {
  it("RF24: ls, vazio e pwd → ↑ pwd, ↑ ls, ↑ ls, ↓ pwd, ↓ campo vazio", () => {
    const h = com("ls", "", "pwd");
    expect(apertar(h, "↑", "↑", "↑", "↓", "↓").textos).toEqual(["pwd", "ls", "ls", "pwd", ""]);
  });

  it("RF24: entradas vazias e só com espaços não entram", () => {
    expect(com("ls", "", "   ", "\t", "pwd").itens).toEqual(["ls", "pwd"]);
  });

  it("RF24: comandos que deram erro também entram", () => {
    expect(com("abc", "cat nada.txt").itens).toEqual(["abc", "cat nada.txt"]);
  });

  it("RF24: guarda a linha como foi digitada, com maiúsculas", () => {
    expect(com("LS -A").itens).toEqual(["LS -A"]);
  });
});

describe("fronteiras", () => {
  it("RF24: ↑ e ↓ com o histórico vazio deixam o campo vazio", () => {
    expect(apertar(criarHistorico(), "↑", "↓", "↑").textos).toEqual(["", "", ""]);
  });

  it("RF24: ↓ sem ter apertado ↑ deixa o campo vazio e não sai do fim", () => {
    const h = com("ls", "pwd");
    const r = apertar(h, "↓", "↓");
    expect(r.textos).toEqual(["", ""]);
    expect(r.historico.posicao).toBe(2);
    // Depois disso, ↑ ainda mostra o mais recente.
    expect(anterior(r.historico).texto).toBe("pwd");
  });

  it("RF24: ↓ depois do fim continua no campo vazio", () => {
    const h = com("ls");
    expect(apertar(h, "↑", "↓", "↓", "↓").textos).toEqual(["ls", "", "", ""]);
  });

  it("RF24: um comando novo depois de navegar vai para o fim, e ↑ começa por ele", () => {
    let h = apertar(com("ls", "pwd", "help"), "↑", "↑").historico; // parado em "pwd"
    h = adicionar(h, "cat LEIA-ME.txt");
    expect(h.itens).toEqual(["ls", "pwd", "help", "cat LEIA-ME.txt"]);
    expect(apertar(h, "↑", "↑").textos).toEqual(["cat LEIA-ME.txt", "help"]);
  });

  it("RF24: entrada vazia depois de navegar volta a posição para o fim", () => {
    let h = apertar(com("ls", "pwd"), "↑", "↑").historico; // parado em "ls"
    h = adicionar(h, "");
    expect(h.itens).toEqual(["ls", "pwd"]);
    expect(anterior(h).texto).toBe("pwd");
  });

  it("RF24: o mesmo comando repetido entra duas vezes, como no bash sem configuração", () => {
    expect(com("ls", "ls").itens).toEqual(["ls", "ls"]);
  });
});

describe("imutabilidade", () => {
  it("RF24: adicionar, anterior e proximo não alteram o histórico recebido", () => {
    const h = com("ls", "pwd");
    const copia = structuredClone(h);
    adicionar(h, "help");
    anterior(h);
    proximo(h);
    adicionar(h, "");
    expect(h).toEqual(copia);
  });
});
