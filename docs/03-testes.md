# Terminal Perdido: testes e verificação (Etapa 5)

Etapa 5 do T3. Reúne o que foi testado, como repetir cada verificação, os resultados observados, as falhas reais encontradas e as limitações. Os testes foram gerados pela IA (Claude Code com Claude Opus 5.5) nas etapas 4A a 4E, a partir dos critérios de aceitação de `docs/02-requisitos.md`. **A IA também executou todas as verificações deste documento.** O que a equipe verificou pessoalmente está marcado na seção 6.

## 1. Estratégia

| Camada | Como é verificada | Por quê |
| --- | --- | --- |
| Lógica (`vfs`, `parser`, `commands`, `game`, `historico`) | Testes automatizados com Vitest no Node (`npm test`) | Toda a lógica é pura e não usa o DOM (D-ARQ-1), então cada critério de aceitação vira "estado + entrada → saída esperada" |
| Conteúdo das fases (`levels.js`) | Testes automatizados que jogam a solução real e conferem as exigências da mecânica (oculto, log longo, fragmentos) | Um erro nos dados quebra o jogo sem quebrar o código |
| Tela (`ui.js`, `index.html`, `style.css`) | Script no Chrome real (headless), com teclas de verdade | O D-ARQ-6 deixou as teclas e o DOM fora do Node; o teste no navegador cobre RF14, RF24, a segurança e a rolagem |
| Força dos testes | Verificação por mutação: defeitos introduzidos de propósito, um de cada vez | Mostra que os testes conseguem falhar, e não só que passam |

## 2. Como repetir

```bash
npm install
npm test                                   # 180 testes automatizados
node tests/tabela-testes.mjs               # gera de novo a tabela da seção 4 com a saída real
npm run build && npm run preview           # em outro terminal, para o teste no navegador:
node docs/evidencias/4E-teste-navegador.mjs "C:/Program Files/Google/Chrome/Application/chrome.exe" http://localhost:4173/ docs/evidencias <pasta-temporaria>
```

## 3. Resultado dos testes automatizados

Execução de 2026-12-17: **6 arquivos, 180 testes, 180 passando.**

| Arquivo | Testes | O que cobre | Etapa / registro |
| --- | --- | --- | --- |
| `tests/vfs.test.js` | 39 | caminhos, `..`, ocultos, maiúsculas, ordem do `ls` | 4A / R04 |
| `tests/parser.test.js` | 9 | espaços, maiúsculas, linha vazia | 4B / R05 |
| `tests/commands.test.js` | 49 | `ls`, `cd`, `pwd`, `cat`, `grep`, `clear`, erros e uso | 4B / R05 |
| `tests/game.test.js` | 37 | `help`, `hint`, `unlock`, troca de fase, vitória, D-ARQ-7, ponta a ponta com FT1 e FT2 | 4C / R06, A13 / R09 |
| `tests/levels.test.js` | 34 | estrutura e mecânica das 3 fases reais, solução completa | 4D / R07 |
| `tests/historico.test.js` | 12 | setas ↑/↓ (RF24) e fronteiras | 4E / R08 |

Saídas completas: `docs/evidencias/4A-testes.txt` a `4E-testes.txt`.

## 4. Casos de teste (esperado × observado)

Um caso por RF, mais os casos de fronteira e de erro mais importantes. A coluna **Observado** foi gerada por `tests/tabela-testes.mjs`, que executa cada caso no código real e compara com o esperado (cópia em `docs/evidencias/5-tabela-testes.md`). Os mesmos casos também são testados no `npm test`. Os estados usam as fases de teste FT1 e FT2 dos requisitos, exceto o T38.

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
| T38 | RF21–RF23 | típico | fases reais (`src/levels.js`), depois dos 20 comandos da solução | `unlock liberdade` | Parabéns! Você escapou do servidor. | Parabéns! Você escapou do servidor. | passou |
| T39 | RF24 | fronteira | histórico com `ls`, `""`, `pwd` | ↑ ↑ ↑ ↓ ↓ | pwd, ls, ls, pwd, (vazio) | pwd, ls, ls, pwd, (vazio) | passou |

**39 de 39 casos passaram.**

### Casos no navegador real

Executados pelo script `docs/evidencias/4E-teste-navegador.mjs` no Chrome 159 headless, com as fases reais e eventos de teclado reais (registro R08). Resultado completo em `docs/evidencias/4E-testes.txt`.

