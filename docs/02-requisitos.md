# Terminal Perdido: requisitos funcionais (v1)

Etapa 2 do T3. Versão 1, gerada pela IA com o Prompt 2A a partir de `docs/01-escopo.md` (registro R02). Ainda vai passar pela crítica do Prompt 2B e pela revisão da equipe.

## Fase de teste usada nos critérios

Os nomes reais de arquivos e senhas só serão definidos na Etapa 4 (pendência P2 do escopo). Por isso, os critérios de aceitação usam esta **fase de teste fictícia** (FT), que também será usada nos testes automatizados:

```text
/
├── home/
│   ├── estagiario/          ← diretório inicial da FT
│   │   ├── LEIA-ME.txt      "Bem-vindo ao servidor."
│   │   ├── .segredo.txt     "A palavra é capivara."
│   │   └── docs/
│   │       └── log.txt      3 linhas: "disco ok" / "SENHA: capivara" / "rede ok"
│   └── admin/
│       └── bilhete.txt      "Procure no log."
Senha da FT: capivara    Dica da FT: "Leia o LEIA-ME."
```

Quando um critério precisa de duas fases (troca de fase, vitória), usa-se FT1 → FT2, onde FT2 é igual à FT com senha `tatu` e diretório inicial `/home/admin`.

## Requisitos

