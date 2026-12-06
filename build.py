# 라임 빌드: src/의 head.html + app.css + body.html + app.js → index.html (저장소 루트)
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
API = 'https://script.google.com/macros/s/AKfycbyZIqiFgh-C_1v7vuxIvbFLXgLS-DvHw5_Qtne2bKJ6dEF8bI77yuXAD6B5lQjFCXfK-Q/exec'
VAPID = 'BBjmkKQeQY4hA-_Axdqf7iqcNpIDxBZwH-YCYuG6aNWrnAUYUgS2NrtQWvYBDTO5MnjTBBXYmMs4j38KtG4i738'

def read(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()

head = read('head.html'); css = read('app.css'); body = read('body.html')
js = read('app.js').replace('__API__', API).replace('__VAPID__', VAPID)
with open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8') as f:
    f.write(head + css + '</style>\n</head>\n<body>\n' + body + '<script>\n' + js + '</script>\n</body>\n</html>\n')
print('built', len(head + css + body + js))
