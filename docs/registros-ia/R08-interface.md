# R08 — Histórico e interface (Etapa 4E)

- Data: 2026-12-17
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 4E, implementação de `src/historico.js`, `tests/historico.test.js`, `src/ui.js`, `src/main.js`, `index.html` e `style.css` (passo 5 da ordem de implementação do `PROJETO.md`)
- Ferramenta e modelo (com versão): Claude Code com Claude Opus 5.5 (`claude-opus-5-5`), com acesso de leitura e escrita ao repositório e a um terminal. Teste no navegador: Google Chrome 159.0.8154.60 em modo headless, controlado pela IA pelo protocolo DevTools.
- Arquivos e contexto fornecidos: a IA leu do repositório o `PROJETO.md` (v1.4), o `docs/02-requisitos.md` (v3.3), `src/game.js` e o `src/levels.js` da 4D (R07), na mesma sessão. **Contexto presumido:** a IA já conhecia as fases reais porque acabara de escrevê-las. A 4E foi feita logo depois da 4D, sem a revisão da equipe sobre a 4D no meio.
- Estratégia de prompt e por quê: o prompt da 4C (R06), reaproveitado ("Papel: o mesmo da 4C"; "Processo: o mesmo da 4C"), com duas diferenças, porque esta é a única etapa que toca na tela:
  1. A segurança passou a ser verificada, e não só pedida: uma busca por `innerHTML`, `eval` e `new Function` em `src/`.
  2. Foi pedido um teste **no navegador real**, com prints, porque o D-ARQ-6 deixou RF14 e RF24 (as teclas) sem teste automático no Node.

O prompt foi redigido pela IA (Claude Code), a pedido de Lucas, junto com o da 4D, e aprovado por ele sem alterações ("Pode seguir com os prompt da 4D e da 4E como estão").

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: o mesmo da 4C.

Contexto (grounding): PROJETO.md (v1.4): seções de historico.js, ui.js, main.js, o fluxo principal (seção 6), D-ARQ-1, D-ARQ-6 e a convenção de segurança; docs/02-requisitos.md (v3.3): RF01, RF14 e RF24; src/game.js e src/levels.js já prontos.

Tarefa (Etapa 4E): implemente src/historico.js, tests/historico.test.js, src/ui.js, src/main.js, index.html e style.css.

Restrições:
- Assinaturas exatamente como no PROJETO.md. ui.js é o único módulo que toca no DOM.
- A saída na tela só com textContent; proibido innerHTML, eval e new Function. Nenhuma dependência nova; fonte monospace do sistema.
- Acessibilidade básica: campo com rótulo, contraste legível e foco no campo ao clicar na página.
- Não altere os arquivos aprovados; se algo precisar mudar, explique no final.

Testes:
- historico.test.js: o critério do RF24, com ls, "" e pwd, mais os casos de fronteira (histórico vazio, ↓ sem ter apertado ↑, adicionar um comando depois de navegar, imutabilidade).
- Verificações: npm test, npm run build e uma busca por innerHTML/eval/new Function em src/.
- Teste no navegador real: o jogo completo pela solução das fases, clear (RF14) e as setas (RF24), com prints salvos em docs/evidencias/.

Processo: o mesmo da 4C, incluindo a verificação por mutação em historico.js.

Saída no final: tabela RF → teste/verificação, até 6 decisões não óbvias, ambiguidades (ou "nenhuma").

Registro: docs/registros-ia/R08-interface.md e docs/evidencias/4E-testes.txt. Não faça commit antes da minha revisão.
```

## Resposta obtida (resumo + trecho principal)

- `src/historico.js`: `criarHistorico`, `adicionar`, `anterior` e `proximo`, com as assinaturas do `PROJETO.md`.
- `tests/historico.test.js`: 12 testes. O projeto passou de 167 para 179 testes.
- `src/ui.js` (`iniciarUI`), `src/main.js` (igual ao `PROJETO.md`), `index.html` e `style.css`.
- `docs/evidencias/4E-teste-navegador.mjs`: script que abre o Chrome headless, digita os comandos com eventos de teclado reais e confere a tela (21 verificações e 6 prints). Ele não faz parte do `npm test` e não acrescenta nenhuma dependência.

Trecho principal (`historico.js`, com a regra das setas do RF24):

```js
export function anterior(h) {
  if (h.itens.length === 0) return { historico: h, texto: "" };
  // No primeiro item, continua nele.
  const posicao = Math.max(0, h.posicao - 1);
  return { historico: { ...h, posicao }, texto: h.itens[posicao] };
}

