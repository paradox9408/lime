# 라임 빌드: src/ 모듈을 이어 붙여 루트 index.html을 만든다.
# CSS/JS 파일 순서는 캐스케이드와 초기화 순서에 영향을 주므로 바꾸지 말 것.
import os
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
API = 'https://script.google.com/macros/s/AKfycbyZIqiFgh-C_1v7vuxIvbFLXgLS-DvHw5_Qtne2bKJ6dEF8bI77yuXAD6B5lQjFCXfK-Q/exec'
VAPID = 'BBjmkKQeQY4hA-_Axdqf7iqcNpIDxBZwH-YCYuG6aNWrnAUYUgS2NrtQWvYBDTO5MnjTBBXYmMs4j38KtG4i738'

CSS_FILES = [
    'css/tokens.css',
    'css/layout.css',
    'css/home.css',
    'css/components.css',
    'css/overlays.css',
    'css/stocks.css',
    'css/plan.css',
    'css/chrome.css',
    'css/assets.css',
    'css/discover.css',
    'css/theme.css',
    'css/motion.css',
    'css/polish.css',
    'css/share.css',
    'css/ramp.css',
]
JS_FILES = [
    'js/core.js',
    'js/api-auth.js',
    'js/load.js',
    'js/render.js',
    'js/pension.js',
    'js/privacy.js',
    'js/goal.js',
    'js/home.js',
    'js/stocks.js',
    'js/health.js',
    'js/news.js',
    'js/nav.js',
    'js/report.js',
    'js/push.js',
    'js/calendar.js',
    'js/watch.js',
    'js/balance.js',
    'js/quotes.js',
    'js/boot.js',
    'js/discover.js',
    'js/buddy.js',
    'js/a11y.js',
    'js/assets.js',
    'js/ui.js',
]


def read(name):
    with open(os.path.join(SRC, name), encoding='utf-8') as f:
        return f.read()


def concat(names):
    parts = []
    for name in names:
        text = read(name)
        if not text.endswith('\n'):
            text += '\n'
        parts.append(text)
    return ''.join(parts)


def assemble():
    head = read('head.html')
    css = concat(CSS_FILES)
    body = read('body.html')
    js = concat(JS_FILES).replace('__API__', API).replace('__VAPID__', VAPID)
    return (
        head
        + css
        + '</style>\n</head>\n<body>\n'
        + body
        + '<script>\n'
        + js
        + '</script>\n</body>\n</html>\n'
    )


def main(argv):
    html = assemble()
    out = os.path.join(ROOT, 'index.html')
    if '--check' in argv:
        from verify import main as verify_main
        return verify_main()
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    print('built', len(html))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
