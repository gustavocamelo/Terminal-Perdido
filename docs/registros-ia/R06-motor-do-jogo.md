# R06 — Motor do jogo (Etapa 4C)

- Data: 2026-12-16
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 4C, implementação de `src/game.js` e `tests/game.test.js` (passo 3 da ordem de implementação do `PROJETO.md`)
- Ferramenta e modelo (com versão): Claude Code com Claude Opus 5.5 (`claude-opus-5-5`), esforço alto, com acesso de leitura e escrita ao repositório e a um terminal
- Arquivos e contexto fornecidos: a IA leu do repositório o `PROJETO.md` (v1.3), o `docs/02-requisitos.md` (v3.2), `src/vfs.js`, `src/mensagens.js`, `src/parser.js`, `src/commands.js` e `tests/fixtures.js`. **Contexto presumido:** foi a mesma sessão das etapas 4A e 4B, então a IA já conhecia as decisões A11 a A14 e o mini-terminal de apoio.
- Estratégia de prompt e por quê: a mesma estrutura do prompt da 4B (R05), que funcionou: papel, grounding em arquivos, escopo fechado, restrições de contrato, critérios de aceitação como testes e formato de saída. O prompt foi **refinado com base na 4B** em três pontos:
  1. A verificação por mutação passou a ser pedida explicitamente. Na 4B, a IA fez isso por iniciativa própria.
  2. Foi pedido um teste de ponta a ponta usando só `executar()`, porque esta é a etapa que junta os módulos.
  3. Foi pedida a atualização do mini-terminal, para a equipe repetir o teste exploratório.

O prompt foi redigido pela IA (Claude Code), a pedido de Lucas, e aprovado por ele sem alterações ("Pode seguir com esse prompt da 4C como está").

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um desenvolvedor JavaScript sênior escrevendo código claro para estudantes que precisarão explicá-lo linha a linha na apresentação.

Contexto (grounding): leia no repositório, antes de escrever qualquer código:
- PROJETO.md (v1.3): seção de game.js, contratos Estado/Resultado/Fase, D-ARQ-5 e D-ARQ-7;
- docs/02-requisitos.md (v3.2): RFs, critérios de aceitação e decisões A1–A14;
- arquivos já implementados e aprovados: src/vfs.js, src/mensagens.js, src/parser.js, src/commands.js e tests/fixtures.js.

Tarefa (Etapa 4C): implemente src/game.js e tests/game.test.js. Não implemente levels.js, historico.js nem a interface (são da 4D e 4E).

RFs desta entrega:
- game.js: RF01, RF02, RF13 (unlock), RF15, RF18 e RF19–RF23;
- integração via executar(): confirme que RF14, RF16 e RF17 funcionam passando pela linha digitada, e não só pelas funções isoladas.

Restrições:
- Siga EXATAMENTE as assinaturas do PROJETO.md: criarJogo, executar, prompt, faseAtual e TODOS_COMANDOS = { ...COMANDOS, help, hint, unlock }, no mesmo formato de COMANDOS.
- Não altere os arquivos aprovados; se achar que algum precisa mudar, NÃO mude: explique a sugestão no final.
- Todo texto exibido vem de MSG ou dos dados da Fase. Nenhuma função altera Estado, Fase ou No.
- Depois da vitória, siga a D-ARQ-7.
- ES modules, sem dependências novas.

Testes:
- Transforme cada critério de aceitação dos RFs acima em pelo menos um teste, usando FT1 e FT2.
- Inclua um teste de ponta a ponta que jogue FT1 → FT2 → vitória usando somente executar(), na ordem em que um jogador faria.
- Inclua casos de erro e de fronteira (ex.: senha com espaços no meio, unlock depois da vitória, comando desconhecido em maiúsculas) e confira que o estado não muda quando não deve.
- Cada teste começa com o RF no nome.

Processo:
- Rode npm test até passar. Se algum teste falhar, diagnostique se o erro está no código ou no teste antes de corrigir, e guarde a falha real para o registro (não invente falhas).
- Se todos os testes passarem na primeira execução, faça uma verificação por mutação: introduza de propósito alguns defeitos plausíveis em game.js, um de cada vez, confirme que algum teste falha e restaure o código.
- Se encontrar um caso que os requisitos não definem, não decida sozinho: implemente o mais simples, liste a ambiguidade no final e pergunte.
- Atualize o mini-terminal de apoio (fora do repositório) para usar criarJogo/executar, para que eu possa jogar FT1 e FT2 e fazer meu teste exploratório.

Saída no final:
1. Tabela RF → testes que o cobrem.
2. Até 6 tópicos com as decisões não óbvias do código.
3. Ambiguidades encontradas e sugestões de mudança de contrato (ou "nenhuma").

