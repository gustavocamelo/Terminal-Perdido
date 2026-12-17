# Terminal Perdido

Jogo escape room que roda no navegador e imita um terminal Linux. Você é um estagiário preso num servidor antigo que será desligado à meia-noite. Para sair, precisa achar a senha de cada uma das 5 fases usando comandos de terminal de verdade: `ls`, `cd`, `pwd`, `cat` e `grep`. Feito para calouros que nunca usaram um terminal praticarem sem nenhum risco: o sistema de arquivos é fictício e só de leitura.

Trabalho T3 da disciplina Aplicações de IA Generativa (1004767), UFSCar, 2026/2.

[![Tela do jogo na fase 3](docs/evidencias/4E-03-vitoria.png)](docs/evidencias/4E-03-vitoria.png)

## Requisitos de ambiente

- [Node.js](https://nodejs.org/) **22.12 ou mais novo** (testado com o Node 22.23.5 e 24.21.0). O Vitest 5 exige essa versão.
- Um navegador de desktop atual. Testado no Google Chrome 159.
- Nenhum serviço externo, conta, chave de API ou variável de ambiente.

## Instalação

```
git clone https://github.com/gustavocamelo/Terminal-Perdido.git
cd Terminal-Perdido
npm install
```

O `npm install` baixa só ferramentas de desenvolvimento: Vite 8.4.4 e Vitest 5.1.2, ambos com licença MIT. O jogo não tem nenhuma dependência em tempo de execução.

## Execução

| Comando           | O que faz                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`     | Abre o servidor de desenvolvimento. Acesse o endereço mostrado no terminal (normalmente `http://localhost:5173/`). |
| `npm run build`   | Gera a versão final em `dist/`.                                                                                    |
| `npm run preview` | Serve a pasta `dist/` em `http://localhost:4173/`, para conferir a versão final.                                   |
| `npm test`        | Roda os 206 testes automatizados.                                                                                  |

> A pasta `dist/` precisa ser servida por um servidor (como o `npm run preview`). Abrir `dist/index.html` direto do disco não funciona, porque o build usa caminhos absolutos (pendência A22).

## Como jogar

Clique na página e digite os comandos. Enter executa, e ↑/↓ trazem de volta os comandos anteriores.

| Comando                    | Para que serve                                                            |
| -------------------------- | ------------------------------------------------------------------------- |
| `help`                     | lista os comandos                                                         |
| `ls` / `ls -a`             | lista os arquivos (`-a` mostra também os ocultos, que começam com `.`)    |
| `cd <pasta>`               | entra numa pasta (`cd ..` sobe uma; `cd` sozinho volta ao início da fase) |
| `pwd`                      | mostra em que pasta você está                                             |
| `cat <arquivo>`            | mostra o conteúdo de um arquivo                                           |
| `grep <palavra> <arquivo>` | mostra só as linhas do arquivo que contêm a palavra                       |
| `clear`                    | limpa a tela                                                              |
| `hint`                     | dá uma dica da fase atual                                                 |
| `unlock <senha>`           | tenta a senha para passar de fase                                         |

Maiúsculas e minúsculas não importam, nem nos comandos, nem nos nomes, nem nas senhas.

Ao acertar a senha da quinta fase, o jogo mostra a mensagem de vitória e a tela **FIM DE JOGO**. O campo de entrada fica travado e o botão **Jogar de novo** recarrega a página para recomeçar na fase 1.

### Roteiro de demonstração (contém a solução)

<details>
<summary>Mostrar a solução completa</summary>

```
help
cat LEIA-ME.txt
cd /home/admin
cat bilhete.txt
unlock senha-errada          → unlock: senha incorreta
unlock girassol              → fase 2
ls                           → o arquivo oculto não aparece
ls -a                        → .anotacoes
cat .anotacoes
grep CHAVE /var/log/sistema.log
unlock pinguim               → fase 3
cat instrucoes.txt
cat /etc/fragmento1.txt      → liber
cd /home/admin
ls -a
cat .fragmento2.txt          → da
grep FRAGMENTO /var/log/acessos.log   → de
unlock liberdade             → fase 4
cat LEIA-ME.txt
grep OK inventario.txt       → só a cópia fev está marcada OK
cd fev
ls -a                        → .chave.txt
cat .chave.txt               → tartaruga
unlock tartaruga             → fase 5
ls -a                        → .aviso
cat .aviso                   → o desligamento é às 23:59
grep 23:59 /var/log/desligamento.log   → meianoite
unlock meianoite             → Parabéns! Você escapou do servidor. + tela FIM DE JOGO
```

</details>

## Testes

- `npm test`: 206 testes automatizados (Vitest) da lógica e do conteúdo das fases.
- `node tests/tabela-testes.mjs`: gera a tabela de casos T01 a T39 com a saída real (esperado × observado).
- `docs/evidencias/4E-teste-navegador.mjs`: teste no Chrome real, com teclas de verdade (como rodar: comentário no início do arquivo).

Resultados, falhas encontradas e limitações: [`docs/03-testes.md`](docs/03-testes.md).

## Estrutura

```
index.html, style.css   página e visual do terminal
src/
  main.js               ponto de entrada da página
  ui.js                 único módulo que acessa o DOM (só textContent); mostra a tela de fim
  game.js               fases, help, hint, unlock e executar()
  commands.js           ls, cd, pwd, cat, grep, clear
  parser.js             linha digitada → comando e argumentos
  vfs.js                sistema de arquivos virtual
  historico.js          setas ↑/↓
  mensagens.js          todos os textos mostrados ao jogador
  levels.js             conteúdo das 5 fases
tests/                  um arquivo de teste por módulo + fases de teste FT1/FT2
docs/
  01-escopo.md          problema, público, fases e escopo
  02-requisitos.md      RF01 a RF33 com critérios de aceitação e decisões A1 a A23
  03-testes.md          estratégia, casos de teste e resultados
  registros-ia/         registro de cada interação relevante com IA (R00 a R10)
  evidencias/           saídas de testes e prints
PROJETO.md              arquitetura, contratos e decisões (contexto dado à IA em cada etapa)
```

## Uso de IA generativa

O projeto foi desenvolvido com apoio de IA generativa (Claude Code com Claude Opus 5.5 e, na ampliação para 5 fases e tela de fim, Claude Sonnet 5.5 pelo claude.ai), por etapas: escopo, requisitos, arquitetura, implementação incremental, testes e documentação. Cada interação relevante está registrada em `docs/registros-ia/`, com o prompt real, o resultado, a avaliação e a decisão da equipe. Os registros separam o que foi gerado pela IA do que foi verificado e decidido pela equipe. O roteiro de prompts seguido pela equipe também foi preparado com ajuda do Claude.

## Equipe

| RA | Nome | Papel |
|      |    | ----------------------------------------  |
|858176| Gustavo Camelo | A: coordenação e documentação |
|856527| Lucas Soares Nery Nobre | B: núcleo lógico (vfs, parser, comandos) |
|832142|  Gustavo De Masi | C: motor do jogo e conteúdo das fases |
|856384 e 856854| Bruno de Biase Deo e Gabriel Rocha| D: interface, testes, README e demo |