---
layout: post
title: "Criando um repositório no GitHub pela linha de comando"
description: "Como inicializar um repositório no GitHub usando a API do GitHub"
updated: 2017-06-03
tags: [git, github]
---

Sempre que crio um projeto novo pelo terminal, preciso sair dele, ir até o site do GitHub pra criar o repositório e voltar pro terminal pra fazer o push das mudanças.<br>
Existem algumas formas de criar o repositório pela linha de comando.

# 1. Via cURL
<br>
Com a API do GitHub e o cURL, criar um novo repositório é muito fácil:
```bash
$ cURL -u 'YOUR_USER_NAME' https://api.github.com/user/repos -d '{"name":"YOUR_REPOSITORY_NAME"}'
```

A resposta traz a URL do git, que usamos pra adicionar um remote e fazer o push das mudanças:
```bash
$ git remote add origin git@github.com:YOUR_USER_NAME/YOUR_REPOSITORY_NAME.git
$ git push origin master
```

Por padrão, o repositório criado é público. Pra criar um privado, use:
```bash
$ cURL -u 'YOUR_USER_NAME' https://api.github.com/user/repos -d '{"name":"YOUR_REPOSITORY_NAME", "description":"This is a private repo" "private":"true", }'
```

# 2. Adicionando um alias ao git
<br>
Digitar os mesmos comandos toda vez é trabalhoso, e um alias do git deixa essa tarefa bem mais simples:
```bash
$ git config --global alias.gh-create-repo '!sh -c "cURL -u \"YOUR_USER_NAME\" https://api.github.com/user/repos -d \"{\\\"name\\\":\\\"$1\\\"}\"" -'
```


Você pode gerar um [personal access token](https://github.com/settings/tokens/new) e adicionar o token ao comando acima; senão, o cURL vai pedir a sua senha.
```bash
$ git config --global alias.gh-create-repo '!sh -c "cURL -u \"YOUR_USER_NAME:YOUR_TOKEN\" https://api.github.com/user/repos -d \"{\\\"name\\\":\\\"$1\\\"}\"" -'
```

A partir de agora, é só usar o alias criado acima:
```bash
$ git init
$ git gh-create-repo my_new_repo
$ git remote add origin git@github.com:YOUR_USER_NAME/YOUR_REPOSITORY_NAME.git
$ git push origin master
```

Também dá pra melhorar o comando, fazendo com que ele adicione um novo remote automaticamente[^silent]:
```bash
$ git config --global alias.gh-create-repo '!sh -c "cURL -u \"YOUR_USER_NAME:YOUR_TOKEN\" https://api.github.com/user/repos -d \"{\\\"name\\\":\\\"$1\\\"}\" && git remote add origin git@github.com:YOUR_USER_NAME/$1.git" -'
```

Com essa opção, basta criar o repositório e fazer o push das mudanças:
```bash
$ git init
$ git gh-create-repo my_new_repo
$ git push origin master
```

[^silent]: Pra uma saída silenciosa, você pode usar: `cURL -s -o /dev/null`

# 3. Usando uma gem Ruby
<br>
Existem algumas gems que facilitam não só a criação de repositórios, mas também todas as operações que a API do GitHub oferece.
- [github-gem](https://github.com/defunkt/github-gem)
- [github-cli](https://github.com/piotrmurach/github_cli)


###### Fontes
 - <https://robinwinslow.uk/2013/06/07/create-github-repositories-from-the-command-line/>
 - <https://stackoverflow.com/questions/2423777/is-it-possible-to-create-a-remote-repo-on-github-from-the-cli-without-opening-br/10325316#10325316>
