import { describe, it, expect } from "vitest";
import { FASES } from "../src/levels.js";
import { criarJogo, executar, faseAtual } from "../src/game.js";
import { resolverCaminho, ehDiretorio } from "../src/vfs.js";
import { MSG } from "../src/mensagens.js";

// Executa várias linhas em sequência, como um jogador; devolve a saída da última e o estado final.
function jogar(estado, ...linhas) {
  let r = { saida: [], novoEstado: estado, limpar: false };
  for (const linha of linhas) r = executar(r.novoEstado, linha);
  return r;
}

const novoJogo = () => criarJogo(FASES).estado;

// Soluções de cada fase, exatamente como um jogador digitaria (também usadas na demonstração).
const SOLUCAO_FASE1 = ["help", "ls", "cat LEIA-ME.txt", "cd /home/admin", "ls", "cat bilhete.txt", "unlock girassol"];
const SOLUCAO_FASE2 = ["ls", "ls -a", "cat .anotacoes", "grep CHAVE /var/log/sistema.log", "unlock pinguim"];
const SOLUCAO_FASE3 = [
  "cat instrucoes.txt",
  "ls /etc",
  "cat /etc/fragmento1.txt",
  "cd /home/admin",
  "ls",
  "ls -a",
  "cat .fragmento2.txt",
  "grep FRAGMENTO /var/log/acessos.log",
  "unlock liberdade",
];

const SOLUCAO_FASE4 = [
  "cat LEIA-ME.txt",
  "grep OK inventario.txt",
  "cd fev",
  "ls -a",
  "cat .chave.txt",
  "unlock tartaruga",
];
const SOLUCAO_FASE5 = [
  "ls -a",
  "cat .aviso",
  "grep 23:59 /var/log/desligamento.log",
  "unlock meianoite",
];
const TODAS_AS_SOLUCOES = [SOLUCAO_FASE1, SOLUCAO_FASE2, SOLUCAO_FASE3, SOLUCAO_FASE4, SOLUCAO_FASE5];

// Estado no início de cada fase, chegando lá pela solução real.
const inicioDaFase = [
  novoJogo(),
  jogar(novoJogo(), ...SOLUCAO_FASE1).novoEstado,
  jogar(novoJogo(), ...SOLUCAO_FASE1, ...SOLUCAO_FASE2).novoEstado,
  jogar(novoJogo(), ...SOLUCAO_FASE1, ...SOLUCAO_FASE2, ...SOLUCAO_FASE3).novoEstado,
  jogar(novoJogo(), ...SOLUCAO_FASE1, ...SOLUCAO_FASE2, ...SOLUCAO_FASE3, ...SOLUCAO_FASE4).novoEstado,
];

// Percorre a árvore e devolve [caminho, nó] de todos os nós, exceto a raiz.
function todosOsNos(no, caminho = "") {
  if (!ehDiretorio(no)) return [];
  return Object.entries(no.filhos).flatMap(([nome, filho]) => [
    [`${caminho}/${nome}`, filho],
    ...todosOsNos(filho, `${caminho}/${nome}`),
  ]);
}

const conteudos = (fase) =>
  todosOsNos(fase.raiz)
    .filter(([, no]) => !ehDiretorio(no))
    .map(([, no]) => no.conteudo);

describe("estrutura das fases", () => {
  it("RF01: existem 5 fases, cada uma com nome, abertura, senha e dica", () => {
    expect(FASES).toHaveLength(5);
    for (const fase of FASES) {
      for (const campo of ["nome", "abertura", "senha", "dica"]) {
        expect(typeof fase[campo]).toBe("string");
        expect(fase[campo].trim()).not.toBe("");
      }
    }
  });

  it.each(FASES.map((f) => [f.nome, f]))("RF01: o diretório inicial da fase %s existe e é um diretório", (_, fase) => {
    const r = resolverCaminho(fase.raiz, "/", fase.diretorioInicial);
    expect(r.ok).toBe(true);
    expect(ehDiretorio(r.no)).toBe(true);
    expect(r.caminho).toBe(fase.diretorioInicial);
  });

  it.each(FASES.map((f) => [f.nome, f]))("RF19: a dica da fase %s não entrega a senha", (_, fase) => {
    expect(fase.dica.toLowerCase()).not.toContain(fase.senha.toLowerCase());
    expect(fase.abertura.toLowerCase()).not.toContain(fase.senha.toLowerCase());
  });

  it("RF20: senhas são uma palavra só, sem espaço e sem acento, e todas diferentes", () => {
    for (const fase of FASES) expect(fase.senha).toMatch(/^[a-z]+$/);
    expect(new Set(FASES.map((f) => f.senha)).size).toBe(FASES.length);
  });

  it.each(FASES.map((f) => [f.nome, f]))(
    "RF17: na fase %s, nenhum nome de arquivo ou pasta tem espaço (o parser não conseguiria digitá-lo)",
    (_, fase) => {
      for (const [caminho] of todosOsNos(fase.raiz)) expect(caminho).not.toMatch(/\s/);
    },
  );

  it.each(FASES.map((f) => [f.nome, f]))("RF09: na fase %s, todo nó é diretório com filhos ou arquivo com texto", (_, fase) => {
    for (const [, no] of todosOsNos(fase.raiz)) {
      if (no.tipo === "dir") expect(typeof no.filhos).toBe("object");
      else {
        expect(no.tipo).toBe("arquivo");
        expect(typeof no.conteudo).toBe("string");
      }
    }
  });
});

