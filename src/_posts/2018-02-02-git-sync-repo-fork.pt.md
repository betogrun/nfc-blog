---
layout: post
title: "Sincronizando um fork"
description: "Atualizando um repositório local com as mudanças do upstream"
tags: [git, github]
toc: false
---

Atenção: confira se você tem um remote configurado apontando pro repositório upstream.

#### 1. Faça o fetch das branches e dos commits do upstream
```console?prompt=$
$ git fetch upstream 

remote: Counting objects: 6, done.
remote: Compressing objects: 100% (5/5), done.
remote: Total 6 (delta 1), reused 0 (delta 0), pack-reused 1
Unpacking objects: 100% (6/6), done.
From github.com:hacker-sessions/mySelfie
   7e5e502..588a4df  master     -> upstream/master

```

#### 2. Faça o checkout da branch local do seu fork
```console?prompt=$
$ git checkout master

Switched to branch 'master'
```

#### 3. Faça o merge das mudanças de `upstream/master` na master local
```console?prompt=$
$ git merge upstream/master

Updating 7c208d3..588a4df
Fast-forward
 Dockerfile                             | 37 +++++++++++++
 Procfile.dev                           |  2 +-
 README.md                              | 13 ++++-
 app/javascript/packs/tag/Tag.vue       | 38 +++++++++++++
 app/javascript/packs/tag/hello.js      | 19 +++++++
 app/views/layouts/application.html.erb |  1 -
 app/views/pages/index.html.erb         |  3 ++
 config/database.yml                    |  2 +
 docker-compose.yml                     | 21 ++++++++
 package.json                           |  1 +
 yarn.lock                              | 98 ++++++++++++++++++++++++++++++++--
 11 files changed, 228 insertions(+), 7 deletions(-)
 create mode 100644 Dockerfile
 create mode 100644 app/javascript/packs/tag/Tag.vue
 create mode 100644 app/javascript/packs/tag/hello.js
 create mode 100644 docker-compose.yml

```

Obs.: ainda é preciso fazer o push dessas mudanças pro seu fork no GitHub.

###### Fonte
 - <https://help.github.com/articles/syncing-a-fork/>
