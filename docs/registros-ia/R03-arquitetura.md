# R03 — Arquitetura e PROJETO.md

- Data: 2026-12-15
- Quem conduziu: gustavocamelo
- Etapa / tarefa: Etapa 3, planejamento da arquitetura
- Ferramenta e modelo (com versão): Claude Opus 5.5 (claude.ai, com acesso ao repositório e a um terminal para consultar o npm)
- Arquivos e contexto fornecidos: os placeholders `[COLE docs/01-escopo.md]`, `[COLE a tabela final...]` e `[LINGUAGENS QUE VOCÊS SABEM...]` foram enviados SEM substituir. A IA leu o escopo e os requisitos v3 do repositório e ASSUMIU que a equipe domina "JavaScript básico" (o exemplo do próprio prompt). A conversa também já tinha o planejamento anterior.
- Estratégia de prompt e por quê: papel (arquiteto que preza simplicidade e testabilidade) + grounding no escopo e nos requisitos + restrições explícitas (sem back-end, poucas dependências, proibido innerHTML) + decomposição em 2 tarefas (comparar alternativas, depois escrever o PROJETO.md) + formato de saída com 9 seções fixas + regra de assinatura dos comandos.

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um arquiteto de software que preza simplicidade e testabilidade.

Contexto (grounding):
<escopo>[COLE docs/01-escopo.md]</escopo>
<requisitos>[COLE a tabela final de docs/02-requisitos.md]</requisitos>

Restrições da equipe:
- Aplicação 100% no navegador, sem back-end e sem chave de API.
- A equipe domina [LINGUAGENS QUE VOCÊS SABEM, ex.: JavaScript básico, Python].
- A lógica do jogo deve ser testável automaticamente sem navegador.
- Poucas dependências. Cada dependência precisa de justificativa e licença conhecida.
- A saída dos comandos NUNCA pode ser inserida com innerHTML (evitar XSS).

Tarefa 1: compare 2 ou 3 alternativas de stack (por exemplo: JavaScript puro + Vite + Vitest; React; usar a biblioteca xterm.js vs. um terminal próprio). Faça uma tabela com prós, contras, curva de aprendizado e impacto nos testes. Recomende uma e justifique.

Tarefa 2: com base na recomendação, escreva o arquivo PROJETO.md, com exatamente estas seções:
1. Visão geral (3 frases)
2. Tecnologias e versões (com justificativa e licença)
3. Estrutura de pastas (árvore)
4. Módulos: para cada arquivo, responsabilidade, funções exportadas com ASSINATURA exata (parâmetros, retorno), dependências e RFs atendidos
5. Contratos de dados: formato exato do sistema de arquivos virtual, do estado do jogo e de uma fase (com exemplo em JSON)
6. Fluxo principal: o que acontece do Enter até a saída aparecer na tela
7. Ordem de implementação (com motivo)
8. Convenções (nomes, mensagens de erro, idioma, estilo de commit)
9. Decisões tomadas e alternativas descartadas

Regra: comandos devem ser funções puras do tipo (estado, args) => { saida, novoEstado }. Não escreva a implementação ainda.
```

## Resposta obtida (resumo)

- Comparação de 3 stacks: JS puro + Vite + Vitest (escolhida), React, xterm.js.
- `PROJETO.md` com as 9 seções, 9 módulos em `src/`, contratos `No`, `Fase`, `Estado` e `Resultado` com exemplos em JSON, fluxo do Enter em 8 passos e ordem de implementação ligada às etapas 4A a 4E.
- 7 decisões de arquitetura (D-ARQ-1 a D-ARQ-7).

## Como avaliamos

- Critério: todo RF aparece em algum módulo? As assinaturas se encaixam? As versões existem?
- Verificações feitas pela IA, com evidência:
  - Versões conferidas no npm em vez de escritas de memória: Vite 8.4.4 (MIT), Vitest 5.1.2 (MIT), @xterm/xterm 6.0.0 (MIT), React 19.3.1 (MIT). Node local: 22.23.5.
  - Requisito de Node descoberto pela consulta: o Vitest 5 exige Node ≥ 22.12. Isso precisa ir para o README.
- Verificação da equipe: a equipe respondeu "OK" às 3 confirmações pedidas pela IA (abaixo). [preencher — conferir o cruzamento RF → módulo, rodar `node -v` nas máquinas de todos]

## Problemas encontrados / decisão

- **Contradição encontrada na revisão:** a primeira redação colocava `help` em `commands.js`, mas `help` precisa listar `hint` e `unlock`, que ficam em `game.js`. Isso criaria um import circular, e o texto da seção chegou a se contradizer. Corrigido antes do commit: `help`, `hint` e `unlock` foram para `game.js` (D-ARQ-5).
- A regra do prompt dizia `{ saida, novoEstado }`; a IA acrescentou `limpar` ao `Resultado` para tornar o `clear` (RF14) testável sem navegador. A equipe aceitou.
- **Suposição:** linguagem da equipe = "JavaScript básico". Confirmada pela equipe.
- **Proposta não decidida:** comportamento depois da vitória (D-ARQ-7). Confirmada pela equipe.

## Prompt revisado (se houve)

Não houve.

## Novo resultado e evidência

- Arquivo: PROJETO.md (v1), commit desta etapa.
- Preparação do projeto (feita pela IA a pedido da equipe): `package.json` com Vite 8.4.4 e Vitest 5.1.2 em versões exatas; `npm install` sem vulnerabilidades; `npm test` roda e sai com código 0 (ainda sem testes). Não foi usado `npm create vite`, porque o template traria arquivos de exemplo que não estão no PROJETO.md.
