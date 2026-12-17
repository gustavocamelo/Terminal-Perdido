# Terminal Perdido: requisitos funcionais (v3.5)
Etapa 2 do T3. A v1 foi gerada pela IA com o Prompt 2A e criticada pela própria IA com o Prompt 2B, no papel de professor avaliador (registro R02). Linhas marcadas com **(alterado)** ou **(novo)** mudaram da v1 para a v2. Na v3, a equipe respondeu às ambiguidades A1 a A10 (seguindo a recomendação da IA): RF21 e RF24 foram ajustados e RF25 a RF29 foram acrescentados.
**A partir da v3, os IDs estão congelados.** Na v3.1 (Etapa 4B), a equipe decidiu a ambiguidade A11 e acrescentou o RF30, sem alterar os IDs existentes. Na v3.2 (revisão da Etapa 4B), decidiu A12 e A14 (RF31) e A13. Na v3.3 (revisão da Etapa 4C), decidiu A15 (RF32), A16 e A17. Na v3.4 (etapas 4D e 4E), a A13 foi concluída e as ambiguidades A18 a A22 foram registradas. Na v3.5, foram incorporadas as fases Backups e Meia-noite e a tela de fim de jogo (RF33), sem alterar os IDs existentes.
## Crítica da v1 (Prompt 2B)

**1. Requisitos ambíguos ou não testáveis**
1. RF01: "texto de abertura não vazio" e "prompt contém o diretório" eram fracos, porque qualquer texto passaria. → Texto de abertura e formato do prompt foram definidos (`estagiario@servidor:<dir>$`).
2. RF02: "seguido de uma descrição" não define o formato. → Uma linha por comando, no formato `<comando> - <descrição>`.
3. RF04/RF05: "ordem alfabética" e "listar" não diziam o separador nem como ordenar maiúsculas e pontos. → Um item por linha, ordenado pelo nome em minúsculas, sem `.` e `..`.
4. RF12 (grep): não dizia se a palavra pode ser parte de outra, qual a ordem das linhas nem se aceita caminho. → Busca por trecho, mantém a ordem do arquivo e aceita caminho relativo ou absoluto.
5. RF15 (clear) e RF24 (setas) dependem da tela e não podiam ser testados automaticamente como escritos. → A lógica foi separada da tela: o jogo devolve um sinal de "limpar", e o histórico vira uma função testável. A tecla em si fica com teste manual.
6. RF21 e RF23: "mensagem de acerto" e "mensagem de parabéns" eram vagas. → Textos exatos definidos.

**2. Duplicados ou que deveriam ser divididos**

1. RF07 (`cd ..` na raiz) e RF08 (subir além da raiz) testavam a mesma regra. → Juntados no novo RF07.
2. RF21 fazia duas coisas: normalizar a senha e trocar de fase. → Dividido em RF20 (normalização) e RF21 (troca de fase).

**3. Comportamentos do escopo que ficaram sem RF**
1. `cat` de arquivo oculto: a fase 2 depende de ler um arquivo oculto e nenhum RF garantia isso. → Incluído no RF09.
2. `cat` e `grep` com caminho (ex.: `grep senha /var/log/sistema.log`, usado na demonstração). → Incluído no RF09 e no RF11.
3. `cd` para pasta oculta: a fase 3 pode usar uma. → Incluído no RF06.
4. A troca de fase precisa garantir que os arquivos da fase anterior sumam. → Incluído no RF21.
5. Mensagens em português (D5) não é um comportamento isolado: vale para todos os textos definidos nos critérios.
6. A vitória passou a incluir uma tela de fim de jogo, além da mensagem no terminal. → Incluído no RF33.

**4. Requisitos grandes demais para 3 dias**

1. Nenhum requisito é grande sozinho, mas 24 é muito para 3 dias. A solução é dar prioridade, e não cortar agora (ver "Prioridade para o prazo" no fim).
2. RF24 (histórico com setas) é o mais arriscado, porque mexe com eventos de teclado. Fica como o primeiro a ser cortado se faltar tempo.
## Fase de teste usada nos critérios

