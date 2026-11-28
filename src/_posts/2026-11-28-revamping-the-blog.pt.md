---
layout: post
title: "Revitalizando o blog"
description: ""
tags: []
published: false
---

<!--
ESQUELETO. Cada seção tem:
- "Do rascunho": as suas frases, copiadas sem mudança, que vão pra essa seção;
- "Das sessões": fatos das conversas com o Claude Code que podem entrar (tudo opcional);
- "Imagem": a candidata da seção, se houver.
O rascunho original está no commit 2ec002d (git show 2ec002d:src/_posts/2026-11-28-atualizacao-do-blog.md).
Título, descrição e tags são provisórios.
-->

**[Abertura: sem título de seção]**

Do rascunho:

> Já havia um bom tempo que queria ter atualizado esse blog, mas nunca tive tempo

> Nesse post vou falar sobre essa atualização e como escolhi as novas tecnologias com a ajuda da IA.

Das sessões:

- Agora com o nome da ferramenta: Claude Code.
- Os dois objetivos do seu topo viram a promessa do post: por que o blog foi atualizado e por que não foi feito do zero.

## O blog parado

Do rascunho:

> até antes da atualizção ele era basicamente um site jekyll hospedado no github pages, usando o tema Chalk.
> Sempre gostei desse minimalismo e simplicidade desse tema por isso na atualização eu mantive o mesmo look and fell.

Das sessões:

- O último post era de setembro de 2024.
- O build nem instalava mais: Ruby 2.4.3 (fim de vida em 2020), e o Bundler do lockfile quebrava no Ruby atual. Pra publicar um post, antes era preciso consertar a base.
- Por que parou: o GitHub Pages nativo ainda roda Jekyll 3.10, então o caminho mais fácil era justamente o caminho velho.
- Bugs no ar que ninguém tinha percebido: `/feed.xml` dava 404 desde sempre; o sitemap listava cerca de 150 páginas de documentação do npm (`node_modules`), que o Google indexava como conteúdo do blog; a `description` do site era literalmente `"description"`; o Google Analytics estava morto desde 2023.
- jQuery e mais três scripts pra coisas que o navegador já faz sozinho; três CI configurados e nenhum funcionando.

Imagem: o `bundle install` quebrando; o sitemap antigo com as páginas do `node_modules`.

## Por que Ruby

Do rascunho:

> Primeiro eu sempre gostei de ruby, é minha linguagem de programação favorita, mesmo em tempos de IA onde basicamente não escrevemos mais, ruby continua muito relavante pra mim por sua facilidade de leitura e expressão. Acredito que também tenha um certo valor sentimental também.

Das sessões:

- A primeira recomendação do Claude Code foi manter o Jekyll: atualizar pra 4.4 e seguir. Foi o seu lado sentimental que mudou a conversa.
- A distinção que saiu daí: no Jekyll quase não se escreve Ruby (templates em Liquid, config em YAML). Se a ideia é "meu blog roda em Ruby", o Jekyll resolve; se é "quero mexer no blog escrevendo Ruby", o Bridgetown entrega muito mais (ERB, componentes Ruby, config em Ruby).

## Do zero ou pronto?

Do rascunho:

> Dado que eu queria manter o ruby a decisão inicial ficou entre fazer um blog do zero, talvez usando ruby puro, talvez usando ruby on rails (o meu levaria mais de 15 minutos para fazer), mas seria feito do zero já que como engenheiro seria muito interessante ter uma aplicação para real para praticar e também porque sempre gostei de pet projects. Parecia o cenário ideal não? Ao mesmo tempo que eu teria uma plataforma para blogar eu também teria um projeto para brincar e fazer experimentos. Porém esse não era meu objetivo inicial. O que eu realmente queria era uma plataforma que permitisse voltar a blogar o quanto antes e fora que já tenho outros projetos pessoais no momento e sobra pouco tempo para dedicar em outros projetos, mesmo com ajuda da IA ainda precisamos tomar várias decisões e no caso de um blog do zero, escrever tudo o que já existe em outras plataformas.

> Com isso em mente e a decisão que seria em ruby, pedi para a IA avaliar o que teriamos a nossa disposição para revitalizar o blog. Entre as opções estavam a versão mais nova do próprio jekyll e o bridgetown, um fork recente do jekyll que já conta com diveros plugin e uma comunidade ativa. Availei outras opções mas o bridgetown foi o escolhido.

Das sessões:

- Tabela com as opções avaliadas: Jekyll 4.4 (último release em jan/2025, modo manutenção), Bridgetown 2.x (fork do Jekyll de 2020, releases regulares), Nanoc (ativo, mas "monte você mesmo"), Middleman (vivo, sem tração), Rails com export estático (exagero pra 13 posts), feito em casa.
- Você: "sou engenheiro, senão eu iria pro Substack". O Claude Code chegou a dizer que a opção caseira era a mais coerente pra um engenheiro (de 400 a 700 linhas de Ruby, com todas as peças vivas: kramdown, rouge, sass), mas alertou: o risco é o blog virar o projeto e os posts pararem de sair.
- A sua decisão: "eu sempre posso pular para a opção home made quando for conveniente".
- Ajuste no "diversos plugins e comunidade ativa": o projeto é ativo, mas a comunidade é pequena e quase todo o trabalho vem de três pessoas. O que pesou foi o pior cenário: os posts são Markdown e vão pra qualquer gerador.

## Paridade antes de novidade

Do rascunho: nada ainda; seção nova.

Das sessões:

- A regra: o site novo só iria ao ar quando estivesse visualmente idêntico ao antigo e com todas as URLs respondendo.
- As 38 URLs antigas viraram um teste, porque estão indexadas e linkadas em outros lugares.
- O trabalho em fases, uma issue por vez (#83 a #99), com o site trocado em 21/11/2026.
- As novidades (nome, visual, versão em português) vieram só depois: gancho pro próximo post.

Imagem: o site antigo e o novo lado a lado, idênticos.

## Do GitHub Pages pro Cloudflare

Do rascunho:

> Outra decisão foi sair do github pages para o claudflare worker que também é gratuíto mas conta com uma feature de preview que é muito útil para blogs, pois como o mesmo link consigo ver o preview tanto no desktop quando no mobile.

Das sessões:

- Workers em vez de Pages: as novidades do Cloudflare saem no Workers; o build roda no GitHub Actions, no mesmo ambiente do `bin/ci`, e o deploy só acontece com ele verde.
- Cada PR ganha um preview com a URL comentada no próprio PR.
- O seu palpite: "não tenho certeza se o wrangler ainda vai estar ativo". Estava certo: o Cloudflare tinha anunciado o `cf` como sucessor dois meses antes, e o blog já nasceu no `cf`.
- O Email Obfuscation do Cloudflare reescrevia o `git@github.com` dentro dos blocos de código dos posts.

Imagem: o comentário do preview no PR, com o post aberto no desktop e no celular.

## O que fica

Do rascunho:

> E a lição foi que mesmo em tempos de IA, não vale a pena manter tudo sozinho ou mesmo desconsiderar outras bibliotecas ou frameworks existentes.
> Claro um dia isso pode mudar, e eu realmente faça minha própria plataforma de blogs.

Das sessões:

- A tese: com IA, escrever código ficou barato; manter e decidir continua custando.
- A porta aberta pro caseiro, que você mesmo deixou na conversa.