export function proximo(h) {
  // Depois do último item, volta ao campo vazio e para ali.
  const posicao = Math.min(h.itens.length, h.posicao + 1);
  const texto = posicao < h.itens.length ? h.itens[posicao] : "";
  return { historico: { ...h, posicao }, texto };
}
```

**1. Tabela RF → teste ou verificação**

| RF | Teste automático (Node) | Verificação no navegador (`4E-teste-navegador.mjs`) |
| --- | --- | --- |
| RF01 | `game.test.js`, `levels.test.js` | 3 linhas de abertura, prompt inicial e foco no campo (print `4E-01-inicio.png`) |
| RF14 | `limpar: true` em `commands.test.js` e `game.test.js` | Em `/home/admin`, com 10 linhas na tela, `clear` deixa 0 linhas; o prompt e o `pwd` continuam em `/home/admin`; o histórico continua com `clear` (`4E-04-clear.png`) |
| RF18 | `game.test.js` | Enter vazio só ecoa o prompt, sem erro |
| RF21–RF23 | `levels.test.js` | A partida completa digitada termina na vitória (`4E-02`, `4E-03`) |
| RF24 | `historico.test.js` (12 testes) | Teclas reais: ↑ ↑ ↑ ↓ ↓ com `ls`, vazio e `pwd` → `pwd`, `ls`, `ls`, `pwd`, vazio; o cursor fica no fim do texto (`4E-05-setas.png`) |
| Segurança | — | `<img src=x onerror="alert(1)"><b>negrito</b>` aparece como texto, sem criar elementos nem abrir diálogo (`4E-06-seguranca.png`); console sem erros |

**2. Decisões não óbvias**

1. **O próprio prompt é o `<label>` do campo.** O campo ganha um rótulo acessível ("estagiario@servidor:/home/estagiario$") sem um elemento a mais, e o rótulo muda junto com o diretório.
2. **↑ e ↓ chamam `preventDefault()`** e põem o cursor no fim do texto. Sem isso, o navegador leva o cursor para o começo do campo ao apertar ↑.
3. **`clear` usa `replaceChildren()`**, que apaga também o eco da linha `clear`. Assim, a tela fica só com o prompt, como pede o critério manual do RF14.
4. **O clique na página devolve o foco ao campo, exceto quando há texto selecionado.** Isso deixa o jogador copiar uma linha da saída.
5. **As linhas usam `white-space: pre-wrap`.** Os espaços do texto são mantidos e as linhas longas quebram, sem barra de rolagem lateral. A saída tem `role="log"`, para os leitores de tela anunciarem as linhas novas. As cores foram conferidas por cálculo: 16,0:1 no texto, 7,4:1 no prompt e 7,8:1 no eco (o WCAG AA pede 4,5:1).
6. **No histórico, `posicao === itens.length` quer dizer "fora do histórico, campo vazio".** Uma entrada vazia também leva a posição de volta para o fim. Por isso, a próxima ↑ sempre começa pelo comando mais recente.

**3. Ambiguidades e sugestões**

- **A21:** o histórico guarda a linha exatamente como foi digitada (com maiúsculas e espaços extras), e um comando repetido entra duas vezes, como no bash sem configuração. Recomendação: manter.
- **A22 (sugestão de configuração):** o `npm run build` gera caminhos absolutos (`/assets/...`). O jogo funciona com `npm run dev` e `npm run preview`, mas **não funcionaria** publicado num subcaminho, como `usuario.github.io/Terminal-Perdido/`, nem abrindo `dist/index.html` direto do disco. Correção possível: o script `build` virar `vite build --base=./`, uma mudança no `package.json`. Não foi feita porque o prompt proíbe alterar arquivos aprovados. A equipe decide se vai publicar no GitHub Pages.
- Contrato: nenhuma mudança. `ui.js` segue as regras do `PROJETO.md`; a seção 3 já previa `index.html` e `style.css` na raiz.

## Como avaliamos

- Critério: o RF24 e as fronteiras viraram testes, e esses testes conseguem falhar? A tela segue as regras do `PROJETO.md` (só `textContent`, `ui.js` como único módulo com DOM, eco, `clear`, rolagem)? O jogo inteiro funciona no navegador real, só pelo teclado?
- O que verificamos e o resultado:
  - `npm test`: os 12 testes de `historico.test.js` passaram na primeira execução; o total é 179 de 179.
  - **Verificação por mutação em `historico.js`:** 10 defeitos introduzidos por script, um de cada vez, com o arquivo restaurado no fim (conferido com `diff`). **Todos os 10 foram detectados:** entradas vazias entram (3 testes falharam); entradas só com espaços entram (1); `anterior` sem limite no primeiro item (1); `proximo` sem limite no fim (1); `adicionar` não leva a posição para o fim (3); `adicionar` altera o histórico recebido (1); `proximo` no fim repete o último em vez de esvaziar (3); entrada vazia não volta a posição para o fim (1); `adicionar` guarda em minúsculas (2); `anterior` altera o histórico recebido (1).
  - `npm run build`: sem erros (13 módulos, 9,6 kB de JS).
  - Busca de segurança em `src/`: a única ocorrência de `innerHTML` é o comentário de `ui.js` que proíbe o uso. O DOM aparece só em `ui.js` e na linha `iniciarUI(document, FASES)` de `main.js`, como o contrato define.
  - **Teste no navegador real, 1ª execução: 20 verificações OK e 1 FALHA real.** A verificação "rolou até o fim depois do comando" falhou. **Diagnóstico** (antes de corrigir, para saber se o erro estava no código ou no teste): a IA mediu a página e encontrou o fundo do campo em 665,2 px numa janela de 665 px. O campo estava visível, mas colado na borda de baixo, com o sublinhado do foco cortado, e os 3rem de margem de baixo ficavam fora da tela. A causa era `entrada.scrollIntoView({ block: "end" })`, que rola só até o campo, e não até o fim da página, como diz o `PROJETO.md`. **O erro estava no código.**
  - **Correção:** `ui.js` passou a rolar o `doc.scrollingElement` até o fim. Depois de medir de novo, o campo ficou a 48 px da borda, e a 2ª execução teve 21 de 21 verificações OK. Os prints `4E-01` a `4E-06` são dessa execução.
  - A IA conferiu visualmente os prints da vitória e da segurança: o texto está legível, o eco aparece em cinza e o HTML digitado aparece como texto.
  - Verificação da equipe: [pendente — abrir com `npm run dev`, jogar uma partida e testar ↑/↓ e `clear` à mão; decisão sobre A21 e A22]

## Problemas encontrados / decisão

- 1 falha real no navegador (rolagem), diagnosticada e corrigida pela IA no `ui.js` (2 linhas). Nenhuma falha nos testes do Node.
- O que a equipe mudou à mão: [pendente — revisão da equipe]

## Prompt revisado (se houve)

Não houve. A correção da rolagem fazia parte do processo pedido ("diagnostique se o erro está no código ou no teste antes de corrigir").

## Novo resultado e evidência

- `npm test`: 6 arquivos, 179 testes passando. Teste no navegador: 21 de 21. Detalhes em `docs/evidencias/4E-testes.txt`; prints em `docs/evidencias/4E-01-inicio.png` a `4E-06-seguranca.png`.
- Commit: [pendente — depois da revisão da equipe]
