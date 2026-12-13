# Пересборка index.html после правок game.js или head.html.
# Запуск: python build.py   (данные карты и моделей берутся из текущего ../site/index.html)
import re
t = open('../site/index.html', encoding='utf8').read()
data = re.search(r"const D = (\{.*?\});\n", t, re.S).group(1)
head = open('head.html', encoding='utf8').read()
js = open('game.js', encoding='utf8').read()
out = head + "<script>\n" + js.replace("'use strict';\n", "'use strict';\nconst D = " + data + ";\n", 1) + "</script>\n</body>\n</html>\n"
open('../site/index.html', 'w', encoding='utf8').write(out)
print('Готово: ../site/index.html')
