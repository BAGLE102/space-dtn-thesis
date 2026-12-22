"""把備註裡含換行的段落拆成獨立段落（pptxgenjs 會把 \\n 原樣寫進 <a:t>）。用法：python3 fix_notes.py deck.pptx"""
import zipfile, re, os, sys
F = sys.argv[1]; T = F + '.tmp'
zin = zipfile.ZipFile(F); zout = zipfile.ZipFile(T, 'w', zipfile.ZIP_DEFLATED)
pat = re.compile(r'<a:p><a:r>(<a:rPr[^>]*/>)<a:t>([^<]*\n[^<]*)</a:t></a:r>')
for it in zin.infolist():
    d = zin.read(it.filename)
    if it.filename.startswith('ppt/notesSlides/') and it.filename.endswith('.xml') and b'\n' in d:
        x = d.decode()
        def rep(m):
            rpr = m.group(1); paras = [p for p in re.split(r'\n+', m.group(2))]
            out = ''.join('<a:p><a:r>' + rpr + '<a:t>' + p + '</a:t></a:r></a:p>' for p in paras[:-1])
            return out + '<a:p><a:r>' + rpr + '<a:t>' + paras[-1] + '</a:t></a:r>'
        x = pat.sub(rep, x); d = x.encode()
    zout.writestr(it, d)
zout.close(); os.replace(T, F)
