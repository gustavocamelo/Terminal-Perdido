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

[colar o Prompt 2B quando for enviado]

## Novo resultado e evidência

[preencher após o 2B]
