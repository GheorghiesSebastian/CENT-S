#!/usr/bin/env python3
"""Build mock.html: a full CENT-S mock test that reuses the question engines of
maths.html, reasoning.html, chemistry.html and physics.html.

Each subject's script runs inside its own function scope with a stubbed DOM, so the
engines never clash and never touch the mock page. Each subject's CSS is scoped
under .S-<key> so questions look exactly like they do on their own page.

Usage (from the study folder): python3 tools/build_mock.py .
Re-run it after editing a subject page to refresh the mock test.
"""
import re, sys, pathlib

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SUBJECTS = ['maths', 'reasoning', 'chemistry', 'physics']

# ---------------------------------------------------------------- CSS scoping
def split_top(s, ch=','):
    out, depth, cur = [], 0, ''
    for c in s:
        if c in '([':
            depth += 1
        elif c in ')]':
            depth -= 1
        if c == ch and depth == 0:
            out.append(cur); cur = ''
        else:
            cur += c
    out.append(cur)
    return out

def scope_sel(sel, w):
    sel = sel.strip()
    if not sel:
        return None
    if sel.startswith(':root'):
        return w + sel[5:]
    m = re.match(r'^(html|body)\b(.*)$', sel)
    if m:
        rest = m.group(2).strip()
        if not rest:
            return None          # page-level rules are left to the mock shell
        return w + ' ' + rest
    return w + ' ' + sel

def scope_css(css, w):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            break
        prelude = css[i:j].strip()
        # find the matching closing brace
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        if prelude.startswith('@media') or prelude.startswith('@supports'):
            out.append(prelude + '{' + scope_css(body, w) + '}')
        elif prelude.startswith('@'):
            out.append(prelude + '{' + body + '}')
        else:
            sels = [scope_sel(s, w) for s in split_top(prelude)]
            sels = [s for s in sels if s]
            if sels:
                out.append(','.join(sels) + '{' + body + '}')
        i = k
    return '\n'.join(out)

# ---------------------------------------------------------------- engine exports
EXPORT = {
    'maths': r"""{gen(n,challenge=false){N=n;topic='all';mode=challenge?'challenge':'exam';strict=false;return draw15().map(q=>({t:TP[q.t],challenge:!!q.challenge,concept:!!q.concept,family:q.family,hd:!!q.hd,q:q.q,v:q.v||'',o:q.o.map(x=>x.v),ci:q.o.findIndex(x=>x.c),x:a=>q.sol?`<div class="ex"><div class="bks"><b>Worked solution</b>${q.sol}</div></div>`:`<div class="ex"><b>What you need to know:</b> ${q.h[0]}<ol>${q.h.slice(1).map(s=>`<li>${s}</li>`).join('')}</ol><b>Answer:</b> ${q.e}</div>`}))},post(){}}""",
    'physics': r"""{gen(n){TSEL=-2;N=n;start();const U=q=>q.u?(q.u=='°'?'':' ')+q.u:'';return qs[0].map(q=>({t:TP[q.ni]?TP[q.ni].n:'',q:q.q,v:q.v||'',o:q.o.map(x=>fv(x.v)+U(q)),ci:q.o.findIndex(x=>x.c),x:a=>`<p class="ex">${q.e}</p><details class="xd"><summary>📘 Full explanation — every letter explained</summary><div class="hints">${XPL(q)}</div></details>`}))},post:el=>FR.run(el)}""",
    'chemistry': r"""{gen(n){start({mixed:true,n,mins:0,learn:false});const U=q=>q.u?(q.u=='°'?'':' ')+q.u:'';return qs[0].map(q=>({t:TP[q.ni]?TP[q.ni].n:'',q:q.q,v:q.v||'',o:q.o.map(x=>fv(x.v)+U(q)),ci:q.o.findIndex(x=>x.c),x:a=>{let h='';try{if(a!=null&&!q.o[a].c)h+=diagH(q,q.o[a].v);if(a==null||!q.o[a].c)h+=viz(q,a,true)}catch(e){}return h+`<p class="ex">${q.e}</p><details class="xd"><summary>📘 Full solution, step by step</summary><div class="hints">${mxSteps(q,99)}</div></details>`}}))},post:el=>FR.run(el)}""",
}
EXPORT['reasoning'] = EXPORT['maths']

SHADOW = ("const document=__doc(),setInterval=__z,setTimeout=__z,clearInterval=__n,clearTimeout=__n,"
          "addEventListener=__n,removeEventListener=__n,scrollTo=__n,scrollBy=__n,requestAnimationFrame=__z,"
          "cancelAnimationFrame=__n,MutationObserver=__MO,ResizeObserver=__MO,IntersectionObserver=__MO,"
          "confirm=()=>false,alert=__n,prompt=()=>null;")

scoped_css, factories = [], []
for k in SUBJECTS:
    html = (ROOT / f'{k}.html').read_text(encoding='utf-8')
    css = '\n'.join(re.findall(r'<style>(.*?)</style>', html, re.S))
    scoped_css.append(f'/* ===== {k} ===== */\n' + scope_css(css, f'.S-{k}'))
    js = re.findall(r'<script>(.*?)</script>', html, re.S)[0]
    # Initialising a factory must not record a phantom practice test in history.
    if k in ('maths', 'reasoning'):
        js, removed = re.subn(r'^start\(\);$', '', js, flags=re.M)
        assert removed == 1
    assert '</script' not in js
    factories.append(
        f'FACT.{k}=function(){{{SHADOW}return (function(){{\n{js}\n;return {EXPORT[k]}}})()}};')

shell_css = '\n'.join(re.findall(r'<style>(.*?)</style>',
                                 (ROOT / 'reasoning.html').read_text(encoding='utf-8'), re.S))

tpl = (pathlib.Path(__file__).parent / 'mock_template.html').read_text(encoding='utf-8')
out = (tpl.replace('/*SHELL_CSS*/', shell_css)
          .replace('/*SUBJECT_CSS*/', '\n'.join(scoped_css))
          .replace('/*FACTORIES*/', '\n'.join(factories)))
(ROOT / 'mock.html').write_text(out, encoding='utf-8')
print('wrote', ROOT / 'mock.html', len(out), 'bytes')
