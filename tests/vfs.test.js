import { describe, it, expect } from "vitest";
import { resolverCaminho, listar, ehDiretorio } from "../src/vfs.js";
import { FT1 } from "./fixtures.js";

const HOME = "/home/estagiario";
const resolver = (caminho, atual = HOME) => resolverCaminho(FT1.raiz, atual, caminho);
const no = (caminho) => resolver(caminho).no;

describe("listar", () => {
  it("RF04: omite ocultos, ordena em minúsculas e marca diretórios com /", () => {
    expect(listar(no(HOME), false)).toEqual(["docs/", "LEIA-ME.txt"]);
  });

  it("RF05: inclui ocultos quando pedido, sem . e ..", () => {
    expect(listar(no(HOME), true)).toEqual([".segredo.txt", "docs/", "LEIA-ME.txt"]);
  });

  it("RF04: diretório vazio devolve lista vazia", () => {
    expect(listar({ tipo: "dir", filhos: {} }, true)).toEqual([]);
  });

  it("RF04: diretório só com ocultos parece vazio", () => {
    const soOculto = { tipo: "dir", filhos: { ".x": { tipo: "arquivo", conteudo: "" } } };
    expect(listar(soOculto, false)).toEqual([]);
  });

  it("RF27: lista outro diretório a partir do caminho resolvido", () => {
    expect(listar(no("docs"), false)).toEqual(["log.txt"]);
    expect(listar(no("/home/admin"), true)).toEqual([".backup/", "bilhete.txt"]);
  });
});

describe("resolverCaminho: diretórios", () => {
  it.each([
    ["docs", "/home/estagiario/docs"],
    ["/home/admin", "/home/admin"],
    ["/home/admin/.backup", "/home/admin/.backup"],
    ["../admin/.backup", "/home/admin/.backup"],
    [".", HOME],
    ["./docs/.", "/home/estagiario/docs"],
    ["docs/..", HOME],
  ])("RF06: resolve %s", (caminho, esperado) => {
    const r = resolver(caminho);
    expect(r.ok).toBe(true);
    expect(r.caminho).toBe(esperado);
    expect(ehDiretorio(r.no)).toBe(true);
  });

  it.each([
    ["docs/", "/home/estagiario/docs"],
    ["docs//log.txt", "/home/estagiario/docs/log.txt"],
    ["//home///admin//", "/home/admin"],
  ])("RF06: aceita barras duplas e final em %s", (caminho, esperado) => {
    expect(resolver(caminho).caminho).toBe(esperado);
  });

  it("RF06: / devolve a própria raiz", () => {
    expect(resolver("/")).toEqual({ ok: true, caminho: "/", no: FT1.raiz });
  });

  it("RF06: relativo a partir da raiz não gera barra dupla", () => {
    expect(resolver("home", "/").caminho).toBe("/home");
  });

  it.each([
    ["..", HOME, "/home"],
    ["..", "/", "/"],
    ["../../..", "/home", "/"],
    ["/../../home", HOME, "/home"],
  ])("RF07: %s a partir de %s resulta em %s", (caminho, atual, esperado) => {
    expect(resolver(caminho, atual).caminho).toBe(esperado);
  });
});

describe("resolverCaminho: erros", () => {
  it.each(["nada", "/nada", "docs/nada", "nada/..", "..."])(
    "RF08: caminho inexistente %s falha",
    (caminho) => {
      expect(resolver(caminho)).toEqual({ ok: false });
    },
  );

  it.each(["LEIA-ME.txt/", "LEIA-ME.txt/.", "LEIA-ME.txt/..", "LEIA-ME.txt/x"])(
    "RF08: arquivo usado como diretório em %s falha",
    (caminho) => {
      expect(resolver(caminho)).toEqual({ ok: false });
    },
  );

  it("RF08: caminho de arquivo resolve, mas não é diretório", () => {
    expect(ehDiretorio(no("LEIA-ME.txt"))).toBe(false);
  });

  it.each(["constructor", "toString", "__proto__"])(
    "RF10: nome herdado do JavaScript (%s) não é arquivo",
    (caminho) => {
      expect(resolver(caminho)).toEqual({ ok: false });
    },
  );
});

describe("resolverCaminho: arquivos e maiúsculas", () => {
  it.each([
    ["LEIA-ME.txt", "Bem-vindo ao servidor."],
    [".segredo.txt", "A palavra é capivara."],
    ["/home/admin/bilhete.txt", "Procure no log."],
  ])("RF09: encontra o conteúdo de %s", (caminho, conteudo) => {
    expect(no(caminho).conteudo).toBe(conteudo);
  });

  it("RF28: ignora maiúsculas e devolve os nomes reais", () => {
    expect(resolver("leia-me.TXT").caminho).toBe("/home/estagiario/LEIA-ME.txt");
    expect(resolver("/HOME/Estagiario/DOCS").caminho).toBe("/home/estagiario/docs");
  });

  it("RF06: não altera a árvore", () => {
    const antes = structuredClone(FT1.raiz);
    resolver("../admin/../estagiario/docs");
    listar(no(HOME), true);
    expect(FT1.raiz).toEqual(antes);
  });
});