| ID | Requisito funcional | Critério de aceitação (estado inicial → ação → resultado esperado) |
| --- | --- | --- |
| RF01 | Quando o jogo é aberto, o sistema deve exibir uma mensagem de abertura com a história e um prompt que mostra o diretório atual. | Estado: página recém-carregada com a FT. Ação: nenhuma. Esperado: aparece um texto de abertura não vazio; o prompt contém `/home/estagiario`. |
| RF02 | Quando o jogador digita `help`, o sistema deve listar todos os comandos disponíveis, cada um com uma descrição curta. | Estado: qualquer. Ação: `help`. Esperado: a saída contém `ls`, `cd`, `pwd`, `cat`, `grep`, `help`, `clear`, `hint` e `unlock`, cada um seguido de uma descrição. |
| RF03 | Quando o jogador digita `pwd`, o sistema deve exibir o caminho absoluto do diretório atual. | Estado: diretório `/home/estagiario`. Ação: `pwd`. Esperado: saída `/home/estagiario`. |
| RF04 | Quando o jogador digita `ls`, o sistema deve listar os itens não ocultos do diretório atual, em ordem alfabética, com diretórios marcados por `/` no final. | Estado: `/home/estagiario`. Ação: `ls`. Esperado: saída `LEIA-ME.txt` e `docs/`; `.segredo.txt` NÃO aparece. |
| RF05 | Quando o jogador digita `ls -a`, o sistema deve listar também os itens ocultos (nome começando com `.`). | Estado: `/home/estagiario`. Ação: `ls -a`. Esperado: saída contém `.segredo.txt`, `LEIA-ME.txt` e `docs/`. |
| RF06 | Quando o jogador digita `cd <caminho>` com um diretório existente (relativo ou absoluto), o sistema deve tornar esse diretório o atual e atualizar o prompt. | Estado: `/home/estagiario`. Ação 1: `cd docs` → `pwd` mostra `/home/estagiario/docs`. Ação 2: `cd /home/admin` → `pwd` mostra `/home/admin`. |
| RF07 | Quando o jogador digita `cd ..`, o sistema deve ir para o diretório pai; na raiz, deve permanecer na raiz sem erro. | Estado: `/home/estagiario`. Ação: `cd ..` → `pwd` mostra `/home`. Estado: `/`. Ação: `cd ..` → `pwd` mostra `/`, sem mensagem de erro. |
| RF08 | Quando um caminho tenta subir além da raiz, o sistema deve parar na raiz. | Estado: `/home`. Ação: `cd ../../..`. Esperado: `pwd` mostra `/`, sem erro. |
| RF09 | Quando o jogador digita `cd` com um caminho inexistente ou que é um arquivo, o sistema deve exibir um erro e manter o diretório atual. | Estado: `/home/estagiario`. Ação: `cd nada` → saída `cd: nada: diretório não encontrado`. Ação: `cd LEIA-ME.txt` → saída `cd: LEIA-ME.txt: não é um diretório`. Em ambos, `pwd` continua `/home/estagiario`. |
| RF10 | Quando o jogador digita `cat <arquivo>` com um arquivo existente, o sistema deve exibir seu conteúdo. | Estado: `/home/estagiario`. Ação: `cat LEIA-ME.txt`. Esperado: saída `Bem-vindo ao servidor.` |
| RF11 | Quando o jogador digita `cat` com um arquivo inexistente ou com um diretório, o sistema deve exibir um erro sem alterar o estado. | Estado: `/home/estagiario`. Ação: `cat nada.txt` → saída `cat: nada.txt: arquivo não encontrado`. Ação: `cat docs` → saída `cat: docs: é um diretório`. Diretório atual não muda. |
| RF12 | Quando o jogador digita `grep <palavra> <arquivo>`, o sistema deve exibir as linhas do arquivo que contêm a palavra, sem diferenciar maiúsculas de minúsculas (D3). | Estado: `/home/estagiario/docs`. Ação: `grep senha log.txt`. Esperado: saída exatamente `SENHA: capivara` (as outras 2 linhas não aparecem). |
| RF13 | Quando o jogador digita `grep` com um arquivo inexistente ou com um diretório, o sistema deve exibir um erro. | Estado: `/home/estagiario`. Ação: `grep senha nada.txt` → saída `grep: nada.txt: arquivo não encontrado`. Ação: `grep senha docs` → saída `grep: docs: é um diretório`. |
| RF14 | Quando um comando que exige argumento é digitado sem ele (`cd`, `cat`, `grep`, `unlock`), o sistema deve exibir uma mensagem de uso. | Estado: qualquer. Ação: `cat` → saída `uso: cat <arquivo>`. Ação: `grep senha` → saída `uso: grep <palavra> <arquivo>`. Ação: `unlock` → saída `uso: unlock <senha>`. Estado do jogo não muda. (Ver ambiguidade A1 sobre `cd` sem argumento.) |
| RF15 | Quando o jogador digita `clear`, o sistema deve apagar a saída da tela, mantendo diretório atual, fase e histórico. | Estado: tela com 5 linhas de saída, em `/home/estagiario/docs`. Ação: `clear`. Esperado: área de saída vazia (só o prompt); `pwd` continua `/home/estagiario/docs`. |
| RF16 | Quando o jogador digita um comando que não existe, o sistema deve exibir uma mensagem de erro que sugere o `help`. | Estado: qualquer. Ação: `abc`. Esperado: saída `abc: comando não encontrado. Digite help para ver os comandos.` Estado não muda. |
| RF17 | Quando o nome do comando é digitado em maiúsculas ou com letras misturadas, o sistema deve tratá-lo como em minúsculas. | Estado: `/home/estagiario`. Ação: `LS` e depois `Pwd`. Esperado: mesma saída de `ls` e `pwd`. |
| RF18 | Quando a entrada tem espaços extras antes, depois ou entre as palavras, o sistema deve ignorá-los. | Estado: `/home/estagiario`. Ação: `   cat    LEIA-ME.txt  `. Esperado: mesma saída de `cat LEIA-ME.txt`. |
| RF19 | Quando o jogador aperta Enter com a entrada vazia ou só com espaços, o sistema deve apenas mostrar um novo prompt, sem mensagem de erro. | Estado: qualquer. Ação: Enter com entrada `""` e depois `"   "`. Esperado: nenhuma saída além de um novo prompt; estado não muda. |
| RF20 | Quando o jogador digita `hint`, o sistema deve exibir a dica fixa da fase atual. | Estado: FT. Ação: `hint`. Esperado: saída `Leia o LEIA-ME.` |
| RF21 | Quando o jogador digita `unlock` com a senha correta da fase (sem diferenciar maiúsculas e ignorando espaços nas pontas, D1 e D8), o sistema deve avisar o acerto e carregar a próxima fase, com seu sistema de arquivos e diretório inicial. | Estado: FT1, em `/home/estagiario/docs`. Ação: `unlock CapiVara` (ou `unlock capivara  `). Esperado: mensagem de acerto; jogo passa para a FT2; `pwd` mostra `/home/admin`; `hint` mostra a dica da FT2. |
| RF22 | Quando o jogador digita `unlock` com uma senha errada, o sistema deve exibir um erro e permanecer na mesma fase, sem limite de tentativas. | Estado: FT1. Ação: `unlock tatu` 10 vezes seguidas. Esperado: cada uma mostra `unlock: senha incorreta`; o jogo continua na FT1; uma 11ª tentativa com `capivara` ainda funciona. |
| RF23 | Quando o jogador acerta a senha da última fase, o sistema deve exibir uma mensagem de vitória no próprio terminal (D4). | Estado: FT2 como última fase. Ação: `unlock tatu`. Esperado: saída contém uma mensagem de parabéns. (Ver ambiguidade A4 sobre o que acontece depois.) |
| RF24 | Quando o jogador aperta ↑ ou ↓ no campo de entrada, o sistema deve navegar pelos comandos já digitados (D2). | Estado: comandos digitados em ordem: `ls`, `pwd`. Ação: ↑ → campo mostra `pwd`; ↑ → `ls`; ↓ → `pwd`; ↓ → campo vazio. |

