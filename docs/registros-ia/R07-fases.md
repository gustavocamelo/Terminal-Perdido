# R07 — Conteúdo das fases (Etapa 4D)

- Data: 2026-12-17
- Quem conduziu: Lucas Soares Nery Nobre
- Etapa / tarefa: Etapa 4D, implementação de `src/levels.js` e `tests/levels.test.js` (passo 4 da ordem de implementação do `PROJETO.md`; fecha a pendência P2 do escopo)
- Ferramenta e modelo (com versão): Claude Code com Claude Opus 5.5 (`claude-opus-5-5`), com acesso de leitura e escrita ao repositório e a um terminal
- Arquivos e contexto fornecidos: a IA leu do repositório o `PROJETO.md` (v1.4), o `docs/01-escopo.md`, o `docs/02-requisitos.md` (v3.3), `src/vfs.js`, `src/parser.js`, `src/commands.js`, `src/game.js`, `src/mensagens.js` e `tests/fixtures.js`. **Contexto presumido:** esta foi uma sessão nova, sem a conversa das etapas 4A a 4C. Tudo o que a IA sabia do projeto veio desses arquivos e dos registros R01 a R06.
- Estratégia de prompt e por quê: a mesma estrutura da 4C (R06): papel, grounding em arquivos, restrições, critérios como testes, processo com mutação e formato de saída. Duas mudanças, porque esta etapa produz **dados**, não lógica:
  1. O papel ganhou "designer de jogos educativos" e o público (calouros, D7), porque o risco desta etapa é o enigma ficar impossível ou confuso, e não o código.
  2. A mutação foi pedida **nos dados** (tirar o ponto do arquivo oculto, trocar uma senha), porque é aí que um erro quebraria o jogo sem quebrar o código.

O prompt foi redigido pela IA (Claude Code), a pedido de Lucas, junto com o da 4E, e aprovado por ele sem alterações ("Pode seguir com os prompt da 4D e da 4E como estão").

## Prompt inicial (copiar exatamente como foi enviado)

```text
Papel: você é um desenvolvedor JavaScript sênior e designer de jogos educativos, escrevendo para calouros que nunca usaram um terminal.

Contexto (grounding): leia no repositório antes de escrever:
- PROJETO.md (v1.4): seção de levels.js, contrato Fase/No e ordem de implementação;
- docs/01-escopo.md: seções 2 (público), 4 (história e mecânica das fases, D6) e 7 (demonstração-alvo);
- docs/02-requisitos.md (v3.3);
- arquivos aprovados: src/vfs.js, src/parser.js, src/commands.js, src/game.js, src/mensagens.js e tests/fixtures.js.

Tarefa (Etapa 4D, pendência P2): implemente src/levels.js (FASES, 3 fases) e tests/levels.test.js.

Restrições:
- Siga a mecânica da seção 4 do escopo: fase 1 usa help/ls/cd/pwd/cat; fase 2 exige ls -a (arquivo oculto) e grep num log grande (pelo menos 30 linhas); fase 3 tem 3 fragmentos em pastas diferentes, um que só aparece com ls -a e outro que só se acha de forma prática com grep.
- Senhas: uma palavra, sem acento e sem espaço, fácil de digitar. A senha final é a junção dos 3 fragmentos e a pista diz em que ordem juntá-los.
- Textos curtos, em português e no tom da história. Nada de dados reais (pessoas, e-mails, senhas reais).
- diretorioInicial precisa existir na raiz. Abertura e dica podem ter várias linhas (RF32).
- Não altere os arquivos aprovados; se algo precisar mudar, explique no final.

Testes (levels.test.js):
- Para cada fase: o diretório inicial existe, e a dica não é vazia nem contém a senha.
- Jogue a solução completa (fase 1 → 2 → 3 → vitória) usando só executar(), com os comandos que um jogador digitaria.
- Confira as exigências da mecânica: o arquivo oculto da fase 2 e o fragmento oculto da fase 3 não aparecem com ls e aparecem com ls -a; o log da fase 2 tem pelo menos 30 linhas e o grep pela palavra indicada devolve a linha da senha.
- A senha de uma fase não é aceita em outra.
- Cada teste começa com o RF no nome.

Processo: rode npm test até passar; diagnostique cada falha antes de corrigir e guarde as falhas reais. Faça verificação por mutação nos dados (ex.: tirar o ponto do arquivo oculto, trocar uma senha). Se algo não estiver definido, implemente o mais simples, liste a dúvida e pergunte.

Saída no final:
1. Árvore de cada fase e o roteiro da solução (vai substituir os exemplos da demonstração-alvo na seção 7 do escopo).
2. Até 6 decisões não óbvias.
3. Ambiguidades e sugestões (ou "nenhuma").

Registro: crie docs/registros-ia/R07-fases.md seguindo _MODELO.md, com este prompt literal e o resultado real. Salve a saída do npm test em docs/evidencias/4D-testes.txt. Não faça commit antes da minha revisão.
```

