import sys
t=open('index.html').read()
a=t.index('<section class="menus band" id="menu">'); b=t.index('</div></section>',a)+len('</div></section>')
visit=open('/home/claude/don/visit.html').read()
t=t[:a]+visit+t[b:]
t=t.replace('<a class="cta" href="menu.html">Order food &amp; drinks</a>','<a class="cta" href="#visit">Visit the store</a>')
t=t.replace('<a href="#menu">Menu</a>','<a href="#visit">Visit</a>')
assert 'menu.html' not in t and 'menu-print' not in t
open('index.html','w').write(t)
