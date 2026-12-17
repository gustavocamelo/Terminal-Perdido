# R10 --- Expansão para cinco fases e tela de fim de jogo

-   Data: 2026-12-17
-   Quem conduziu: Gustavo De Masi
-   Etapa / tarefa: expansão do jogo de 3 para 5 fases, implementação da
    tela de fim de jogo e atualização dos testes e da documentação
-   Ferramenta e modelo (com versão): Claude (claude.ai), Claude Sonnet
    5.5
-   Arquivos e contexto fornecidos: primeiro, o link do repositório
    GitHub; depois, arquivos ZIP com `src/`, `tests/` e `docs/`. A
    conversa também continha a descrição do T3 e o roteiro de trabalho.
    A IA consultou o código para verificar o contrato das fases e o
    fluxo de vitória.
-   Estratégia de prompt e por quê: pedido direto de implementação, com
    duas restrições centrais: acrescentar duas fases usando somente os
    comandos já existentes e mostrar uma tela ou mensagem ao terminar a
    última fase. Depois, foram enviados os arquivos do código e dos
    testes para que a IA adaptasse a implementação à estrutura real, sem
    criar um arquivo de teste separado.

## Prompt inicial (copiar exatamente como foi enviado)

``` text
Gostaria de expandir o jogo adicionando duas novas fases, mantendo a estrutura e as mecânicas já implementadas.

As novas fases devem utilizar exclusivamente os comandos já disponíveis no jogo, respeitando o funcionamento e os padrões estabelecidos nas fases existentes. Também é importante preservar a compatibilidade com as fases atuais, evitando alterações desnecessárias na lógica já implementada.

Além disso, implemente uma tela ou mensagem de encerramento para indicar a conclusão do jogo após o jogador superar a última fase. Essa tela deve deixar claro que a partida foi concluída e oferecer uma experiência de encerramento adequada.

Antes de realizar as alterações, analise a estrutura atual do projeto e identifique os componentes que precisam ser modificados. Ao finalizar, verifique se as novas fases estão integradas corretamente e se o fluxo de progressão e conclusão do jogo continua funcionando como esperado.
```

## Resposta obtida (resumo + trecho principal)

A IA examinou o código e identificou que `game.js` já detectava a última
fase pelo tamanho do array de fases. Por isso, não foi necessário
alterar o motor do jogo para que a vitória passasse a acontecer na
quinta fase.

Foram implementadas:

-   **Fase 4 --- Backups:** começa em `/srv/backup`. O jogador lê
    `LEIA-ME.txt`, usa `grep OK inventario.txt` para identificar a cópia
    correta (`fev`), encontra `.chave.txt` com `ls -a` e obtém a senha
    `tartaruga`. As pastas `jan` e `mar` contêm senhas falsas.
-   **Fase 5 --- Meia-noite:** começa em `/home/admin`. O arquivo oculto
    `.aviso` indica o horário `23:59`; o jogador procura esse horário em
    `/var/log/desligamento.log` e encontra a senha `meianoite`. O log
    também contém senhas-isca em outros horários.
-   **Tela de fim:** depois da vitória na fase 5, a interface mostra o
    banner "FIM DE JOGO", uma mensagem de encerramento e o botão "Jogar
    de novo". O campo de entrada fica bloqueado. O botão recarrega a
    página. A interface usa `textContent`, seguindo o contrato já
    existente.

Os arquivos principais alterados foram `src/levels.js`,
`src/mensagens.js` e `src/ui.js`, além do CSS da tela final.
`src/game.js` não precisou ser alterado. Inicialmente, a IA também
entregou um arquivo separado para os testes das fases novas, mas essa
abordagem foi descartada depois que a equipe enviou a pasta de testes
existente.

## Como avaliamos

-   Critério: as fases novas usam somente comandos já existentes? As
    três fases antigas continuam funcionando? A vitória só acontece na
    última fase? A tela final bloqueia a entrada e permite reiniciar? Os
    testes antigos continuam válidos e os novos ficam na estrutura de
    testes já adotada pelo projeto?
