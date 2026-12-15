# Terminal Perdido: requisitos funcionais (v2)

Etapa 2 do T3. A v1 foi gerada pela IA com o Prompt 2A e criticada pela própria IA com o Prompt 2B, no papel de professor avaliador (registro R02). Linhas marcadas com **(alterado)** ou **(novo)** mudaram da v1 para a v2. Falta a revisão da equipe e a resposta às ambiguidades.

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
4. A troca de fase precisa garantir que os arquivos da fase anterior somem. → Incluído no RF21.
5. Mensagens em português (D5) não é um comportamento isolado: vale para todos os textos definidos nos critérios.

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

**FT2** (última fase; diretório inicial `/home/admin`; senha `tatu`; dica `Leia o fim.`): só tem o arquivo `/home/admin/fim.txt` com o texto `Quase lá.`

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
| RF21 (alterado: dividido do antigo RF21) | Quando a senha correta é digitada numa fase que não é a última, o sistema deve exibir `Senha correta! Indo para a fase <n>.` e carregar a próxima fase, com seu sistema de arquivos, diretório inicial e dica. | Estado: FT1 → FT2, em `/home/estagiario/docs`. `unlock capivara` → saída `Senha correta! Indo para a fase 2.`; `pwd` → `/home/admin`; `ls` → `fim.txt`; `hint` → `Leia o fim.`; `cat /home/estagiario/LEIA-ME.txt` → erro de arquivo não encontrado. |
| RF22 (alterado) | Quando o jogador digita `unlock` com uma senha errada, o sistema deve exibir `unlock: senha incorreta` e permanecer na mesma fase, sem limite de tentativas. | Estado: FT1. `unlock tatu` 10 vezes → 10 vezes `unlock: senha incorreta`; o jogo continua na FT1; em seguida, `unlock capivara` funciona. |
| RF23 (alterado) | Quando a senha correta da última fase é digitada, o sistema deve exibir `Parabéns! Você escapou do servidor.` no próprio terminal (D4). | Estado: FT2 como última fase. `unlock tatu` → saída contém `Parabéns! Você escapou do servidor.` (O que acontece depois: ver A4.) |
| RF24 (alterado) | Quando o jogador aperta ↑ ou ↓ no campo de entrada, o sistema deve navegar pelos comandos já digitados (D2). | Teste automático da função de histórico, com os comandos `ls` e `pwd`: ↑ → `pwd`; ↑ → `ls`; ↑ de novo → continua `ls`; ↓ → `pwd`; ↓ → campo vazio. Teste manual das teclas no navegador. |

## Prioridade para o prazo (3 dias)

- **Obrigatórios (sem eles, a demonstração não funciona):** RF01, RF03 a RF11, RF15, RF19 a RF23.
- **Importantes, mas simples:** RF02, RF12, RF13, RF14, RF16, RF17 e RF18.
- **Primeiro a cortar se faltar tempo:** RF24 (histórico com setas).

## Excluídos do escopo

Não foram criados requisitos para estes itens, conforme a seção 6 do escopo:

- Pipes (`|`), `find` e permissões: complexidade alta para o prazo.
- Criar, editar ou apagar arquivos (`touch`, `rm`, `mkdir`): o sistema é só de leitura. Se digitados, caem no RF15 (comando não encontrado).
- Salvar progresso: recarregar a página reinicia o jogo.
- Versão para celular: foco em desktop.
- Senhas aleatórias, limite de tentativas, placar e tempo: não essenciais para a V1.
- Autocompletar com Tab: fica para uma V2.

## Ambiguidades encontradas

- **A1.** O que `cd` sem argumento deve fazer? No Linux, volta para a pasta inicial. Opções: voltar ao diretório inicial da fase, ou mostrar a mensagem de uso.
- **A2.** O que `grep` deve mostrar quando nenhuma linha contém a palavra? No Linux não aparece nada; para iniciantes, uma mensagem como `grep: nenhuma linha encontrada` pode ser mais clara.
- **A3.** Nomes de ARQUIVOS e pastas diferenciam maiúsculas? Por exemplo, `cat leia-me.txt` deve abrir `LEIA-ME.txt`? O RF16 só cobre o nome do comando.
- **A4.** Depois da vitória, o jogo continua aceitando comandos? Existe um jeito de recomeçar sem recarregar a página?
- **A5.** O que fazer com argumentos a mais? Por exemplo, `pwd abc` ou `cat a.txt b.txt`: ignorar os extras ou mostrar erro?
- **A6.** `ls` e `ls -a` aceitam um caminho, como `ls docs`? O escopo não diz.
- **A7.** Entrada vazia, comandos com erro e o próprio `clear` entram no histórico das setas?
- **A8.** Os textos exatos das mensagens (erros, uso, abertura, acerto, vitória) e o formato do prompt foram propostos pela IA. A equipe aprova?
- **A9.** Inconsistência no escopo: o passo 7 da tarefa típica (seção 2) e a seção 5 falam em "tela de vitória", mas a decisão D4 diz que a vitória é só uma mensagem no terminal. O escopo precisa ser corrigido.
- **A10 (novo).** Ao passar de fase, deve aparecer também uma mensagem de abertura da nova fase (como no RF01), ou só a mensagem de acerto?
