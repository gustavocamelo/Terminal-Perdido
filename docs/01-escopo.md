# Terminal Perdido: documento de escopo (V1)

Etapa 1 do T3. Gerado com apoio de IA a partir da entrevista guiada (registro R01). Precisa da revisão da equipe: itens marcados como *(proposta da IA)* não foram decididos pela equipe e estão listados na seção 8.

## 1. Problema ou necessidade

Muitos calouros de computação nunca usaram um terminal e têm medo de "quebrar alguma coisa" ao digitar comandos. Tutoriais e listas de comandos são pouco motivadores e não deixam praticar num ambiente seguro. Falta um jeito divertido e sem risco de dar os primeiros passos na linha de comando.

## 2. Público-alvo e cenário de uso

**Público:** calouros e estudantes sem experiência com Linux, e qualquer pessoa curiosa sobre o terminal.

**Cenário:** o jogador abre o jogo no navegador do computador (por exemplo, numa aula introdutória ou na semana de recepção) e joga uma partida de 5 a 10 minutos, sem instalar nada.

**Tarefa típica de um jogador:**

1. Abre a página e lê a mensagem de abertura com a história.
2. Digita `help` e vê a lista de comandos disponíveis.
3. Digita `ls` para ver os arquivos e `cat LEIA-ME.txt` para ler a primeira pista.
4. Navega com `cd` até a pasta indicada e lê outros arquivos até achar a senha da fase.
5. Digita `unlock <senha>`: se acertar, passa para a próxima fase; se errar, recebe uma mensagem e tenta de novo.
6. Se travar, digita `hint` para receber a dica da fase.
7. Ao destravar a fase 3, vê a tela de vitória.

## 3. Objetivo da aplicação

Permitir que o jogador aprenda e pratique 8 comandos básicos de terminal (`ls`, `ls -a`, `cd`, `pwd`, `cat`, `grep`, `help`, `clear`) resolvendo um mistério em 3 fases, num sistema de arquivos fictício, sem nenhum risco ao computador real.

## 4. História e fases

*(proposta da IA: a equipe escolheu "servidor antigo da universidade" e "3 fases"; os detalhes de cada fase abaixo ainda precisam ser confirmados)*

**Ambientação:** o jogador é um estagiário que ficou preso num servidor antigo e fictício da universidade, que será desligado à meia-noite. Para salvar os dados e sair, precisa descobrir a senha de root, que o antigo administrador deixou espalhada pelo sistema.

| Fase | Objetivo | Comandos ensinados | Pista principal |
| --- | --- | --- | --- |
| 1. Login | Achar a senha que libera a área do administrador | `help`, `ls`, `cd`, `pwd`, `cat` | Um arquivo de boas-vindas indica a pasta onde o administrador deixou um bilhete com a senha |
| 2. Rastros | Achar a senha escondida nos registros do sistema | `ls -a`, `grep` (e revisão dos anteriores) | Um arquivo oculto do administrador indica qual palavra procurar num log muito grande |
| 3. Root | Montar a senha final a partir de fragmentos | Todos, combinados | Três fragmentos da senha estão em pastas diferentes; um deles só aparece com `ls -a` e outro só com `grep` |

Os nomes exatos de arquivos, os textos e as senhas serão definidos na Etapa 4 (`src/levels.js`).

## 5. Escopo da V1 (o que ENTRA)

- Terminal no navegador com prompt mostrando o diretório atual.
- Sistema de arquivos fictício, só de leitura, diferente em cada fase.
- Comandos: `ls`, `ls -a`, `cd` (incluindo `cd ..` e caminhos relativos/absolutos), `pwd`, `cat`, `grep <palavra> <arquivo>`, `help`, `clear`.
- Comandos do jogo: `hint` (uma dica fixa por fase) e `unlock <senha>`.
- Comandos aceitos em maiúsculas ou minúsculas.
- Histórico de comandos com as setas ↑/↓.
- Mensagens de erro no estilo Linux (ex.: `cat: x.txt: arquivo não encontrado`).
- 3 fases e tela de vitória.
- Senhas fixas, sem limite de tentativas.
- Testes automatizados da lógica do jogo.

## 6. Fora do escopo (o que NÃO entra)

| Item | Motivo |
| --- | --- |
| Pipes (`|`), `find`, permissões | Aumentam muito a complexidade do parser e dos testes para o prazo (entrega na sexta) |
| Criar, editar ou apagar arquivos (`touch`, `rm`, `mkdir`) | Sistema só de leitura é mais simples e suficiente para os enigmas |
| Salvar progresso | Partida curta; recarregar a página reinicia o jogo |
| Versão para celular | Digitar comandos no celular é ruim; foco em desktop |
| Senhas aleatórias por partida | Senhas fixas tornam o jogo testável e a demonstração previsível |
| Limite de tentativas, placar, tempo | Não essenciais para a V1 |
| Autocompletar com Tab | Desejável, mas não essencial; fica para uma V2 |

## 7. Demonstração-alvo

*(proposta da IA)* Sequência a digitar na apresentação. Os nomes de arquivos e pastas abaixo são apenas EXEMPLOS: os reais, e as senhas, serão definidos na Etapa 4 (`src/levels.js`).

```text
help                          → lista os comandos (prova o help)
pwd                           → mostra /home/estagiario
ls                            → lista os arquivos da pasta
cat LEIA-ME.txt               → mostra a primeira pista
cd /home/admin                → navega até outra pasta
cat bilhete.txt               → encontra a senha da fase 1
unlock senha-errada           → mostra erro (tratamento de erro)
unlock <senha-fase-1>         → passa para a fase 2
ls                            → não mostra o arquivo oculto
ls -a                         → mostra o arquivo oculto
cat .anotacoes                → indica a palavra a procurar
grep <palavra> /var/log/sistema.log → encontra a senha da fase 2
unlock <senha-fase-2>         → passa para a fase 3
hint                          → mostra a dica da fase 3
(...) comandos para achar os 3 fragmentos
unlock <senha-final>          → mensagem de vitória no terminal
```

## 8. Decisões pendentes

**Ainda pendentes (precisam de resposta da equipe):**

- P1. Confirmar a mecânica de cada fase da seção 4 (proposta da IA).
- P2. Nomes de arquivos, textos das pistas e senhas de cada fase (previsto para a Etapa 4).
- P3. Confirmar o problema (seção 1) e o público "calouros" (seção 2), que foram redigidos pela IA a partir da escolha "diversão + ensino".
- P4. Na senha, ignorar espaços no começo e no fim (a equipe decidiu só sobre maiúsculas; os espaços foram sugestão da IA).

**Já decididas pela equipe:**


| # | Questão | Decisão |
| --- | --- | --- |
| D1 | A senha diferencia maiúsculas de minúsculas? | Não: `unlock CAPIVARA` vale o mesmo que `unlock capivara`. (Espaços: ver P4.) |
| D2 | Histórico de comandos com as setas ↑/↓ entra na V1? | Sim. |
| D3 | Como funciona o `grep`? | Procura em um único arquivo e não diferencia maiúsculas: `grep senha` também acha `SENHA`. |
| D4 | Como é a vitória? | Uma mensagem de parabéns no próprio terminal, sem tela separada. |
| D5 | Idioma das mensagens? | Tudo em português. |

