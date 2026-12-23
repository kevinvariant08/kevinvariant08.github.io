"""SVG figure to a black and white PDF: every colour is replaced by a grey, dark lines become black.
A figure with two or more different colours keeps them, because there the colours tell objects apart."""
import colorsys, os, re, subprocess

KEEP = {'ED1-17'}          # the solution names the colours

def _hues(s):
    C = [[int(m[1][i:i + 2], 16) for i in (0, 2, 4)] for m in re.finditer(r'#([0-9a-fA-F]{6})\b', s)]
    C += [[float(m[i]) * (2.55 if m[2] else 1) for i in (1, 3, 4)]
          for m in re.finditer(r'rgb\(\s*([\d.]+)(%?)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?\s*\)', s)]
    return {round(colorsys.rgb_to_hls(*[x / 255 for x in c])[0] * 12) % 12 for c in C if max(c) - min(c) > 60}

def _g(r, g, b):
    y = (0.3 * r + 0.59 * g + 0.11 * b) / 255
    if y < 0.45 and max(r, g, b) - min(r, g, b) > 25: y = 0
    v = round(255 * y); return '#%02x%02x%02x' % (v, v, v)

def grey_pdf(svg, pdf):
    s = open(svg, encoding='utf-8').read()
    if len(_hues(s)) > 1 or os.path.basename(svg)[:-4] in KEEP:
        subprocess.run(['rsvg-convert', '-f', 'pdf', '-o', pdf, svg], check=True); return
    s = re.sub(r'#([0-9a-fA-F]{6})\b', lambda m: _g(*[int(m[1][i:i + 2], 16) for i in (0, 2, 4)]), s)
    s = re.sub(r'#([0-9a-fA-F]{3})\b(?![0-9a-fA-F])', lambda m: _g(*[int(c * 2, 16) for c in m[1]]), s)
    s = re.sub(r'rgb\(\s*([\d.]+)(%?)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?\s*\)',
               lambda m: _g(*[float(m[i]) * (2.55 if m[2] else 1) for i in (1, 3, 4)]), s)
    subprocess.run(['rsvg-convert', '-f', 'pdf', '-o', pdf], input=s.encode(), check=True)
