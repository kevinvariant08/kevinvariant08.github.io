"""Build the Chinese edition's generated files: zh/glossary.html from tools/zh/glossary.json.

Run from the repository root:  python tools/build-zh.py
zh/solutions-d.js holds the Chinese solutions and is edited directly. --check compares its formulas with questions.js.
"""
import html, json, re, sys
from collections import Counter

HEAD = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} | Kevinvariant</title>
  <meta name="description" content="{desc}">
  <link rel="icon" href="/favicon.svg?v=10" type="image/svg+xml">
  <link rel="stylesheet" href="../style.css?v=20270102a">
  <link rel="stylesheet" href="zh.css?v=1">
  <script>try{{if(localStorage.getItem('kv_mode')==='dark')document.documentElement.setAttribute('data-mode','dark')}}catch(e){{}}</script>
</head>
'''

def glossary():
    rows = json.load(open('tools/zh/glossary.json', encoding='utf8'))
    topics = list(dict.fromkeys(r['topic'] for r in rows))
    out = HEAD.format(title='TMUA 与 ESAT 数学术语中英对照', desc='TMUA 与 ESAT 常见英文数学术语的中文对照表，可搜索。')
    out += '<body class="zh" data-en="../tmua.html">\n<main class="zwrap">\n  <h1>数学术语中英对照</h1>\n'
    out += '  <p class="lede">共 %d 个考试中常见的英文术语。逻辑部分最值得先看，一个词理解错，答案就会不同。</p>\n' % len(rows)
    out += '  <label for="zs">搜索中文或英文</label><br><input class="zsearch" id="zs" type="search" autocomplete="off">\n  <p id="none" role="status" hidden>没有找到这个术语。</p>\n'
    for t in topics:
        out += '  <section><h2>%s</h2><div class="ztable"><table><thead><tr><th>英文</th><th>中文</th></tr></thead><tbody>\n' % t
        out += ''.join('    <tr><td lang="en">%s</td><td>%s</td></tr>\n' % (html.escape(r['en']), html.escape(r['zh'])) for r in rows if r['topic'] == t)
        out += '  </tbody></table></div></section>\n'
    out += '''</main>
<script src="nav.js?v=1"></script>
<script>
document.getElementById('zs').addEventListener('input',function(){
  var v=this.value.trim().toLowerCase(), any=false;
  document.querySelectorAll('section').forEach(function(s){ var k=0;
    s.querySelectorAll('tbody tr').forEach(function(r){ var ok=r.textContent.toLowerCase().indexOf(v)>=0; r.hidden=!ok; if(ok) k++; });
    s.hidden=!k; if(k) any=true; });
  document.getElementById('none').hidden=any;
});
</script>
</body>
</html>
'''
    open('zh/glossary.html', 'w', encoding='utf8').write(out)

def maths(s):
    s = s.replace('\\text{且}', '\\text{and}').replace('\\text{ 且 }', '\\text{ and }')
    return Counter(re.findall(r'\\\[.*?\\\]|\$[^$]+\$', s, flags=re.S))

def check():
    src = open('questions.js', encoding='utf8').read()
    i = src.index('window.HU_QUESTIONS=') + len('window.HU_QUESTIONS=')
    en = {q['id']: q for q in json.JSONDecoder().raw_decode(src[i:])[0]}
    zh = {}
    for f in 'bcd':
        z = open('zh/solutions-%s.js' % f, encoding='utf8').read()
        zh.update(json.JSONDecoder().raw_decode(z[z.index('||{},') + 5:])[0])
    want = {k for k in en if k[:2] in ('B1', 'B2', 'C1', 'C2', 'D1', 'D2')}
    bad = sorted(want ^ set(zh))
    for k in want & set(zh):
        if maths(en[k]['sol']) != maths(zh[k]['sol']):
            bad.append(k)
        if en[k]['sol'].count('<img') != zh[k]['sol'].count('<img') or '\u2014' in zh[k]['sol'] or '[[FIG' in zh[k]['sol']:
            bad.append(k + ' markup')
    print('checked', len(want), 'solutions;', 'all match' if not bad else bad)
    return bool(bad)

if __name__ == '__main__':
    if '--check' in sys.argv:
        sys.exit(check())
    glossary()
