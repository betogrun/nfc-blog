---
layout: post
title: "Revitalizando o blog"
description: ""
tags: []
published: false
---

Já havia um bom tempo que eu queria atualizar este blog, mas nunca tinha tempo. Ele era um site Jekyll hospedado no GitHub Pages, com o tema Chalk, e estava parado desde 2024. Sempre gostei do minimalismo e da simplicidade desse tema, então a ideia nunca foi mudar tudo. O que eu queria mesmo era voltar a escrever.

Neste post eu não quero falar só das tecnologias que escolhi, e sim de como cheguei nelas. A conversa que tive com o Claude Code no caminho me fez repensar as minhas prioridades, e acho que isso vale pra além de um blog.

Ruby sempre foi a minha linguagem favorita. Mesmo hoje, quando a IA escreve boa parte do código, ela continua muito relevante pra mim pela facilidade de leitura e de expressão. E acredito que também tenha um certo valor sentimental. Então, quando decidi atualizar o blog, a única certeza era essa: seria em Ruby.

A partir daí a tentação apareceu rápido. Por que não fazer um blog do zero? Talvez em Ruby puro, talvez em Rails (o meu levaria mais de 15 minutos pra fazer). Como engenheiro, ter uma aplicação real pra praticar é muito interessante, e eu sempre gostei de pet projects. Ao mesmo tempo que eu teria uma plataforma pra escrever, teria um projeto pra brincar e fazer experimentos. E com IA, construir do zero nunca foi tão barato. Parecia o cenário ideal, não?

## A conversa

Levei a dúvida pro Claude Code, e o que aconteceu foi curioso: a cada coisa que eu contava, a recomendação mudava. Quando a pergunta era só se o Jekyll ainda valia a pena, a sugestão foi atualizar e seguir com ele. Quando contei que gostava de Ruby e queria mexer no blog escrevendo Ruby, a sugestão virou o Bridgetown, um gerador que nasceu como fork do Jekyll e deixa escrever templates, componentes e configuração em Ruby. Quando disse que, como engenheiro, queria o blog como algo mais que um lugar pra escrever, ele concordou que fazer do zero era a opção mais coerente.

As opções eram as mesmas desde o começo. O que mudava era o quanto eu deixava claro o que eu queria.

No meio disso vieram as perguntas que me fizeram parar. Eu queria um lugar pra escrever ou um playground? O que significava, pra mim, ser "mais que um lugar pra escrever"? E veio também um alerta, que no meu caso fazia todo sentido: o risco de fazer do zero era o blog virar o projeto e os posts pararem de sair. Olhando pro histórico, o último post era de 2024.

## O que eu queria de verdade

Foi aí que eu percebi que construir o blog do zero não era o meu objetivo. O que eu realmente queria era voltar a escrever o quanto antes. Já tenho outros projetos pessoais e sobra pouco tempo, e mesmo com a ajuda da IA a gente ainda precisa tomar várias decisões. No caso de um blog do zero, seria escrever tudo o que já existe em outras plataformas: feed, sitemap, paginação, tags, as informações que aparecem quando alguém compartilha um link.

Isso não quer dizer que a vontade de ter um projeto pra brincar era falsa. As duas coisas eram verdade, e a decisão foi a ordem entre elas: escrever agora, e o projeto caseiro fica pra quando fizer sentido.

Com as necessidades claras, as escolhas quase se fizeram sozinhas. Fiquei com o Bridgetown, porque ele me deixa mexer no blog em Ruby sem precisar manter tudo sozinho. Mantive o visual do Chalk, porque eu gostava dele, e a regra foi só trocar o site quando o novo estivesse igual ao antigo, com todos os links funcionando. E saí do GitHub Pages pro Cloudflare Workers, que também é gratuito e tem um recurso de preview muito útil pra blogs: cada mudança ganha um link, e com o mesmo link eu vejo o post tanto no desktop quanto no celular antes de publicar.

Só depois que a base estava de pé é que vieram as novidades: um nome novo, um visual com cara de livro, uma versão em português. Mas isso fica pra outro post.

## Pra além do blog

A lição que fica é que, mesmo em tempos de IA, não vale a pena manter tudo sozinho, nem desconsiderar bibliotecas e frameworks que já existem. Mas acho que tem uma coisa por baixo disso. Com IA, construir ficou barato, e quando construir fica barato a tentação é construir tudo. O que continua caro é saber exatamente do que a gente precisa. A IA responde o que a gente pergunta, e a qualidade da escolha depende de quão bem a necessidade está definida.

E isso não vale só pra um blog. No dia a dia é a mesma coisa: antes de escolher uma tecnologia, vale parar, definir o que se precisa de verdade e deixar isso guiar a escolha. Parece óbvio, mas no meu caso foi preciso uma conversa com uma IA pra eu enxergar.

Claro, um dia isso pode mudar, e eu realmente faça a minha própria plataforma de blogs. A porta continua aberta. Por enquanto, o que importa é que voltei a escrever, e este post é a prova.