## Resposta obtida (resumo + trecho principal)

- `src/levels.js`: `FASES` com 3 fases (Login, Rastros e Root), só dados e duas funções auxiliares (`hora` e `gerarLog`) para montar os logs longos.
- `tests/levels.test.js`: 34 testes. O projeto passou de 133 para 167 testes.
- `docs/01-escopo.md`: a seção 7 (demonstração-alvo) agora usa os nomes e senhas reais, e a P2 foi marcada como resolvida.

**1. Árvores e roteiro da solução**

```text
Fase 1 — Login (início em /home/estagiario; senha girassol)
/home/estagiario/LEIA-ME.txt   manda ir para /home/admin
/home/estagiario/tarefas.txt   enfeite
/home/admin/bilhete.txt        "a senha que libera a minha área é: girassol"
/home/admin/agenda.txt         enfeite

Fase 2 — Rastros (início em /home/admin; senha pinguim)
/home/admin/bilhete.txt        "agora só guardo anotações escondidas"
/home/admin/.anotacoes         (oculto) aponta /var/log/sistema.log e a palavra CHAVE
/var/log/sistema.log           40 linhas; a 28ª é "CHAVE de acesso temporária: pinguim"

Fase 3 — Root (início em /root; senha liberdade = liber + da + de)
/root/instrucoes.txt           onde estão os 3 fragmentos e a ordem
/etc/fragmento1.txt            "fragmento 1/3: liber"   (mais hostname e motd.txt de enfeite)
/home/admin/lembrete.txt       "escondi aqui mesmo"
/home/admin/.fragmento2.txt    (oculto) "fragmento 2/3: da"
/var/log/acessos.log           45 linhas; a 34ª é "FRAGMENTO 3/3: de"
```

O roteiro da solução está na seção 7 do escopo e nas constantes `SOLUCAO_FASE1` a `SOLUCAO_FASE3` do teste. A saída completa está em `docs/evidencias/4D-sessao-roteiro.txt`.

Trecho principal (o gerador dos logs, a única parte de `levels.js` que não é dado puro):

```js
function gerarLog(eventos, linhaImportante, posicao, total) {
  const linhas = [];
  for (let i = 0; i < total; i++) {
    const texto = i === posicao ? linhaImportante : eventos[i % eventos.length];
    linhas.push(`${hora(i)} ${texto}`);
  }
  return linhas.join("\n");
}
```

**2. Decisões não óbvias**

1. Os logs são **gerados** por `gerarLog`, que repete 6 a 8 eventos comuns, em vez de ter 40 linhas escritas à mão. O horário é calculado pela posição da linha, então o log é sempre igual e o teste é previsível. A linha importante fica no meio (posições 27 e 33), onde ler com `cat` não é prático.
2. A dificuldade cresce aos poucos: na fase 1, a senha está escrita no bilhete e o `LEIA-ME` diz até o comando `cd`; nas fases 2 e 3, as pistas só dizem onde procurar.
3. Os fragmentos aparecem como `fragmento 1/3`, e não `fragmento 1 de 3`, porque o 3º fragmento é a palavra `de`, e isso confundiria.
4. A fase 3 começa em `/root`, o nome da fase. `/home/admin` existe nas três fases, mas com conteúdo diferente, porque cada fase tem a própria árvore (RF21).
5. Um teste garante que **nenhum nome de arquivo ou pasta tem espaço**. O parser separa as palavras por espaço, então um arquivo como `minhas tarefas.txt` seria impossível de abrir no jogo.
6. Os testes chegam ao início das fases 2 e 3 **jogando a solução real**, e não montando o `Estado` à mão. Assim, eles também conferem a passagem de uma fase para a outra.

