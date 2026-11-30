---
layout: post
title: "Trabalhando com o feature branch workflow"
description: "Como usar o feature branch workflow com um exemplo simples"
updated: 2017-04-04
tags: [git]
toc: false
---

Vamos considerar que o projeto já foi inicializado e está integrado a um repositório remoto. Os comandos a seguir mostram os passos necessários pra usar o feature branch workflow.

### Crie uma nova branch
```bash
$ git checkout -b new_feature
```

### Faça os commits
```bash
touch new_file.txt #Create or modify a file
$ git add new_file.txt
$ git commit -m "Add new file to the project"
```

### Faça o push da nova branch pro origin
```bash
$ git push origin new_feature
```

### Operações no GitHub
1. Acesse [https://github.com/your_repository/your_project/branches](https://github.com/your_repository/your_project/branches) e clique no botão "New Pull Request".
![Novo pull request](/images/post_1/branches_new_pr.png){: .zooming}

2. Crie um novo pull request.
![Criar pull request](/images/post_1/create_pr.png){: .zooming}


3. Faça o merge das mudanças na branch master.
![Merge do pull request](/images/post_1/merge_pr.png){: .zooming}

### Atualize a branch master local
```bash
$ git pull
```

Agora as mudanças feitas na branch `new_feature` estão disponíveis na master local.
