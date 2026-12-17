# Relatório T3: rascunho (Terminal Perdido)

> **Rascunho gerado pela IA (Claude Code, Claude Opus 5.5) em 2026-12-17**, a partir dos arquivos do repositório (escopo, requisitos, `PROJETO.md`, registros R00 a R08, testes e evidências). Ele segue as seções do modelo `relatório.pdf`. Trechos marcados com **[EQUIPE: …]** só a equipe pode escrever (opiniões, contribuições, verificações pessoais). Antes de passar para o PDF, a equipe deve conferir cada afirmação com o registro citado.

**Nome da aplicação:** Terminal Perdido
**Código-fonte / repositório:** https://github.com/gustavocamelo/Terminal-Perdido
**Arquivos e evidências complementares:** `docs/03-testes.md` (testes), `docs/evidencias/` (saídas de testes e prints), `docs/registros-ia/` (R00 a R09), `PROJETO.md`.

## 1. Equipe e contribuições

| RA | Nome completo | Responsabilidades e contribuições |
| --- | --- | --- |
| [EQUIPE] | [EQUIPE] | Papel A: coordenação e documentação. [EQUIPE: etapas e decisões] |
| [EQUIPE] | [EQUIPE] | Papel B: núcleo lógico (vfs, parser, comandos). [EQUIPE] |
| [EQUIPE] | [EQUIPE] | Papel C: motor do jogo e conteúdo das fases. [EQUIPE] |
| [EQUIPE] | [EQUIPE] | Papel D: interface, testes, README e demo. [EQUIPE] |

Fatos dos registros, para ajudar a preencher: R01 a R03 foram conduzidos por gustavocamelo, e R04 a R08 por Lucas Soares Nery Nobre.

## 2. Problema, proposta e objetivos

**Problema ou necessidade:** muitos calouros de computação nunca usaram um terminal e têm medo de "quebrar alguma coisa". Tutoriais e listas de comandos são pouco motivadores e não deixam praticar num ambiente seguro (`docs/01-escopo.md`, seção 1).

**Público-alvo e cenário de uso:** calouros e estudantes sem experiência com Linux. O jogador abre o jogo no navegador, por exemplo numa aula introdutória, e joga uma partida de 5 a 10 minutos sem instalar nada. Tarefa típica: ler a abertura, digitar `help`, usar `ls` e `cat` para achar uma pista, navegar com `cd` e digitar `unlock <senha>`.

**Objetivo da aplicação:** permitir praticar `ls`, `ls -a`, `cd`, `pwd`, `cat`, `grep`, `help` e `clear` resolvendo um mistério em 3 fases, num sistema de arquivos fictício e só de leitura.

**Escopo da versão entregue:** terminal no navegador com prompt, 9 comandos (6 de terminal e `help`, `hint` e `unlock`), 3 fases com vitória no terminal, histórico com ↑/↓, mensagens de erro no estilo Linux, comandos e nomes sem diferenciar maiúsculas. **Fora do escopo:** pipes, `find`, permissões, criar ou apagar arquivos, salvar o progresso, celular, autocompletar com Tab e reiniciar sem recarregar a página (`docs/01-escopo.md`, seção 6).

## 3. Planejamento e evolução do projeto

**Alternativas consideradas e decisão de escopo:** no brainstorming (R00), a IA sugeriu 6 ideias (Cerrado Vivo, Terminal Perdido, Código que Toca, Robô no Bandejão, Racha República e Montador de Grade) e recomendou o Terminal Perdido ou o Código que Toca. A equipe escolheu o Terminal Perdido. [EQUIPE: por que as outras foram descartadas; está pendente no R00.] O escopo foi fechado por entrevista guiada (R01), com as decisões D1 a D8.

**Estratégia de desenvolvimento:** uma única versão (V1), construída em etapas sequenciais, cada uma com um registro. Não houve V2.

