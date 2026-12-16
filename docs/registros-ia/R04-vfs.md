# R04 — Sistema de arquivos virtual (Etapa 4A)

- Data: 2026-12-16
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 4A, implementação de `src/mensagens.js`, `src/vfs.js`, `tests/fixtures.js` e `tests/vfs.test.js` (passo 1 da ordem de implementação do `PROJETO.md`)
- Ferramenta e modelo (com versão): Claude Sonnet 5.5, esforço médio
- Arquivos e contexto fornecidos: `PROJETO.md` inteiro e `docs/02-requisitos.md` inteiro, nas tags `<projeto>` e `<requisitos>`; `<arquivos_existentes>` = "nenhum". Conversa nova, sem o histórico das etapas anteriores. [confirmar — os dois colchetes foram substituídos pelo conteúdo dos arquivos?]
- Estratégia de prompt e por quê: papel (desenvolvedor sênior escrevendo para estudantes que vão explicar o código linha a linha) + grounding no `PROJETO.md` e nos requisitos, delimitados por tags + escopo fechado (só 4 arquivos e só a parte dos RFs que cabe ao `vfs.js`) + restrição de não alterar contratos (sugestões só no fim) + critérios para os testes (casos normais, de erro e de fronteira, com o RF no nome) + pedido de explicação das decisões não óbvias, para preparar a apresentação.

Antes de ser enviado, o prompt 4A do plano foi adaptado com a ajuda de uma conversa de orientação com IA. Essa conversa não está transcrita aqui porque tratou de dúvidas e de passos mecânicos (clonar, instalar, mover arquivos). Ela gerou duas mudanças no prompt:

1. A entrega passou de só `vfs.js` para os 4 arquivos que o passo 1 do `PROJETO.md` atribui à 4A (`mensagens.js` e `fixtures.js` também).
2. Foi colado o `docs/02-requisitos.md` inteiro, e não só os RFs do `vfs.js`, porque as fases de teste FT1 e FT2, usadas em `fixtures.js`, estão nesse arquivo.

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um desenvolvedor JavaScript sênior escrevendo código claro para estudantes que precisarão explicá-lo linha a linha.

<projeto>
[COLE O PROJETO.md INTEIRO]
</projeto>

<requisitos>
[COLE O docs/02-requisitos.md INTEIRO, que tem as fases FT1/FT2 e os critérios]
</requisitos>

<arquivos_existentes>nenhum</arquivos_existentes>

Tarefa (Etapa 4A): implemente src/mensagens.js, src/vfs.js, tests/fixtures.js e tests/vfs.test.js. Não implemente os outros módulos.

vfs.js: resolver caminhos absolutos e relativos (., .., /), impedir sair da raiz, listar diretórios (ocultos só quando pedido) e distinguir arquivo de diretório. Não use nada do navegador. Trate caminho inexistente, arquivo usado como diretório, barras duplas e barra no final.

Os RFs desta entrega são RF04–RF10, RF27 e RF28, somente na parte que cabe ao vfs.js. O comportamento dos comandos será testado na 4B.

Regras gerais:
- Siga EXATAMENTE as assinaturas e contratos do PROJETO.md. Se achar que algum precisa mudar, NÃO mude: explique a sugestão no final.
- ES modules, sem dependências novas.
- Testes Vitest cobrindo casos normais, de erro e de fronteira. Cada teste começa com o RF no nome, ex.: it('RF07: cd .. na raiz permanece na raiz').
- No final, explique em até 6 tópicos as decisões não óbvias do código.
```

## Resposta obtida (resumo + trecho principal)

- `src/mensagens.js`: objeto `MSG` com os 11 textos da seção 4 do `PROJETO.md`.
- `src/vfs.js`: `resolverCaminho`, `listar` e `ehDiretorio`, nas assinaturas do `PROJETO.md`. Decisões principais:
  - o caminho relativo é colado depois do diretório atual e o resultado é percorrido parte por parte;
  - duas pilhas paralelas (nomes reais e nós visitados), assim `..` é só um `pop`, e na raiz não faz nada (RF07);
  - antes de consumir cada parte, confere se o nó atual é diretório, então `LEIA-ME.txt/` e `LEIA-ME.txt/..` falham (RF08);
  - a busca sem diferenciar maiúsculas percorre `Object.keys(no.filhos)` e devolve o nome real (RF28). Com isso, nomes herdados do JavaScript, como `constructor` e `__proto__`, não são encontrados como arquivos.
- `tests/fixtures.js`: FT1 e FT2 idênticas às do `docs/02-requisitos.md`.
- `tests/vfs.test.js`: 39 testes em 4 grupos (`listar`, diretórios, erros, arquivos e maiúsculas).

Trecho principal (`src/vfs.js`):

```js
for (const parte of completo.split("/")) {
  const no = nos[nos.length - 1];
  if (!ehDiretorio(no)) return { ok: false };
  if (parte === "" || parte === ".") continue;
  if (parte === "..") {
    if (nomes.length > 0) {
      nomes.pop();
      nos.pop();
    }
    continue;
  }
  const nome = buscarNome(no, parte);
  if (nome === undefined) return { ok: false };
  nomes.push(nome);
  nos.push(no.filhos[nome]);
}
```

Os 6 tópicos de explicação e eventuais sugestões de mudança de contrato não foram registrados: a conversa não foi salva. As decisões acima foram reconstruídas a partir do próprio código, na revisão descrita abaixo.

## Como avaliamos

- Critério: os 39 testes passam? As assinaturas e os textos batem com o `PROJETO.md`? O código cobre os RFs pedidos sem invadir a 4B?
- O que verificamos e o resultado:
  - `npm test`: 39 de 39 passaram na primeira execução depois que os arquivos foram colocados no repositório.
  - Revisão com o Claude Code (Claude Opus 5.5), comparando os arquivos com o `PROJETO.md`:
    - as assinaturas de `vfs.js` estão iguais às do `PROJETO.md`;
    - os textos de `MSG` são idênticos aos exemplos;
    - `fixtures.js` é idêntico às FT1 e FT2;
    - não há uso de DOM nem dependências novas;
    - há um teste que confirma que a árvore não é alterada (imutabilidade).
  - Comportamento não previsto no `PROJETO.md`: `resolverCaminho(raiz, atual, "")` devolve o próprio diretório atual. Não tem efeito no jogo, porque o parser nunca gera argumento vazio.
  - Verificação da equipe: [preencher — o que foi conferido pessoalmente, por exemplo a leitura do `vfs.js` ou um caso de fronteira previsto pelo `PROJETO.md` antes de rodar, e o resultado].

## Problemas encontrados / decisão

- **Teste sem verificação:** a conversa de orientação mandou primeiro um molde de teste sem `expect`. Um teste assim passa sem verificar nada, o que dá uma falsa sensação de cobertura. A própria IA apontou o problema e mandou um teste completo (`RF28: DOCS/../Docs ignora maiúsculas e devolve o nome real`). Se esse teste for usado, conta como gerado por IA, e não como teste manual.
- O que a equipe mudou à mão: nada no código. Os arquivos de teste foram salvos primeiro em `src/` e depois movidos para `tests/`, como manda o `PROJETO.md`.

## Prompt revisado (se houve)

Não houve. O código foi aceito na primeira resposta.

## Novo resultado e evidência

- `npm test`: `tests/vfs.test.js`, 39 testes passando (saída completa em `docs/evidencias/4A-testes.txt`).
- Commit: `feat(vfs): RF04-RF10 RF27 RF28 sistema de arquivos virtual [R04]`.
