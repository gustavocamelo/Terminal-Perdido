# PROJETO.md — Terminal Perdido

Documento de arquitetura (Etapa 3 do T3), gerado pela IA com o Prompt 3 a partir de `docs/01-escopo.md` e `docs/02-requisitos.md` v3 (registro R03), atualizado para refletir os requisitos atuais. **Deve ser colado no início de toda conversa com IA nas etapas seguintes.** Qualquer mudança de assinatura ou contrato precisa ser feita primeiro aqui e registrada no histórico (fim do arquivo).

## 1. Visão geral

Terminal Perdido é um jogo escape room que roda só no navegador e imita um terminal Linux, com 5 fases e um sistema de arquivos fictício somente leitura. Toda a lógica (sistema de arquivos, parser, comandos, fases e histórico) fica em módulos JavaScript puros, sem acesso ao DOM, testados com Vitest no Node. Um único módulo (`ui.js`) liga essa lógica à página, sempre escrevendo a saída com `textContent`.

## 2. Tecnologias e versões

Versões conferidas com `npm view` em 2026-12-15. Nenhuma dependência é usada em tempo de execução: Vite e Vitest são só de desenvolvimento.

| Tecnologia | Versão | Licença | Uso | Justificativa |
| --- | --- | --- | --- | --- |
| JavaScript (ES modules) | ES2022 | — | Todo o código | Roda direto no navegador; equipe já conhece JS básico; sem etapa de compilação de linguagem. |
| HTML + CSS | — | — | Página e visual do terminal | Suficientes para um terminal de texto. Fonte: `monospace` do sistema (sem arquivo de fonte e sem licença extra). |
| Node.js | ≥ 22.12 (testado em 22.23.5) | MIT | Rodar Vite e Vitest | Exigência do Vitest 5 (`^22.12.0 \|\| ^24 \|\| >=26`). |
| Vite | 8.4.4 | MIT | Servidor de desenvolvimento (`npm run dev`) e build estático (`npm run build`) | Serve ES modules sem configuração e gera uma pasta `dist/` publicável no GitHub Pages. |
| Vitest | 5.1.2 | MIT | Testes automatizados (`npm test`) | Mesmo ecossistema do Vite, entende ES modules sem configuração, sintaxe parecida com Jest. |

## 3. Estrutura de pastas

```text
terminal-perdido/
├── index.html            página: área de saída, prompt e campo de entrada
├── style.css             visual de terminal
├── package.json          scripts: dev, build, preview, test
├── PROJETO.md            este arquivo
├── README.md
├── src/
│   ├── main.js           ponto de entrada da página
│   ├── ui.js             ÚNICO módulo que acessa o DOM
│   ├── game.js           estado do jogo, fases, help, hint, unlock, executar()
│   ├── commands.js       ls, cd, pwd, cat, grep, clear
│   ├── parser.js         linha digitada → { comando, args }
│   ├── vfs.js            sistema de arquivos virtual (caminhos, listagem)
│   ├── historico.js      histórico das setas ↑/↓
│   ├── mensagens.js      TODOS os textos exibidos ao jogador
│   └── levels.js         conteúdo das 5 fases (Etapa 4D e ampliações)
├── tests/
│   ├── fixtures.js       fases de teste FT1 e FT2 (de docs/02-requisitos.md)
│   ├── vfs.test.js
│   ├── parser.test.js
│   ├── commands.test.js
│   ├── historico.test.js
│   ├── game.test.js
│   └── levels.test.js    joga a solução de cada fase real até a vitória
└── docs/                 escopo, requisitos, testes, registros-ia, evidencias
```

## 4. Módulos

Notação: `Estado`, `No`, `Fase` e `Resultado` são definidos na seção 5. Todas as funções abaixo são puras (não alteram os argumentos e não acessam o DOM), exceto as de `ui.js` e `main.js`.

### `src/mensagens.js`

- **Responsabilidade:** concentrar todos os textos mostrados ao jogador, em português (D5), para a equipe revisar num lugar só (pendência A8).
- **Exporta:** `MSG`, um objeto com strings e funções que montam textos:

