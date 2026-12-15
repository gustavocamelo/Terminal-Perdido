# R02 — Geração e crítica dos requisitos

- Data: 2026-12-15
- Quem conduziu: gustavocamelo
- Etapa / tarefa: Etapa 2, levantamento de requisitos
- Ferramenta e modelo (com versão): Claude Opus 5.5 (claude.ai)
- Arquivos e contexto fornecidos: o placeholder `[COLE AQUI O CONTEÚDO DE docs/01-escopo.md]` foi enviado SEM substituir. A IA tinha acesso ao repositório e leu `docs/01-escopo.md` por conta própria. Observação: a conversa também já tinha todo o planejamento anterior.
- Estratégia de prompt e por quê: atribuição de papel (analista rigoroso) + grounding no escopo + restrições (formato "Quando..., o sistema deve...", casos de erro e fronteira obrigatórios, não incluir o que está fora do escopo) + formato de saída em tabela + exemplo (one-shot) do nível de detalhe esperado. Em seguida, encadeamento com o Prompt 2B (crítica).

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um analista de requisitos rigoroso.

Contexto: abaixo está o documento de escopo aprovado pela equipe do jogo "Terminal Perdido".
<escopo>
[COLE AQUI O CONTEÚDO DE docs/01-escopo.md]
</escopo>

Tarefa: transforme o escopo em requisitos funcionais. Regras:
- Use identificadores RF01, RF02... em ordem.
- Cada RF descreve UM comportamento observável no formato: "Quando [evento/entrada], o sistema deve [saída/efeito]".
- Inclua requisitos de ERRO e de FRONTEIRA: comando inexistente, arquivo inexistente, cd para fora da raiz, cd .., entrada vazia, senha errada, maiúsculas/minúsculas, argumentos faltando.
- Não crie requisitos para nada que esteja em "Fora do escopo".

Formato de saída: uma tabela Markdown com as colunas
| ID | Requisito funcional | Critério de aceitação (estado inicial → ação → resultado esperado) |
Depois da tabela, liste:
- "Excluídos do escopo" (com motivo);
- "Ambiguidades encontradas" (perguntas que a equipe precisa responder).
O critério de aceitação deve ser concreto o bastante para virar um teste automatizado. Exemplo do nível de detalhe esperado:
| RF0X | Quando o jogador digita `cat` com um arquivo inexistente, o sistema deve exibir uma mensagem de erro sem alterar o estado do jogo. | Estado: diretório /home. Ação: `cat nada.txt`. Esperado: saída "cat: nada.txt: arquivo não encontrado"; diretório atual continua /home. |
```

## Resposta obtida (resumo)

- 24 requisitos (RF01 a RF24) em `docs/02-requisitos.md` (v1).
- Como os nomes reais de arquivos e senhas ainda não existem (pendência P2), a IA criou uma "fase de teste" fictícia (FT) para que os critérios fossem concretos e testáveis.
- 9 ambiguidades (A1 a A9), incluindo uma inconsistência no próprio escopo: "tela de vitória" (seções 2 e 5) contra a decisão D4 (mensagem no terminal).

## Como avaliamos

- Critério: cada RF pode virar um teste automatizado? Todos os itens do escopo têm RF? Algo do "Fora do escopo" virou RF?
- O que verificamos e o resultado: [preencher com a revisão da equipe]

## Problemas encontrados / decisão

- 24 RFs é mais do que o plano previa (8 a 12): avaliar no 2B se alguns devem ser juntados.
- Os textos das mensagens de erro foram propostos pela IA (A8): precisam de aprovação.
- [preencher]

## Prompt revisado (se houve)

Prompt 2B, enviado na mesma conversa (encadeamento de prompts + troca de papel para avaliador):

```text
Agora troque de papel: você é o professor que vai avaliar estes requisitos e procura falhas.
Revise a tabela que você gerou e aponte, em uma lista numerada:
1) requisitos ambíguos ou não testáveis (e como reescrevê-los);
2) requisitos duplicados ou que deveriam ser divididos;
3) comportamentos do escopo que ficaram sem RF;
4) requisitos grandes demais para o prazo de 3 dias.
Depois, entregue a tabela final corrigida. Marque com (alterado) cada linha que mudou.
```

## Novo resultado e evidência

A autocrítica encontrou problemas reais na v1 (detalhes no topo de `docs/02-requisitos.md`):

- 6 critérios vagos ou não testáveis (abertura, help, ordem do ls, grep, clear/setas dependentes da tela, mensagens de acerto/vitória sem texto exato).
- 1 duplicação (antigos RF07 e RF08 juntados) e 1 requisito com duas responsabilidades (antigo RF21 dividido).
- 4 comportamentos que a demonstração do escopo usa e que estavam sem RF: `cat` de arquivo oculto, `cat`/`grep` com caminho, `cd` para pasta oculta, sumiço dos arquivos da fase anterior.
- Prazo: em vez de cortar, a IA propôs prioridades; RF24 (setas) é o primeiro a sair.
- Resultado: v2 com 24 RFs, 21 marcados como alterados, e uma nova ambiguidade (A10).

Avaliação da equipe: [preencher — a equipe concorda com as críticas?]

Resposta às ambiguidades (v3): a IA transformou A1 a A10 em 8 perguntas de sim/não com uma recomendação. A equipe respondeu "Siga sua sugestao", e as decisões viraram RF25 a RF29 e ajustes em RF21 e RF24. A9 foi corrigida no escopo. A8 (textos das mensagens) continua pendente de revisão humana.

Ponto para a discussão crítica: nas Etapas 1 e 2, a equipe aceitou todas as recomendações da IA para cumprir o prazo. Isso acelerou o trabalho, mas significa que várias decisões de design vieram da IA. [a equipe deve comentar se concorda com essa avaliação]

Ponto crítico para o relatório: a v1, embora parecesse completa, não cobria comportamentos que a própria demonstração usa. O encadeamento gerar → criticar mostrou o valor de pedir uma avaliação explícita em vez de aceitar a primeira resposta.

- Evidência: diferença entre os commits da v1 e da v2 de docs/02-requisitos.md.