| Etapa | Objetivo e entrega | Apoio de IA | Resultado ou decisão da equipe |
| --- | --- | --- | --- |
| 1 (R00, R01) | Ideia e escopo (`docs/01-escopo.md`) | Brainstorming com restrições; entrevista guiada com papel de game designer | Terminal Perdido escolhido; D1 a D8 confirmadas |
| 2 (R02) | Requisitos (`docs/02-requisitos.md`) | Prompt 2A (gerar), depois 2B (a IA critica a própria saída) | v1 com 24 RFs → v2 corrigida → v3 com as decisões A1 a A10 (RF25 a RF29) |
| 3 (R03) | Arquitetura (`PROJETO.md`) | Comparação de 3 stacks; decomposição em 2 tarefas | JS puro + Vite + Vitest; D-ARQ-1 a D-ARQ-7 |
| 4A (R04) | `vfs.js` | Código e testes a partir dos contratos | 39 testes; A11 (RF30) |
| 4B (R05) | `parser.js`, `commands.js` | Prompt com critérios como testes | 92 testes; mutação 9/9; A12 a A14 (RF31) |
| 4C (R06) | `game.js` | Mesmo prompt, refinado com mutação explícita | 133 testes; mutação 13/14 (1 equivalente); A15 a A17 (RF32) |
| 4D (R07) | `levels.js` (3 fases reais) | Papel de designer de jogos; mutação nos dados | 167 testes; mutação 12/13 → teste reforçado |
| 4E (R08) | `historico.js`, `ui.js`, página | Teste no navegador real | 179 testes; 1 falha real (rolagem) corrigida |
| 5 e 6 (R09) | `docs/03-testes.md`, README, A13, este rascunho | Tabela esperado × observado gerada a partir da execução real | 180 testes; 39/39 casos; 7/7 no navegador |

## 4. Requisitos funcionais e critérios de aceitação

São 32 RFs, com critério "estado → ação → resultado esperado" em `docs/02-requisitos.md` (v3.4). Seleção para o relatório (a tabela completa fica no repositório):

| ID | Requisito funcional | Critério de aceitação verificável |
| --- | --- | --- |
| RF01 | Ao iniciar, exibir a abertura da 1ª fase e o prompt `estagiario@servidor:<dir>$` | FT1: saída `Você está preso no servidor.`; prompt `estagiario@servidor:/home/estagiario$` |
| RF04 | `ls` lista os itens não ocultos, um por linha, ordenados em minúsculas, com `/` nos diretórios | Em `/home/estagiario`: `docs/` e `LEIA-ME.txt`; `.segredo.txt` não aparece |
| RF07 | `..` sobe um nível sem nunca sair da raiz | `/` + `cd ..` → `pwd` = `/`, sem erro |
| RF11 | `grep <palavra> <arquivo>` mostra as linhas com a palavra, sem diferenciar maiúsculas | `grep senha docs/log.txt` → `SENHA: capivara` e `senhas antigas apagadas` |
| RF15 | Comando inexistente mostra erro que sugere o `help` | `abc` → `abc: comando não encontrado. Digite help para ver os comandos.` |
| RF20 | `unlock` compara sem diferenciar maiúsculas e ignorando espaços nas pontas | `unlock CapiVara` aceita; `unlock capi vara` recusa |
| RF21 | Senha certa (não na última fase) → mensagem, abertura e nova fase | Em `docs/`, `unlock capivara` → fase 2, `pwd` = `/home/admin`, `ls` = `fim.txt` |
| RF23 | Senha da última fase → `Parabéns! Você escapou do servidor.` | FT2 como última: `unlock tatu` → vitória |
| RF24 | ↑/↓ navegam pelos comandos digitados, sem as entradas vazias | `ls`, `""`, `pwd` → ↑ `pwd`, ↑ `ls`, ↑ `ls`, ↓ `pwd`, ↓ vazio |

## 5. Arquitetura e tecnologias

**Linguagens, bibliotecas e plataforma:** JavaScript (ES2022, ES modules), HTML e CSS, rodando só no navegador. Ferramentas de desenvolvimento: Node.js ≥ 22.12, Vite 8.4.4 e Vitest 5.1.2 (MIT). **Nenhuma dependência em tempo de execução.** Na Etapa 3, a escolha foi comparada com React + Vite e com JS + xterm.js (`PROJETO.md`, seção 9): a opção escolhida era a mais simples de explicar linha a linha e deixava a lógica testável no Node.

**Visão geral da arquitetura e integração:** toda a lógica é feita de funções puras `(estado, args) → { saida, novoEstado, limpar }`, sem DOM. Só `ui.js` toca na página. Fluxo: o Enter em `ui.js` chama `executar()` em `game.js`, que usa `analisar()` em `parser.js` e despacha para um comando de `commands.js` ou para `help`, `hint` ou `unlock`. Os comandos usam `vfs.js` na árvore da fase atual, e `ui.js` mostra cada linha com `textContent`. O `PROJETO.md` define as assinaturas e os contratos (`No`, `Fase`, `Estado`, `Resultado`) e foi o contexto dado à IA em todas as etapas da Etapa 4.