| ID | RF | Ação | Esperado | Observado (2ª execução) | Evidência |
| --- | --- | --- | --- | --- | --- |
| T40 | RF01 | abrir a página | 3 linhas de abertura, prompt `estagiario@servidor:/home/estagiario$`, foco no campo | igual ao esperado | `4E-01-inicio.png` |
| T41 | RF01–RF23 | digitar a solução inteira com Enter | eco de cada linha, `unlock: senha incorreta` na senha errada, troca de fase e vitória na última linha | igual ao esperado | `4E-02-fase3-fragmentos.png`, `4E-03-vitoria.png` |
| T42 | RF14 | em `/home/admin`, com 10 linhas na tela, `clear` | tela vazia; prompt em `/home/admin`; `pwd` → `/home/admin`; ↑↑ ainda mostra `clear` | igual ao esperado | `4E-04-clear.png` |
| T43 | RF24 | `ls`, Enter vazio, `pwd`, depois ↑ ↑ ↑ ↓ ↓ | `pwd`, `ls`, `ls`, `pwd`, vazio; cursor no fim do texto | igual ao esperado | `4E-05-setas.png` |
| T44 | segurança | digitar `<img src=x onerror="alert(1)"><b>negrito</b>` | aparece como texto; nenhum elemento criado; nenhum diálogo | igual ao esperado | `4E-06-seguranca.png` |
| T45 | interface | comando que enche a tela | página rolada até o fim, com o prompt à vista | **1ª execução: FALHOU** (campo colado na borda); corrigido; 2ª: passou | `4E-testes.txt` |
| T46 | interface | tirar o foco e clicar na página | o foco volta ao campo | igual ao esperado | — |

## 5. Falhas encontradas e correções

Só as falhas que aconteceram de verdade; os detalhes estão nos registros.

| # | Onde | O que aconteceu | Diagnóstico | Correção | Registro |
| --- | --- | --- | --- | --- | --- |
| F1 | Navegador, T45 | O campo de entrada ficou colado na borda de baixo da janela depois de um comando | `scrollIntoView({ block: "end" })` rola até o campo, e não até o fim da página, como pede o `PROJETO.md`. Erro no código | `ui.js` passou a rolar `doc.scrollingElement` até o fim | R08 |
| F2 | Mutação em `levels.js` | Trocar a senha só na 1ª linha do bilhete não quebrava nenhum teste | O teste conferia só se a senha aparecia em algum lugar do texto. Erro no teste | O teste passou a exigir a mesma senha na linha da senha e na linha do `unlock` | R07 |
| F3 | Autorrevisão da 4C | Um teste com `hasOwnProperty` não testava nada, porque o parser converte o nome para minúsculas | Teste sem efeito | Removido, com um comentário explicando por quê | R06 |
| F4 | Molde de teste da 4A | O molde sugerido não tinha `expect`, então passaria sem verificar nada | Teste sem verificação | Substituído por um teste completo | R04 |

## 6. Verificação por mutação (força dos testes)

| Etapa | Arquivo mutado | Defeitos | Detectados | Sobreviventes |
| --- | --- | --- | --- | --- |
| 4B (R05) | `parser.js`, `commands.js` | 9 | 9 | — |
| 4C (R06) | `game.js` | 14 | 13 | 1 equivalente (`.trim()` repetido depois do parser) |
| 4D (R07) | `levels.js` (dados) | 13 | 12 → 13 depois de reforçar o teste | 1 real, corrigido (F2) |
| 4E (R08) | `historico.js` | 10 | 10 | — |

## 7. Verificação feita pela equipe

Esta seção é só para o que a equipe fez pessoalmente, como pede o enunciado ("a equipe continua responsável por validar o comportamento"). **Pendente:**

- [ ] Jogar uma partida completa com `npm run dev`, sem olhar a solução, e anotar onde travou.
- [ ] Testar à mão no navegador: `clear` (RF14), as setas ↑/↓ (RF24) e um comando desconhecido.
- [ ] Ler `src/levels.js` e os textos de `src/mensagens.js` (A8) e decidir A18 a A22.
- [ ] Prever a saída de pelo menos um caso de fronteira antes de rodar e comparar (por exemplo, `cd ../../..` na raiz).

## 8. Limitações

- O teste no navegador foi feito só no Chrome (headless), em resolução de desktop. Firefox, Safari e celular (fora do escopo) não foram testados.
- As verificações das seções 4 a 6 foram executadas pela IA. Elas mostram que o código segue os requisitos, mas não que o jogo é divertido ou claro para um calouro; isso depende do teste da equipe (seção 7).
- O script do navegador não faz parte do `npm test`, porque exige o Chrome instalado e um servidor rodando (D-ARQ-6).
- O build gera caminhos absolutos, então o jogo não funciona aberto direto do disco nem num subcaminho do GitHub Pages sem mudar o `build` (A22, pendente).