```js
MSG.naoEncontrado(cmd, alvo)    // "cat: nada.txt: arquivo não encontrado"
MSG.dirNaoEncontrado(cmd, alvo) // "cd: nada: diretório não encontrado"
MSG.naoEhDiretorio(cmd, alvo)   // "cd: LEIA-ME.txt: não é um diretório"
MSG.ehDiretorio(cmd, alvo)      // "cat: docs: é um diretório"
MSG.uso(cmd, sintaxe)           // "uso: cat <arquivo>"
MSG.comandoDesconhecido(cmd)    // "abc: comando não encontrado. Digite help para ver os comandos."
MSG.grepVazio                   // "grep: nenhuma linha encontrada"
MSG.senhaIncorreta              // "unlock: senha incorreta"
MSG.senhaCorreta(n)             // "Senha correta! Indo para a fase 2."
MSG.vitoria                     // "Parabéns! Você escapou do servidor."
MSG.fim(n)                       // linhas do banner FIM DE JOGO e resumo das n fases concluídas
MSG.jogarDeNovo                 // "Jogar de novo"
MSG.fimDeJogo                   // placeholder do campo desativado
MSG.prompt(dir)                 // "estagiario@servidor:/home/estagiario$"
MSG.descricao.ls                // "lista os arquivos (use -a para ver os ocultos)"; uma por comando, usada pelo help (A13)
```

- **Depende de:** nada. **RFs:** todos que exibem texto.

### `src/vfs.js`

- **Responsabilidade:** navegar no sistema de arquivos virtual. Não conhece comandos nem fases.
- **Exporta:**

```js
resolverCaminho(raiz: No, atual: string, caminho: string)
  → { ok: true, caminho: string, no: No } | { ok: false }
// caminho absoluto (/...) ou relativo; trata ".", "..", "//" e "/" final;
// ".." na raiz continua na raiz; nomes comparados sem diferenciar maiúsculas,
// mas o caminho devolvido usa os nomes reais.

listar(no: No, incluirOcultos: boolean) → string[]
// nomes do diretório; diretórios com "/" no fim; ocultos (começam com ".")
// só se incluirOcultos; ordenados por nome.toLowerCase(); sem "." e "..".

ehDiretorio(no: No) → boolean
```

- **Depende de:** nada. **RFs:** RF04–RF10, RF27, RF28.

### `src/parser.js`

- **Responsabilidade:** transformar a linha digitada em comando e argumentos.
- **Exporta:**

```js
analisar(linha: string) → { comando: string | null, args: string[] }
// remove espaços nas pontas; separa por um ou mais espaços;
// comando em minúsculas; linha vazia ou só espaços → { comando: null, args: [] }.
// Ex.: "  LS   -a docs " → { comando: "ls", args: ["-a", "docs"] }
```

- **Depende de:** nada. **RFs:** RF16, RF17, RF18.

### `src/commands.js`

- **Responsabilidade:** comandos de terminal que não dependem de fases.
- **Exporta:**

```js
COMANDOS: { [nome: string]: { executar: Comando, descricao: string, uso: string | null } }
// nomes: ls, cd, pwd, cat, grep, clear   (help, hint e unlock ficam em game.js, D-ARQ-5)
// tipo Comando = (estado: Estado, args: string[]) → Resultado
```

- **Regras:** `ls` reconhece `-a` em qualquer posição (e também qualquer opção que comece com `-` e contenha `a` ou `A`, como `-la` e `-A`; RF31) e usa o primeiro argumento que não começa com `-` como caminho; se o caminho for um arquivo, mostra só o nome real dele (RF30), porque `listar` aceita apenas diretórios; argumentos a mais são ignorados (RF29); `cd` sem argumento volta ao diretório inicial da fase atual, `estado.fases[estado.indiceFase].diretorioInicial` (RF25); `clear` devolve `limpar: true` (RF14).
- **Depende de:** `vfs.js`, `mensagens.js`. **RFs:** RF03–RF14, RF25–RF31.

### `src/game.js`

- **Responsabilidade:** criar o jogo, guardar a fase atual, despachar comandos e implementar `hint` e `unlock`.
- **Exporta:**

```js
criarJogo(fases: Fase[]) → { estado: Estado, saida: string[] }
// estado na fase 0, no diretório inicial dela; saida = fases[0].abertura.split("\n")   (RF01, RF32)

executar(estado: Estado, linha: string) → Resultado
// usa analisar(); linha vazia → { saida: [], novoEstado: estado, limpar: false } (RF18)
// comando desconhecido → MSG.comandoDesconhecido                               (RF15)
// senão chama TODOS_COMANDOS[comando].executar(estado, args)

prompt(estado: Estado) → string        // MSG.prompt(estado.diretorio)          (RF01, RF06)
faseAtual(estado: Estado) → Fase
TODOS_COMANDOS                          // { ...COMANDOS, help, hint, unlock }, mesmo formato de COMANDOS
```