| Caminho / componente | Responsabilidade e interface | Dependências principais | Requisitos (RF) |
| --- | --- | --- | --- |
| `src/vfs.js` | `resolverCaminho`, `listar`, `ehDiretorio` | — | RF04–RF10, RF27, RF28 |
| `src/parser.js` | `analisar(linha) → { comando, args }` | — | RF16–RF18 |
| `src/commands.js` | `COMANDOS`: ls, cd, pwd, cat, grep, clear | vfs, mensagens | RF03–RF14, RF25–RF31 |
| `src/game.js` | `criarJogo`, `executar`, `prompt`, help, hint, unlock | parser, commands, mensagens | RF01, RF02, RF15, RF18–RF23, RF32 |
| `src/historico.js` | `criarHistorico`, `adicionar`, `anterior`, `proximo` | — | RF24 |
| `src/levels.js` | `FASES`: as 3 fases | — | conteúdo de RF01, RF19–RF23 |
| `src/mensagens.js` | `MSG`: todos os textos | — | todos |
| `src/ui.js` | `iniciarUI(doc, fases)`: único módulo com DOM | game, historico | RF01, RF14, RF24 (tela) |

**Principal decisão de arquitetura e justificativa:** D-ARQ-1 e D-ARQ-2, a lógica pura separada da tela, com os comandos como funções `(estado, args) → Resultado`. Cada critério de aceitação virou um teste no Node, sem navegador. Também apareceu um problema de arquitetura **detectado na revisão** (D-ARQ-5): a 1ª redação punha `help` em `commands.js`, o que criaria um import circular com `game.js`. A solução foi `TODOS_COMANDOS = { ...COMANDOS, help, hint, unlock }` em `game.js` (R03).

## 6. Ferramentas, modelos e contexto fornecido à IA

| Ferramenta / modelo e versão | Categoria | Finalidade no projeto | Justificativa da escolha |
| --- | --- | --- | --- |
| Claude Opus 5.5 (claude.ai) | LLM (chat) | Brainstorming, escopo, requisitos, arquitetura (R00 a R03) | [EQUIPE] |
| Claude Sonnet 5.5 (esforço médio) | LLM (chat) | Código e testes do `vfs.js` (R04), com `PROJETO.md` e requisitos no prompt (o R04 ainda pede para confirmar se foram colados de fato) | [EQUIPE] |
| Claude Code com Claude Opus 5.5 (`claude-opus-5-5`) | Assistente de programação com acesso ao repositório e ao terminal | Revisão da 4A; implementação, testes, mutação, depuração e documentação (R05 a R09) | Lê os arquivos do projeto direto (grounding real), roda `npm test` e registra as falhas reais |
| Vite 8.4.4 / Vitest 5.1.2 | Build e testes | Servidor, build e 180 testes | Mesmo ecossistema, sem configuração |
| Google Chrome 159 (headless, protocolo DevTools) | Navegador | Teste da tela com teclas reais | Já estava instalado; sem dependência nova |
| Git / GitHub | Versionamento | Histórico rastreável (`tipo(modulo): RFxx … [Rxx]`) | — |

**Gestão do contexto do projeto:** desde a Etapa 4, cada prompt manda a IA ler arquivos específicos do repositório (`PROJETO.md` com a versão, requisitos com a versão e os arquivos já aprovados) e proíbe alterar os arquivos aprovados; mudanças de contrato passam primeiro pelo `PROJETO.md`, que tem um histórico de versões. **Contexto presumido versus fornecido:** nos prompts de R02 e R03, os campos `[COLE …]` foram enviados sem substituir, e a IA leu os arquivos do repositório por conta própria e presumiu que a equipe sabia "JavaScript básico" (confirmado depois). R01 a R03 foram feitos numa conversa que já tinha o planejamento. R04 foi uma conversa nova com o Claude Sonnet 5.5, que deveria receber o `PROJETO.md` e os requisitos colados no prompt ([EQUIPE: confirmar, pendente no R04]); a revisão da 4A, a 4B e a 4C foram uma sessão contínua do Claude Code. R07 a R09 foram uma sessão nova, que só conhecia o projeto pelos arquivos.

## 7. Implementação incremental e integração

**Sequência de implementação:** vfs → parser e comandos → game → levels → historico e ui (`PROJETO.md`, seção 7). Cada camada só depende das anteriores, que já estavam testadas.

