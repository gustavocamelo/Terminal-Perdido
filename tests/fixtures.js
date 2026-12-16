// Fases de teste FT1 e FT2, copiadas de docs/02-requisitos.md.

const dir = (filhos) => ({ tipo: "dir", filhos });
const arquivo = (conteudo) => ({ tipo: "arquivo", conteudo });

export const FT1 = {
  nome: "FT1",
  abertura: "Você está preso no servidor.",
  diretorioInicial: "/home/estagiario",
  senha: "capivara",
  dica: "Leia o LEIA-ME.",
  raiz: dir({
    home: dir({
      estagiario: dir({
        "LEIA-ME.txt": arquivo("Bem-vindo ao servidor."),
        ".segredo.txt": arquivo("A palavra é capivara."),
        docs: dir({
          "log.txt": arquivo("disco ok\nSENHA: capivara\nsenhas antigas apagadas"),
        }),
      }),
      admin: dir({
        "bilhete.txt": arquivo("Procure no log."),
        ".backup": dir({
          "parte.txt": arquivo("fragmento: 42"),
        }),
      }),
    }),
  }),
};

export const FT2 = {
  nome: "FT2",
  abertura: "Fase 2: a sala do admin.",
  diretorioInicial: "/home/admin",
  senha: "tatu",
  dica: "Leia o fim.",
  raiz: dir({
    home: dir({
      admin: dir({
        "fim.txt": arquivo("Quase lá."),
      }),
    }),
  }),
};
