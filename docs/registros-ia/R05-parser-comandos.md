# R05 — Parser e comandos de terminal (Etapa 4B)

- Data: 2026-12-16
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 4B, implementação de `src/parser.js`, `src/commands.js`, `tests/parser.test.js` e `tests/commands.test.js` (passo 2 da ordem de implementação do `PROJETO.md`)
- Ferramenta e modelo (com versão): Claude Code com Claude Opus 5.5 (`claude-opus-5-5`), esforço alto, com acesso de leitura e escrita ao repositório e a um terminal
- Arquivos e contexto fornecidos: a IA leu do repositório o `PROJETO.md` (v1.2), o `docs/02-requisitos.md` (v3.1), `src/vfs.js`, `src/mensagens.js` e `tests/fixtures.js`. **Contexto presumido:** o prompt foi executado na mesma sessão em que a IA revisou a 4A, escreveu o R04 e registrou a decisão A11 (RF30). Por isso, a IA já conhecia essas decisões antes do prompt.
- Estratégia de prompt e por quê:
  - papel (desenvolvedor sênior que escreve para estudantes que vão explicar o código);
  - grounding nos arquivos do repositório, em vez de colar trechos, para eliminar o risco de placeholders não substituídos que aconteceu nos registros R02 e R03;
  - escopo fechado (4 arquivos, RFs listados por módulo);
  - restrições de contrato (não alterar os arquivos da 4A, textos só via `MSG`, imutabilidade);
  - critérios de aceitação dos requisitos usados como casos de teste;
  - instruções de processo: registrar as falhas reais e perguntar em vez de decidir sozinho os casos não definidos;
  - formato de saída fixo.

O prompt foi redigido pela IA (Claude Code), a pedido de Lucas, e aprovado por ele sem alterações ("Pode seguir com esse prompt da 4B como está").

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um desenvolvedor JavaScript sênior escrevendo código claro para estudantes que precisarão explicá-lo linha a linha na apresentação.

Contexto (grounding): leia no repositório, antes de escrever qualquer código:
- PROJETO.md (v1.2): assinaturas, contratos Estado/Resultado e convenções;
- docs/02-requisitos.md (v3.1): RFs e critérios de aceitação;
- arquivos já implementados e aprovados na 4A: src/vfs.js, src/mensagens.js e tests/fixtures.js.

Tarefa (Etapa 4B): implemente src/parser.js, src/commands.js, tests/parser.test.js e tests/commands.test.js. Não implemente game.js nem os comandos help, hint e unlock (são da 4C).

RFs desta entrega:
- parser.js: RF16, RF17, RF18;
- commands.js: RF03–RF14 e RF25–RF30, só na parte dos comandos ls, cd, pwd, cat, grep e clear.

Restrições:
- Siga EXATAMENTE as assinaturas e contratos do PROJETO.md. Não altere vfs.js, mensagens.js nem fixtures.js; se achar que algum precisa mudar, NÃO mude: explique a sugestão no final.
- Todo texto exibido vem de MSG. Nenhuma função altera Estado ou No.
- ES modules, sem dependências novas.

Testes:
- Transforme cada critério de aceitação dos RFs acima em pelo menos um teste, usando FT1 e FT2 de tests/fixtures.js.
- Inclua casos de erro e de fronteira e confira que o estado não muda quando não deve.
- Cada teste começa com o RF no nome, ex.: it('RF25: cd sem argumento volta ao diretório inicial da fase').

Processo:
- Rode npm test até passar. Se algum teste falhar, diagnostique se o erro está no código ou no teste antes de corrigir, e guarde a falha real para o registro (não invente falhas).
- Se encontrar um caso que os requisitos não definem, não decida sozinho: implemente o mais simples, liste a ambiguidade no final e pergunte.

Saída no final:
1. Tabela RF → testes que o cobrem.
2. Até 6 tópicos com as decisões não óbvias do código.
3. Ambiguidades encontradas e sugestões de mudança de contrato (ou "nenhuma").