| Componente / entrega | Requisitos | Implementação e intervenção humana | Validação antes da integração |
| --- | --- | --- | --- |
| `vfs.js` (R04) | RF04–RF10, RF27, RF28 | Gerado pela IA; a equipe decidiu A11 (`ls` de arquivo → RF30) | 39 testes |
| `parser.js`, `commands.js` (R05) | RF03–RF18, RF25–RF31 | Gerado pela IA; a equipe decidiu A12 a A14 depois de experimentar o mini-terminal | 92 testes; mutação 9/9 |
| `game.js` (R06) | RF01, RF02, RF13, RF15, RF18–RF23, RF32 | Gerado pela IA; a equipe decidiu A15 a A17 | 133 testes; mutação 13/14; ponta a ponta FT1 → FT2 |
| `levels.js` (R07) | Conteúdo das fases | Gerado pela IA; [EQUIPE: revisão dos textos e decisão sobre A18 a A20] | 167 testes; mutação nos dados 12/13 → teste reforçado |
| `historico.js`, `ui.js`, página (R08) | RF14, RF24, tela | Gerado pela IA; [EQUIPE: teste à mão] | 179 testes; mutação 10/10; 21 verificações no Chrome |

**Integração e alterações na arquitetura:** o `Resultado` ganhou o campo `limpar` (R03) para o `clear` ser testável sem tela. As aberturas e dicas de várias linhas exigiram o RF32, encontrado pela IA na 4C antes de existirem fases reais (A15). As descrições do `help` foram para `MSG` (A13, `PROJETO.md` v1.5). A integração com a tela revelou 1 falha que os testes do Node não podiam pegar: a rolagem (seção 9).

## 8. Engenharia de Prompt: interações e refinamentos

### 8.1 Registro 1: requisitos com autocrítica (R02)

**Etapa, ferramenta e entradas:** Etapa 2, Claude Opus 5.5 (claude.ai). O prompt tinha um campo `[COLE AQUI O CONTEÚDO DE docs/01-escopo.md]` **que não foi substituído**; a IA leu o escopo do repositório.

**Estratégia:** papel (analista rigoroso), grounding no escopo, restrições (formato "Quando…, o sistema deve…", erros e fronteiras obrigatórios), saída em tabela e um exemplo (one-shot) do nível de detalhe. Depois, encadeamento com troca de papel (2B: "você é o professor que vai avaliar").

**Prompt inicial:** ver `docs/registros-ia/R02-requisitos.md` (prompt 2A, literal). [EQUIPE: colar no PDF]

**Resposta e avaliação:** 24 RFs e 9 ambiguidades, incluindo uma contradição do próprio escopo ("tela de vitória" × D4).

**Problemas identificados:** a crítica 2B achou 6 critérios não testáveis, 1 duplicação, 1 requisito com duas responsabilidades e 4 comportamentos da demonstração sem RF (por exemplo, `cat` de arquivo oculto, usado na fase 2).

**Prompt revisado:** o prompt 2B (literal no R02).

**Novo resultado:** v2 com 21 linhas alteradas; v3 com as decisões A1 a A10. Evidência: diferença entre os commits `719253b` e `5c85c8c`.

### 8.2 Registro 2: interface e depuração no navegador (R08)

**Etapa, ferramenta e entradas:** Etapa 4E, Claude Code com Claude Opus 5.5. A IA leu `PROJETO.md` v1.4, os requisitos v3.3, `game.js` e `levels.js`.

**Estratégia:** o prompt da 4C reaproveitado, com segurança verificada (busca por `innerHTML`/`eval`) e um teste pedido no navegador real, porque o D-ARQ-6 deixava as teclas fora do Node.

**Prompt inicial:** literal em `docs/registros-ia/R08-interface.md`. [EQUIPE: colar no PDF]

**Resposta e avaliação:** `historico.js` (12 testes, mutação 10/10), `ui.js`, `index.html` e `style.css`. O script no Chrome digitou a solução inteira e testou `clear`, as setas, a segurança e o foco.

**Problema identificado:** 1 falha real. Depois de um comando, o campo ficava colado na borda de baixo da janela (fundo em 665,2 px numa janela de 665 px). Diagnóstico: `scrollIntoView` rolava até o campo, e não até o fim da página, como pede o `PROJETO.md`; o erro estava no código.

**Prompt revisado:** não houve. A correção fazia parte do processo pedido ("diagnostique antes de corrigir").

