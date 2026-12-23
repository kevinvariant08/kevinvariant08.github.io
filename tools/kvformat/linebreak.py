"""A long list inside one inline formula, $a, b, c, ...$, is split after its outer commas so that LaTeX can break the line."""
import re

def split_inline(s):
    def f(m):
        if m.group(1) is None: return m.group(0)          # $$...$$ or \$
        b = m.group(1)
        if len(b) < 30 or '\\left' in b or '&' in b or '\\begin' in b: return m.group(0)
        out, d = [], 0
        for i, c in enumerate(b):
            esc = i and b[i - 1] == '\\'
            if c in '([{': d += 1
            elif c in ')]}': d -= 1
            if c == ',' and d == 0 and not esc: out.append(',$ $')
            else: out.append(c)
        return '$' + re.sub(r'\$ \$(?:\s|\\ |\\,)*', '$ $', ''.join(out)).replace(',$ $$', ',$') + '$'
    # formulas are read from left to right, so the text between two formulas is never touched
    return re.sub(r'\\\$|\$\$.*?\$\$|\$((?:\\.|[^$\\])+)\$', f, s, flags=re.S)
