| ID | RF | Tipo | Estado inicial | Ação | Esperado | Observado | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T01 | RF01 | típico | jogo criado com FT1 | iniciar o jogo | Você está preso no servidor. \| estagiario@servidor:/home/estagiario$ | Você está preso no servidor. \| estagiario@servidor:/home/estagiario$ | passou |
| T02 | RF02 | típico | FT1 | `help` | 9 linhas: ls, cd, pwd, cat, grep, clear, help, hint, unlock | 9 linhas: ls, cd, pwd, cat, grep, clear, help, hint, unlock | passou |
| T03 | RF03 | típico | FT1, /home/estagiario | `pwd` | /home/estagiario | /home/estagiario | passou |
| T04 | RF04 | típico | FT1, /home/estagiario | `ls` | docs/ / LEIA-ME.txt | docs/ / LEIA-ME.txt | passou |
| T05 | RF05 | típico | FT1, /home/estagiario | `ls -a` | .segredo.txt / docs/ / LEIA-ME.txt | .segredo.txt / docs/ / LEIA-ME.txt | passou |
| T06 | RF06 | típico | FT1, /home/estagiario | `cd docs` | /home/estagiario/docs | /home/estagiario/docs | passou |
| T07 | RF06 | fronteira | FT1, /home/admin (antes: `cd /home/admin`) | `cd .backup` | /home/admin/.backup | /home/admin/.backup | passou |
| T08 | RF07 | fronteira | FT1, / (antes: `cd /`) | `cd ..` | sem saída; pwd = / | sem saída; pwd = / | passou |
| T09 | RF07 | fronteira | FT1, /home (antes: `cd /home`) | `cd ../../..` | sem saída; pwd = / | sem saída; pwd = / | passou |
| T10 | RF08 | erro | FT1, /home/estagiario | `cd nada` | cd: nada: diretório não encontrado; pwd = /home/estagiario | cd: nada: diretório não encontrado; pwd = /home/estagiario | passou |
| T11 | RF08 | erro | FT1, /home/estagiario | `cd LEIA-ME.txt` | cd: LEIA-ME.txt: não é um diretório | cd: LEIA-ME.txt: não é um diretório | passou |
| T12 | RF09 | típico | FT1, /home/estagiario | `cat .segredo.txt` | A palavra é capivara. | A palavra é capivara. | passou |
| T13 | RF10 | erro | FT1, /home/estagiario | `cat docs` | cat: docs: é um diretório | cat: docs: é um diretório | passou |
| T14 | RF11 | típico | FT1, /home/estagiario | `grep senha docs/log.txt` | SENHA: capivara / senhas antigas apagadas | SENHA: capivara / senhas antigas apagadas | passou |
| T15 | RF12 | erro | FT1, /home/estagiario | `grep senha nada.txt` | grep: nada.txt: arquivo não encontrado | grep: nada.txt: arquivo não encontrado | passou |
| T16 | RF13 | erro | FT1 | `grep senha` | uso: grep <palavra> <arquivo> | uso: grep <palavra> <arquivo> | passou |
| T17 | RF14 | típico | FT1, /home/estagiario/docs (antes: `cd docs`) | `clear` | limpar = true; pwd = /home/estagiario/docs | limpar = true; pwd = /home/estagiario/docs | passou |
| T18 | RF15 | erro | FT1 | `abc` | abc: comando não encontrado. Digite help para ver os comandos. | abc: comando não encontrado. Digite help para ver os comandos. | passou |
| T19 | RF15 | fronteira | FT1 | `constructor` | constructor: comando não encontrado. Digite help para ver os comandos. | constructor: comando não encontrado. Digite help para ver os comandos. | passou |
| T20 | RF16 | típico | FT1, /home/estagiario | `LS` | docs/ / LEIA-ME.txt | docs/ / LEIA-ME.txt | passou |
| T21 | RF17 | fronteira | FT1, /home/estagiario | `   cat    LEIA-ME.txt  ` | Bem-vindo ao servidor. | Bem-vindo ao servidor. | passou |
| T22 | RF18 | fronteira | FT1 | `   ` | sem saída; estado igual | sem saída; estado igual | passou |
| T23 | RF19 | típico | FT1 | `hint` | Leia o LEIA-ME. | Leia o LEIA-ME. | passou |
| T24 | RF20 | típico | FT1 | `unlock CapiVara` | Senha correta! Indo para a fase 2. / Fase 2: a sala do admin. | Senha correta! Indo para a fase 2. / Fase 2: a sala do admin. | passou |
| T25 | RF20 | fronteira | FT1 | `unlock capi vara` | unlock: senha incorreta | unlock: senha incorreta | passou |
| T26 | RF21 | típico | FT1, /home/estagiario/docs (antes: `cd docs`) | `unlock capivara` | pwd = /home/admin; ls = fim.txt; hint = Leia o fim. | pwd = /home/admin; ls = fim.txt; hint = Leia o fim. | passou |
| T27 | RF22 | fronteira | FT1 (antes: 10× `unlock tatu`) | `unlock capivara` | 10 recusas e depois a fase 2 | 10 recusas e depois a fase 2 | passou |
| T28 | RF23 | típico | FT2 (última fase) (antes: `unlock capivara`) | `unlock tatu` | Parabéns! Você escapou do servidor. | Parabéns! Você escapou do servidor. | passou |
| T29 | D-ARQ-7 | fronteira | depois da vitória (antes: `unlock capivara`, `unlock tatu`) | `unlock xyz` | Parabéns! Você escapou do servidor. | Parabéns! Você escapou do servidor. | passou |
| T30 | RF25 | típico | FT1, /home/admin (antes: `cd /home/admin`) | `cd` | /home/estagiario | /home/estagiario | passou |
| T31 | RF26 | erro | FT1, /home/estagiario | `grep tatu docs/log.txt` | grep: nenhuma linha encontrada | grep: nenhuma linha encontrada | passou |
| T32 | RF27 | típico | FT1, /home/estagiario | `ls -a /home/admin` | .backup/ / bilhete.txt | .backup/ / bilhete.txt | passou |
| T33 | RF28 | fronteira | FT1, /home/estagiario | `cd DOCS` | /home/estagiario/docs | /home/estagiario/docs | passou |
| T34 | RF29 | fronteira | FT1, /home/estagiario | `cat LEIA-ME.txt outro.txt` | Bem-vindo ao servidor. | Bem-vindo ao servidor. | passou |
| T35 | RF30 | fronteira | FT1, /home/estagiario | `ls leia-me.txt` | LEIA-ME.txt | LEIA-ME.txt | passou |
| T36 | RF31 | fronteira | FT1, /home/estagiario | `LS -LA` | .segredo.txt / docs/ / LEIA-ME.txt | .segredo.txt / docs/ / LEIA-ME.txt | passou |
| T37 | RF32 | típico | fase com abertura "linha 1\nlinha 2" | iniciar o jogo | 2 linhas: linha 1 \| linha 2 | 2 linhas: linha 1 \| linha 2 | passou |
| T38 | RF21–RF23 | típico | fases reais (src/levels.js) (antes: `(solução das 5 fases, 30 comandos)`) | `unlock meianoite` | Parabéns! Você escapou do servidor. | Parabéns! Você escapou do servidor. | passou |
| T39 | RF24 | fronteira | histórico com `ls`, `""`, `pwd` | ↑ ↑ ↑ ↓ ↓ | pwd, ls, ls, pwd, (vazio) | pwd, ls, ls, pwd, (vazio) | passou |