**Novo resultado:** `ui.js` passou a rolar `scrollingElement`; 21/21 verificações. Evidências em `docs/evidencias/4E-testes.txt` e nos prints `4E-01` a `4E-06`.

[EQUIPE: se o professor espera mais registros, os candidatos são R03 (contradição do `help` na arquitetura) e R07 (mutante sobrevivente nos dados).]

## 9. Testes, depuração e verificação dos requisitos

Os testes executados estão em `docs/03-testes.md`: 180 testes automatizados, os casos T01 a T39 (esperado × observado gerados pela execução real) e os casos T40 a T46 no navegador. Seleção para o relatório:

| Teste | RF | Estado inicial e ação | Esperado / observado | Resultado |
| --- | --- | --- | --- | --- |
| T01 | RF01 | Jogo criado com FT1; iniciar | Esperado e observado: `Você está preso no servidor.` e `estagiario@servidor:/home/estagiario$` | Passou |
| T08 | RF07 | Fronteira: em `/`, `cd ..` | Esperado e observado: sem saída; `pwd` = `/` | Passou |
| T19 | RF15 | Fronteira: `constructor` (nome herdado do JS) | Esperado e observado: `constructor: comando não encontrado…` | Passou |
| T25 | RF20 | Fronteira: `unlock capi vara` | Esperado e observado: `unlock: senha incorreta` | Passou |
| T29 | D-ARQ-7 | Depois da vitória, `unlock xyz` | Esperado e observado: mensagem de vitória de novo | Passou |
| T38 | RF21–RF23 | Fases reais, solução completa | Esperado e observado: `Parabéns! Você escapou do servidor.` | Passou |
| T43 | RF24 | Navegador: `ls`, Enter vazio, `pwd`, ↑↑↑↓↓ | Esperado e observado: `pwd`, `ls`, `ls`, `pwd`, vazio | Passou |
| T45 | Interface | Navegador: comando que enche a tela | Esperado: página no fim, prompt à vista. 1ª observação: campo colado na borda → corrigido → 2ª: conforme | Falhou → passou |

## 10. Execução, produto final e avaliação

**Ambiente e dependências:** qualquer sistema com Node.js ≥ 22.12 (testado no Windows 11 com o Node 22.23.5 e o 24.21.0) e um navegador de desktop (testado no Chrome 159). Sem serviços externos e sem variáveis de ambiente.

**Instalação e inicialização:** `git clone https://github.com/gustavocamelo/Terminal-Perdido.git`, `npm install` e `npm run dev`; os testes rodam com `npm test`. Detalhes no `README.md`.

**Roteiro de demonstração:** `docs/01-escopo.md`, seção 7: `help` → `cat LEIA-ME.txt` → `cd /home/admin` → `cat bilhete.txt` → senha errada (RF22) → `unlock girassol` (RF21) → `ls` / `ls -a` (RF04, RF05) → `grep CHAVE /var/log/sistema.log` (RF11) → `unlock pinguim` → os 3 fragmentos → `unlock liberdade` (RF23).

**Avaliação do resultado entregue:** todos os RF01 a RF32 têm teste automatizado passando. RF14 e RF24 também foram verificados no navegador real. **Porém, todas essas verificações foram executadas pela IA.** [EQUIPE: resultado do teste da equipe (seção 7 de `docs/03-testes.md`); só depois disso dá para afirmar que o jogo funciona para um jogador real.]

## 11. Dificuldades, decisões, refinamentos e limitações

**Principais dificuldades e decisões:**
- Comportamentos que os requisitos não definiam apareceram durante a implementação: `ls` de arquivo (A11), `ls -la` (A12, A14), texto de várias linhas (A15) e o que fazer depois da vitória (D-ARQ-7, A16). A regra dos prompts era "não decida sozinho: implemente o mais simples e pergunte", e cada caso virou uma decisão registrada da equipe.
- Testes que passam sem testar: um molde sem `expect` (R04), um caso com `hasOwnProperty` que não exercitava a proteção (R06) e um teste de dados fraco demais (R07). Os três foram achados por revisão ou por mutação, e não pelo `npm test`.
- A falha de rolagem (R08) só aparecia no navegador real.

**Refinamentos efetivamente realizados:** requisitos v1 → v3.4 (de 24 para 32 RFs); `PROJETO.md` v1 → v1.5; o prompt da 4B virou o modelo da 4C (com a mutação pedida explicitamente e um teste de ponta a ponta) e da 4D/4E (mutação nos dados, teste no navegador).