-   O que verificamos e o resultado:
    -   A primeira entrega da IA informou que os 19 testes novos
        passaram, mas ainda não tinha executado os testes antigos da
        equipe.
    -   Com a pasta `tests/` enviada, a execução encontrou **4 falhas em
        188 testes**. A IA identificou que os testes estavam presos à
        versão de três fases, e não que as novas fases tivessem
        apresentado quatro defeitos:
        -   RF01 ainda esperava exatamente 3 fases;
        -   RF20 comparava a quantidade de senhas com o número 3;
        -   o teste RF23 esperava que `unlock liberdade` encerrasse o
            jogo;
        -   o teste de partida completa esperava a vitória na terceira
            fase.
    -   A equipe indicou que não queria criar um arquivo de teste novo.
        A IA então incorporou os testes das fases 4 e 5 em
        `tests/levels.test.js`, atualizou as expectativas dos testes
        existentes e alterou o caso T38 em `tests/tabela-testes.mjs`.
    -   Na execução seguinte, a IA informou **205 de 205 testes
        passando** e **39 de 39 casos** na tabela T01--T39.
    -   Em uma continuação posterior, a IA informou que a suíte tinha
        **205 testes, todos passando**, após uma verificação adicional
        por mutação. Esse resultado e as evidências geradas precisam ser
        conferidos na cópia atual do repositório antes da entrega.
    -   A IA também realizou verificações da interface em DOM simulado.
        Isso não substitui uma partida manual no navegador real. A
        verificação manual da equipe, incluindo o fluxo completo até a
        tela final e o botão "Jogar de novo", permanece pendente.

## Problemas encontrados / decisão

-   **Os testes antigos refletiam o escopo anterior.** A expansão de
    três para cinco fases tornou quatro expectativas obsoletas. A
    decisão foi atualizar os testes existentes, preservando a
    organização do projeto, em vez de criar `fases-4-5.test.js`.
-   **A primeira proposta de testes foi rejeitada.** A IA havia sugerido
    um arquivo novo; após a equipe dizer que não queria adicionar outro
    arquivo, os testes foram incorporados a `levels.test.js`.
-   **A contagem de testes mudou durante a conversa:** 188 na versão
    inicial, 205 após a atualização e 206 após uma verificação
    posterior. Não tratar esses números como se fossem da mesma
    execução; conferir a contagem atual com `npm test`.
-   A IA sugeriu atualizar o README, `docs/01-escopo.md`,
    `docs/02-requisitos.md`, `PROJETO.md`, `docs/03-testes.md`, as
    evidências e o relatório. A conversa terminou durante essa
    atualização. Portanto, não considerar todos esses documentos
    revisados sem conferir os arquivos efetivamente entregues.
-   O que a equipe mudou à mão: \[preencher após comparar os arquivos
    gerados com o repositório e revisar a implementação\].

## Prompt revisado (se houve)

Não houve um segundo prompt formal de implementação. As mensagens
seguintes foram ajustes de direção e fornecimento de contexto:

-   A equipe enviou a pasta `src/` para a IA consultar a estrutura real
    do código.
-   Depois de receber a primeira entrega, a equipe enviou a pasta
    `tests/` e perguntou se os testes deveriam ficar em um arquivo novo.
    Também informou que não queria adicionar um arquivo separado e
    apontou que a nova versão havia falhado em 4 dos 188 testes.
-   A equipe pediu que os testes novos fossem integrados aos arquivos
    existentes.
-   Em seguida, perguntou quais documentos anteriores precisavam ser
    atualizados, além do README, e enviou a pasta `docs/` para permitir
    a análise dos documentos existentes.

## Novo resultado e evidência

-   Implementação: fases 4 e 5, tela de fim de jogo e ajustes em
    `tests/levels.test.js` e `tests/tabela-testes.mjs`.

