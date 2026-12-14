# Era das Nações

Jogo de estratégia geopolítica para navegador, em português, publicado pelo GitHub Pages.

## Acessar

https://55thauanalves-hue.github.io/era-das-nacoes/

## Recursos

- Campanhas com seleção de país e ano inicial.
- Várias campanhas independentes, inclusive com o mesmo país e ano.
- Salvamento local no navegador e opção para continuar campanhas salvas.
- Mapa político mundial interativo com seleção de países.
- Indicadores históricos publicados pelo Banco Mundial e dados macroeconômicos complementares do FMI, com ano de referência.
- Ordens em português interpretadas pelo motor local de simulação.
- Sugestões de ações contextualizadas para o país e a situação da campanha.
- Projetos nacionais com custo, progresso e efeitos aplicados ao concluir.
- Gestão econômica, social, tecnológica, diplomática e militar.
- Linha do tempo de crises e acontecimentos históricos com efeitos simulados.
- Interface adaptada para computador e celular.

## Como jogar

1. Abra o site e escolha um país e o ano inicial.
2. Clique em **Começar nova campanha**.
3. Use os módulos para acompanhar governo, economia, sociedade, diplomacia, defesa e tecnologia.
4. Escreva uma ordem na Sala de Decisões ou use **Sugerir ação**.
5. Revise a ordem e clique em **Enviar ordem ao governo** para executá-la.
6. Avance o calendário para desenvolver projetos e acompanhar os acontecimentos.
7. Para continuar depois, abra **Nova campanha**, escolha uma campanha salva e toque em **Continuar campanha**.

## Dados e limites da simulação

- Os indicadores externos mostram o ano de referência informado pela fonte; não são necessariamente dados do ano corrente.
- O Banco Mundial tem cobertura histórica comparável principalmente a partir de 1960. Ausência de dados é apresentada como indisponibilidade, não como zero.
- O FMI é usado como fonte complementar para alguns indicadores macroeconômicos.
- O motor de ordens é local e baseado em regras e palavras-chave. Não é uma IA generativa e não exige chave de API.
- Custos, orçamento, projetos, estabilidade, diplomacia, forças armadas e efeitos de crises são valores de simulação, não previsões ou registros oficiais.
- A lista de crises representa marcos históricos selecionados; os efeitos aplicados são abstrações de jogo e não reproduzem impactos específicos de cada país.
- As campanhas ficam no armazenamento local do navegador. Limpar os dados do site ou trocar de navegador/dispositivo pode apagar ou tornar inacessíveis os salvamentos.

## Desenvolvimento e validação

O arquivo principal é `index.html`. A validação automatizada verifica sintaxe JavaScript, IDs, controles, persistência, crises, fontes de dados e responsividade:

```bash
node scripts/check-game.cjs
```

A validação está configurada em GitHub Actions para cada atualização da branch principal.