- **`help`:** lista os 9 comandos de `TODOS_COMANDOS`, um por linha, no formato `<nome> - <descricao>` (RF02).
- **`hint`:** devolve `faseAtual(estado).dica`, dividida em linhas como a abertura (RF19, RF32).
- **`unlock`:** compara `args.join(" ").trim().toLowerCase()` com a senha da fase em minúsculas (RF20). Errada → `MSG.senhaIncorreta` (RF22). Certa e não é a última → `MSG.senhaCorreta(n)` + abertura da nova fase, `indiceFase + 1` e `diretorio` = diretório inicial da nova fase (RF21). Certa na última → `MSG.vitoria` e `venceu: true` (RF23).
- **Depende de:** `parser.js`, `commands.js`, `mensagens.js`. **RFs:** RF01, RF02, RF15, RF18–RF23.

### `src/historico.js`

- **Responsabilidade:** lógica das setas ↑/↓, separada da tela para ser testável (RF24).
- **Exporta:**

```js
criarHistorico() → Historico                          // { itens: [], posicao: 0 }
adicionar(h: Historico, linha: string) → Historico     // ignora linhas vazias; posicao vai para o fim
anterior(h: Historico) → { historico: Historico, texto: string }  // ↑; no primeiro item, fica nele
proximo(h: Historico) → { historico: Historico, texto: string }   // ↓; depois do último, texto ""
```

- **Depende de:** nada. **RFs:** RF24.

### `src/levels.js`

- **Responsabilidade:** conteúdo das 5 fases reais: Login, Rastros, Root, Backups e Meia-noite.
- **Exporta:** `FASES: Fase[]` (5 itens).
- **Depende de:** nada (só dados). **RFs:** conteúdo usado por RF01, RF19–RF23 e RF33.

### `src/ui.js`

- **Responsabilidade:** único módulo que toca no DOM.
- **Exporta:**

```js
iniciarUI(doc: Document, fases: Fase[]) → void
// procura #saida, #prompt e #entrada no doc; chama criarJogo; mostra a abertura;
// trata Enter (executar), ↑/↓ (historico), clique na página (foco no input);
// depois da vitória, mostra a tela de fim e oferece reiniciar.
```

- **Regras:** cada linha de saída vira um `<div>` com `textContent` (NUNCA `innerHTML`); a linha digitada é ecoada como `prompt + " " + linha`; `limpar: true` esvazia `#saida`; rola até o fim após cada comando. Quando `estado.venceu` passa a `true`, mostra as linhas de `MSG.fim(estado.fases.length)`, desativa `#entrada`, altera seu placeholder para `MSG.fimDeJogo` e cria o botão `MSG.jogarDeNovo`, que recarrega a página.
- **Depende de:** `game.js`, `historico.js`. **RFs:** RF01, RF14, RF24 (parte manual) e a exibição de todos.

### `src/main.js`

```js
import { FASES } from "./levels.js";
import { iniciarUI } from "./ui.js";
iniciarUI(document, FASES);
```

## 5. Contratos de dados

**`No`** — nó do sistema de arquivos. Diretório tem `filhos`; arquivo tem `conteudo`. A chave em `filhos` é o nome real.

```json
{ "tipo": "dir", "filhos": {
    "home": { "tipo": "dir", "filhos": {
      "estagiario": { "tipo": "dir", "filhos": {
        "LEIA-ME.txt":  { "tipo": "arquivo", "conteudo": "Bem-vindo ao servidor." },
        ".segredo.txt": { "tipo": "arquivo", "conteudo": "A palavra é capivara." },
        "docs": { "tipo": "dir", "filhos": {
          "log.txt": { "tipo": "arquivo", "conteudo": "disco ok\nSENHA: capivara\nsenhas antigas apagadas" }
        } }
      } }
    } }
} }
```

**`Fase`**

```json
{
  "nome": "Login",
  "abertura": "Você está preso no servidor.",
  "diretorioInicial": "/home/estagiario",
  "senha": "capivara",
  "dica": "Leia o LEIA-ME.",
  "raiz": { "tipo": "dir", "filhos": { "...": "No, como acima" } }
}
```

Regra: `diretorioInicial` precisa existir em `raiz` (testado em `levels.test.js`).

**`Estado`** — nunca é alterado; cada comando devolve um novo. O campo `venceu` passa a `true` quando a senha correta da última fase é informada.

```json
{ "fases": ["Fase", "Fase", "Fase", "Fase", "Fase"], "indiceFase": 0, "diretorio": "/home/estagiario", "venceu": false }
```

**`Resultado`** — o que todo comando e `executar` devolvem.

```json
{ "saida": ["linha 1", "linha 2"], "novoEstado": "Estado", "limpar": false }
```

`saida` é sempre uma lista de linhas de texto puro. `limpar` é `true` só para `clear`.