Os nomes reais de arquivos e senhas só serão definidos na Etapa 4 (pendência P2 do escopo). Por isso, os critérios usam estas **fases de teste fictícias**, que também serão usadas nos testes automatizados.

**FT1** (diretório inicial `/home/estagiario`; abertura `Você está preso no servidor.`; senha `capivara`; dica `Leia o LEIA-ME.`):
```text
/
└── home/
    ├── estagiario/
    │   ├── LEIA-ME.txt      "Bem-vindo ao servidor."
    │   ├── .segredo.txt     "A palavra é capivara."
    │   └── docs/
    │       └── log.txt      3 linhas: "disco ok" / "SENHA: capivara" / "senhas antigas apagadas"
    └── admin/
        ├── bilhete.txt      "Procure no log."
        └── .backup/
            └── parte.txt    "fragmento: 42"
```
**FT2** (última fase; diretório inicial `/home/admin`; abertura `Fase 2: a sala do admin.`; senha `tatu`; dica `Leia o fim.`): só tem o arquivo `/home/admin/fim.txt` com o texto `Quase lá.`
## Requisitos
| ID | Requisito funcional | Critério de aceitação (estado inicial → ação → resultado esperado) |
| --- | --- | --- |
| RF01 (alterado) | Quando o jogo é iniciado, o sistema deve exibir a mensagem de abertura da primeira fase e um prompt no formato `estagiario@servidor:<diretório atual>$`. | Estado: jogo criado com FT1. Ação: iniciar. Esperado: a saída é `Você está preso no servidor.`; o prompt é exatamente `estagiario@servidor:/home/estagiario$`. |
| RF02 (alterado) | Quando o jogador digita `help`, o sistema deve listar os 9 comandos disponíveis, um por linha, no formato `<comando> - <descrição>`. | Estado: qualquer. Ação: `help`. Esperado: 9 linhas; cada uma começa com um destes nomes seguido de ` - ` e de um texto não vazio: `ls`, `cd`, `pwd`, `cat`, `grep`, `help`, `clear`, `hint`, `unlock`. |
| RF03 | Quando o jogador digita `pwd`, o sistema deve exibir o caminho absoluto do diretório atual. | Estado: `/home/estagiario`. Ação: `pwd`. Esperado: saída `/home/estagiario`. |
| RF04 (alterado) | Quando o jogador digita `ls`, o sistema deve listar os itens não ocultos do diretório atual, um por linha, ordenados pelo nome em minúsculas, com `/` no final dos diretórios. | Estado: `/home/estagiario`. Ação: `ls`. Esperado: saída exatamente `docs/` e `LEIA-ME.txt`, nessa ordem; `.segredo.txt` não aparece. |
| RF05 (alterado) | Quando o jogador digita `ls -a`, o sistema deve listar também os itens ocultos (nome começando com `.`), na mesma ordem e formato do RF04, sem `.` e `..`. | Estado: `/home/estagiario`. Ação: `ls -a`. Esperado: saída exatamente `.segredo.txt`, `docs/` e `LEIA-ME.txt`, nessa ordem. |
| RF06 (alterado) | Quando o jogador digita `cd <caminho>` com um diretório existente (relativo, absoluto ou oculto), o sistema deve torná-lo o diretório atual e atualizar o prompt. | Estado: `/home/estagiario`. `cd docs` → `pwd` mostra `/home/estagiario/docs`. `cd /home/admin` → `pwd` mostra `/home/admin`. `cd .backup` → `pwd` mostra `/home/admin/.backup` e o prompt termina em `/home/admin/.backup$`. |
| RF07 (alterado) | Quando o jogador usa `..` em um caminho, o sistema deve ir para o diretório pai, sem nunca sair da raiz e sem mostrar erro. | `/home/estagiario` + `cd ..` → `pwd` mostra `/home`. `/` + `cd ..` → `pwd` mostra `/`. `/home` + `cd ../../..` → `pwd` mostra `/`. Nenhum dos três mostra erro. |
| RF08 (alterado: era RF09) | Quando o jogador digita `cd` com um caminho inexistente ou que é um arquivo, o sistema deve exibir um erro e manter o diretório atual. | Estado: `/home/estagiario`. `cd nada` → `cd: nada: diretório não encontrado`. `cd LEIA-ME.txt` → `cd: LEIA-ME.txt: não é um diretório`. Nos dois, `pwd` continua `/home/estagiario`. |
| RF09 (alterado: era RF10) | Quando o jogador digita `cat <caminho>` de um arquivo existente (relativo, absoluto ou oculto), o sistema deve exibir seu conteúdo. | Estado: `/home/estagiario`. `cat LEIA-ME.txt` → `Bem-vindo ao servidor.` `cat .segredo.txt` → `A palavra é capivara.` `cat /home/admin/bilhete.txt` → `Procure no log.` |
| RF10 (alterado: era RF11) | Quando o jogador digita `cat` com um arquivo inexistente ou com um diretório, o sistema deve exibir um erro sem alterar o estado. | Estado: `/home/estagiario`. `cat nada.txt` → `cat: nada.txt: arquivo não encontrado`. `cat docs` → `cat: docs: é um diretório`. O diretório atual não muda. |
| RF11 (alterado: era RF12) | Quando o jogador digita `grep <palavra> <caminho>`, o sistema deve exibir, na ordem do arquivo, as linhas que contêm a palavra como trecho, sem diferenciar maiúsculas de minúsculas (D3). | Estado: `/home/estagiario`. `grep senha docs/log.txt` → exatamente 2 linhas: `SENHA: capivara` e `senhas antigas apagadas`. `grep DISCO /home/estagiario/docs/log.txt` → `disco ok`. |
| RF12 (alterado: era RF13) | Quando o jogador digita `grep` com um arquivo inexistente ou com um diretório, o sistema deve exibir um erro. | Estado: `/home/estagiario`. `grep senha nada.txt` → `grep: nada.txt: arquivo não encontrado`. `grep senha docs` → `grep: docs: é um diretório`. |
| RF13 (alterado: era RF14) | Quando um comando que exige argumento é digitado sem ele (`cat`, `grep`, `unlock`), o sistema deve exibir uma mensagem de uso sem alterar o estado. | `cat` → `uso: cat <arquivo>`. `grep senha` → `uso: grep <palavra> <arquivo>`. `unlock` → `uso: unlock <senha>`. O estado do jogo não muda. (`cd` sem argumento: ver A1.) |
| RF14 (alterado: era RF15) | Quando o jogador digita `clear`, o sistema deve apagar a saída da tela, mantendo diretório atual, fase e histórico. | Teste automático: `executar(estado, "clear")` devolve o sinal de limpar tela e o mesmo diretório e fase. Teste manual: com 5 linhas na tela, em `/home/estagiario/docs`, `clear` deixa só o prompt; `pwd` continua `/home/estagiario/docs`. |
| RF15 (alterado: era RF16) | Quando o jogador digita um comando que não existe, o sistema deve exibir uma mensagem de erro que sugere o `help`. | Estado: qualquer. `abc` → `abc: comando não encontrado. Digite help para ver os comandos.` O estado não muda. |
| RF16 (alterado: era RF17) | Quando o nome do comando é digitado em maiúsculas ou com letras misturadas, o sistema deve tratá-lo como em minúsculas. | Estado: `/home/estagiario`. `LS` e `Pwd` → mesmas saídas de `ls` e `pwd`. |
| RF17 (alterado: era RF18) | Quando a entrada tem espaços extras antes, depois ou entre as palavras, o sistema deve ignorá-los. | Estado: `/home/estagiario`. `   cat    LEIA-ME.txt  ` → `Bem-vindo ao servidor.` |
| RF18 (alterado: era RF19) | Quando o jogador aperta Enter com a entrada vazia ou só com espaços, o sistema deve apenas mostrar um novo prompt, sem mensagem de erro. | Estado: qualquer. `""` e `"   "` → saída vazia; o estado não muda. |
| RF19 (alterado: era RF20) | Quando o jogador digita `hint`, o sistema deve exibir a dica fixa da fase atual. | Estado: FT1. `hint` → `Leia o LEIA-ME.` |
| RF20 (alterado: dividido do antigo RF21) | Quando o jogador digita `unlock <senha>`, o sistema deve comparar a senha sem diferenciar maiúsculas e ignorando espaços nas pontas (D1, D8). | Estado: FT1. `unlock CapiVara` → aceita. Em um jogo novo, `unlock    capivara   ` → aceita. Em um jogo novo, `unlock capi vara` → recusa (RF22). |
| RF21 (alterado na v3) | Quando a senha correta é digitada numa fase que não é a última, o sistema deve exibir `Senha correta! Indo para a fase <n>.`, seguido da mensagem de abertura da nova fase (A10), e carregar a próxima fase, com seu sistema de arquivos, diretório inicial e dica. | Estado: FT1 → FT2, em `/home/estagiario/docs`. `unlock capivara` → saída `Senha correta! Indo para a fase 2.` e, na linha seguinte, `Fase 2: a sala do admin.`; `pwd` → `/home/admin`; `ls` → `fim.txt`; `hint` → `Leia o fim.`; `cat /home/estagiario/LEIA-ME.txt` → erro de arquivo não encontrado. |
| RF22 (alterado) | Quando o jogador digita `unlock` com uma senha errada, o sistema deve exibir `unlock: senha incorreta` e permanecer na mesma fase, sem limite de tentativas. | Estado: FT1. `unlock tatu` 10 vezes → 10 vezes `unlock: senha incorreta`; o jogo continua na FT1; em seguida, `unlock capivara` funciona. |
| RF23 (alterado) | Quando a senha correta da última fase é digitada, o sistema deve exibir `Parabéns! Você escapou do servidor.` no próprio terminal (D4). | Estado: última fase. `unlock <senha correta>` → saída contém `Parabéns! Você escapou do servidor.` e o estado passa a indicar que o jogo foi vencido. A interface então atende ao RF33. |
| RF24 (alterado na v3) | Quando o jogador aperta ↑ ou ↓ no campo de entrada, o sistema deve navegar pelos comandos já digitados, inclusive os que deram erro, mas sem as entradas vazias (D2, A7). | Teste automático da função de histórico, com as entradas `ls`, `""` (vazia) e `pwd`, nessa ordem: ↑ → `pwd`; ↑ → `ls`; ↑ de novo → continua `ls`; ↓ → `pwd`; ↓ → campo vazio. Teste manual das teclas no navegador. |
| RF25 (novo) | Quando o jogador digita `cd` sem argumento, o sistema deve voltar ao diretório inicial da fase atual (A1). | Estado: FT1, em `/home/admin`. `cd` → `pwd` mostra `/home/estagiario`, sem erro. |
| RF26 (novo) | Quando o `grep` não encontra nenhuma linha com a palavra, o sistema deve exibir `grep: nenhuma linha encontrada` (A2). | Estado: `/home/estagiario`. `grep tatu docs/log.txt` → saída `grep: nenhuma linha encontrada`. |
| RF27 (novo) | Quando o jogador digita `ls <caminho>` ou `ls -a <caminho>` com um diretório existente, o sistema deve listar esse diretório sem mudar o diretório atual (A6). | Estado: `/home/estagiario`. `ls docs` → `log.txt`. `ls -a /home/admin` → `.backup/` e `bilhete.txt`. `ls nada` → `ls: nada: diretório não encontrado`. `pwd` continua `/home/estagiario`. |
| RF28 (novo) | Quando o jogador digita um nome de arquivo ou pasta com maiúsculas e minúsculas diferentes das reais, o sistema deve encontrá-lo mesmo assim (A3). | Estado: `/home/estagiario`. `cat leia-me.txt` → `Bem-vindo ao servidor.` `cd DOCS` → `pwd` mostra `/home/estagiario/docs`, com o nome real. |
| RF29 (novo) | Quando um comando recebe argumentos a mais do que usa, o sistema deve ignorar os extras (A5). | Estado: `/home/estagiario`. `pwd abc` → `/home/estagiario`. `cat LEIA-ME.txt outro.txt` → `Bem-vindo ao servidor.` |
| RF30 (novo na v3.1) | Quando o jogador digita `ls <caminho>` ou `ls -a <caminho>` com um arquivo existente, o sistema deve exibir o nome real desse arquivo, como no Linux (A11). | Estado: `/home/estagiario`. `ls LEIA-ME.txt` → `LEIA-ME.txt`. `ls leia-me.txt` → `LEIA-ME.txt`. `ls -a docs/log.txt` → `log.txt`. `pwd` continua `/home/estagiario`. |
| RF31 (novo na v3.2) | Quando o jogador digita `ls` com uma opção que começa com `-` e contém a letra `a`, maiúscula ou minúscula (ex.: `-la`, `-al`, `-A`), o sistema deve tratá-la como `-a`; as demais opções são ignoradas (A12, A14). | Estado: `/home/estagiario`. `ls -la`, `ls -al`, `ls -A` e `LS -LA` → `.segredo.txt`, `docs/` e `LEIA-ME.txt`. `ls -l` → `docs/` e `LEIA-ME.txt`, sem erro. |
| RF32 (novo na v3.3) | Quando a abertura ou a dica de uma fase tem várias linhas, o sistema deve exibi-las como linhas separadas, como faz o `cat` (A15). | Estado: fase cuja abertura é `linha 1\nlinha 2`. Ao iniciar o jogo, ou ao entrar nessa fase pelo `unlock`, a saída tem as 2 linhas separadas. O mesmo vale para o `hint` com uma dica de 2 linhas. |
| RF33 (novo na v3.5) | Quando o jogador conclui a última fase, a interface deve exibir a tela de fim de jogo, desativar o campo de entrada e oferecer um botão para iniciar uma nova partida. | Estado: jogo concluído na última fase. Ação: digitar a senha correta. Esperado: depois da mensagem de vitória no terminal, a interface exibe o banner `FIM DE JOGO`, informa que as 5 fases foram resolvidas, mostra o botão `Jogar de novo` e desativa o campo de entrada. Ao clicar no botão, a página é recarregada e o jogo recomeça na fase 1. |
## Prioridade para o prazo (3 dias)

