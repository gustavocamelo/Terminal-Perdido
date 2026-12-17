import { describe, it, expect } from "vitest";
import { criarJogo, executar, prompt, faseAtual, TODOS_COMANDOS } from "../src/game.js";
import { MSG } from "../src/mensagens.js";
import { FT1, FT2 } from "./fixtures.js";

const novoJogo = () => criarJogo([FT1, FT2]).estado;

// Executa várias linhas em sequência, como um jogador; devolve a saída da última e o estado final.
function jogar(estado, ...linhas) {
  let r = { saida: [], novoEstado: estado, limpar: false };
  for (const linha of linhas) r = executar(r.novoEstado, linha);
  return r;
}

// Estado já na fase 2 (FT2), depois de acertar a senha da FT1.
const naFase2 = () => jogar(novoJogo(), "unlock capivara").novoEstado;

describe("criarJogo e prompt", () => {
  it("RF01: mostra a abertura da primeira fase e o prompt inicial", () => {
    const { estado, saida } = criarJogo([FT1, FT2]);
    expect(saida).toEqual(["Você está preso no servidor."]);
    expect(prompt(estado)).toBe("estagiario@servidor:/home/estagiario$");
  });

  it("RF01: começa na fase 0, no diretório inicial, sem vitória", () => {
    expect(novoJogo()).toEqual({
      fases: [FT1, FT2],
      indiceFase: 0,
      diretorio: "/home/estagiario",
      venceu: false,
    });
    expect(faseAtual(novoJogo())).toBe(FT1);
  });

  it("RF06: o prompt acompanha o diretório atual", () => {
    const estado = jogar(novoJogo(), "cd docs").novoEstado;
    expect(prompt(estado)).toBe("estagiario@servidor:/home/estagiario/docs$");
  });
});

describe("TODOS_COMANDOS e help", () => {
  it("RF02: as descrições do help vêm de MSG.descricao, uma para cada comando (A13)", () => {
    expect(Object.keys(MSG.descricao).sort()).toEqual(Object.keys(TODOS_COMANDOS).sort());
    for (const [nome, comando] of Object.entries(TODOS_COMANDOS)) {
      expect(comando.descricao).toBe(MSG.descricao[nome]);
    }
  });

  it("RF02: TODOS_COMANDOS tem os 9 comandos no formato de COMANDOS", () => {
    expect(Object.keys(TODOS_COMANDOS)).toHaveLength(9);
    for (const comando of Object.values(TODOS_COMANDOS)) {
      expect(typeof comando.executar).toBe("function");
      expect(comando).toHaveProperty("descricao");
      expect(comando).toHaveProperty("uso");
    }
  });

  it("RF02: help lista os 9 comandos no formato <comando> - <descrição>", () => {
    const linhas = executar(novoJogo(), "help").saida;
    expect(linhas).toHaveLength(9);

    const nomes = linhas.map((linha) => linha.split(" - ")[0]);
    expect(nomes.sort()).toEqual(
      ["cat", "cd", "clear", "grep", "help", "hint", "ls", "pwd", "unlock"],
    );
    for (const linha of linhas) {
      expect(linha).toMatch(/^[a-z]+ - .+$/);
    }
  });
});

