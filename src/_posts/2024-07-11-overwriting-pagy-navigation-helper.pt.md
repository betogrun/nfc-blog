---
layout: post
title: "Sobrescrevendo o helper de navegação do Pagy"
description: "Descubra como integrar sem complicação o componente de paginação do DaisyUI na sua aplicação Rails, customizando o helper de navegação do Pagy."
tags: [rails, pagy, tailwindcss, daisyui]
---

### Introdução
O [Pagy](https://github.com/ddnexus/pagy){:target="_blank"} é uma gem de paginação pra frameworks Rack, como Ruby on Rails, Sinatra, Hanami etc. Ela é mais rápida que outras gems de paginação e muito flexível.

Pra estilização, a documentação do Pagy sugere usar CSS, o que também serve pro TailwindCSS. Isso funciona bem na maioria dos casos, mas, se você usa uma biblioteca de componentes do TailwindCSS como o [DaisyUI](https://daisyui.com/){:target="_blank"}, talvez queira usar o template de paginação que o DaisyUI oferece.

Este post apresenta uma solução alternativa: vamos ver como customizar o template de paginação sobrescrevendo o helper de navegação do Pagy.

### Exemplo

Vamos considerar uma aplicação Rails simples, com uma lista de itens que queremos paginar. Vamos usar a gem Pagy pra paginação e o DaisyUI pra estilização.

Considerando que a gem Pagy já está instalada na aplicação, podemos paginar os itens no controller assim:

```ruby
class ItemsController < ApplicationController
  include Pagy::Backend

  def index
    @pagy, @items = pagy(Item.all, items: 10)
  end
end
```

Não esqueça de incluir o módulo do Pagy no application helper:

```ruby
module ApplicationHelper
  include Pagy::Frontend
end
```

Agora, no arquivo da view, podemos usar o helper `pagy_nav` pra renderizar o componente de paginação:

```html
<%= pagy_nav(@pagy) if @pagy.pages > 1 %>
```

### Componente de paginação do DaisyUI

Na [documentação do DaisyUI](https://daisyui.com/components/pagination){:target="_blank"}, o componente de paginação é este:

![Componente de paginação do DaisyUI](/images/post_2024_7_11/daisyui-pagination-sample.png){: .zooming}


```html
<div class="join">
  <button class="join-item btn">1</button>
  <button class="join-item btn">2</button>
  <button class="join-item btn btn-disabled">...</button>
  <button class="join-item btn">99</button>
  <button class="join-item btn">100</button>
</div>
```

Vamos usar esse componente de paginação na nossa aplicação Rails pra sobrescrever o helper de navegação do Pagy.

### O objeto pagy

O objeto Pagy oferece métodos pra obter a página atual e a série de páginas. Podemos usar esses métodos pra montar o nosso componente de paginação customizado.


```ruby
#current page
pagy.page #=> 1

#series of pages
pagy.series #=> [1, 2, :gap, 99, 100]

#previous page
pagy.prev #=> 1

#next page
pagy.next #=> 2

#url for the page
pagy_url_for(pagy, 3) #=> "/items?page=3"
```

### Sobrescrevendo o helper de navegação do Pagy

A documentação do Pagy traz um [exemplo](https://web.archive.org/web/20240724094617/https://ddnexus.github.io/pagy/docs/how-to/#using-your-pagination-templates){:target="_blank"} estático do componente de paginação que segue o [padrão ARIA](https://www.w3.org/WAI/standards-guidelines/aria/){:target="_blank"}.

Vamos usar esse exemplo como referência pra montar o nosso helper de paginação customizado.

Pra sobrescrever o helper de navegação do Pagy, precisamos criar um novo método helper no módulo `ApplicationHelper`. Esse método vai renderizar o componente de paginação usando o template do DaisyUI.

```ruby
module ApplicationHelper
  include Pagy::Frontend

  def pagy_nav(pagy)
    html = %(<div class="join" aria-label="Pages">)

    if pagy.prev
      html << %(<a href="#{pagy_url_for(pagy, pagy.prev)}" class="join-item btn" aria-label="Previous">«</a>)
    else
      html << %(<button class="join-item btn" aria-disabled="true" aria-label="Previous">«</button>)
    end

    pagy.series.each do |item|
      if item.is_a? Integer
        html << %(<a href="#{pagy_url_for(pagy, item)}" class="join-item btn">#{item}</a>)
      elsif item.is_a? String
        html << %(<button class="join-item btn btn-active" aria-disabled="true" aria-current="page">#{item}</button>)
      elsif item == :gap
        html << %(<button class="join-item btn btn-disabled" aria-disabled="true">...</button>)
      end
    end

    if pagy.next
      html << %(<a href="#{pagy_url_for(pagy, pagy.next)}" class="join-item btn" aria-label="Next">»</a>)
    else
      html << %(<button class="join-item btn" aria-disabled="true" aria-label="Next">»</button>)
    end

    html << %(</div>)

    html.html_safe
  end
end
```

Não é preciso mudar nada no controller nem no arquivo da view. O componente de paginação vai ser renderizado com o template do DaisyUI, e o resultado deve ficar assim:

![Componente de paginação do DaisyUI](/images/post_2024_7_11/custom-daisyui-pagination-sample.png){: .zooming}

### Conclusão

Neste post, vimos como sobrescrever o helper de navegação do Pagy pra usar um componente de paginação customizado. Usamos o componente de paginação do DaisyUI como exemplo, mas você pode usar qualquer outro componente de paginação adaptando o método helper. Com essa abordagem, você customiza o componente de paginação de acordo com as suas necessidades.

#### Referências
- [Pagy](https://ddnexus.github.io/pagy/){:target="_blank"}
- [DaisyUI](https://daisyui.com/){:target="_blank"}
