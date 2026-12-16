import { describe, it, expect } from "vitest";
import { COMANDOS } from "../src/commands.js";
import { MSG } from "../src/mensagens.js";
import { FT1, FT2 } from "./fixtures.js";

const HOME = "/home/estagiario";

// Estado com FT1 e FT2, como game.js vai criar na 4C.
const criarEstado = (diretorio = HOME, indiceFase = 0) => ({
  fases: [FT1, FT2],
  indiceFase,
  diretorio,
  venceu: false,
});

// Executa um comando: rodar(estado, "cd", "docs").
const rodar = (estado, nome, ...args) => COMANDOS[nome].executar(estado, args);
const saida = (nome, ...args) => rodar(criarEstado(), nome, ...args).saida;

// Executa "cd <caminho>" e devolve o diretório resultante (equivale a cd + pwd).
const cdPara = (estado, ...args) => rodar(estado, "cd", ...args).novoEstado.diretorio;

describe("COMANDOS", () => {
  it("RF02: tem os 6 comandos de terminal, cada um com descrição", () => {
    expect(Object.keys(COMANDOS)).toEqual(["ls", "cd", "pwd", "cat", "grep", "clear"]);
    for (const { executar, descricao } of Object.values(COMANDOS)) {
      expect(typeof executar).toBe("function");
      expect(descricao.length).toBeGreaterThan(0);
    }
  });
});

describe("pwd", () => {
  it("RF03: mostra o diretório atual", () => {
    expect(saida("pwd")).toEqual([HOME]);
  });

  it("RF29: ignora argumentos a mais", () => {
    expect(saida("pwd", "abc")).toEqual([HOME]);
  });
});

