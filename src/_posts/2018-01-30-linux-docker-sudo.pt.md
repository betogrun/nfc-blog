---
layout: post
title: "Rodando comandos do docker sem sudo"
description: "Passos pra rodar comandos do docker sem sudo no Linux"
tags: [docker, linux]
toc: false
---

#### 1. Crie um grupo docker, se ele ainda não existir
```bash
$ sudo groupadd docker
```

#### 2. Adicione o usuário atual ao grupo docker
```bash
$ sudo usermod -aG docker $USER
```

#### 3. Reinicie o daemon do docker
```bash
$ sudo service docker restart #Ubuntu
```

#### 4. Opcionalmente, confira se você consegue rodar o docker sem sudo
```bash
$ docker run hello-world
```

###### Fonte
 - <https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user>
