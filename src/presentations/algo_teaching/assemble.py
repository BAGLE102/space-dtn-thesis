import re
blocks = {}
def split(path, prefix, keep_section=False):
    txt = open(path, encoding='utf-8').read().split('\n')
    cur = None
    for ln in txt:
        m = re.match(r'^// (?:@)?(\S+)', ln)
        if m and not ln.startswith('// ='):
            cur = prefix + m.group(1); blocks[cur] = []
        elif ln.startswith('// ='):
            cur = None
        if cur is not None:
            if ln.startswith('module.exports') or (ln.startswith('section(') and not keep_section) or ln.startswith('const L =') or ln.startswith('const {'): continue
            blocks[cur].append(ln)
for f in ['p1', 'p2', 'p3', 'p4', 'p5']:
    split('/home/claude/v2/%s.js' % f, '')
split('tnew.js', '', keep_section=True)
rep = [('第四部分', '第三章'), ('第三部分', '第二章'), ('第五部分', '第四章'), ('第一部分', '第一章'), ('第二部分', '第二章')]
def get(k, reuse=True):
    b = '\n'.join(blocks[k])
    if reuse:
        for a, c in rep: b = b.replace(a, c)
    return b
NEW = set(re.findall(r'^// @(\S+)', open('tnew.js', encoding='utf-8').read(), re.M))
seq = ['t-cover', 't-howto', 't-map',
 'sec1', '1-1', '1-2', '1-3', '1-4', 'causal1', 'causal2', 'causal3', '1-6', '1-7', '1-8', '1-9', '1-10', 'sum1', 'ex1q', 'ex1a',
 'sec2', 'dijkstra', '3-1', '3-2', '3-3', 'keymono', '2-1', '2-2', '3-4', '3-5', '3-6', 'astar1', 'astar2', '3-8', '3-9', 'dedupwhy', '3-10', 'walk1', 'walk2', 'walk3', 'walk4', '2-3', 'sum2', 'ex2q', 'ex2a',
 'sec3', 'turning', '4-2', '4-1', 'sbd1', 'sbd2', '4-3', '4-4', '4-5', 'tri3', '4-6', 'simtri', '4-7', '4-8', 'onlytwo', '4-9', '4-10', '4-11', '4-12', 'sum3', 'ex3q', 'ex3a',
 '@sec4', '5-1', '5-2', 'DSSR', '5-3', '5-4', '5-5', '5-6', '5-7', 'zeno', '5-8', 'sum4', 'ex4q', 'ex4a',
 'sec5', 'map5', 'p51', 'p58', 'p59a', 'p59b', 'p59c', 'sum5', 'ex5q', 'ex5a',
 'sec6', 'flowall', 'mis', 'table']
out = ["const L = require('./lib');",
 "const { pres, C, T, page, section, box, rbox, fbox, line, arrow, rect, polygon, tbl, items, axes, pl, area, hline, vmark, gantt, gbar, node, edge, numline, seg, legend, exPage, ansPage, sumPage } = L;"]
for k in seq:
    if k == '@sec4':
        out.append("section('第四章', 'DSSR 與終止', '保證不繞回、一定會停', '第四章是大迴圈 DSSR，以及為什麼一定會停。');"); continue
    if k not in blocks: raise SystemExit('missing ' + k)
    out.append(get(k, reuse=(k not in NEW)))
out.append("pres.writeFile({ fileName: '/home/claude/teach/演算法教學_v1.0.pptx' }).then(f => console.log('wrote', f));")
open('build.js', 'w', encoding='utf-8').write('\n'.join(out))
print(len(seq), 'blocks')
