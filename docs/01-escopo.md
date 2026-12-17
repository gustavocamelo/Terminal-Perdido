# Terminal Perdido: documento de escopo (V1)

Etapa 1 do T3. Gerado com apoio de IA a partir da entrevista guiada (registro R01). As propostas da IA foram revisadas e confirmadas pela equipe (ver seção 8).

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
7. Ao destravar a fase 3, vê a mensagem de vitória no terminal.

## 3. Objetivo da aplicação

Permitir que o jogador aprenda e pratique 8 comandos básicos de terminal (`ls`, `ls -a`, `cd`, `pwd`, `cat`, `grep`, `help`, `clear`) resolvendo um mistério em 3 fases, num sistema de arquivos fictício, sem nenhum risco ao computador real.

## 4. História e fases

*(mecânica das fases proposta pela IA e confirmada pela equipe, D6)*

**Ambientação:** o jogador é um estagiário que ficou preso num servidor antigo e fictício da universidade, que será desligado à meia-noite. Para salvar os dados e sair, precisa descobrir a senha de root, que o antigo administrador deixou espalhada pelo sistema.

| Fase | Objetivo | Comandos ensinados | Pista principal |
| --- | --- | --- | --- |
| 1. Login | Achar a senha que libera a área do administrador | `help`, `ls`, `cd`, `pwd`, `cat` | Um arquivo de boas-vindas indica a pasta onde o administrador deixou um bilhete com a senha |
| 2. Rastros | Achar a senha escondida nos registros do sistema | `ls -a`, `grep` (e revisão dos anteriores) | Um arquivo oculto do administrador indica qual palavra procurar num log muito grande |
| 3. Root | Montar a senha final a partir de fragmentos | Todos, combinados | Três fragmentos da senha estão em pastas diferentes; um deles só aparece com `ls -a` e outro só com `grep` |

Os nomes exatos de arquivos, os textos e as senhas estão em `src/levels.js` (Etapa 4D); a sequência da solução está na seção 7.

## 5. Escopo da V1 (o que ENTRA)

- Terminal no navegador com prompt mostrando o diretório atual.
- Sistema de arquivos fictício, só de leitura, diferente em cada fase.
- Comandos: `ls`, `ls -a`, `cd` (incluindo `cd ..` e caminhos relativos/absolutos), `pwd`, `cat`, `grep <palavra> <arquivo>`, `help`, `clear`.
- Comandos do jogo: `hint` (uma dica fixa por fase) e `unlock <senha>`.
- Comandos aceitos em maiúsculas ou minúsculas.
- Histórico de comandos com as setas ↑/↓.
- Mensagens de erro no estilo Linux (ex.: `cat: x.txt: arquivo não encontrado`).
- 3 fases e mensagem de vitória no terminal.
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

Sequência a digitar na apresentação, com os nomes e senhas reais de `src/levels.js` (Etapa 4D, registro R07). A mesma sequência é testada automaticamente em `tests/levels.test.js`.

```text
help                          → lista os comandos (prova o help)
pwd                           → mostra /home/estagiario
ls                            → LEIA-ME.txt e tarefas.txt
cat LEIA-ME.txt               → manda ir para /home/admin
cd /home/admin                → navega até outra pasta
cat bilhete.txt               → encontra a senha da fase 1 (girassol)
unlock senha-errada           → unlock: senha incorreta (tratamento de erro)
unlock girassol               → passa para a fase 2
ls                            → não mostra o arquivo oculto
ls -a                         → mostra .anotacoes
cat .anotacoes                → indica o log e a palavra CHAVE
grep CHAVE /var/log/sistema.log → encontra a senha da fase 2 (pinguim)
unlock pinguim                → passa para a fase 3, em /root
hint                          → mostra a dica da fase 3
cat instrucoes.txt            → diz onde estão os 3 fragmentos
cat /etc/fragmento1.txt       → fragmento 1: liber
cd /home/admin                → pasta do 2º fragmento
ls -a                         → mostra .fragmento2.txt
cat .fragmento2.txt           → fragmento 2: da
grep FRAGMENTO /var/log/acessos.log → fragmento 3: de
unlock liberdade              → mensagem de vitória no terminal
```

## 8. Decisões pendentes

**Ainda pendente:** nenhuma.

- P2 (resolvida na Etapa 4D, registro R07). Nomes de arquivos, textos das pistas e senhas de cada fase: propostos pela IA em `src/levels.js` e revisados pela equipe.

**Já decididas pela equipe:**


| # | Questão | Decisão |
| --- | --- | --- |
| D1 | A senha diferencia maiúsculas de minúsculas? | Não: `unlock CAPIVARA` vale o mesmo que `unlock capivara`. Espaços no começo e no fim são ignorados (D8). |
| D2 | Histórico de comandos com as setas ↑/↓ entra na V1? | Sim. |
| D3 | Como funciona o `grep`? | Procura em um único arquivo e não diferencia maiúsculas: `grep senha` também acha `SENHA`. |
| D4 | Como é a vitória? | Uma mensagem de parabéns no próprio terminal, sem tela separada. |
| D5 | Idioma das mensagens? | Tudo em português. |
| D6 | A mecânica das 3 fases (seção 4) está aprovada? | Sim. |
| D7 | O público são calouros sem experiência com terminal (seções 1 e 2)? | Sim. |
| D8 | A senha ignora espaços sobrando no começo e no fim? | Sim. |