Registro: crie docs/registros-ia/R05-parser-comandos.md seguindo docs/registros-ia/_MODELO.md, com este prompt copiado literalmente e o resultado real, incluindo falhas. Salve a saída do npm test em docs/evidencias/4B-testes.txt. Não faça commit antes da minha revisão.
```

## Resposta obtida (resumo + trecho principal)

- `src/parser.js`: `analisar(linha)` usa `trim()` e `split(/\s+/)`. Só o nome do comando vai para minúsculas; os argumentos ficam como foram digitados, e quem resolve as maiúsculas dos caminhos é o `vfs.js` (RF28).
- `src/commands.js`: `COMANDOS` com `ls`, `cd`, `pwd`, `cat`, `grep` e `clear`, cada um com `executar`, `descricao` e `uso`, como pede o contrato.
- Testes: 9 em `parser.test.js` e 44 em `commands.test.js`. Com os 39 do `vfs.test.js`, são 92 no total (97 depois das decisões A12 e A14, ver abaixo).

Trecho principal (`ls`, que reúne RF04, RF05, RF27, RF29 e RF30):

```js
function ls(estado, args) {
  const incluirOcultos = args.includes("-a");
  const caminho = args.find((arg) => !arg.startsWith("-")) ?? ".";

  const r = resolver(estado, caminho);
  if (!r.ok) return resultado([MSG.dirNaoEncontrado("ls", caminho)], estado);
  if (!ehDiretorio(r.no)) return resultado([nomeFinal(r.caminho)], estado);

  return resultado(listar(r.no, incluirOcultos), estado);
}
```

**1. Tabela RF → testes**

| RF | Testes (arquivo › grupo) |
| --- | --- |
| RF02 (parte da 4B) | commands › COMANDOS: os 6 comandos têm descrição |
| RF03 | commands › pwd |
| RF04, RF05 | commands › ls |
| RF06 | commands › cd (relativo, absoluto, oculto, prompt), imutabilidade |
| RF07 | commands › cd (3 casos do critério) |
| RF08 | commands › cd (inexistente e arquivo, diretório mantido) |
| RF09, RF10 | commands › cat |
| RF11, RF12, RF26 | commands › grep |
| RF13 (cat, grep) | commands › cat e grep; parser (comando sem argumentos) |
| RF14 | commands › clear (`limpar: true`; os outros comandos devolvem `false`) |
| RF16, RF17, RF18 | parser › analisar |
| RF21 (parte da 4B) | commands › fases: os comandos usam a árvore da fase atual |
| RF25 | commands › cd (fase 1 e fase 2) |
| RF27 | commands › ls (caminho, `-a` antes e depois, inexistente) |
| RF28 | commands › ls, cd e cat com maiúsculas diferentes |
| RF29 | commands › pwd, ls, cd, cat e grep com argumentos a mais |
| RF30 | commands › ls com caminho de arquivo |
| RF31 | commands › ls com `-la`, `-al`, `-A`, `-LA` e `-l` (acrescentado depois das decisões A12 e A14) |

Ficam para a 4C: RF13 do `unlock`, RF15, RF19 a RF23, e os testes de RF14, RF16 e RF17 passando por `executar`.

**2. Decisões não óbvias**

1. `cd` e `ls` só criam estado novo quando o diretório muda (`{ ...estado, diretorio }`). Nos erros, devolvem o **mesmo objeto**, e os testes conferem isso com `toBe`.
2. Os comandos acessam a árvore por `estado.fases[estado.indiceFase].raiz`. Não importam `faseAtual` de `game.js`, porque isso criaria o import circular evitado pelo D-ARQ-5.
3. As mensagens de erro mostram o caminho **como foi digitado** (`cat: nada.txt: ...`), como nos critérios de aceitação. Já o `cd` guarda o caminho **real** devolvido pelo vfs (RF28).
4. `cat` divide o conteúdo em linhas, porque o contrato `Resultado` exige uma lista de linhas. `cat docs/log.txt` gera 3 linhas.
5. `cat` e `grep` compartilham `abrirArquivo`, que devolve o nó ou a mensagem de erro, para não repetir as mesmas verificações.
6. `clear` só avisa com `limpar: true`. Quem apaga a tela é `ui.js` (D-ARQ-1).

**3. Ambiguidades e sugestões**

- **A12 (decidida pela equipe; ver abaixo):** o `ls` só reconhece `-a` exato. Qualquer outro argumento que começa com `-` é ignorado sem aviso, então `ls -la`, que é muito comum no Linux, **não** mostra os ocultos. Foi implementado o mais simples, que é o que está escrito no `PROJETO.md`. A equipe precisa decidir se `-la` e `-al` devem funcionar como `-a`.
- **A13 (decidida pela equipe; ver abaixo):** as descrições usadas pelo `help` ficam em `COMANDOS.descricao`, dentro de `commands.js`, como manda o contrato. Isso contradiz a convenção "todos os textos em `mensagens.js`". Como o prompt proibia alterar `mensagens.js`, nada foi mudado. Sugestão: na revisão dos textos (A8), mover as descrições para `MSG`.

## Como avaliamos

- Critério: todos os critérios de aceitação dos RFs da 4B viraram testes? Os testes passam? Eles são capazes de falhar?
- O que verificamos e o resultado:
  - `npm test`: 92 de 92 passaram **na primeira execução**. Não houve falhas para registrar.
  - Autorrevisão antes de rodar: um teste do RF07 calculava o caminho com um ternário escondido. Ele foi reescrito como tabela explícita (`atual`, `caminho`, `esperado`) para ser fácil de explicar.
  - **Verificação por mutação:** como todos os testes passaram de primeira, a IA introduziu de propósito 9 defeitos no código, um de cada vez, para confirmar que os testes conseguem falhar. Todos os 9 foram detectados:

    | Defeito introduzido | Testes que falharam |
    | --- | --- |
    | `grep` diferencia maiúsculas | 1 |
    | `ls` ignora `-a` | 2 |
    | `cd` sem argumento não volta ao início | 2 |
    | `ls` com arquivo não mostra o nome | 1 |
    | `cd` guarda o caminho digitado, e não o real | 7 |
    | `grep` aceita só a palavra, sem arquivo | 1 |
    | `clear` não devolve `limpar: true` | 1 |
    | parser não põe o comando em minúsculas | 4 |
    | parser separa só por um espaço | 3 |

    Depois de cada mutação, o código original foi restaurado, e os 92 testes voltaram a passar.
  - **Teste exploratório (IA):** a IA criou um mini-terminal de apoio, fora do repositório, que liga `parser.js` e `commands.js` à FT1. Ao testá-lo, encontrou a ambiguidade A14: `LS -LA`, digitado com Caps Lock, não mostrava os ocultos, porque o parser mantém as maiúsculas dos argumentos.
  - **Teste exploratório (equipe):** Lucas usou o mini-terminal e conferiu:
    - `cd` sem argumento;
    - `cat` e `grep` sem argumentos e `grep` só com a palavra (RF13);
    - `grep` com arquivo inexistente (RF12);
    - `cd` com 4 argumentos extras, que usa só o primeiro (RF29);
    - linha vazia (RF18);
    - `ls` (RF04).

    Todas as saídas bateram com os critérios de aceitação. A sessão está transcrita em `docs/evidencias/4B-revisao-manual.txt`.

## Problemas encontrados / decisão

- Nenhuma falha de teste.
- **Decisões da equipe (Lucas, seguindo a recomendação da IA):**
  - **A12:** `ls -la` e `ls -al` passam a valer como `ls -a`, porque são as formas que o calouro encontra em tutoriais. Isso virou o RF31 (requisitos v3.2, `PROJETO.md` v1.3). A IA alterou uma linha do `ls` e acrescentou 3 testes.
  - **A13:** as descrições continuam em `commands.js` por enquanto e serão movidas para `MSG` na revisão dos textos (A8).
  - **A14:** a letra `a` da opção do `ls` vale maiúscula ou minúscula (`-A`, `-LA`), coerente com o `-A` do Linux. O RF31 foi ampliado, a linha do `ls` passou a usar `toLowerCase()` e o teste do RF31 ganhou os casos `-A` e `-LA`.
- O que a equipe mudou à mão: nada no código. As mudanças da A12 e da A14 foram feitas pela IA, depois das decisões.

## Prompt revisado (se houve)

Não houve.

## Novo resultado e evidência

- `npm test`: 92 testes passando na entrega inicial; 97 depois das decisões A12 e A14, com 5 testes do RF31 (saída completa em `docs/evidencias/4B-testes.txt`; teste manual em `docs/evidencias/4B-revisao-manual.txt`).
- Commit: `feat(commands): RF03-RF18 RF25-RF31 parser e comandos de terminal [R05]`.
