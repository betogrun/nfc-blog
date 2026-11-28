---
layout: post
title: "Why I didn't build my blog from scratch"
description: "On the temptation to build everything from scratch with AI, and why frameworks and libraries still matter."
tags: [ai, ruby, bridgetown]
toc: false
published: false
---

For a long time I had wanted to update [my blog](https://blog.albertorocha.me){:target="_blank"}, but I never had the time. It was a [Jekyll](https://jekyllrb.com){:target="_blank"} site hosted on [GitHub Pages](https://pages.github.com){:target="_blank"}, with the [Chalk](https://github.com/nielsenramon/chalk){:target="_blank"} theme, and it had been sitting still since 2024. In the meantime I didn't stop writing: I started publishing on [Substack](https://albertogr.substack.com){:target="_blank"}, first a few essays on AI, then a series on Ruby that I haven't finished yet. For writing alone, Substack was enough. So why go back to a blog?

In this text I don't want to talk only about the technologies I chose, but about how I got to them. The conversation I had with an AI along the way made me rethink my priorities, and I think that goes beyond a blog.

[Ruby](https://www.ruby-lang.org/en/){:target="_blank"} has always been my favorite language. Even today, when AI writes a good part of the code, it is still very relevant to me for how easy it is to read and how expressive it is. And I believe it also has some sentimental value. So when I decided to update the blog, the one thing I was sure of was that it would be in Ruby.

From there the temptation showed up quickly. Why not build a blog from scratch? Maybe in plain Ruby, maybe in [Rails](https://rubyonrails.org){:target="_blank"} (mine would take more than [15 minutes](https://rubyonrails.org/2005/7/8/new-rails-movie-with-sound-and-sugar){:target="_blank"}). As an engineer, having a real application to practice on is very appealing, and I have always liked pet projects. I would have a place to write and, at the same time, a project to play with and run experiments on. And with AI, building from scratch has never been so cheap. It seemed like the ideal scenario, didn't it?

## The conversation

I took the question to an AI, and what happened was curious: every time I told it something new, the recommendation changed. When the question was only whether Jekyll was still worth it, the suggestion was to update it and carry on. When I said I liked Ruby and wanted to program the blog in Ruby, the suggestion became [Bridgetown](https://www.bridgetownrb.com){:target="_blank"}, a generator that started as a fork of Jekyll and lets you write templates, components and configuration in Ruby. When I steered the conversation toward building from scratch myself, because as an engineer I wanted the blog to be more than a place to write, it agreed that this was the most coherent option.

Notice that no new option came up along the way. The one changing was me, as I explained better what I wanted.

In the middle of this came the questions that made me stop. Did I want a place to write or a playground? What did "more than a place to write" mean to me? And there was also a warning: the risk of building from scratch was that the blog would become the project and the posts would stop coming. I agreed right away.

## What I actually wanted

Building the blog from scratch wasn't my goal. What I wanted was to have a place of my own again, and as soon as possible. An address that is mine, where the technical posts from years ago and the Substack texts sit together, with the code at hand to tinker with whenever I feel like it.

And being mine doesn't mean being made by me. The time I have for the blog is short, and I'd rather spend it writing than maintaining a site generator. Even with AI's help, we still have to make many decisions. With a blog built from scratch, I would have to write everything other platforms already have: feed, sitemap, pagination, tags, the information that shows up when someone shares a link. What makes the blog mine is the domain, the texts and being able to change whatever I want.

That doesn't mean leaving Substack either. That is where the readers and the newsletter are, and the same texts will be in both places, but the blog is home. There is even a name for this in the IndieWeb community: [POSSE](https://indieweb.org/POSSE){:target="_blank"}, for *Publish on your Own Site, Syndicate Elsewhere*: you publish on your own site and send it out to other places from there.

The wish for a project to play with wasn't false either. Both things were true, and the decision was the order between them: the place first, and the home-made project waits until it makes sense.

With the needs clear, the choices almost made themselves. I went with Bridgetown, because with it the blog's code is Ruby and I don't have to maintain everything myself, and the posts are still Markdown files that can go anywhere if one day I want to switch. I kept the Chalk look, because I liked it, and the rule was to switch the site only when the new one looked the same as the old one, with every link from years ago still working. And I moved from GitHub Pages to [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/){:target="_blank"}, which is also free and has a preview feature that is very useful for a blog: every change gets a link, and with that same link I can see the post on both desktop and phone before publishing.

Only after the foundation was in place did the new things come: a new name, a book-page look, a Portuguese version. But that is for another text.

## Beyond the blog

None of this is new, and it is something I believe in strongly. I like the image of standing on the shoulders of giants: that is what frameworks and libraries are to me, years of decisions, fixes and odd cases that many people have already worked through. With AI, some say you can generate everything and do without frameworks and libraries. I still think they are necessary. What changed is that building from scratch became much easier, and that is a temptation. It becomes easy to start building before knowing well what we need. AI answers what we ask, and the quality of the choice depends on how well the need is defined.

And this isn't only true for personal projects. Whole teams can fall into the same trap: with AI, starting something new looks fast, and the maintenance bill only arrives later. Before choosing a technology, it is worth stopping, defining what is really needed and letting that guide the choice.

As for the blog, one day this decision may change and maybe I will build my own platform. That possibility will always be there.