## 6. Fluxo principal (do Enter à tela)

1. O jogador digita `cat LEIA-ME.txt` e aperta Enter; `ui.js` captura o evento `keydown`.
2. `ui.js` adiciona a linha ao histórico (`adicionar`) e ecoa `estagiario@servidor:/home/estagiario$ cat LEIA-ME.txt` em `#saida` com `textContent`.
3. `ui.js` chama `executar(estado, linha)`.
4. `game.js` chama `analisar(linha)` → `{ comando: "cat", args: ["LEIA-ME.txt"] }`.
5. `game.js` procura `"cat"` em `TODOS_COMANDOS` (base + `hint` + `unlock`) e chama `executar(estado, args)`.
6. `commands.js` usa `resolverCaminho(raiz da fase, estado.diretorio, "LEIA-ME.txt")`, confere que é arquivo e devolve `{ saida: ["Bem-vindo ao servidor."], novoEstado: estado, limpar: false }`.
7. `ui.js` recebe o `Resultado`: se `limpar`, esvazia `#saida`; senão, cria um `<div>` com `textContent` por linha de `saida`.
8. `ui.js` guarda `novoEstado`, atualiza `#prompt` com `prompt(novoEstado)`, limpa o campo e rola até o fim. Se `novoEstado.venceu` for `true`, chama `mostrarFim()`: exibe o banner de fim de jogo, desativa a entrada e adiciona o botão que recarrega a página.

## 7. Ordem de implementação

| Passo | Etapa do plano | Arquivos | Motivo |
| --- | --- | --- | --- |
| 1 | 4A | `mensagens.js`, `vfs.js`, `tests/fixtures.js`, `tests/vfs.test.js` | Tudo depende do sistema de arquivos; `fixtures.js` serve a todos os testes. |
| 2 | 4B | `parser.js`, `commands.js` + testes | Dependem só do vfs. |
| 3 | 4C | `game.js` + teste | Junta parser e comandos; testado com FT1 e FT2. |
| 4 | 4D | `levels.js` + `levels.test.js` | Conteúdo das fases reais; só faz sentido com o motor pronto. As fases Backups e Meia-noite foram acrescentadas depois, mantendo o mesmo contrato. |
| 5 | 4E | `historico.js`, `ui.js`, `main.js`, `index.html`, `style.css` | A tela é a última camada; o resto já está testado. |

Os passos 4 e 5 podem ser feitos em paralelo por pessoas diferentes, porque dependem só do contrato `Fase` e das assinaturas de `game.js`.

## 8. Convenções

- **Idioma:** código, nomes de funções e variáveis, textos e commits em português, sem acentos em identificadores (ex.: `resolverCaminho`, `indiceFase`).
- **Nomes:** funções em `camelCase`; constantes exportadas em `MAIUSCULAS` (`COMANDOS`, `FASES`, `MSG`); arquivos em minúsculas.
- **Mensagens:** só via `mensagens.js`; erros no formato `<comando>: <alvo>: <motivo>`; uso no formato `uso: <comando> <args>`.
- **Imutabilidade:** nenhuma função altera `Estado` ou `No`; use `{ ...estado, campo: valor }`.
- **Segurança:** saída na tela só com `textContent`; proibido `innerHTML`, `eval` e `new Function`.
- **Testes:** um arquivo por módulo em `tests/`; nome do teste começa com o RF: `it("RF07: cd .. na raiz permanece na raiz", ...)`.
- **Commits:** `tipo(modulo): RFxx descrição [Rxx]`, com `tipo` em `feat`, `fix`, `test`, `docs` ou `chore`. Quando a IA gerou o código, acrescentar `Co-authored-by: Claude <noreply@anthropic.com>`.

## 9. Decisões tomadas e alternativas descartadas

**Comparação de stacks (Tarefa 1 do Prompt 3):**

| Alternativa | Prós | Contras | Curva de aprendizado | Impacto nos testes |
| --- | --- | --- | --- | --- |
| **A. JS puro + Vite + Vitest** (escolhida) | Nenhuma dependência em tempo de execução; código simples de explicar linha a linha; build estático para GitHub Pages | Interface montada à mão (DOM) | Baixa: JS básico + 3 comandos npm | Ótimo: lógica pura testada no Node, sem navegador |
| B. React + Vite + Vitest | Componentes organizados; muito usado no mercado | Biblioteca extra (React 19.3.1, MIT) para uma tela que é só uma lista de linhas; JSX e hooks são novos para parte da equipe | Média/alta em 3 dias | Lógica igual à A; a tela exigiria jsdom + Testing Library |
| C. JS puro + xterm.js (@xterm/xterm 6.0.0, MIT) | Visual de terminal real pronto (cursor, cores) | xterm.js escreve num canvas próprio e exige tratar teclas, eco e quebra de linha manualmente; API grande | Média | Lógica igual à A; a integração com o terminal fica difícil de testar e de explicar |