**Limitações da versão final:** testado só no Chrome desktop; as senhas ficam no código do cliente (quem abrir as ferramentas do navegador pode trapacear); o build não funciona aberto do disco nem num subcaminho do GitHub Pages (A22); a revisão dos textos (A8) e as decisões A18 a A22 estão pendentes; não há como reiniciar sem recarregar (A4).

## 12. Discussão ética e responsabilidade técnica

[EQUIPE: revisar e assumir este texto; ele descreve riscos que aconteceram neste projeto.]

- **Responsabilidade pelo código gerado:** praticamente todo o código e os testes foram gerados pela IA. O risco concreto é o mesmo autor escrever o código e o teste com o mesmo mal-entendido. Medidas: os testes vêm dos critérios de aceitação escritos **antes** do código (Etapa 2); verificação por mutação em quatro etapas; um teste no navegador, que achou uma falha que os testes da IA não pegavam. Nem assim é suficiente: a equipe precisa saber explicar cada módulo, e o teste exploratório da equipe ainda está pendente.
- **Excesso de confiança na IA:** nas etapas 1 e 2, a equipe aceitou todas as recomendações da IA para cumprir o prazo (R01, R02), e várias decisões de design vieram dela. Isso está registrado como tal, e não apresentado como decisão própria da equipe.
- **Segurança:** o jogo mostra na tela o que o jogador digita, o que é um risco clássico de XSS. Medida: só `textContent`, com `innerHTML`, `eval` e `new Function` proibidos no `PROJETO.md`; verificado por busca no código e pelo teste T44 (o HTML digitado aparece como texto). Não há back-end, login nem armazenamento.
- **Privacidade e dados:** o jogo não coleta nem guarda nenhum dado (nem `localStorage`). Os nomes e as "senhas" das fases são fictícios, e o prompt da 4D proibiu usar dados reais. Nos prompts, a equipe não enviou dados pessoais; os registros citam os nomes de quem conduziu cada etapa. [EQUIPE: confirmar que todos concordam.]
- **Acesso da ferramenta ao computador:** o Claude Code tinha permissão para ler e escrever no repositório e para rodar comandos. Medidas: nenhum commit sem revisão e push só com autorização (registradas em cada prompt).
- **Licenças e direitos autorais:** só dependências de desenvolvimento com licença MIT (Vite, Vitest), fonte monospace do sistema (sem arquivo de fonte) e nenhum trecho copiado de terceiros que a equipe saiba. A autoria da IA aparece nos commits (`Co-authored-by`) e nos registros.
- **Transparência sobre o contexto:** dois prompts (R02, R03) foram enviados com campos `[COLE …]` sem substituir. Isso está declarado, em vez de corrigido no texto do prompt, porque alterar o prompt depois seria falsificar o registro.
- **Vieses e acessibilidade:** o público são calouros que falam português; o jogo foi feito só para desktop (exclui quem só tem celular); cores com contraste de no mínimo 7,4:1, campo com rótulo e saída anunciada para leitores de tela (`role="log"`). Não foi testado com leitor de tela real.

## 13. Conclusões e aprendizados

[EQUIPE: este texto precisa ser da equipe. Pontos que os registros sustentam, para servir de base:]
- O que funcionou melhor foi o grounding em arquivos com versão (`PROJETO.md` vX) mais "não altere os arquivos aprovados": nenhuma etapa quebrou uma interface anterior.
- Pedir para a IA criticar a própria saída (2B) e fazer verificação por mutação achou problemas que a primeira resposta escondia.
- Onde houve mais intervenção humana: as decisões de comportamento que os requisitos não previam (A1 a A22).
- Numa continuação: o teste com jogadores reais, a publicação no GitHub Pages (A22) e o autocompletar com Tab.

## 14. Checklist de entrega

- [x] Produto funcional, com código-fonte completo e link acessível
- [ ] Instruções de instalação, execução e demonstração verificadas **por alguém da equipe** em outro computador
- [ ] Equipe e contribuições identificadas
- [x] Problema, escopo, requisitos e critérios de aceitação documentados
- [x] Planejamento, arquitetura, implementação e integração descritos
- [x] Ferramentas, modelos, estratégias e prompts relevantes registrados
- [x] Testes executados, resultados observados, depuração e reexecuções relatados
- [ ] Avaliação crítica, limitações, discussão ética e conclusões revisadas pela equipe
- [ ] Figuras, registros complementares e links finais conferidos
