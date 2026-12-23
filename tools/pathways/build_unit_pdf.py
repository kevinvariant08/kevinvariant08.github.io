#!/usr/bin/env python3
"""Build the PDF handout for a Pathways unit straight from units/<ID>.json.

Usage (from the repo folder):
    python3 tools/pathways/build_unit_pdf.py L5-AL3 [L5-AL2 ...]
    python3 tools/pathways/build_unit_pdf.py --all

Writes units/<ID>.pdf (watermarked, like every other unit PDF). Needs pdflatex with lmodern, tcolorbox, titlesec, enumitem, plus rsvg-convert for unit diagrams, and pypdf + reportlab
for the watermark. The JSON is the source of truth, so editing a unit means editing its JSON
(or its source in tools/pathways/src/) and running this script.
"""
import html as htmllib, json, os, re, shutil, subprocess, sys, tempfile, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), 'kvformat'))
from greyfig import grey_pdf
from linebreak import split_inline


def path_data():
    s = open(os.path.join(ROOT, 'pathways-data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('=') + 1:s.rstrip().rindex(';')])


# ---------- HTML (as stored in the unit JSON) to LaTeX ----------
MATH = re.compile(r'\\\[.*?\\\]|\$[^$]+\$', re.S)
TOK = re.compile(r'<[^>]+>|[^<]+', re.S)
SPECIAL = {'\\': r'\textbackslash{}', '&': r'\&', '%': r'\%', '#': r'\#', '_': r'\_', '{': r'\{', '}': r'\}',
           '~': r'\textasciitilde{}', '^': r'\textasciicircum{}'}


def text_tex(s):
    s = htmllib.unescape(s)
    s = ''.join(SPECIAL.get(ch, ch) for ch in s)
    s = re.sub(r'"([^"]*)"', r"``\1''", s)
    return s.replace('\u2019', "'").replace('\u2018', '`')


def math_tex(m):
    return htmllib.unescape(m).replace('\u2212', '-')


def html_tex(h, figdir=None):
    out, pos = [], 0
    parts = []
    for m in MATH.finditer(h):
        parts.append(('h', h[pos:m.start()])); parts.append(('m', m.group(0))); pos = m.end()
    parts.append(('h', h[pos:]))
    stack = []
    for kind, s in parts:
        if kind == 'm':
            out.append(math_tex(s)); continue
        for t in TOK.findall(s):
            if not t.startswith('<'):
                out.append(text_tex(t) if t.strip() else (' ' if t else '')); continue
            tag = re.match(r'</?(\w+)', t).group(1).lower(); close = t.startswith('</')
            cls = (re.search(r'class="([^"]*)"', t) or [None, ''])[1]
            if tag == 'p':
                out.append('\n\n' if not close else '\n\n')
            elif tag == 'strong': out.append('}' if close else r'\textbf{')
            elif tag == 'em': out.append('}' if close else r'\emph{')
            elif tag == 'h3': out.append('}\n' if close else '\n\\subsection{')
            elif tag == 'br': out.append('\\\\[5pt]\n' if 'gap' in t else '\\\\\n')
            elif tag in ('ul', 'ol'):
                env = 'itemize' if tag == 'ul' else 'enumerate'
                out.append('\n\\end{%s}\n' % env if close else '\n\\begin{%s}\n' % env)
            elif tag == 'li': out.append('' if close else '\\item ')
            elif tag == 'div':
                if close:
                    out.append('\n\\end{%s}\n' % stack.pop() if stack and stack[-1] else '\n'); stack and not stack[-1] and stack.pop()
                else:
                    env = {'key': 'keybox', 'eg': 'egbox', 'warn': 'warnbox'}.get(cls)
                    if cls == 'egs':
                        out.append('\n\n\\emph{Solution.}\n\n'); stack.append(None)
                    else:
                        stack.append(env); out.append('\n\\begin{%s}\n' % env if env else '\n')
            elif tag == 'img' and figdir:
                src = re.search(r'src="([^"?]+)', t).group(1)
                svg = os.path.join(ROOT, src); pdf = os.path.join(figdir, os.path.basename(src)[:-4] + '.pdf')
                grey_pdf(svg, pdf)
                fw = re.search(r'data-pdfw="([0-9.]+)"', t)
                out.append('\\begin{center}\\includegraphics[width=%s\\linewidth]{%s}\\end{center}\n' % (fw.group(1) if fw else '0.55', pdf))
            elif tag == 'span' and cls == 'mohs' and not close:
                dm = re.search(r'data-m="(\d+)"', t)
                if dm: out.append(mohs_tex(dm.group(1)))
            # figure, span and anything else: drop the tag, keep the content
    tex = ''.join(out)
    return re.sub(r'\n{3,}', '\n\n', tex)


def fit_displays(s):
    """a long one-line display is scaled down when, and only when, it is wider than the text"""
    def f(m):
        b = m.group(1)
        if len(b) < 45 or '&' in b or '\\begin' in b or '\\tag' in b: return m.group(0)
        return r'\[\resizebox{\ifdim\width>\linewidth\linewidth\else\width\fi}{!}{$\displaystyle ' + b.strip() + r'$}\]'
    return re.sub(r'(?<!\\)\\\[(.*?)(?<!\\)\\\]', f, s, flags=re.S)


def mohs_tex(m):
    return '' if m is None or m == '' else r' (%dM)' % int(m)


def stars(n):
    return r'\ ' + r'$\star$' * n


PRE = r'''\documentclass[11pt,a4paper]{article}
\usepackage{kevinvariant}
\kvset{}{<<TITLE>>}{}
\begin{document}
'''


def build(uid, out_dir=None):
    D = path_data()
    u = json.load(open(os.path.join(ROOT, 'units', uid + '.json'), encoding='utf-8'))
    level = next(L for L in D['levels'] if L['n'] == u['level'])
    titles = {x['id']: x['title'] for L in D['levels'] for x in L['units']}
    extra = any(x['id'] == uid and x.get('extra') for x in level['units'])
    strand = D['strands'][u['strand']]
    now = datetime.date.today()
    tmp = tempfile.mkdtemp()
    pre = PRE.replace('<<TITLE>>', text_tex(u['title']))
    outc = '; '.join(o[0].lower() + o[1:] for o in u['outcomes'])
    pre_names = ', '.join('%s (%s)' % (titles.get(p, p), p) for p in u['prereqs']) or 'none'
    t = [pre, r'\kvtitle{}{%s}{%s}{}{%s}' % (text_tex(u['title']), 'Level %d %s, %s (%s)' % (u['level'], level['name'], strand, uid), now.strftime('%B %Y')),
         r'%s\par By the end you can %s.\par\textbf{Prerequisites.} %s.\par\textbf{Contests.} %s.'
         % (text_tex(u['blurb']), html_tex(outc), text_tex(pre_names), text_tex(', '.join(u['contests']))),
         r'\section{Lesson}', html_tex(u['lesson'], tmp),
         (r'\subsection*{Revision card}\begin{sumbox}\small ' + html_tex(u['summary']).strip() + r'\end{sumbox}') if u.get('summary') else '',
         r'\section{Practice problems}',
         r'The problems below are arranged roughly in order of difficulty, from %s up to %s. If you get stuck, the hints are collected in Section 4, and full solutions are given in Section 5.'
         % (stars(min(p['stars'] for p in u['practice'])), stars(max(p['stars'] for p in u['practice'])))]
    for i, p in enumerate(u['practice'], 1):
        t.append(r'\par\medskip\textbf{Problem %d.}%s%s\quad %s' % (i, stars(p['stars']), mohs_tex(p.get('mohs')), html_tex(p['q']).strip()))
    t += [r'\section{Contest ladder}',
          r'These are real past problems that use the ideas of this unit, arranged from easiest to hardest. Each title links to the official paper or to the AoPS wiki, and the note underneath tells you where to begin without giving away the rest of the solution.',
          r'\begin{enumerate}[itemsep=0.6em]']
    for l in u['ladder']:
        t.append(r'\item \href{%s}{\textbf{%s}}%s\\ %s' % (l['url'].replace('%', r'\%').replace('#', r'\#'), text_tex(l['src']), stars(l['stars']) + mohs_tex(l.get('mohs')), html_tex(l['note']).strip()))
    t += [r'\end{enumerate}', r'\section{Hints}', r'\begin{enumerate}[label=\textbf{\arabic*.}]']
    t += [r'\item ' + html_tex(p['hint']).strip() for p in u['practice']]
    t += [r'\end{enumerate}', r'\section{Solutions}']
    for i, p in enumerate(u['practice'], 1):
        t.append(r'\subsection*{Problem %d}{\itshape %s}' % (i, html_tex(p['q']).strip()))
        t.append(html_tex(p['sol'], tmp))
    t.append(r'\end{document}')
    tex = split_inline(fit_displays('\n'.join(t)))
    tex = re.sub(r'\\emph\{Solution\.\}\s+', lambda m: r'\emph{Solution.}\enspace ', tex)
    tex = re.sub(r'(\\subsection\*?\{)\s*\d+\.\s+', lambda m: m.group(1), tex)      # some lessons number their own headings
    tex = tex.replace(r'\blacksquare', r'\square')
    shutil.copy(os.path.join(ROOT, 'tools', 'kvformat', 'kevinvariant.sty'), tmp)
    f = os.path.join(tmp, uid + '.tex'); open(f, 'w', encoding='utf-8').write(tex)
    for _ in range(2):
        r = subprocess.run(['pdflatex', '-interaction=nonstopmode', '-halt-on-error', uid + '.tex'], cwd=tmp, capture_output=True, text=True)
    if r.returncode:
        log = open(os.path.join(tmp, uid + '.log'), encoding='latin-1').read()
        i = log.find('\n!'); raise SystemExit('LaTeX failed for %s:\n%s\n(tex kept at %s)' % (uid, log[i:i + 900], f))
    out = os.path.join(out_dir or os.path.join(ROOT, 'units'), uid + '.pdf')
    shutil.copy(os.path.join(tmp, uid + '.pdf'), out)
    print('%s: %s' % (uid, out)); return out, f


if __name__ == '__main__':
    ids = sys.argv[1:]
    if ids == ['--all']:
        ids = [x['id'] for L in path_data()['levels'] for x in L['units'] if x['status'] == 'ready']
    for uid in ids: build(uid)
