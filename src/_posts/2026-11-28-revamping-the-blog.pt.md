---
layout: post
title: "Por que eu não fiz o meu blog do zero"
description: "Sobre a tentação de construir tudo do zero com IA, e por que frameworks e bibliotecas continuam importantes."
tags: [ai, ruby, bridgetown]
toc: false
published: false
---

Já havia um bom tempo que eu queria atualizar o [meu blog](https://blog.albertorocha.me){:target="_blank"}, mas nunca tinha tempo. Ele era um site [Jekyll](https://jekyllrb.com){:target="_blank"} hospedado no [GitHub Pages](https://pages.github.com){:target="_blank"}, com o tema [Chalk](https://github.com/nielsenramon/chalk){:target="_blank"}, e estava parado desde 2024. Nesse meio tempo eu não parei de escrever: comecei a publicar no [Substack](https://albertogr.substack.com){:target="_blank"}, primeiro alguns ensaios sobre IA, depois uma série sobre Ruby que ainda não terminei. Pra só escrever, o Substack já bastava. Então por que voltar a mexer num blog?

Neste texto eu não quero falar só das tecnologias que escolhi, e sim de como cheguei nelas. A conversa que tive com a IA no caminho me fez repensar as minhas prioridades, e acho que isso vale pra além de um blog.

[Ruby](https://www.ruby-lang.org/pt/){:target="_blank"} sempre foi a minha linguagem favorita. Mesmo hoje, quando a IA escreve boa parte do código, ela continua muito relevante pra mim pela facilidade de leitura e de expressão. E acredito que também tenha um certo valor sentimental. Então, quando decidi atualizar o blog, a única certeza era essa: seria em Ruby.

A partir daí a tentação apareceu rápido. Por que não fazer um blog do zero? Talvez em Ruby puro, talvez em [Rails](https://rubyonrails.org){:target="_blank"} (o meu levaria mais de [15 minutos](https://rubyonrails.org/2005/7/8/new-rails-movie-with-sound-and-sugar){:target="_blank"} pra fazer). Como engenheiro, ter uma aplicação real pra praticar é muito interessante, e eu sempre gostei de pet projects. Ao mesmo tempo que eu teria uma plataforma pra escrever, teria um projeto pra brincar e fazer experimentos. E com IA, construir do zero nunca foi tão barato. Parecia o cenário ideal, não?

## A conversa

Levei a dúvida pra IA, e o que aconteceu foi curioso: a cada coisa que eu contava, a recomendação mudava. Quando a pergunta era só se o Jekyll ainda valia a pena, a sugestão foi atualizar e seguir com ele. Quando contei que gostava de Ruby e queria programar o blog em Ruby, a sugestão virou o [Bridgetown](https://www.bridgetownrb.com){:target="_blank"}, um gerador que nasceu como fork do Jekyll e deixa escrever templates, componentes e configuração em Ruby. Quando eu mesmo puxei a conversa pra fazer do zero, porque como engenheiro queria o blog como algo mais que um lugar pra escrever, ela concordou que era a opção mais coerente.

Repare que nenhuma opção nova apareceu nesse meio tempo. Quem estava mudando era eu, conforme explicava melhor o que queria.

No meio disso vieram as perguntas que me fizeram parar. Eu queria um lugar pra escrever ou um playground? O que significava, pra mim, ser "mais que um lugar pra escrever"? E veio também um alerta: o risco de fazer do zero era o blog virar o projeto e os posts pararem de sair. Concordei na hora.

## O que eu queria de verdade

Construir o blog do zero não era o meu objetivo. O que eu queria era voltar a ter um lugar só meu, e o quanto antes. Um endereço que é meu, onde os textos técnicos de anos atrás e os do Substack ficam juntos, com o código à mão pra mexer quando der vontade.

E ser meu não quer dizer ser feito por mim. O tempo que eu tenho pro blog é curto, e prefiro usar esse tempo pra escrever, não pra manter um gerador de sites. Mesmo com a ajuda da IA, ainda precisamos tomar várias decisões. No caso de um blog do zero, seria escrever tudo o que já existe em outras plataformas: feed, sitemap, paginação, tags, as informações que aparecem quando alguém compartilha um link. O que faz o blog ser meu é o domínio, os textos e poder mudar o que eu quiser.

Isso também não quer dizer largar o Substack. É lá que estão os leitores e a newsletter, e os mesmos textos vão estar nos dois lugares, mas a casa é o blog. Existe até um nome pra isso na comunidade IndieWeb: [POSSE](https://indieweb.org/POSSE){:target="_blank"}, de *Publish on your Own Site, Syndicate Elsewhere*, ou seja, publicar no seu próprio site e distribuir pros outros lugares a partir dele.

A vontade de ter um projeto pra brincar também não era falsa. As duas coisas eram verdade, e a decisão foi a ordem entre elas: primeiro o lugar, e o projeto caseiro fica pra quando fizer sentido.

Com as necessidades claras, as escolhas quase se fizeram sozinhas. Fiquei com o Bridgetown, porque com ele o código do blog é Ruby e eu não preciso manter tudo sozinho, e os posts continuam sendo arquivos Markdown que vão pra qualquer lugar se um dia eu quiser trocar. Mantive o visual do Chalk, porque eu gostava dele, e a regra foi só trocar o site quando o novo estivesse igual ao antigo, com todos os links de anos atrás funcionando. E saí do GitHub Pages pro [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/){:target="_blank"}, que também é gratuito e tem um recurso de preview muito útil pra blogs: cada mudança ganha um link, e com o mesmo link eu vejo o post tanto no desktop quanto no celular antes de publicar.

Só depois que a base estava de pé é que vieram as novidades: um nome novo, um visual com cara de livro, uma versão em português. Mas isso fica pra outro texto.

## Pra além do blog

Nada disso é novidade, e é algo em que eu acredito muito. Gosto da imagem de subir nos ombros de gigantes: frameworks e bibliotecas são isso pra mim, anos de decisões, correções e casos estranhos que muita gente já resolveu. Com IA, tem quem diga que dá pra gerar tudo e dispensar frameworks e bibliotecas. Eu continuo achando que eles são necessários. O que mudou é que construir do zero ficou muito mais fácil, e isso é uma tentação. Fica fácil sair construindo antes de saber direito do que precisamos. A IA responde o que perguntamos, e a qualidade da escolha depende de quão bem a necessidade está definida.

E isso não vale só pra projeto pessoal. Times inteiros podem cair na mesma armadilha: com IA, começar algo novo parece rápido, e a conta da manutenção só chega depois. Antes de escolher uma tecnologia, vale parar, definir o que se precisa de verdade e deixar isso guiar a escolha.

Quanto ao blog, um dia essa decisão pode mudar e talvez eu faça a minha própria plataforma. Essa possibilidade sempre vai existir.
