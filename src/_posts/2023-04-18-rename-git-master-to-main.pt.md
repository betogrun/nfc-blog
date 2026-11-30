---
layout: post
title: "Renomeando a branch padrão do Git pra main"
description: "Como mudar a branch padrão do Git de master pra main"
tags: [git, github]
---

### Introdução
Várias empresas, entre elas Microsoft, GitHub e GitLab, decidiram renomear a branch "master" do Git pra "main". A mudança foi uma resposta a um movimento que busca eliminar linguagem nociva e excludente e promover inclusão e respeito na área de tecnologia.

Este post traz um guia simples pra renomear a branch nos seus próprios repositórios Git.

### Como renomear a branch master pra main no Git

Primeiro, precisamos renomear a branch master pra main com o comando abaixo:

```console?prompt=$
 git branch --move master main
```

Depois, precisamos fazer o push da branch main pro repositório remoto:

```console?prompt=$
git push -u origin main
```

Agora é preciso avisar o GitHub de que "main" é a nova branch padrão deste repositório.

Acesse o seu repositório e vá até a página "Settings".
Na seção "Default Branch", clique no botão "Switch".

![Branch padrão](/images/documentation/post_18_4_23_1.png){: .zooming}
Selecione a branch 'main' no menu suspenso e clique em "Update".

![Branch padrão](/images/documentation/post_18_4_23_2.png){: .zooming}
Uma mensagem de aviso vai aparecer. Clique em "I understand, update this branch" pra confirmar.

![Branch padrão](/images/documentation/post_18_4_23_3.png){: .zooming}

### Como mudar a branch padrão em projetos novos

A partir da versão 2.28 do Git, você pode definir o nome da branch padrão pra projetos novos. Pra ter uma versão compatível, confira se o seu Git está pelo menos na versão 2.28.

Depois de confirmar a versão do Git, use o comando abaixo pra definir 'main' como a branch padrão de todos os novos repositórios Git:

```console?prompt=$
git config --global init.defaultBranch main
```

### Resumo

Em resumo, a decisão de renomear a branch "master" pra "main" é um passo em direção a uma cultura de tecnologia mais equitativa e respeitosa. Seguindo o guia simples deste post, podemos contribuir pra tornar a área de tecnologia um lugar mais acolhedor pra todo mundo.

#### Referências

- <https://github.com/github/renaming>
- <https://github.blog/2020-07-27-highlights-from-git-2-28/#introducing-init-defaultbranch>
- <https://dev.to/lukeocodes/change-git-s-default-branch-from-master-19le>
