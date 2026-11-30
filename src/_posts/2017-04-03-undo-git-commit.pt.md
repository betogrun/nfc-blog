---
layout: post
title: "Como desfazer um commit"
description: "Passos pra desfazer o último commit"
tags: [git]
---

Às vezes percebemos que um arquivo problemático entrou num commit por engano; outras vezes, fizemos o commit dos arquivos certos na branch errada.
Nesses casos, podemos desfazer o commit facilmente, como no exemplo abaixo:

Modificamos um arquivo:

```console?prompt=$
$ echo "something wrong here" >> new_file.txt
```

Fazemos o commit da mudança:

```console?prompt=$
$ git commit -m "Something wrong!"
```

Depois de perceber o erro, use o comando a seguir:

```console?prompt=$
$ git reset HEAD~
Unstaged changes after reset:
M	new_file.txt
```

As mudanças saem da staging area:

```console?prompt=$
$ git status
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working directory)

	modified:   new_file.txt

no changes added to commit (use "git add" and/or "git commit -a")
```