**3. Ambiguidades e sugestões**

- **A18:** a fase 1 é fácil de propósito (a senha e o comando estão escritos). Isso combina com o público de calouros (D7), mas pode parecer simples demais. Recomendação: manter.
- **A19:** `unlock liber da de` é recusada, porque o RF20 junta as palavras com espaço e compara com `liberdade`. As instruções dizem "sem espaços". Recomendação: manter, porque segue o RF20 e o D8.
- **A20:** `/home/admin` reaparece nas fases 2 e 3 com outros arquivos. Recomendação: manter, porque a abertura de cada fase avisa que o lugar mudou.
- Sugestão de contrato: nenhuma. `levels.js` segue o contrato `Fase`/`No` sem mudanças, e nenhum arquivo aprovado foi alterado.

## Como avaliamos

- Critério: a mecânica da seção 4 do escopo foi seguida? A solução chega à vitória só por `executar()`? Os testes pegam erros nos **dados**?
- O que verificamos e o resultado:
  - `npm test`: os 34 testes novos passaram na primeira execução, e o total ficou em 167 de 167. Não houve falhas para registrar.
  - **Verificação por mutação nos dados** (pedida no prompt): 13 defeitos introduzidos em `levels.js` por script, um de cada vez, com o arquivo restaurado no fim (conferido com `diff`). 12 foram detectados:

    | Defeito introduzido | Testes que falharam |
    | --- | --- |
    | `.anotacoes` sem o ponto (deixa de ser oculto) | 3 |
    | `.fragmento2.txt` sem o ponto | 2 |
    | log da fase 2 com só 20 linhas | 1 |
    | dica da fase 3 entrega a senha | 1 |
    | nome de arquivo com espaço | 1 |
    | diretório inicial que não existe | 4 |
    | palavra CHAVE repetida no log | 1 |
    | senha da fase 2 igual à da fase 1 | 12 |
    | 3º fragmento fora do log (posição 50 num log de 45) | 1 |
    | senha final escrita inteira num arquivo | 1 |
    | instruções sem a ordem dos fragmentos | 1 |
    | senha com maiúscula no dado (`Liberdade`) | 2 |
    | **bilhete com a senha errada na 1ª linha** | **0 (sobreviveu)** |

    O mutante sobrevivente **não é equivalente**: o bilhete ficou com `girasol` na 1ª linha e `girassol` na 2ª, e o jogador veria duas senhas diferentes. O teste só conferia se `girassol` aparecia em algum lugar do texto. **Correção:** o teste passou a exigir que a linha da senha termine em `: girassol` e que a linha do `unlock` use a mesma senha. Com isso, as duas variantes (erro na 1ª linha e erro na 2ª) foram detectadas, com 1 teste falhando em cada.
  - Sessão de roteiro (executada pela IA por script, não pela equipe): 28 comandos, da abertura à vitória, incluindo senha errada, `unlock PINGUIM` em maiúsculas, `unlock liber da de` (recusada) e `unlock` depois da vitória. Evidência: `docs/evidencias/4D-sessao-roteiro.txt`.
  - Verificação da equipe: [pendente — leitura dos textos das fases e decisão sobre A18, A19 e A20]

## Problemas encontrados / decisão

- Um teste fraco foi encontrado pela mutação e reforçado (ver acima). Nenhuma falha de código.
- O que a equipe mudou à mão: [pendente — revisão da equipe]

## Prompt revisado (se houve)

Não houve.

## Novo resultado e evidência

- `npm test`: 5 arquivos, 167 testes passando (saída completa em `docs/evidencias/4D-testes.txt`).
- Commit: [pendente — depois da revisão da equipe]
