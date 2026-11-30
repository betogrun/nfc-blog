---
layout: post
title: "Configuração do Docker pra Rails e Vue.js"
description: "Rodando uma aplicação Rails com Vue.js no docker"
tags: [docker, rails, vue]
---

Desde o Rails 5.1, é possível criar aplicações com frameworks JavaScript modernos, como Angular, React e Vue.js.

O exemplo abaixo mostra como criar o Dockerfile e o docker-compose.yml pra rodar uma aplicação Rails e Vue.js já existente num container.

# Dockerfile
```dockerfile
FROM ruby:2.4.1

# Set install path
ENV INSTALL_PATH /usr/src/app

# Install dependencies
RUN apt-get update && apt-get install -y build-essential libpq-dev

# Install node.js
RUN curl -sL https://deb.nodesource.com/setup_8.x | bash - && \
    apt-get install nodejs

# Install yarn
RUN apt-get update && apt-get install -y curl apt-transport-https wget && \
    curl -sS https://dl.yarnpkg.com/debian/pubkey.gpg | apt-key add - && \
    echo "deb https://dl.yarnpkg.com/debian/ stable main" | tee /etc/apt/sources.list.d/yarn.list && \
    apt-get update && apt-get install -y yarn

# Fix: 'Cannot find module 'node-sass'
RUN yarn add node-sass

# Create the main directory
RUN mkdir $INSTALL_PATH

# Set the main directory to INSTALL_PATH
WORKDIR $INSTALL_PATH

# Install gems
ADD Gemfile $INSTALL_PATH/Gemfile
ADD Gemfile.lock $INSTALL_PATH/Gemfile.lock
RUN bundle install

# Install foreman
RUN gem install foreman

# Copy the code to the container
COPY . .
```

# docker-compose.yml
```yaml
version: '2'

services:
  postgres:
    image: 'postgres:9.5'
    volumes:
      - 'postgres:/var/lib/postgresql/data'

  website:
    depends_on:
      - 'postgres'
    build: .
    command: foreman start -f Procfile.dev
    ports:
      - '5000:5000'
      - '8080:8080'
    volumes:
      - '.:/usr/src/app'

volumes:
  postgres:
```

Os comandos abaixo pressupõem que o docker esteja instalado:


```console?prompt=$
$ docker-compose build
$ docker-compose run --rm web bin/setup
$ docker-compose up
```

Acesse: `http://localhost:5000`

Aplicação usada neste exemplo: <https://github.com/hacker-sessions/mySelfie>

###### Fonte
 - <https://web.archive.org/web/20190824181257/https://tackeyy.com/blog/posts/run-rails-and-vuejs-on-docker-container>