## Excluídos do escopo

Não foram criados requisitos para estes itens, conforme a seção 6 do escopo:

- Pipes (`|`), `find` e permissões: complexidade alta para o prazo.
- Criar, editar ou apagar arquivos (`touch`, `rm`, `mkdir`): o sistema é só de leitura. Se digitados, caem no RF16 (comando não encontrado).
- Salvar progresso: recarregar a página reinicia o jogo.
- Versão para celular: foco em desktop.
- Senhas aleatórias, limite de tentativas, placar e tempo: não essenciais para a V1.
- Autocompletar com Tab: fica para uma V2.

## Ambiguidades encontradas

- **A1.** O que `cd` sem argumento deve fazer? No Linux, volta para a pasta inicial. Opções: voltar ao diretório inicial da fase, ou mostrar a mensagem de uso.
- **A2.** O que `grep` deve mostrar quando nenhuma linha contém a palavra? No Linux não aparece nada; para iniciantes, uma mensagem como `grep: nenhuma linha encontrada` pode ser mais clara.
- **A3.** Nomes de ARQUIVOS e pastas diferenciam maiúsculas? Por exemplo, `cat leia-me.txt` deve abrir `LEIA-ME.txt`? O RF17 só cobre o nome do comando.
- **A4.** Depois da vitória, o jogo continua aceitando comandos? Existe um jeito de recomeçar sem recarregar a página?
- **A5.** O que fazer com argumentos a mais? Por exemplo, `pwd abc` ou `cat a.txt b.txt`: ignorar os extras ou mostrar erro?
- **A6.** `ls` e `ls -a` aceitam um caminho, como `ls docs`? O escopo não diz.
- **A7.** Entrada vazia, comandos com erro e o próprio `clear` entram no histórico das setas?
- **A8.** O texto exato das mensagens (erros, uso, acerto, vitória) foi proposto aqui pelo analista. A equipe aprova esses textos?
- **A9.** Inconsistência no escopo: o passo 7 da tarefa típica (seção 2) e a seção 5 falam em "tela de vitória", mas a decisão D4 diz que a vitória é só uma mensagem no terminal. O escopo precisa ser corrigido.