- **Obrigatórios (sem eles, a demonstração não funciona):** RF01, RF03 a RF11, RF15, RF19 a RF23 e RF33.
- **Importantes, mas simples:** RF02, RF12, RF13, RF14, RF16, RF17, RF18 e RF25 a RF32.
- **Primeiro a cortar se faltar tempo:** RF24 (histórico com setas).
## Excluídos do escopo

Não foram criados requisitos para estes itens, conforme a seção 6 do escopo:
- Pipes (`|`), `find` e permissões: complexidade alta para o prazo.
- Criar, editar ou apagar arquivos (`touch`, `rm`, `mkdir`): o sistema é só de leitura. Se digitados, caem no RF15 (comando não encontrado).
- Salvar progresso: recarregar a página reinicia o jogo.
- Versão para celular: foco em desktop.
- Senhas aleatórias, limite de tentativas, placar e tempo: não essenciais para a V1.
- Autocompletar com Tab: fica para uma V2.
- Comando para reiniciar o jogo: para jogar de novo, o botão da tela de fim recarrega a página (RF33).
## Ambiguidades e decisões da equipe

A equipe seguiu a recomendação da IA em todas as respostas.
| # | Ambiguidade | Decisão | Onde entrou |
| --- | --- | --- | --- |
| A1 | O que faz `cd` sem argumento? | Volta ao diretório inicial da fase. | RF25 |
| A2 | `grep` sem nenhuma linha encontrada mostra o quê? | `grep: nenhuma linha encontrada`. | RF26 |
| A3 | Nomes de arquivos e pastas diferenciam maiúsculas? | Não. | RF28 |
| A4 | Existe comando para reiniciar depois da vitória? | Não; o botão da tela de fim recarrega a página. | RF33 |
| A5 | O que fazer com argumentos a mais? | Ignorar. | RF29 |
| A6 | `ls` aceita um caminho? | Sim. | RF27 |
| A7 | O que entra no histórico das setas? | Todos os comandos, menos as entradas vazias. | RF24 |
| A8 | Os textos exatos das mensagens e o formato do prompt estão aprovados? | **Pendente:** a equipe ainda vai revisar os textos. | — |
| A9 | "Tela de vitória" no escopo contradiz D4. | Escopo corrigido para mensagem de vitória no terminal e tela de fim separada. | docs/01-escopo.md, RF23 e RF33 |
| A10 | Ao passar de fase, aparece a abertura da nova fase? | Sim. | RF21 |
| A11 | O que faz `ls` com o caminho de um arquivo? (encontrada na revisão da Etapa 4A, registro R04) | Mostra o nome real do arquivo, como no Linux. | RF30 |
| A12 | `ls -la` (forma comum em tutoriais) mostra os ocultos? (encontrada na Etapa 4B, registro R05) | Sim: qualquer opção com `-` que contenha `a` vale como `-a`; as outras são ignoradas. | RF31 |
| A13 | As descrições do `help` ficam em `commands.js` (contrato) ou em `mensagens.js` (convenção)? (Etapa 4B, R05) | Movidas para `MSG.descricao` (v1.5 do PROJETO.md), para a revisão dos textos (A8) ser feita num lugar só. Saída do `help` idêntica. | PROJETO.md |
| A14 | `LS -LA` com Caps Lock ligado mostra os ocultos? (encontrada ao experimentar a Etapa 4B, R05) | Sim: a letra `a` da opção vale maiúscula ou minúscula, coerente com o `-A` do Linux. | RF31 |
| A15 | Abertura e dica com várias linhas aparecem separadas? (Etapa 4C, R06) | Sim: `game.js` divide por `\n`, como o `cat`, e a saída continua sendo uma lista de linhas. | RF32 |
| A16 | Depois da vitória, `unlock` com senha errada ou sem senha faz o quê? (Etapa 4C, R06) | Repete a mensagem de vitória, como qualquer `unlock` depois de vencer. | PROJETO.md (D-ARQ-7) |
| A17 | Comando desconhecido digitado em maiúsculas aparece como na mensagem? (Etapa 4C, R06) | Em minúsculas (`ABC` → `abc: comando não encontrado...`), porque o parser converte o nome antes. Impacto baixo; mantido. | RF15 |
| A18 | A fase 1 é fácil demais (senha e comando escritos no bilhete)? (Etapa 4D, R07) | **Pendente.** Recomendação da IA: manter, porque é o tutorial para calouros (D7). | `src/levels.js` |
| A19 | `unlock liber da de` deveria valer na fase 3? (Etapa 4D, R07) | **Pendente.** Recomendação da IA: não; segue o RF20 e as instruções dizem "sem espaços". | RF20 |
| A20 | `/home/admin` reaparece nas fases 2 e 3 com outros arquivos; isso confunde? (Etapa 4D, R07) | **Pendente.** Recomendação da IA: manter; a abertura de cada fase avisa a mudança. | `src/levels.js` |
| A21 | O histórico guarda a linha como foi digitada e repete comandos iguais? (Etapa 4E, R08) | **Pendente.** Recomendação da IA: sim, como no bash sem configuração. | RF24 |
| A22 | Publicar no GitHub Pages? O build atual usa caminhos absolutos (`/assets/`), que quebram num subcaminho. (Etapa 4E, R08) | **Pendente.** Se sim, o script `build` vira `vite build --base=./`. | `package.json` |
| A23 | O que deve aparecer depois que a última fase for concluída? | A interface mostra a tela `FIM DE JOGO`, desativa a entrada e oferece o botão `Jogar de novo`, que recarrega a página. | RF33, `src/ui.js` e `src/mensagens.js` |