describe("fase 1 — Login", () => {
  it("RF01: o jogo começa na fase Login, em /home/estagiario", () => {
    const { estado, saida } = criarJogo(FASES);
    expect(faseAtual(estado).nome).toBe("Login");
    expect(estado.diretorio).toBe("/home/estagiario");
    expect(saida.length).toBeGreaterThan(1); // abertura de várias linhas (RF32)
  });

  it("RF09: o LEIA-ME indica a pasta do bilhete", () => {
    expect(jogar(novoJogo(), "cat LEIA-ME.txt").saida.join("\n")).toContain("/home/admin");
  });

  it("RF09: o bilhete em /home/admin contém a senha da fase, sem outra senha que confunda", () => {
    const linhas = jogar(novoJogo(), "cat /home/admin/bilhete.txt").saida;
    // A linha que anuncia a senha termina exatamente nela...
    expect(linhas.find((l) => l.includes("senha"))).toMatch(/: girassol$/);
    // ...e o comando sugerido também usa a mesma senha.
    expect(linhas.find((l) => l.includes("unlock"))).toContain("unlock girassol");
  });

  it("RF21: a solução da fase 1 leva à fase 2, em /home/admin", () => {
    const r = jogar(novoJogo(), ...SOLUCAO_FASE1);
    expect(r.saida[0]).toBe(MSG.senhaCorreta(2));
    expect(faseAtual(r.novoEstado).nome).toBe("Rastros");
    expect(r.novoEstado.diretorio).toBe("/home/admin");
  });
});

describe("fase 2 — Rastros", () => {
  const fase2 = inicioDaFase[1];

  it("RF04/RF05: as anotações só aparecem com ls -a", () => {
    expect(jogar(fase2, "ls").saida).not.toContain(".anotacoes");
    expect(jogar(fase2, "ls -a").saida).toContain(".anotacoes");
  });

  it("RF09: as anotações indicam o log e a palavra a procurar", () => {
    const texto = jogar(fase2, "cat .anotacoes").saida.join("\n");
    expect(texto).toContain("/var/log/sistema.log");
    expect(texto).toContain("CHAVE");
    expect(texto).not.toContain("pinguim");
  });

  it("RF11: o log tem pelo menos 30 linhas, e só uma contém a palavra indicada, com a senha", () => {
    expect(jogar(fase2, "cat /var/log/sistema.log").saida.length).toBeGreaterThanOrEqual(30);
    const achadas = jogar(fase2, "grep chave /var/log/sistema.log").saida;
    expect(achadas).toHaveLength(1);
    expect(achadas[0]).toContain("pinguim");
  });

  it("RF21: a solução da fase 2 leva à fase 3, em /root", () => {
    const r = jogar(fase2, ...SOLUCAO_FASE2);
    expect(r.saida[0]).toBe(MSG.senhaCorreta(3));
    expect(faseAtual(r.novoEstado).nome).toBe("Root");
    expect(r.novoEstado.diretorio).toBe("/root");
  });
});

