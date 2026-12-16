import { describe, it, expect } from "vitest";
import { analisar } from "../src/parser.js";

describe("analisar", () => {
  it("RF16: comando em maiúsculas ou misturado vira minúsculas", () => {
    expect(analisar("LS")).toEqual({ comando: "ls", args: [] });
    expect(analisar("Pwd")).toEqual({ comando: "pwd", args: [] });
  });

  it("RF16: argumentos mantêm as maiúsculas digitadas", () => {
    expect(analisar("CAT LEIA-ME.txt")).toEqual({ comando: "cat", args: ["LEIA-ME.txt"] });
  });

  it("RF17: ignora espaços antes, depois e entre as palavras", () => {
    expect(analisar("   cat    LEIA-ME.txt  ")).toEqual({ comando: "cat", args: ["LEIA-ME.txt"] });
  });

  it("RF17: exemplo do PROJETO.md", () => {
    expect(analisar("  LS   -a docs ")).toEqual({ comando: "ls", args: ["-a", "docs"] });
  });

  it("RF17: tabulação também separa palavras", () => {
    expect(analisar("grep\tsenha \t docs/log.txt")).toEqual({
      comando: "grep",
      args: ["senha", "docs/log.txt"],
    });
  });

  it.each(["", "   ", "\t"])("RF18: linha vazia ou só espaços (%j) não tem comando", (linha) => {
    expect(analisar(linha)).toEqual({ comando: null, args: [] });
  });

  it("RF13: comando sem argumentos devolve lista vazia", () => {
    expect(analisar("cat")).toEqual({ comando: "cat", args: [] });
  });
});
