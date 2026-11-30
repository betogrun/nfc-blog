---
layout: post
title: "asdf: No version set for command bundle"
description: "Como resolver o erro 'No version set for command bundle' do asdf"
tags: [ruby, rails, asdf]
---

O [asdf](https://github.com/asdf-vm/asdf) é um gerenciador de versões muito interessante, com suporte a várias linguagens de programação por meio de [plugins](https://github.com/asdf-vm/asdf-plugins).

Este post mostra um comportamento estranho que encontrei ao tentar usar uma versão antiga do Ruby numa aplicação Ruby on Rails.

# Instalação

Instalei o Ruby 2.4.3 e defini essa versão localmente sem problemas:

```console?prompt=$
$ asdf install ruby 2.4.3
$ asdf local ruby 2.4.3

$ ruby -v
ruby 2.4.3p205 (2017-12-14 revision 61247) [x86_64-linux]
```

# Erro

Tudo parecia certo até eu tentar instalar as gems pra essa versão:

```console?prompt=$
$ bundle install
asdf: No version set for command bundle
you might want to add one of the following in your .tool-versions file:
ruby 2.6.1
ruby 2.6.3
```

O arquivo `.tool-versions` também mostrava a versão esperada:

```console?prompt=$
$ cat .tool-versions
ruby 2.4.3
```

# Solução

Pesquisando, encontrei issues parecidas no GitHub, mas sugestões como rodar `asdf reshim ruby` e "reiniciar o terminal" não funcionaram.<br>
O problema, na verdade, era que a mensagem do asdf não era clara o suficiente, como apontado nesta [resposta](https://github.com/asdf-vm/asdf-ruby/issues/127#issuecomment-537952548).

Eu não conseguia rodar o `bundle install` porque não tinha o bundler instalado pra essa versão do Ruby.<br>
Instalar o bundler resolveu o problema:

```console?prompt=$
$ gem install bundler
```

###### Fontes
 - <https://github.com/asdf-vm/asdf-ruby/issues/127>
 - <https://github.com/asdf-vm/asdf/issues/557>