describe("fase 3 — Root", () => {
  const fase3 = inicioDaFase[2];

  it("RF09: as instruções indicam as três pastas e a ordem dos fragmentos", () => {
    const texto = jogar(fase3, "cat instrucoes.txt").saida.join("\n");
    for (const trecho of ["/etc", "/home/admin", "/var/log/acessos.log", "FRAGMENTO", "1, 2, 3"]) {
      expect(texto).toContain(trecho);
    }
  });

  it("RF09: o 1º fragmento está num arquivo visível de /etc", () => {
    expect(jogar(fase3, "ls /etc").saida).toContain("fragmento1.txt");
    expect(jogar(fase3, "cat /etc/fragmento1.txt").saida).toEqual(["fragmento 1/3: liber"]);
  });

  it("RF04/RF05: o 2º fragmento só aparece com ls -a", () => {
    expect(jogar(fase3, "ls /home/admin").saida).not.toContain(".fragmento2.txt");
    expect(jogar(fase3, "ls -a /home/admin").saida).toContain(".fragmento2.txt");
    expect(jogar(fase3, "cat /home/admin/.fragmento2.txt").saida).toEqual(["fragmento 2/3: da"]);
  });

  it("RF11: o 3º fragmento está numa única linha de um log com pelo menos 30 linhas", () => {
    expect(jogar(fase3, "cat /var/log/acessos.log").saida.length).toBeGreaterThanOrEqual(30);
    const achadas = jogar(fase3, "grep fragmento /var/log/acessos.log").saida;
    expect(achadas).toHaveLength(1);
    expect(achadas[0]).toContain("FRAGMENTO 3/3: de");
  });

  it("RF20: a senha final não aparece inteira em nenhum arquivo; é preciso juntar os fragmentos", () => {
    for (const texto of conteudos(FASES[2])) expect(texto.toLowerCase()).not.toContain("liberdade");
    expect("liber" + "da" + "de").toBe(FASES[2].senha);
  });

  it("RF21: a solução da fase 3 leva à fase 4, em /srv/backup, sem vencer o jogo", () => {
    const r = jogar(fase3, ...SOLUCAO_FASE3);
    expect(r.saida[0]).toBe(MSG.senhaCorreta(4));
    expect(faseAtual(r.novoEstado).nome).toBe("Backups");
    expect(r.novoEstado.diretorio).toBe("/srv/backup");
    expect(r.novoEstado.venceu).toBe(false);
  });
});

describe("fase 4 — Backups", () => {
  const fase4 = inicioDaFase[3];

  it("RF09: o LEIA-ME cita o inventario.txt e a palavra OK", () => {
    const texto = jogar(fase4, "cat LEIA-ME.txt").saida.join("\n");
    expect(texto).toContain("inventario.txt");
    expect(texto).toContain("OK");
  });

  it("RF11: grep OK no inventário devolve uma única linha, a da cópia fev", () => {
    const achadas = jogar(fase4, "grep OK inventario.txt").saida;
    expect(achadas).toHaveLength(1);
    expect(achadas[0]).toContain("fev");
  });

  it("RF04/RF05: a chave de cada cópia só aparece com ls -a", () => {
    for (const pasta of ["jan", "fev", "mar"]) {
      expect(jogar(fase4, `ls ${pasta}`).saida).not.toContain(".chave.txt");
      expect(jogar(fase4, `ls -a ${pasta}`).saida).toContain(".chave.txt");
    }
  });

  it("RF20: as chaves falsas de jan e mar existem, mas são recusadas", () => {
    for (const [pasta, falsa] of [["jan", "pato"], ["mar", "coelho"]]) {
      expect(jogar(fase4, `cat ${pasta}/.chave.txt`).saida.join(" ")).toContain(falsa);
      const r = executar(fase4, `unlock ${falsa}`);
      expect(r.saida).toEqual([MSG.senhaIncorreta]);
      expect(r.novoEstado).toBe(fase4);
    }
  });

  it("RF03/RF28: cd entra na pasta (inclusive com maiúsculas) e cd .. volta ao /srv/backup", () => {
    expect(jogar(fase4, "cd FEV", "pwd").saida).toEqual(["/srv/backup/fev"]);
    expect(jogar(fase4, "cd fev", "cd ..").novoEstado.diretorio).toBe("/srv/backup");
  });

  it("RF21: a solução da fase 4 leva à fase 5, em /home/admin", () => {
    const r = jogar(fase4, ...SOLUCAO_FASE4);
    expect(r.saida[0]).toBe(MSG.senhaCorreta(5));
    expect(faseAtual(r.novoEstado).nome).toBe("Meia-noite");
    expect(r.novoEstado.diretorio).toBe("/home/admin");
  });
});