describe("ls", () => {
  it("RF04: lista os não ocultos, ordenados, com / nos diretórios", () => {
    expect(saida("ls")).toEqual(["docs/", "LEIA-ME.txt"]);
  });

  it("RF05: ls -a inclui os ocultos, sem . e ..", () => {
    expect(saida("ls", "-a")).toEqual([".segredo.txt", "docs/", "LEIA-ME.txt"]);
  });

  it.each(["-la", "-al", "-A", "-LA"])("RF31: ls %s vale como ls -a", (opcao) => {
    expect(saida("ls", opcao)).toEqual([".segredo.txt", "docs/", "LEIA-ME.txt"]);
  });

  it("RF31: outras opções são ignoradas sem erro", () => {
    expect(saida("ls", "-l")).toEqual(["docs/", "LEIA-ME.txt"]);
  });

  it("RF27: lista outro diretório sem mudar o diretório atual", () => {
    const estado = criarEstado();
    const r = rodar(estado, "ls", "docs");
    expect(r.saida).toEqual(["log.txt"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF27: -a antes ou depois do caminho", () => {
    expect(saida("ls", "-a", "/home/admin")).toEqual([".backup/", "bilhete.txt"]);
    expect(saida("ls", "/home/admin", "-a")).toEqual([".backup/", "bilhete.txt"]);
  });

  it("RF27: diretório inexistente mostra erro", () => {
    expect(saida("ls", "nada")).toEqual([MSG.dirNaoEncontrado("ls", "nada")]);
    expect(saida("ls", "nada")).toEqual(["ls: nada: diretório não encontrado"]);
  });

  it("RF30: caminho de arquivo mostra o nome real do arquivo", () => {
    expect(saida("ls", "LEIA-ME.txt")).toEqual(["LEIA-ME.txt"]);
    expect(saida("ls", "leia-me.txt")).toEqual(["LEIA-ME.txt"]);
    expect(saida("ls", "-a", "docs/log.txt")).toEqual(["log.txt"]);
  });

  it("RF29: usa só o primeiro caminho e ignora os extras", () => {
    expect(saida("ls", "docs", "/home/admin")).toEqual(["log.txt"]);
  });

  it("RF28: ls aceita maiúsculas diferentes das reais", () => {
    expect(saida("ls", "DOCS")).toEqual(["log.txt"]);
  });
});

describe("cd", () => {
  it("RF06: entra em diretório relativo, absoluto e oculto", () => {
    const emDocs = criarEstado();
    expect(cdPara(emDocs, "docs")).toBe("/home/estagiario/docs");

    const emAdmin = rodar(criarEstado(), "cd", "/home/admin").novoEstado;
    expect(emAdmin.diretorio).toBe("/home/admin");

    const emBackup = rodar(emAdmin, "cd", ".backup").novoEstado;
    expect(emBackup.diretorio).toBe("/home/admin/.backup");
    expect(MSG.prompt(emBackup.diretorio).endsWith("/home/admin/.backup$")).toBe(true);
  });

  it("RF06: cd com sucesso não mostra nada", () => {
    expect(saida("cd", "docs")).toEqual([]);
  });

  it.each([
    [HOME, "..", "/home"],
    ["/", "..", "/"],
    ["/home", "../../..", "/"],
  ])("RF07: em %s, cd %s vai para %s sem erro", (atual, caminho, esperado) => {
    const r = rodar(criarEstado(atual), "cd", caminho);
    expect(r.saida).toEqual([]);
    expect(r.novoEstado.diretorio).toBe(esperado);
  });

  it("RF08: diretório inexistente mostra erro e mantém o diretório", () => {
    const estado = criarEstado();
    const r = rodar(estado, "cd", "nada");
    expect(r.saida).toEqual(["cd: nada: diretório não encontrado"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF08: arquivo mostra erro e mantém o diretório", () => {
    const estado = criarEstado();
    const r = rodar(estado, "cd", "LEIA-ME.txt");
    expect(r.saida).toEqual(["cd: LEIA-ME.txt: não é um diretório"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF25: cd sem argumento volta ao diretório inicial da fase", () => {
    const r = rodar(criarEstado("/home/admin"), "cd");
    expect(r.saida).toEqual([]);
    expect(r.novoEstado.diretorio).toBe(HOME);
  });

  it("RF25: o diretório inicial é o da fase atual, não o da primeira", () => {
    expect(cdPara(criarEstado("/home", 1))).toBe("/home/admin");
  });

  it("RF28: cd DOCS guarda o nome real", () => {
    expect(cdPara(criarEstado(), "DOCS")).toBe("/home/estagiario/docs");
  });

  it("RF29: ignora argumentos a mais", () => {
    expect(cdPara(criarEstado(), "docs", "/home/admin")).toBe("/home/estagiario/docs");
  });

  it("RF06: cd muda só o diretório; o resto do estado continua igual", () => {
    const estado = criarEstado();
    const novo = rodar(estado, "cd", "docs").novoEstado;
    expect(novo).toEqual({ ...estado, diretorio: "/home/estagiario/docs" });
    expect(estado.diretorio).toBe(HOME);
  });
});

describe("cat", () => {
  it.each([
    ["LEIA-ME.txt", "Bem-vindo ao servidor."],
    [".segredo.txt", "A palavra é capivara."],
    ["/home/admin/bilhete.txt", "Procure no log."],
  ])("RF09: cat %s mostra o conteúdo", (caminho, conteudo) => {
    expect(saida("cat", caminho)).toEqual([conteudo]);
  });

  it("RF09: arquivo com várias linhas vira várias linhas de saída", () => {
    expect(saida("cat", "docs/log.txt")).toEqual([
      "disco ok",
      "SENHA: capivara",
      "senhas antigas apagadas",
    ]);
  });

  it("RF10: arquivo inexistente mostra erro", () => {
    expect(saida("cat", "nada.txt")).toEqual(["cat: nada.txt: arquivo não encontrado"]);
  });

  it("RF10: diretório mostra erro e não muda o estado", () => {
    const estado = criarEstado();
    const r = rodar(estado, "cat", "docs");
    expect(r.saida).toEqual(["cat: docs: é um diretório"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF13: cat sem argumento mostra o uso", () => {
    const estado = criarEstado();
    const r = rodar(estado, "cat");
    expect(r.saida).toEqual(["uso: cat <arquivo>"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF28: cat leia-me.txt encontra LEIA-ME.txt", () => {
    expect(saida("cat", "leia-me.txt")).toEqual(["Bem-vindo ao servidor."]);
  });

  it("RF29: cat com dois arquivos mostra só o primeiro", () => {
    expect(saida("cat", "LEIA-ME.txt", "outro.txt")).toEqual(["Bem-vindo ao servidor."]);
  });
});

describe("grep", () => {
  it("RF11: mostra as linhas com o trecho, na ordem, sem diferenciar maiúsculas", () => {
    expect(saida("grep", "senha", "docs/log.txt")).toEqual([
      "SENHA: capivara",
      "senhas antigas apagadas",
    ]);
    expect(saida("grep", "DISCO", "/home/estagiario/docs/log.txt")).toEqual(["disco ok"]);
  });

  it("RF11: a palavra pode ser parte de outra palavra", () => {
    expect(saida("grep", "apag", "docs/log.txt")).toEqual(["senhas antigas apagadas"]);
  });

  it("RF12: arquivo inexistente mostra erro", () => {
    expect(saida("grep", "senha", "nada.txt")).toEqual(["grep: nada.txt: arquivo não encontrado"]);
  });

  it("RF12: diretório mostra erro", () => {
    expect(saida("grep", "senha", "docs")).toEqual(["grep: docs: é um diretório"]);
  });

  it.each([[[]], [["senha"]]])("RF13: grep com argumentos %j mostra o uso", (args) => {
    const estado = criarEstado();
    const r = rodar(estado, "grep", ...args);
    expect(r.saida).toEqual(["uso: grep <palavra> <arquivo>"]);
    expect(r.novoEstado).toBe(estado);
  });

  it("RF26: nenhuma linha encontrada", () => {
    expect(saida("grep", "tatu", "docs/log.txt")).toEqual(["grep: nenhuma linha encontrada"]);
  });

  it("RF29: ignora argumentos depois do arquivo", () => {
    expect(saida("grep", "disco", "docs/log.txt", "extra")).toEqual(["disco ok"]);
  });
});

describe("clear", () => {
  it("RF14: devolve limpar: true e mantém diretório e fase", () => {
    const estado = criarEstado("/home/estagiario/docs");
    const r = rodar(estado, "clear");
    expect(r).toEqual({ saida: [], novoEstado: estado, limpar: true });
  });

  it("RF14: os outros comandos devolvem limpar: false", () => {
    for (const nome of ["ls", "cd", "pwd", "cat", "grep"]) {
      expect(rodar(criarEstado(), nome).limpar).toBe(false);
    }
  });
});

describe("fases e imutabilidade", () => {
  it("RF21: os comandos usam o sistema de arquivos da fase atual", () => {
    const naFase2 = criarEstado("/home/admin", 1);
    expect(rodar(naFase2, "ls").saida).toEqual(["fim.txt"]);
    expect(rodar(naFase2, "cat", "/home/estagiario/LEIA-ME.txt").saida).toEqual([
      "cat: /home/estagiario/LEIA-ME.txt: arquivo não encontrado",
    ]);
  });

  it("RF06: nenhum comando altera o estado recebido nem as fases", () => {
    const estado = criarEstado();
    const antes = structuredClone(estado);
    const chamadas = [
      ["ls", "-a"],
      ["cd", "docs"],
      ["cd"],
      ["pwd"],
      ["cat", "LEIA-ME.txt"],
      ["grep", "senha", "docs/log.txt"],
      ["clear"],
    ];
    for (const [nome, ...args] of chamadas) rodar(estado, nome, ...args);
    expect(estado).toEqual(antes);
  });
});
