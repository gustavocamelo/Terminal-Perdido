# R01 — Entrevista guiada de escopo

- Data: 2026-12-15
- Quem conduziu: gustavocamelo
- Etapa / tarefa: Etapa 1, definição do escopo da V1
- Ferramenta e modelo (com versão): Claude Opus 5.5 (claude.ai)
- Arquivos e contexto fornecidos: apenas o texto do prompt. Observação: a conversa já continha o planejamento do projeto (descrição do T3 e plano de etapas), então a IA tinha mais contexto do que o prompt mostra.
- Estratégia de prompt e por quê: atribuição de papel (game designer + engenheiro) + entrevista guiada (a IA pergunta antes de propor) + restrições explícitas + formato de saída (perguntas numeradas com opções e prós/contras). Objetivo: evitar que a IA tomasse decisões que eram da equipe.

## Prompt inicial (copiar exatamente como foi enviado)

```text
Você é um game designer e engenheiro de software experiente, ajudando uma equipe de [N] estudantes de computação da UFSCar num trabalho da disciplina "Aplicações de IA Generativa". Temos cerca de [X] semanas.

IDEIA: "Terminal Perdido", um jogo escape room que roda no navegador e imita um terminal Linux. O jogador digita comandos simplificados (ls, cd, cat, grep etc.) para explorar um sistema de arquivos FICTÍCIO, encontrar pistas e descobrir uma senha final que o libera. Nenhum comando real é executado.

RESTRIÇÕES:
- Precisa rodar no navegador, sem servidor/back-end e sem chave de API.
- O escopo deve ser pequeno, testável e demonstrável em 5 minutos.
- A lógica do jogo precisa ser testável automaticamente.

NÃO proponha nada ainda. Primeiro me entreviste: faça no máximo 8 perguntas, em um único bloco numerado, sobre:
1) público-alvo e objetivo (diversão, ensino de terminal ou ambos);
2) história/ambientação;
3) quantas fases e qual a duração de uma partida;
4) quais comandos são essenciais;
5) como funciona dica, erro e vitória;
6) o que salvar (progresso?);
7) qualquer ambiguidade que você perceber.
Para cada pergunta, dê 2 ou 3 opções de resposta com o prós/contra de cada uma, para a gente escolher.
```

## Resposta obtida (resumo)

A IA apontou que [N] e [X] não foram preenchidos e acrescentou uma 8ª pergunta sobre equipe e prazo. Fez 8 perguntas com 2 ou 3 opções cada (público, história, nº de fases, comandos, dica/erro/vitória, progresso, ambiguidades, equipe/prazo).

## Interações seguintes (reais)

1. Equipe informou: "somos um grupo de 5 pessoas e a entrega é pra sexta feira agora".
2. A IA alertou que a descrição limita equipes a 4 integrantes (equipe respondeu que o professor autorizou) e recomendou um escopo mínimo por causa do prazo, sugerindo respostas para todas as perguntas.
3. A equipe não entendeu a resposta, que estava cheia de códigos ("1c, 2a, 4b..."): "qq vc ta falando, entendi nada". A IA reescreveu as recomendações em linguagem simples.
4. Equipe aceitou: "pode seguir". A IA gerou o docs/01-escopo.md.

## Como avaliamos

- Critério: o escopo cabe até sexta? A demonstração usa todos os comandos da V1? Algo foi decidido pela IA sem a equipe saber?
- O que verificamos e o resultado: [preencher com a revisão real da equipe]

## Problemas encontrados / decisão

- Avaliação crítica: as respostas da entrevista foram SUGERIDAS pela IA e aceitas pela equipe, então a entrevista não captou preferências próprias da equipe. Justificativa da aceitação: prazo curto. [a equipe deve confirmar ou ajustar]
- A primeira explicação da IA ficou pouco clara (códigos de opções) e precisou ser refeita.
- Pontos deixados em aberto pela IA em "Decisões pendentes": a IA reformulou as 5 questões em perguntas de sim/não (a primeira versão também não ficou clara para a equipe). A equipe respondeu "sim" para todas (D1 a D5 no escopo), seguindo a recomendação da IA.
- O que a equipe mudou à mão: [preencher]

## Prompt revisado (se houve)

Depois que o escopo já tinha sido gerado com "pode seguir", a equipe enviou o segundo prompt formal da Etapa 1:

```text
Com base nas nossas respostas, escreva o documento de escopo em Markdown, com exatamente estas seções:
1. Problema ou necessidade (2 a 4 frases)
2. Público-alvo e cenário de uso (inclua uma tarefa típica de um jogador, passo a passo)
3. Objetivo da aplicação
4. História e fases (para cada fase: objetivo, comandos ensinados e pista principal)
5. Escopo da V1 (lista do que ENTRA)
6. Fora do escopo (lista do que NÃO entra, com o motivo)
7. Demonstração-alvo: a sequência exata de comandos que, digitada na apresentação, prova que a V1 funciona
8. Decisões pendentes
Não invente nada que não tenhamos decidido: o que faltar, coloque em "Decisões pendentes".
```

## Novo resultado e evidência

A IA conferiu o arquivo existente contra a regra "não invente nada que não tenhamos decidido" e encontrou falhas na PRÓPRIA versão anterior:

- Detalhes das fases (arquivo oculto, log, fragmentos), problema/público e nomes de arquivos da demo tinham sido inventados pela IA sem decisão da equipe → marcados como "(proposta da IA)" e movidos para Decisões pendentes (P1 a P4).
- A demo dizia "tela de vitória", contradizendo a decisão D4 (mensagem no terminal) → corrigido.
- D1 incluía "ignorar espaços", que a equipe não tinha decidido → virou a pendência P4.
- A seção 8 tinha sido renomeada para "Decisões tomadas", fugindo do formato pedido → voltou a ser "Decisões pendentes".

Depois disso, a IA perguntou à equipe sobre P1, P3 e P4 em linguagem simples, e a equipe confirmou todas ("TA tduo certo"), gerando as decisões D6 a D8. Resta só P2 (conteúdo das fases), prevista para a Etapa 4.

Lição registrada: sem a restrição explícita de não inventar, a IA preencheu lacunas por conta própria; com ela, as suposições ficaram visíveis.

- Arquivo: docs/01-escopo.md (commit desta revisão)
- Print da conversa: docs/evidencias/ [adicionar]