39 de 39 casos passaram (gerado em 2026-12-17).

## Verificação da progressão das cinco fases

Além dos casos unitários acima, a sequência completa de comandos foi executada diretamente sobre as cinco fases reais definidas em `src/levels.js`. Em cada etapa, foi conferido o avanço para a fase seguinte; na última, foi conferido o estado de vitória.

| Etapa | Ação final da etapa | Estado observado | Resultado |
| --- | --- | --- | --- |
| Fase 1 — Login | `unlock girassol` | Avançou para a fase 2 — Rastros. | passou |
| Fase 2 — Rastros | `unlock pinguim` | Avançou para a fase 3 — Root. | passou |
| Fase 3 — Root | `unlock liberdade` | Avançou para a fase 4 — Backups. | passou |
| Fase 4 — Backups | `unlock tartaruga` | Avançou para a fase 5 — Meia-noite. | passou |
| Fase 5 — Meia-noite | `unlock meianoite` | Estado `venceu = true`; exibiu a mensagem de vitória. | passou |
| Após a vitória | `unlock qualquer` | A mensagem de vitória foi mantida; o estado continuou vencido. | passou |

A sequência completa utilizou os comandos previstos no roteiro: `help`, `ls`, `ls -a`, `cd`, `cat`, `grep` e `unlock`. As senhas verificadas foram `girassol`, `pinguim`, `liberdade`, `tartaruga` e `meianoite`.

## Observações sobre a interpretação dos resultados

- Os casos T01–T27 e T30–T37 verificam comandos e comportamentos usando as fases fictícias `FT1` e `FT2` de `tests/fixtures.js`. Essas fixtures são cenários isolados de teste, não representam a quantidade nem a ordem das fases do jogo entregue.
- O caso T28 também usa a fixture sintética `FT2` como última fase. Portanto, `unlock tatu` é uma senha de teste da fixture, não uma senha do jogo real.
- O caso T29 verifica o comportamento do motor depois da vitória usando as mesmas fixtures sintéticas.
- O caso T38 percorre a solução das cinco fases reais e confirma a mensagem de vitória ao final. A tabela complementar acima detalha a transição entre cada fase.
- A geração desta tabela executa `node tests/tabela-testes.mjs`. A suíte automatizada do Vitest (`npm test`) não foi contabilizada nesta execução: as dependências do projeto não estavam disponíveis e a tentativa de instalação (`npm ci`) não foi concluída dentro do tempo disponível.
- A tela visual de fim de jogo, o bloqueio do campo de entrada e o funcionamento do botão `Jogar de novo` são comportamentos da interface em `src/ui.js`. Eles ainda precisam de validação manual no navegador; não são comprovados pela tabela de testes do motor.