describe("executar: linha digitada", () => {
  it.each(["", "   "])("RF18: linha vazia (%j) não mostra nada e não muda o estado", (linha) => {
    const estado = novoJogo();
    expect(executar(estado, linha)).toEqual({ saida: [], novoEstado: estado, limpar: false });
    expect(executar(estado, linha).novoEstado).toBe(estado);
  });

  it("RF15: comando desconhecido sugere o help e não muda o estado", () => {
    const estado = novoJogo();
    const r = executar(estado, "abc");
    expect(r.saida).toEqual(["abc: comando não encontrado. Digite help para ver os comandos."]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF15: comando fora do escopo (rm) também é desconhecido", () => {
    expect(executar(novoJogo(), "rm LEIA-ME.txt").saida).toEqual([MSG.comandoDesconhecido("rm")]);
  });

  it("RF15: comando desconhecido em maiúsculas aparece em minúsculas na mensagem", () => {
    expect(executar(novoJogo(), "ABC").saida).toEqual([MSG.comandoDesconhecido("abc")]);
  });

  // Só nomes já em minúsculas servem: o parser converte "toString" em "tostring", que não é herdado.
  it.each(["constructor", "__proto__"])("RF15: nome herdado do JavaScript (%s) não é comando", (nome) => {
    expect(executar(novoJogo(), nome).saida).toEqual([MSG.comandoDesconhecido(nome)]);
  });

  it("RF16: LS e Pwd dão as mesmas saídas de ls e pwd", () => {
    const estado = novoJogo();
    expect(executar(estado, "LS").saida).toEqual(executar(estado, "ls").saida);
    expect(executar(estado, "Pwd").saida).toEqual(["/home/estagiario"]);
  });

  it("RF17: espaços extras são ignorados", () => {
    expect(executar(novoJogo(), "   cat    LEIA-ME.txt  ").saida).toEqual([
      "Bem-vindo ao servidor.",
    ]);
  });

  it("RF14: clear devolve limpar: true e mantém diretório e fase", () => {
    const estado = jogar(novoJogo(), "cd docs").novoEstado;
    const r = executar(estado, "clear");
    expect(r.limpar).toBe(true);
    expect(r.novoEstado.diretorio).toBe("/home/estagiario/docs");
    expect(r.novoEstado.indiceFase).toBe(0);
  });
});

describe("hint", () => {
  it("RF19: mostra a dica da fase atual", () => {
    expect(executar(novoJogo(), "hint").saida).toEqual(["Leia o LEIA-ME."]);
  });

  it("RF19: na fase 2 a dica muda", () => {
    expect(executar(naFase2(), "hint").saida).toEqual(["Leia o fim."]);
  });
});

describe("unlock", () => {
  it("RF13: unlock sem senha mostra o uso e não muda o estado", () => {
    const estado = novoJogo();
    const r = executar(estado, "unlock");
    expect(r.saida).toEqual(["uso: unlock <senha>"]);
    expect(r.novoEstado).toBe(estado);
  });

  it.each(["unlock CapiVara", "unlock    capivara   ", "UNLOCK CAPIVARA"])(
    "RF20: aceita %j",
    (linha) => {
      expect(executar(novoJogo(), linha).novoEstado.indiceFase).toBe(1);
    },
  );

  it("RF20: senha com espaço no meio é recusada", () => {
    const r = executar(novoJogo(), "unlock capi vara");
    expect(r.saida).toEqual(["unlock: senha incorreta"]);
    expect(r.novoEstado.indiceFase).toBe(0);
  });

  it("RF21: senha correta mostra a mensagem, a abertura e carrega a fase 2", () => {
    const emDocs = jogar(novoJogo(), "cd docs").novoEstado;
    const r = executar(emDocs, "unlock capivara");
    expect(r.saida).toEqual(["Senha correta! Indo para a fase 2.", "Fase 2: a sala do admin."]);

    const estado = r.novoEstado;
    expect(executar(estado, "pwd").saida).toEqual(["/home/admin"]);
    expect(executar(estado, "ls").saida).toEqual(["fim.txt"]);
    expect(executar(estado, "hint").saida).toEqual(["Leia o fim."]);
    expect(executar(estado, "cat /home/estagiario/LEIA-ME.txt").saida).toEqual([
      "cat: /home/estagiario/LEIA-ME.txt: arquivo não encontrado",
    ]);
  });

  it("RF25: depois de passar de fase, cd sem argumento vai para o início da nova fase", () => {
    const emHome = jogar(naFase2(), "cd /home").novoEstado;
    expect(jogar(emHome, "cd", "pwd").saida).toEqual(["/home/admin"]);
  });

  it("RF22: senha errada 10 vezes continua na fase 1, e depois a certa funciona", () => {
    let estado = novoJogo();
    for (let i = 0; i < 10; i++) {
      const r = executar(estado, "unlock tatu");
      expect(r.saida).toEqual(["unlock: senha incorreta"]);
      estado = r.novoEstado;
    }
    expect(estado.indiceFase).toBe(0);
    expect(executar(estado, "unlock capivara").novoEstado.indiceFase).toBe(1);
  });

  it("RF23: senha correta da última fase mostra a vitória", () => {
    const r = executar(naFase2(), "unlock tatu");
    expect(r.saida).toContain("Parabéns! Você escapou do servidor.");
    expect(r.novoEstado.venceu).toBe(true);
  });

  it("RF23: jogo de uma fase só termina no primeiro unlock correto", () => {
    const estado = criarJogo([FT2]).estado;
    expect(executar(estado, "unlock tatu").saida).toEqual([MSG.vitoria]);
  });
});

describe("textos de várias linhas", () => {
  // Variações de FT1 e FT2 com abertura e dica de 2 linhas (fixtures.js não muda).
  const fase1 = { ...FT1, abertura: "linha 1\nlinha 2", dica: "dica 1\ndica 2" };
  const fase2 = { ...FT2, abertura: "fase 2, linha 1\nfase 2, linha 2" };

  it("RF32: a abertura do início do jogo sai em linhas separadas", () => {
    expect(criarJogo([fase1, fase2]).saida).toEqual(["linha 1", "linha 2"]);
  });

  it("RF32: a abertura da nova fase sai em linhas separadas", () => {
    const estado = criarJogo([fase1, fase2]).estado;
    expect(executar(estado, "unlock capivara").saida).toEqual([
      "Senha correta! Indo para a fase 2.",
      "fase 2, linha 1",
      "fase 2, linha 2",
    ]);
  });

  it("RF32: a dica sai em linhas separadas", () => {
    expect(executar(criarJogo([fase1, fase2]).estado, "hint").saida).toEqual(["dica 1", "dica 2"]);
  });
});

describe("depois da vitória (D-ARQ-7)", () => {
  const venceu = () => jogar(naFase2(), "unlock tatu").novoEstado;

  it("RF23: os comandos de terminal continuam funcionando na última fase", () => {
    expect(executar(venceu(), "ls").saida).toEqual(["fim.txt"]);
    expect(executar(venceu(), "cat fim.txt").saida).toEqual(["Quase lá."]);
  });

  it.each(["unlock tatu", "unlock errada", "unlock"])(
    "RF23: %j depois da vitória repete a mensagem de vitória",
    (linha) => {
      const estado = venceu();
      const r = executar(estado, linha);
      expect(r.saida).toEqual([MSG.vitoria]);
      expect(r.novoEstado).toBe(estado);
    },
  );
});

describe("ponta a ponta", () => {
  it("RF01-RF23: joga FT1 → FT2 → vitória só com executar()", () => {
    const inicio = criarJogo([FT1, FT2]);
    let estado = inicio.estado;
    const passo = (linha) => {
      const r = executar(estado, linha);
      estado = r.novoEstado;
      return r.saida;
    };

    expect(inicio.saida).toEqual(["Você está preso no servidor."]);
    expect(passo("help")).toHaveLength(9);
    expect(passo("pwd")).toEqual(["/home/estagiario"]);
    expect(passo("ls")).toEqual(["docs/", "LEIA-ME.txt"]);
    expect(passo("cat LEIA-ME.txt")).toEqual(["Bem-vindo ao servidor."]);
    expect(passo("ls -a")).toEqual([".segredo.txt", "docs/", "LEIA-ME.txt"]);
    expect(passo("cat .segredo.txt")).toEqual(["A palavra é capivara."]);
    expect(passo("cd docs")).toEqual([]);
    expect(passo("grep senha log.txt")).toEqual(["SENHA: capivara", "senhas antigas apagadas"]);
    expect(passo("unlock senha-errada")).toEqual(["unlock: senha incorreta"]);
    expect(passo("unlock capivara")).toEqual([
      "Senha correta! Indo para a fase 2.",
      "Fase 2: a sala do admin.",
    ]);
    expect(prompt(estado)).toBe("estagiario@servidor:/home/admin$");
    expect(passo("hint")).toEqual(["Leia o fim."]);
    expect(passo("cat fim.txt")).toEqual(["Quase lá."]);
    expect(passo("unlock tatu")).toEqual(["Parabéns! Você escapou do servidor."]);
    expect(estado.venceu).toBe(true);
  });
});

describe("imutabilidade", () => {
  it("RF06: nenhuma linha altera o estado recebido nem as fases", () => {
    const estado = novoJogo();
    const antes = structuredClone(estado);
    const linhas = ["help", "hint", "cd docs", "unlock errada", "unlock", "unlock capivara", "clear", ""];
    for (const linha of linhas) executar(estado, linha);
    expect(estado).toEqual(antes);

    const fase2 = naFase2();
    const antesFase2 = structuredClone(fase2);
    executar(fase2, "unlock tatu");
    expect(fase2).toEqual(antesFase2);
  });
});