Registro: crie docs/registros-ia/R06-motor-do-jogo.md seguindo docs/registros-ia/_MODELO.md, com este prompt copiado literalmente e o resultado real, incluindo falhas. Salve a saída do npm test em docs/evidencias/4C-testes.txt. Não faça commit antes da minha revisão.
```

## Resposta obtida (resumo + trecho principal)

- `src/game.js`: `criarJogo`, `executar`, `prompt`, `faseAtual` e `TODOS_COMANDOS`, nas assinaturas do `PROJETO.md`, mais `help`, `hint` e `unlock`.
- `tests/game.test.js`: 33 testes, incluindo um de ponta a ponta (FT1 → FT2 → vitória). No total, o projeto tem 130 testes (133 depois da decisão A15, ver abaixo).

Trecho principal (`unlock`, que reúne RF13 e RF20 a RF23, mais a D-ARQ-7):

```js
function unlock(estado, args) {
  if (estado.venceu) return resultado([MSG.vitoria], estado);
  if (args.length === 0) return resultado([MSG.uso("unlock", TODOS_COMANDOS.unlock.uso)], estado);

  const tentativa = args.join(" ").trim().toLowerCase();
  if (tentativa !== faseAtual(estado).senha.toLowerCase()) {
    return resultado([MSG.senhaIncorreta], estado);
  }

  const ultima = estado.indiceFase === estado.fases.length - 1;
  if (ultima) return resultado([MSG.vitoria], { ...estado, venceu: true });

  const indiceFase = estado.indiceFase + 1;
  const novaFase = estado.fases[indiceFase];
  return resultado([MSG.senhaCorreta(indiceFase + 1), novaFase.abertura], {
    ...estado,
    indiceFase,
    diretorio: novaFase.diretorioInicial,
  });
}
```

**1. Tabela RF → testes (`tests/game.test.js`)**

| RF | Grupo de testes |
| --- | --- |
| RF01 | criarJogo e prompt (abertura, prompt inicial, estado inicial) |
| RF02 | TODOS_COMANDOS e help (9 comandos, formato `<comando> - <descrição>`) |
| RF06 (prompt) | criarJogo e prompt (o prompt acompanha o `cd`) |
| RF13 (unlock) | unlock sem senha |
| RF14, RF16, RF17 | executar: integração passando pela linha digitada |
| RF15 | executar: `abc`, `rm`, `ABC`, `constructor`, `__proto__` |
| RF18 | executar: `""` e `"   "` |
| RF19 | hint nas fases 1 e 2 |
| RF20 | unlock: `CapiVara`, espaços nas pontas, `UNLOCK CAPIVARA`, `capi vara` recusada |
| RF21 | unlock em `/home/estagiario/docs` → fase 2 (pwd, ls, hint, cat da fase antiga) |
| RF22 | 10 senhas erradas e depois a certa |
| RF23 e D-ARQ-7 | vitória; jogo de uma fase só; comandos e unlock depois da vitória |
| RF25 (com fases) | cd sem argumento depois de passar de fase |
| RF32 | textos de várias linhas: abertura inicial, abertura da nova fase e dica (acrescentado depois da decisão A15) |
| Todos | ponta a ponta; imutabilidade do estado e das fases |

**2. Decisões não óbvias**

1. `executar` usa `Object.hasOwn(TODOS_COMANDOS, comando)`. Sem isso, `constructor` e `__proto__` existiriam em qualquer objeto JavaScript, e o jogo quebraria com um erro em vez de mostrar "comando não encontrado". É a mesma proteção que o `vfs.js` tem para nomes de arquivo.
2. `help` monta a lista a partir de `TODOS_COMANDOS`. Um comando novo aparece automaticamente, sem editar o `help`. Ele referencia `TODOS_COMANDOS`, definido mais abaixo no arquivo, mas só no momento da chamada, quando o objeto já existe.
3. `unlock` confere a vitória **antes** de tudo, para seguir a D-ARQ-7. Depois de vencer, qualquer `unlock` repete a mensagem de vitória, inclusive sem senha (ver A16).
4. A troca de fase cria um estado novo com três mudanças: `indiceFase`, `diretorio` (o inicial da nova fase) e, indiretamente, a árvore e a dica, que são lidas da fase pelo índice. Não é preciso copiar a árvore.
5. `MSG.senhaCorreta(indiceFase + 1)`: o índice começa em 0, mas o jogador vê "fase 2".
6. `game.js` tem o próprio `resultado()`, com `limpar: false`. Ele não importa o de `commands.js`, que não é exportado, para não mudar um arquivo aprovado.

**3. Ambiguidades e sugestões**

- **A15 (decidida pela equipe; ver abaixo):** o contrato define `saida = [fases[0].abertura]`, uma única string. Se a abertura ou a dica de uma fase real (4D) tiver várias linhas (`\n`), o `cat` divide em linhas, mas a abertura não. No navegador, o `textContent` junta as linhas numa só. Opções: (a) `game.js` divide abertura e dica por `\n`, como o `cat`; (b) o CSS da 4E usa `white-space: pre-wrap`. Recomendação: (a), porque mantém a regra "`saida` é sempre uma lista de linhas" e pode ser testada sem navegador.
- **A16 (decidida pela equipe; ver abaixo):** a D-ARQ-7 diz que, depois da vitória, `unlock` "responde `MSG.vitoria` de novo". Não diz se isso vale para senha errada ou sem senha. Foi implementado o mais simples: qualquer `unlock` responde com a vitória.
- **A17 (decidida pela equipe; ver abaixo):** o comando desconhecido aparece em minúsculas na mensagem (`ABC` → `abc: comando não encontrado...`), porque o parser converte o nome antes. No Linux, apareceria como foi digitado. Impacto baixo.
- Sugestão de contrato: nenhuma além da A15.

## Como avaliamos

- Critério: todos os critérios de aceitação de RF01, RF02, RF13, RF15 e RF18 a RF23 viraram testes? O jogo completo funciona só por `executar()`? Os testes conseguem falhar?
- O que verificamos e o resultado:
  - `npm test`: 131 de 131 passaram na primeira execução. Não houve falhas para registrar.
  - **Autorrevisão dos testes (IA), depois da primeira execução:**
    - O caso `hasOwnProperty` do teste "nome herdado do JavaScript" **não testava nada**. O parser converte o nome para `hasownproperty`, que não é herdado, então o teste passaria mesmo sem a proteção. Foi removido, e um comentário no teste explica por quê. Com isso, o total ficou em 130.
    - No teste do RF25, uma variável chamada `estado` guardava um `Resultado`. Foi renomeada.
  - **Verificação por mutação** (pedida no prompt): 14 defeitos introduzidos em `game.js`, um de cada vez. 13 foram detectados:

    | Defeito introduzido | Testes que falharam |
    | --- | --- |
    | `unlock` diferencia maiúsculas | 2 |
    | `unlock` junta as palavras sem espaço | 1 |
    | número da fase errado na mensagem | 2 |
    | nova fase sem a abertura | 2 |
    | não troca o diretório na nova fase | 3 |
    | vitória não marca `venceu` | 4 |
    | sem a regra D-ARQ-7 | 3 |
    | última fase calculada errado | 8 |
    | `hint` sempre da fase 1 | 3 |
    | `help` só com os 6 comandos de terminal | 2 |
    | `executar` usa `in` no lugar de `Object.hasOwn` | 2 |
    | linha vazia sem tratamento | 2 |
    | `criarJogo` sem abertura | 2 |
    | **`unlock` sem `.trim()`** | **0 (sobreviveu)** |

    O mutante sobrevivente é **equivalente**: o parser já remove os espaços das pontas, então o `.trim()` do `unlock` nunca muda o resultado. Ele foi mantido porque é exatamente a fórmula do `PROJETO.md` e protege o `unlock` caso ele seja chamado sem o parser. Depois das mutações, o código foi restaurado e os 130 testes voltaram a passar.
  - Mini-terminal de apoio atualizado. A IA o testou com `help`, `unlock` sem senha, `unlock CapiVara`, `hint` na fase 2, `constructor`, vitória e `unlock` depois da vitória. Todas as saídas saíram como esperado.
  - Sessão de roteiro (executada pela IA, não pela equipe): depois da A15, a IA rodou por script um roteiro fixo de 26 comandos, de FT1 até a vitória em FT2. O roteiro cobriu `help`, `hint`, `ls -a`, `grep`, comando desconhecido, `constructor`, linha vazia, `unlock` sem senha, senha errada, `UNLOCK Capivara`, `cd` sem argumento na fase 2, e `ls`, `pwd` e `unlock` depois da vitória. Todas as saídas conferem com o `PROJETO.md` v1.4. Evidência: `docs/evidencias/4C-sessao-roteiro.txt`.
  - Verificação da equipe: decisões sobre A15, A16 e A17 (ver abaixo). [pendente — teste exploratório da equipe no mini-terminal, como na 4B]

## Problemas encontrados / decisão

- Nenhuma falha de teste. Um teste sem efeito foi encontrado e removido na autorrevisão.
- **Decisões da equipe (Lucas, seguindo a recomendação da IA):**
  - **A15:** `game.js` divide a abertura e a dica por `\n` (função `emLinhas`), para que a saída continue sendo uma lista de linhas. Isso virou o RF32 (requisitos v3.3, `PROJETO.md` v1.4). A IA alterou 3 linhas de `game.js` e acrescentou 3 testes com variações de FT1 e FT2 de 2 linhas, sem alterar `fixtures.js`.
  - **A16:** mantido. Depois da vitória, qualquer `unlock` repete a vitória. A D-ARQ-7 foi esclarecida no `PROJETO.md`.
  - **A17:** mantido, com o comando em minúsculas na mensagem. Registrado nos requisitos.
- O que a equipe mudou à mão: nada no código. As mudanças da A15 foram feitas pela IA, depois da decisão.

## Prompt revisado (se houve)

Não houve.

## Novo resultado e evidência

- `npm test`: 4 arquivos, 130 testes passando na entrega inicial; 133 depois da decisão A15, com 3 testes do RF32 (saída completa em `docs/evidencias/4C-testes.txt`).
- Commit: `feat(game): RF01 RF02 RF13 RF15 RF18-RF23 RF32 motor do jogo [R06]`.
