---
layout: post
title: "Ativando o Protect Against Forgery no Minitest"
description: "Como ativar o Protect Against Forgery nos testes de Ruby on Rails com Minitest"
tags: [ruby, rails, minitest]
---


Por padrão, a proteção contra forgery fica desativada no ambiente de teste das aplicações Rails.

```console?prompt=$
config.action_controller.allow_forgery_protection = false
```

Se poucos casos de teste precisam da proteção ativada, em vez de mudar a opção padrão pra true, você pode ativar a proteção com um mock da instância de `ActionController::Base`.
Como não existe uma solução pronta pra fazer mock de qualquer instância de uma classe, as soluções apresentadas dependem de gems externas.


# Fazendo mock com o Mocha

Confira se o [Mocha](https://github.com/freerange/mocha) está instalado e adicione o código abaixo no começo do seu teste ou num bloco `before`:


```ruby
ActionController::Base
  .any_instance
  .expects(:protect_against_forgery?)
  .at_least_once
  .returns(true)
```

# Fazendo mock com a minitest-stub_any_instance


Instale a [gem minitest-stub_any_instance](https://github.com/codeodor/minitest-stub_any_instance) e coloque o seu teste dentro do bloco abaixo:


```ruby
ActionController::Base.stub_any_instance(:protect_against_forgery?, true) do
  # add your test here
end
```

###### Fonte
 - Este post é baseado na solução com RSpec pra esse problema, apresentada em <https://blog.tomoyukikashiro.me/post/test-csrf-in-feature-test-using-capybara>.