**Recomendação: A.** É a mais simples que atende todos os RFs, não acrescenta nenhuma dependência em tempo de execução e deixa quase todos os requisitos testáveis automaticamente. O visual de terminal sai com ~40 linhas de CSS.

**Outras decisões:**

- **D-ARQ-1. Lógica pura separada da tela.** Só `ui.js` toca no DOM. Isso permite testar a lógica dos requisitos no Node; os comportamentos que dependem do DOM, como a tela de fim (RF33), precisam de verificação na interface. Alternativa descartada: lógica dentro dos eventos da página, mais rápida de escrever e quase impossível de testar.
- **D-ARQ-2. Comandos como funções puras `(estado, args) → Resultado`.** Um teste é só "estado + entrada → saída esperada", igual aos critérios de aceitação.
- **D-ARQ-3. Fases carregadas dentro do `Estado`.** O jogo pode ser criado com as fases de teste (FT1/FT2) ou com as reais (`FASES`), sem mudar código.
- **D-ARQ-4. Textos centralizados em `mensagens.js`.** Os testes comparam com `MSG`, então trocar um texto (pendência A8) não quebra os testes.
- **D-ARQ-5. `help`, `hint` e `unlock` ficam em `game.js`.** `help` precisa conhecer os 9 comandos, e `hint`/`unlock` precisam das fases. Se ficassem em `commands.js`, ele teria que importar `game.js`, que já importa `commands.js` (import circular). Solução: `commands.js` tem só os 6 comandos de terminal, e `game.js` monta `TODOS_COMANDOS = { ...COMANDOS, help, hint, unlock }`. Problema encontrado na própria revisão da IA: a primeira redação desta seção colocava `help` em `commands.js` e se contradizia.
- **D-ARQ-6. Sem jsdom.** RF14 e RF24 têm a lógica testada no Node (`limpar` e `historico.js`) e as teclas testadas manualmente. Economiza uma dependência e configuração.
- **D-ARQ-7 (proposta pela IA, confirmada pela equipe).** Depois da vitória, os comandos de terminal continuam funcionando na última fase e `unlock` responde `MSG.vitoria` de novo, com qualquer senha ou sem senha (A16). O escopo não definiu esse comportamento (A4 só decidiu que não existe "reiniciar").
- **D-ARQ-8. Tela de fim de jogo na interface.** A lógica (`game.js`) continua sinalizando a vitória por `estado.venceu` e pela mensagem `MSG.vitoria`. A interface (`ui.js`) é responsável por mostrar o banner `MSG.fim(n)`, desativar o campo de entrada e apresentar o botão `Jogar de novo`, que recarrega a página. Assim, a apresentação visual do fim permanece fora do motor do jogo (RF33).

## Histórico de mudanças

| Versão | Data | Mudança | Registro |
| --- | --- | --- | --- |
| v1 | 2026-12-15 | Versão inicial gerada pelo Prompt 3 | R03 |
| v1.1 | 2026-12-15 | Equipe confirma JS básico, campo `limpar` e D-ARQ-7; projeto npm criado com `--save-exact` (Vite 8.4.4, Vitest 5.1.2) e script `test` com `--passWithNoTests` | R03 |
| v1.2 | 2026-12-16 | Regra do `ls` com arquivo em `commands.js` (RF30, decisão A11 da equipe) | R04 |
| v1.3 | 2026-12-16 | `ls -la` e `ls -A` valem como `ls -a` (RF31, A12 e A14); descrições do `help` continuam em `commands.js` até a revisão dos textos (A13) | R05 |
| v1.4 | 2026-12-16 | Abertura e dica divididas em linhas por `game.js` (RF32, A15); D-ARQ-7 vale para qualquer `unlock` (A16) | R06 |
| v1.5 | 2026-12-17 | Descrições do `help` movidas para `MSG.descricao`; `COMANDOS` e `TODOS_COMANDOS` mantêm o campo `descricao`, agora lido de `MSG` (A13). `levels.js` e a interface (4D e 4E) seguem o contrato sem mudanças | R07, R08 |
| v1.6 | 2026-12-17 | `FASES` passa a conter cinco fases (Backups e Meia-noite acrescentadas); `ui.js` mostra a tela de fim, desativa a entrada e oferece o botão `Jogar de novo` (RF33) | Ampliação das fases e da interface |