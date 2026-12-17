# R09 — A13, tabela de testes, README e rascunho do relatório (Etapas 5 e 6)

- Data: 2026-12-17
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 5 (`docs/03-testes.md` e `tests/tabela-testes.mjs`), Etapa 6 (`README.md` e `docs/relatorio-rascunho.md`) e a decisão A13 (descrições do `help` em `MSG`)
- Ferramenta e modelo (com versão): Claude Code com Claude Opus 5.5 (`claude-opus-5-5`), mesma sessão de R07 e R08
- Arquivos e contexto fornecidos: a IA leu do repositório todos os registros R00 a R08, `docs/01-escopo.md`, `docs/02-requisitos.md`, `PROJETO.md`, o código, os testes e as evidências, e o modelo `documentos professor/relatório.pdf` (convertido para texto com `pdftotext`). **Contexto presumido:** a IA já conhecia a 4D e a 4E, porque as tinha acabado de fazer.
- Estratégia de prompt e por quê: **não houve um prompt formal separado.** No início da sessão, Lucas pediu: "Vamos prosseguir com o projeto, quero resolver pelo menos 70% das pendências". A IA levantou 10 pendências e propôs um plano: os prompts da 4D e da 4E (R07 e R08) e, depois, este bloco, nas palavras da IA: "Depois das duas etapas, faço a Etapa 5 (tabela de testes), o README, a mudança da A13 e o rascunho do relatório, com um registro só (R09), já que o enunciado pede registrar apenas as interações relevantes". Lucas aprovou os prompts da 4D e da 4E sem comentar esse trecho do plano. Este registro existe porque o trabalho teve dois erros reais da IA, que precisam ficar visíveis (ver abaixo).

## Prompt inicial (copiar exatamente como foi enviado)

```text
Vamos prosseguir com o projeto, quero resolver pelo menos 70% das pendências
```

(Mensagem de Lucas que iniciou a sessão; o plano da IA e a aprovação estão descritos acima.)

## Resposta obtida (resumo + trecho principal)

- **A13:** as 9 descrições do `help` foram para `MSG.descricao` em `src/mensagens.js`; `commands.js` e `game.js` passaram a ler de lá. Um teste novo em `game.test.js` confere que cada comando usa a sua descrição de `MSG`. `PROJETO.md` v1.5 e requisitos v3.4 foram atualizados, e as ambiguidades A18 a A22 (de R07 e R08) foram registradas como pendentes.
- **Etapa 5:** `docs/03-testes.md` com a estratégia, como repetir, os resultados por arquivo, os casos T01 a T46 (esperado × observado), as falhas reais (F1 a F4), um resumo das mutações e as limitações. A seção 7 é uma lista do que **só a equipe** pode verificar.
- `tests/tabela-testes.mjs`: executa cada caso T01 a T39 no código real e preenche a coluna "Observado" com a saída de verdade, para que ninguém precise copiar à mão o que "deveria" ter saído.
- **Etapa 6:** `README.md` completo (requisitos, instalação, execução, como jogar, solução escondida num `<details>`, testes, estrutura, uso de IA) e `docs/relatorio-rascunho.md`, com as 14 seções do modelo, preenchido com os fatos dos registros e com **[EQUIPE: …]** onde só a equipe pode escrever.

Trecho principal, resumido (o gerador da tabela compara o esperado com a saída real):

```js
for (const c of CASOS) {
  const obs = observar(c);          // executa o caso no código de verdade
  const ok = obs === c.esperado;
  linhas.push(`| ${c.id} | ${c.rf} | ... | ${esc(c.esperado)} | ${esc(obs)} | ${ok ? "passou" : "**FALHOU**"} |`);
}
```

## Como avaliamos

- Critério: a A13 muda algum comportamento? A tabela usa resultados reais? O README e o rascunho só afirmam o que os registros sustentam?
- O que verificamos e o resultado:
  - A13: `npm test` deu 180 de 180. A IA rodou o roteiro de 28 comandos da 4D antes e depois da mudança e comparou com `diff`: **saída idêntica**, incluindo o `help`.
  - `node tests/tabela-testes.mjs`: 39 de 39 casos passaram.
  - Contagem de testes por arquivo conferida com o relatório JSON do Vitest (39, 9, 49, 37, 34 e 12; total de 180).
  - A IA conferiu, nos registros, os números de mutação de cada etapa citados em `03-testes.md`.
  - Verificação da equipe: [pendente — ler o README e o rascunho e preencher os campos [EQUIPE]]

## Problemas encontrados / decisão

- **Erro 1 (da IA, nas ferramentas): a edição corrompeu o `mensagens.js`.** Para mover as descrições, a IA usou um script Node com `String.replace(texto, substituto)`. O substituto tinha a linha `` prompt: (dir) => `estagiario@servidor:${dir}$`, ``, e no `replace` do JavaScript a sequência `` $` `` quer dizer "o trecho antes do que foi encontrado". O arquivo saiu com uma cópia de si mesmo no meio. **Como foi detectado:** o `npm test` seguinte mostrou 3 arquivos de teste falhando com um erro de sintaxe, e o total caiu de 179 para 60 testes. A IA não aceitou o número, foi ver o arquivo e achou a causa. **Correção:** o arquivo foi restaurado com `git checkout` e a edição foi refeita com uma função de substituição (`replace(de, () => para)`), que não interpreta `$`. O código do projeto nunca teve esse erro, que ficou só na cópia de trabalho, mas ele mostra por que o "180 de 180" só vale depois de conferir também o **número** de testes, e não só a ausência de falhas.
- **Erro 2 (da IA, no rascunho do relatório): uma afirmação errada sobre a ferramenta da 4A.** A 1ª versão do rascunho dizia que R04 a R06 tinham sido "uma sessão contínua do Claude Code". Ao reler o R04, a IA viu que a 4A foi feita com o **Claude Sonnet 5.5**, numa conversa separada, e que o R04 ainda tem um "[confirmar]" sobre o contexto colado. O rascunho foi corrigido e passou a marcar esse ponto como pendente da equipe, em vez de afirmá-lo.
- O que a equipe mudou à mão: [pendente — revisão da equipe]

## Prompt revisado (se houve)

Não houve.

## Novo resultado e evidência

- `npm test`: 6 arquivos, 180 testes passando. Tabela de casos: `docs/evidencias/5-tabela-testes.md` (39/39).
- Commit: [pendente — depois da revisão da equipe]
