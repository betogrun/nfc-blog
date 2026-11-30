---
layout: post
title: "Testando com RSpec e fragmentos do Nokogiri"
description: "Testando um scraper com RSpec e fragmentos do Nokogiri"
tags: [ruby, rspec, scraper, nokogiri]
---
Uma abordagem muito usada pra testar web scrapers é a gem [VCR](https://github.com/vcr/vcr), que grava as requisições feitas ao site alvo; as respostas gravadas servem então pra testar os parsers.

Enquanto construía o scraper [esaj](https://github.com/betogrun/esaj), precisei testar uma classe que depende do Nokogiri, mas não consegui usar essa abordagem, já que a classe testada era inicializada com um elemento `Nokogiri::XML::Element`:

```ruby
class ResultItem
  attr_reader :element

  def initialize(element)
    @element = element.children[1]
  end

  def attributes
    {
      code: code,
      date: date
    }
  end

  private

  def code
    element.at_css('a').text.strip
  end

  def date
    Date.parse(receipt_data.first[-10..-1])
  end

  def receipt_data
    element.children[children_count-2].text.split(' - ').map(&:strip)
  end

  def children_count
    element.children.count
  end
end
```

Nesse cenário, nenhuma requisição seria feita.

### Nokogiri::HTML::fragment

A solução escolhida foi usar o método "Nokogiri::HTML::fragment" pra instanciar o elemento testado a partir de um fragmento de HTML lido de uma fixture.

A fixture foi criada em `spec/fixture/result_item_fragment`<br> e o método fragment do Nokogiri foi encapsulado num módulo criado em `spec/helpers`:

```ruby
module Helpers
  def element_for(fragment_file_name)
    fragment_for(fragment_file_name)&.children[0]
  end

  def fragment_for(file_name)
    Nokogiri::HTML::fragment(File.read("spec/fixtures/#{file_name}"))
  end
end
```

O `spec_helper` foi atualizado pra deixar o helper acima disponível em todas as specs.

```ruby
require_relative 'helpers'

RSpec.configure do |config|
  config.include Helpers
end
```

### Código limpo
Com essa abordagem, a classe de teste dispensa doubles e stubs, e o código fica enxuto e limpo.

```ruby
RSpec.describe ResultItem do
  subject { described_class.new(element)  }
  let(:element) { element_for('result_item_fragment')  }

  describe '#attributes' do
    it do
      expect(subject.attributes).to eq(
        {
          code: "0418538-39.1999.8.26.0053",
          date: Date.parse("1999-09-03")
        }
      )
    end
  end
end
```

O código completo está disponível [aqui](https://github.com/betogrun/esaj).

###### Fontes
 - <https://www.rubydoc.info/gems/nokogiri/Nokogiri/HTML4.fragment>
 - <https://web.archive.org/web/20190921091359/https://relishapp.com/rspec/rspec-core/v/3-8/docs/helper-methods/define-helper-methods-in-a-module>
