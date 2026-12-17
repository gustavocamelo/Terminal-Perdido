// Conteúdo das 3 fases reais (Etapa 4D, pendência P2). Só dados, nenhuma lógica de jogo.
// Mecânica de cada fase: docs/01-escopo.md, seção 4.

const dir = (filhos) => ({ tipo: "dir", filhos });
const arquivo = (conteudo) => ({ tipo: "arquivo", conteudo });

// Hora fictícia de cada linha de log: começa às 08:00 e avança 7 minutos por linha.
function hora(i) {
  const minutos = 8 * 60 + i * 7;
  const hh = String(Math.floor(minutos / 60)).padStart(2, "0");
  const mm = String(minutos % 60).padStart(2, "0");
  return `[${hh}:${mm}]`;
}

// Monta um log longo (para o grep valer a pena), repetindo os eventos comuns em ciclo
// e colocando a linha importante na posição indicada.
function gerarLog(eventos, linhaImportante, posicao, total) {
  const linhas = [];
  for (let i = 0; i < total; i++) {
    const texto = i === posicao ? linhaImportante : eventos[i % eventos.length];
    linhas.push(`${hora(i)} ${texto}`);
  }
  return linhas.join("\n");
}

const EVENTOS_SISTEMA = [
  "backup diário concluído",
  "usuário estagiario conectou",
  "verificação de disco: ok",
  "temperatura da CPU: 61 graus",
  "serviço de impressão reiniciado",
  "usuário estagiario desconectou",
  "atualização adiada para amanhã",
  "memória livre: 512 MB",
];

const EVENTOS_ACESSOS = [
  "acesso permitido: admin",
  "tentativa de login: visitante (recusada)",
  "acesso permitido: estagiario",
  "porta 22 verificada",
  "acesso negado: usuário desconhecido",
  "sessão encerrada por inatividade",
];

// Fase 1 — Login: help, ls, cd, pwd e cat. Senha: girassol.
const LOGIN = {
  nome: "Login",
  abertura: [
    "Você é estagiário e ficou preso num servidor antigo, que será desligado à meia-noite.",
    "Para sair, descubra a senha de cada fase e digite: unlock <senha>",
    "Digite help para ver os comandos. Comece com ls.",
  ].join("\n"),
  diretorioInicial: "/home/estagiario",
  senha: "girassol",
  dica: "Leia o arquivo de boas-vindas com: cat LEIA-ME.txt\nEle diz para qual pasta ir com o cd.",
  raiz: dir({
    home: dir({
      estagiario: dir({
        "LEIA-ME.txt": arquivo(
          [
            "Bem-vindo ao servidor, estagiário!",
            "O administrador deixou um bilhete para você na pasta /home/admin.",
            "Para ir até lá, digite: cd /home/admin",
            "Depois use ls para ver os arquivos e cat para ler o bilhete.",
          ].join("\n"),
        ),
        "tarefas.txt": arquivo("1. Não desligar o servidor.\n2. Ler o LEIA-ME.\n3. Não derrubar café no teclado."),
      }),
      admin: dir({
        "bilhete.txt": arquivo(
          "Estagiário, a senha que libera a minha área é: girassol\nDigite unlock girassol para continuar.",
        ),
        "agenda.txt": arquivo("Segunda: trocar o disco.\nSexta: desligar o servidor à meia-noite."),
      }),
    }),
  }),
};

// Fase 2 — Rastros: ls -a (arquivo oculto) e grep num log longo. Senha: pinguim.
const RASTROS = {
  nome: "Rastros",
  abertura: [
    "Fase 2: Rastros.",
    "Você entrou na área do administrador, mas desta vez a senha não está à vista.",
    "Dizem que ele guarda anotações escondidas.",
  ].join("\n"),
  diretorioInicial: "/home/admin",
  senha: "pinguim",
  dica: "Arquivos cujo nome começa com ponto ficam ocultos.\nUse ls -a para vê-los.",
  raiz: dir({
    home: dir({
      admin: dir({
        "bilhete.txt": arquivo("Desta vez não deixei bilhete.\nAgora só guardo anotações escondidas."),
        ".anotacoes": arquivo(
          [
            "Escondi a senha desta fase no log do sistema: /var/log/sistema.log",
            "São muitas linhas. Procure a palavra CHAVE.",
            "Lembrete: grep <palavra> <arquivo> mostra só as linhas com a palavra.",
          ].join("\n"),
        ),
      }),
    }),
    var: dir({
      log: dir({
        "sistema.log": arquivo(
          gerarLog(EVENTOS_SISTEMA, "CHAVE de acesso temporária: pinguim", 27, 40),
        ),
      }),
    }),
  }),
};

// Fase 3 — Root: 3 fragmentos em pastas diferentes; o 2º só aparece com ls -a e o 3º
// está no meio de um log longo (grep). Senha final: liber + da + de = liberdade.
const ROOT = {
  nome: "Root",
  abertura: [
    "Fase 3: Root.",
    "Falta pouco para a meia-noite! A senha de root foi dividida em 3 fragmentos.",
    "Comece lendo o arquivo instrucoes.txt.",
  ].join("\n"),
  diretorioInicial: "/root",
  senha: "liberdade",
  dica: "Leia /root/instrucoes.txt.\nO 2º fragmento está oculto (ls -a) e o 3º está num log (grep).",
  raiz: dir({
    root: dir({
      "instrucoes.txt": arquivo(
        [
          "A senha de root foi dividida em 3 fragmentos:",
          "1º fragmento: num arquivo da pasta /etc",
          "2º fragmento: escondido na pasta /home/admin",
          "3º fragmento: no arquivo /var/log/acessos.log, na linha com a palavra FRAGMENTO",
          "Junte os três na ordem 1, 2, 3, sem espaços, e use unlock.",
        ].join("\n"),
      ),
    }),
    etc: dir({
      "hostname": arquivo("servidor"),
      "motd.txt": arquivo("Servidor será desligado à meia-noite. Salve seus arquivos."),
      "fragmento1.txt": arquivo("fragmento 1/3: liber"),
    }),
    home: dir({
      admin: dir({
        "lembrete.txt": arquivo("O 2º fragmento eu escondi aqui mesmo.\nQuem sabe ver arquivos ocultos, acha."),
        ".fragmento2.txt": arquivo("fragmento 2/3: da"),
      }),
    }),
    var: dir({
      log: dir({
        "acessos.log": arquivo(gerarLog(EVENTOS_ACESSOS, "FRAGMENTO 3/3: de", 33, 45)),
      }),
    }),
  }),
};

export const FASES = [LOGIN, RASTROS, ROOT];
