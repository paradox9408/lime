#!/usr/bin/env python3
"""Lightweight checks for the Limeport static build."""
import os
import re
import subprocess
import sys
import tempfile

from build import API, JS_FILES, ROOT, SRC, VAPID, assemble, concat, read

HANDLER_ATTRS = ('onclick', 'oninput', 'onchange', 'onsubmit', 'onkeydown')
JS_KEYWORDS = {
    'if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'typeof',
    'new', 'var', 'let', 'const', 'else', 'do', 'in', 'of', 'void', 'delete',
    'throw', 'try', 'finally', 'with', 'yield', 'await', 'class', 'super',
    'this', 'true', 'false', 'null', 'undefined', 'event',
}
JS_BUILTINS = {
    'decodeURIComponent', 'encodeURIComponent', 'parseFloat', 'parseInt',
    'isFinite', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
}


def fail(msg):
    print('FAIL:', msg)
    return 1


def html_ids(html):
    return set(re.findall(r'\bid=["\']([^"\']+)["\']', html))


def js_generated_ids(js):
    ids = set(re.findall(r'''\bid=["']([^"']+)["']''', js))
    ids.update(re.findall(r'''\bid=\\?["']([^"'\\]+)''', js))
    return ids


def defined_functions(js):
    names = set(re.findall(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', js))
    names.update(re.findall(r'\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=\s*function\b', js))
    return names


def handler_calls(code):
    calls = []
    for m in re.finditer(r'(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(', code):
        name = m.group(1)
        if name in JS_KEYWORDS or name in JS_BUILTINS:
            continue
        calls.append(name)
    return calls


def extract_handlers(html):
    found = []
    for attr in HANDLER_ATTRS:
        for m in re.finditer(r'\b' + attr + r'="([^"]*)"', html):
            found.append((attr, m.group(1)))
        for m in re.finditer(r"\b" + attr + r"='([^']*)'", html):
            found.append((attr, m.group(1)))
    return found


def static_id_refs(js):
    refs = set()
    for m in re.finditer(r"""\$\(\s*['"]([^'"]+)['"]\s*\)""", js):
        refs.add(m.group(1))
    for m in re.finditer(r"""document\.getElementById\(\s*['"]([^'"]+)['"]\s*\)""", js):
        refs.add(m.group(1))
    return refs


def extract_script(html):
    m = re.search(r'<script>\n(.*)</script>\n</body>', html, re.S)
    if not m:
        raise SystemExit('could not extract <script> from index.html')
    return m.group(1)


def main():
    errors = []
    expected = assemble()
    index_path = os.path.join(ROOT, 'index.html')
    if not os.path.exists(index_path):
        errors.append('index.html is missing; run python3 build.py')
        current = ''
    else:
        with open(index_path, encoding='utf-8') as f:
            current = f.read()
        if current != expected:
            errors.append('index.html is stale; run python3 build.py')

    if '__API__' in current or '__VAPID__' in current:
        errors.append('index.html still contains unresolved __API__ or __VAPID__ placeholders')
    if API not in current:
        errors.append('index.html is missing the Apps Script API URL')
    if VAPID not in current:
        errors.append('index.html is missing the VAPID public key')

    for needle in (
        'lime_disc_hist',
        'lime_disc_notes',
        '공유 안심 모드',
        '이번 주 핵심 일정 요약',
        'https://finance.yahoo.com/quote/',
        'https://seekingalpha.com/symbol/',
        'https://kr.investing.com/economic-calendar/',
        '참고용 데이터이며 매수·매도 추천이 아닙니다',
        '/api/macro',
        "credentials: 'same-origin'",
    ):
        if needle not in current:
            errors.append('index.html is missing expected feature text: ' + needle)
    if 'apps-script/' in current or 'lime_api.gs' in current:
        errors.append('index.html must not include Apps Script sources')

    body = read('body.html')
    js_src = concat(JS_FILES)
    js_built = extract_script(current) if current else js_src.replace('__API__', API).replace('__VAPID__', VAPID)
    funcs = defined_functions(js_built)

    missing_handlers = []
    for attr, code in extract_handlers(body):
        for name in handler_calls(code):
            if name not in funcs:
                missing_handlers.append('%s="%s" -> %s()' % (attr, code, name))
    if missing_handlers:
        errors.append('inline handlers without functions:\n  ' + '\n  '.join(missing_handlers))

    known_ids = html_ids(body) | js_generated_ids(js_src) | js_generated_ids(body)
    missing_ids = sorted(i for i in static_id_refs(js_src) if i not in known_ids)
    if missing_ids:
        errors.append('JS id lookups missing from HTML/dynamic markup: ' + ', '.join(missing_ids))

    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as tmp:
        tmp.write(js_built)
        tmp_path = tmp.name
    try:
        chk = subprocess.run(['node', '--check', tmp_path], capture_output=True, text=True)
        if chk.returncode != 0:
            errors.append('built JS syntax error:\n' + (chk.stderr or chk.stdout))
    finally:
        os.unlink(tmp_path)

    if errors:
        for e in errors:
            print('FAIL:', e)
        return 1
    print('verify ok')
    print(' handlers', len(extract_handlers(body)))
    print(' functions', len(funcs))
    print(' static ids', len(static_id_refs(js_src)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
