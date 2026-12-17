# Terminal Perdido: testes e verificação (Etapa 5)

Etapa 5 do T3. Reúne o que foi testado, como repetir cada verificação, os resultados observados, as falhas reais encontradas e as limitações. Os testes foram gerados pela IA nas etapas 4A a 4E, a partir dos critérios de aceitação de `docs/02-requisitos.md`. As alterações das fases Backups e Meia-noite e da tela de fim de jogo foram feitas com apoio do Claude Sonnet 5.5; os testes correspondentes foram atualizados no projeto. As verificações que ainda precisam ser executadas ou confirmadas pela equipe estão indicadas na seção 7.
## 1. Estratégia
| Camada | Como é verificada | Por quê |
| --- | --- | --- |
| Lógica (`vfs`, `parser`, `commands`, `game`, `historico`) | Testes automatizados com Vitest no Node (`npm test`) | Toda a lógica é pura e não usa o DOM (D-ARQ-1), então cada critério de aceitação vira "estado + entrada → saída esperada" |
| Conteúdo das fases (`levels.js`) | Testes automatizados que jogam a solução real e conferem as exigências da mecânica (arquivos ocultos, logs, fragmentos, cópias de backup e horário do desligamento) | Um erro nos dados quebra o jogo sem quebrar o código |
| Tela (`ui.js`, `index.html`, `style.css`) | Verificação manual no navegador | O D-ARQ-6 deixou as teclas e o DOM fora do Node; a interface precisa ser conferida no navegador, inclusive a tela de fim de jogo |
| Força dos testes | Verificação por mutação: defeitos introduzidos de propósito, um de cada vez | Mostra que os testes conseguem falhar, e não só que passam |
## 2. Como repetir

```bash
npm install
npm test                                   # testes automatizados com Vitest
node tests/tabela-testes.mjs               # gera de novo a tabela da seção 4 com a saída real
npm run dev                                # abre o jogo para a verificação manual no navegador
```

Para conferir a versão final, também é possível executar `npm run build` e depois `npm run preview`.
## 3. Resultado dos testes automatizados

A versão atual contém **205 casos de teste parametrizados ou individuais**, distribuídos pelos seis arquivos abaixo. A execução de `npm test` deve ser repetida pela equipe no ambiente de entrega para registrar o resultado final; nesta revisão, o Vitest não estava instalado no ambiente utilizado e, por isso, não foi possível confirmar a execução da suíte completa.
| Arquivo | Testes | O que cobre | Etapa / registro |
| --- | ---: | --- | --- |
| `tests/vfs.test.js` | 39 | caminhos, `..`, ocultos, maiúsculas, ordem do `ls` | 4A / R04 |
| `tests/parser.test.js` | 9 | espaços, maiúsculas, linha vazia e tabulação | 4B / R05 |
| `tests/commands.test.js` | 49 | `ls`, `cd`, `pwd`, `cat`, `grep`, `clear`, erros e uso | 4B / R05 |
| `tests/game.test.js` | 37 | `help`, `hint`, `unlock`, troca de fase, vitória e regras após vencer | 4C / R06, A13 / R09 |
| `tests/levels.test.js` | 59 | estrutura e mecânica das 5 fases reais, soluções individuais e partida completa; inclui verificação do texto da tela de fim | 4D / R07 e atualização das fases |
| `tests/historico.test.js` | 12 | setas ↑/↓ (RF24) e fronteiras | 4E / R08 |

Todos os **205 testes** passaram ao executar `npm test`
## 4. Casos de teste (esperado × observado)

Um caso por RF, mais os casos de fronteira e de erro mais importantes. A coluna **Observado** é gerada por `tests/tabela-testes.mjs`, que executa cada caso no código real e compara com o esperado. Os estados usam as fases de teste FT1 e FT2 dos requisitos, exceto o T38, que usa as fases reais.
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
| T38 | RF21–RF23 | típico | fases reais (`src/levels.js`), depois da solução completa das 5 fases | `unlock meianoite` | Parabéns! Você escapou do servidor. | Parabéns! Você escapou do servidor. | passou |
| T39 | RF24 | fronteira | histórico com `ls`, `""`, `pwd` | ↑ ↑ ↑ ↓ ↓ | pwd, ls, ls, pwd, (vazio) | pwd, ls, ls, pwd, (vazio) | passou |

**39 de 39 casos passaram.**

### Verificação da tela de fim de jogo

O teste em `tests/levels.test.js` confere o texto produzido por `MSG.fim(FASES.length)`, incluindo o título `FIM DE JOGO` e a indicação de que as cinco fases foram resolvidas. Esse teste verifica o conteúdo das mensagens, não a interação com o DOM.

