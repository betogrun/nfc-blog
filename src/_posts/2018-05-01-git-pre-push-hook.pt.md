---
layout: post
title: "Rodando o RuboCop antes do push"
description: "Configurando o hook pre-push pra rodar o RuboCop antes do push"
tags: [git, rubocop]
---

Cansou de criar commits como "Fix rubocop violations" depois de fazer o push do código?<br>
Que tal rodar o RuboCop antes de cada `git push`?

### Configure o hook pre-push
Crie o arquivo abaixo e salve com o nome `pre-push` no diretório de hooks do seu projeto:<br> `your-project/.git/hooks/`
```console?prompt=$
#!/bin/sh

rubocop
```

Depois, torne o arquivo executável:
```console?prompt=$
$ chmod +x pre-push
```

A partir de agora, o RuboCop vai rodar antes de cada `git push`.

### Testando o hook
Antes de continuar, confira se o RuboCop está instalado.<br>
O push é cancelado assim que uma violação é detectada, como no exemplo abaixo:

```console?prompt=$
$ git push origin test-branch
Inspecting 41 files
.....C...................................

Offenses:

app/models/user.rb:9:3: C: Layout/LeadingCommentSpace: Missing space after #.
  #another
  ^^^^^^^^
app/models/user.rb:10:1: C: Layout/TrailingWhitespace: Trailing whitespace detected.

41 files inspected, 2 offenses detected
error: failed to push some refs to 'git@github.com:hacker-sessions/remember-the-bills.git'
```

Depois de corrigir as violações, você consegue fazer o push do código sem problemas.

```console?prompt=$
$ git push origin test-branch
Inspecting 41 files
.........................................

41 files inspected, no offenses detected
Counting objects: 11, done.
Delta compression using up to 4 threads.
Compressing objects: 100% (11/11), done.
Writing objects: 100% (11/11), 956 bytes | 0 bytes/s, done.
Total 11 (delta 8), reused 0 (delta 0)
remote: Resolving deltas: 100% (8/8), completed with 4 local objects.
To git@github.com:hacker-sessions/remember-the-bills.git
 * [new branch]      test-branch -> test-branch
```

###### Fontes
 - <https://git-scm.com/book/uz/v2/Customizing-Git-Git-Hooks>
 - <https://youtu.be/BZbW8FAvf00?t=23m34s>
 - <https://web.archive.org/web/20180514190539/https://gmodarelli.com/2015/01/code_reviews_rubocop_pre_commit/>