describe("fase 5 — Meia-noite", () => {
  const fase5 = inicioDaFase[4];

  it("RF04/RF05: o aviso só aparece com ls -a", () => {
    expect(jogar(fase5, "ls").saida).not.toContain(".aviso");
    expect(jogar(fase5, "ls -a").saida).toContain(".aviso");
  });

  it("RF09: o aviso indica o horário e o log, sem entregar a senha", () => {
    const texto = jogar(fase5, "cat .aviso").saida.join("\n");
    expect(texto).toContain("23:59");
    expect(texto).toContain("/var/log/desligamento.log");
    expect(texto).not.toContain("meianoite");
  });

  it("RF11: grep 23:59 devolve uma única linha, a da senha, num log com várias senhas isca", () => {
    const achadas = jogar(fase5, "grep 23:59 /var/log/desligamento.log").saida;
    expect(achadas).toHaveLength(1);
    expect(achadas[0]).toContain("meianoite");
    expect(jogar(fase5, "grep senha /var/log/desligamento.log").saida.length).toBeGreaterThan(1);
  });

  it("RF22: as senhas isca do log são recusadas", () => {
    for (const falsa of ["caracol", "relogio", "ampulheta"]) {
      const r = executar(fase5, `unlock ${falsa}`);
      expect(r.saida).toEqual([MSG.senhaIncorreta]);
      expect(r.novoEstado.venceu).toBe(false);
    }
  });

  it("RF16/RF20: a senha vale com MAIÚSCULAS e espaços sobrando", () => {
    expect(executar(fase5, "  UNLOCK   MeiaNoite  ").novoEstado.venceu).toBe(true);
  });

  it("RF23: a solução da fase 5 termina o jogo com a mensagem de vitória", () => {
    const r = jogar(fase5, ...SOLUCAO_FASE5);
    expect(r.saida).toEqual([MSG.vitoria]);
    expect(r.novoEstado.venceu).toBe(true);
  });

  it("RF23: depois da vitória, unlock só repete a mensagem de vitória", () => {
    const r = jogar(fase5, ...SOLUCAO_FASE5, "unlock qualquercoisa");
    expect(r.saida).toEqual([MSG.vitoria]);
    expect(r.novoEstado.venceu).toBe(true);
  });
});

describe("senhas fora de lugar", () => {
  it.each([0, 1, 2, 3, 4])("RF22: na fase %i, as senhas das outras fases são recusadas", (i) => {
    for (const [j, outra] of FASES.entries()) {
      if (j === i) continue;
      const r = executar(inicioDaFase[i], `unlock ${outra.senha}`);
      expect(r.saida).toEqual([MSG.senhaIncorreta]);
      expect(r.novoEstado).toBe(inicioDaFase[i]);
    }
  });

  it("RF22: os fragmentos separados não valem como senha", () => {
    for (const parte of ["liber", "da", "de", "liber da de"]) {
      expect(executar(inicioDaFase[2], `unlock ${parte}`).saida).toEqual([MSG.senhaIncorreta]);
    }
  });
});

describe("partida completa", () => {
  it("RF01-RF23: a solução inteira, só com executar(), vai da fase 1 à vitória", () => {
    const r = jogar(novoJogo(), ...TODAS_AS_SOLUCOES.flat());
    expect(r.saida).toEqual([MSG.vitoria]);
    expect(r.novoEstado.indiceFase).toBe(4);
    expect(r.novoEstado.venceu).toBe(true);
  });

  it("RF23: só a última fase vence o jogo (nenhuma solução anterior termina a partida)", () => {
    let estado = novoJogo();
    TODAS_AS_SOLUCOES.forEach((solucao, i) => {
      estado = jogar(estado, ...solucao).novoEstado;
      expect(estado.venceu, `após a fase ${i + 1}`).toBe(i === TODAS_AS_SOLUCOES.length - 1);
    });
  });

  it("RF21: nenhum comando da solução dá erro", () => {
    let estado = novoJogo();
    for (const linha of TODAS_AS_SOLUCOES.flat()) {
      const r = executar(estado, linha);
      const texto = r.saida.join("\n");
      expect(texto, linha).not.toMatch(/não encontrad|não é um diretório|é um diretório|uso:|senha incorreta/);
      estado = r.novoEstado;
    }
  });
});

describe("tela de fim", () => {
  it("RF23: o texto da tela de fim avisa que o jogo acabou e cita o número de fases", () => {
    const texto = MSG.fim(FASES.length).join("\n");
    expect(texto).toContain("FIM DE JOGO");
    expect(texto).toContain(`${FASES.length} fases`);
  });
});