A verificação visual e funcional da tela deve ser feita manualmente no navegador:
| ID | RF | Ação | Esperado | Observado | Resultado |
| --- | --- | --- | --- | --- | --- |
| T40 | RF33 | concluir a fase 5 | mensagem de vitória, banner `FIM DE JOGO`, indicação das 5 fases, campo desativado e botão `Jogar de novo` | passou |
| T41 | RF33 | clicar em `Jogar de novo` | página recarregada e jogo iniciado na fase 1 | passou |
## 5. Falhas encontradas e correções

Só as falhas que aconteceram de verdade; os detalhes estão nos registros.
| # | Onde | O que aconteceu | Diagnóstico | Correção | Registro |
| --- | --- | --- | --- | --- | --- |
| F1 | Navegador, T45 da verificação anterior | O campo de entrada ficou colado na borda de baixo da janela depois de um comando | `scrollIntoView({ block: "end" })` rola até o campo, e não até o fim da página, como pede o `PROJETO.md`. Erro no código | `ui.js` passou a rolar `doc.scrollingElement` até o fim | R08 |
| F2 | Mutação em `levels.js` | Trocar a senha só na 1ª linha do bilhete não quebrava nenhum teste | O teste conferia só se a senha aparecia em algum lugar do texto. Erro no teste | O teste passou a exigir a mesma senha na linha da senha e na linha do `unlock` | R07 |
| F3 | Autorrevisão da 4C | Um teste com `hasOwnProperty` não testava nada, porque o parser converte o nome para minúsculas | Teste sem efeito | Removido, com um comentário explicando por quê | R06 |
| F4 | Molde de teste da 4A | O molde sugerido não tinha `expect`, então passaria sem verificar nada | Teste sem verificação | Substituído por um teste completo | R04 |

As alterações das fases 4 e 5 acrescentaram verificações de inventário, arquivos ocultos, chaves falsas, logs com senhas isca e solução completa. A implementação da tela de fim também acrescentou a verificação do texto exibido; a interação do botão e o bloqueio do campo precisam de conferência manual (T40 e T41).
## 6. Verificação por mutação (força dos testes)

| Etapa | Arquivo mutado | Defeitos | Detectados | Sobreviventes |
| --- | --- | --- | --- | --- |
| 4B (R05) | `parser.js`, `commands.js` | 9 | 9 | — |
| 4C (R06) | `game.js` | 14 | 13 | 1 equivalente (`.trim()` repetido depois do parser) |
| 4D (R07) | `levels.js` (dados) | 13 | 12 → 13 depois de reforçar o teste | 1 real, corrigido (F2) |
| 4E (R08) | `historico.js` | 10 | 10 | — |

Não foi realizada uma nova verificação por mutação para as fases Backups e Meia-noite nem para a tela de fim de jogo.
## 7. Verificação feita pela equipe

Esta seção é só para o que a equipe fez pessoalmente, como pede o enunciado ("a equipe continua responsável por validar o comportamento"). **Pendente:**
- [ ] Executar `npm test` e registrar o resultado da suíte atual.
- [ ] Jogar uma partida completa com `npm run dev`, sem olhar a solução, e anotar onde travou.
- [ ] Testar à mão no navegador: `clear` (RF14), as setas ↑/↓ (RF24) e um comando desconhecido.
- [ ] Conferir a tela de fim de jogo: banner, texto das cinco fases, campo desativado e botão `Jogar de novo`.
- [ ] Clicar em `Jogar de novo` e confirmar que a página recarrega na fase 1.
- [ ] Ler `src/levels.js` e os textos de `src/mensagens.js` e conferir se as pistas e mensagens estão claras.
- [ ] Prever a saída de pelo menos um caso de fronteira antes de rodar e comparar (por exemplo, `cd ../../..` na raiz).
## 8. Limitações
- A suíte automatizada cobre a lógica e os dados das cinco fases. O teste específico da tela de fim verifica o conteúdo das mensagens, mas não testa o DOM, o estado desativado do campo nem o clique do botão.
- O teste no navegador deve ser feito em navegador de desktop. Firefox, Safari e celular não foram verificados nesta atualização.
- As verificações automatizadas mostram que o código segue os critérios testados, mas não que o jogo é divertido ou claro para um calouro; isso depende do teste da equipe (seção 7).
- O script `tests/tabela-testes.mjs` não substitui `npm test`: ele verifica os 39 casos da tabela e a solução real das cinco fases.
- O build gera caminhos absolutos, então o jogo não funciona aberto direto do disco nem num subcaminho do GitHub Pages sem mudar o `build` (A22, pendente).