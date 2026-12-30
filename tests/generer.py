"""PDF de test + vérité (JSON) : LilyPond (Emmentaler) et Verovio (Bravura)."""
import sys,subprocess,json,re,os,shutil,pathlib,xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
R=pathlib.Path(__file__).parent; OUT=R/'pdf'; SRC=R/'sources'
PIECES={'joplin':'joplin/maple_leaf_rag','k545':'mozart/k545/movement1_exposition','clara1':'schumann_clara/polonaise_op1n1',
 'clara2':'schumann_clara/polonaise_op1n2','clara3':'schumann_clara/polonaise_op1n3','clara4':'schumann_clara/polonaise_op1n4',
 'chopin':'chopin/mazurka06-2','cpebach':'cpebach/h186'}
def verite(s,f):
    from music21 import chord,note,stream
    v=[]
    parts=list(s.parts); assert len(parts)>=2,len(parts)
    for pi,p in enumerate(parts[:2]):
        ms=[]
        for m in p.getElementsByClass('Measure'):
            L=[]
            for n in m.recurse().notes:
                if n.duration.isGrace: continue
                off=float(n.getOffsetInHierarchy(m))
                ns=n.notes if isinstance(n,chord.Chord) else [n]
                for x in ns:
                    if not hasattr(x,'pitch'): continue
                    t=x.tie or n.tie
                    L.append([round(off,4),round(float(n.duration.quarterLength),4),x.pitch.midi,bool(t and t.type in('stop','continue'))])
            ms.append(sorted(L))
        v.append(ms)
    f.write_text(json.dumps(v))
def svg2pdf(svgs,out):
    import pymupdf as fitz
    doc=fitz.open(); font=fitz.Font(fontfile=str(R/'bravura.otf')); tf=fitz.Font('tiro')
    def tr(el,m):
        for k,a in re.findall(r'(\w+)\(([^)]*)\)',el.get('transform','')):
            a=[float(x) for x in re.split(r'[ ,]+',a.strip())]
            if k=='translate': m=fitz.Matrix(1,0,0,1,a[0],a[1] if len(a)>1 else 0)*m
            elif k=='scale': m=fitz.Matrix(a[0],0,0,a[-1],0,0)*m
            elif k=='rotate': m=fitz.Matrix(1,0,0,1,0,0).prerotate(-a[0])*m
        return m
    for s in svgs:
        root=ET.fromstring(s); W=float(root.get('width').rstrip('px')); H=float(root.get('height').rstrip('px'))
        k=.72; pg=doc.new_page(width=W*k,height=H*k); tws={}
        def walk(e,m,sw):
            t=e.tag.split('}')[-1]
            if t in('defs','style','desc','title'): return
            if t=='svg' and e.get('viewBox') and e is not root:
                vb=[float(x) for x in e.get('viewBox').split()]; m=fitz.Matrix(W/vb[2],0,0,H/vb[3],0,0)*m
            m=tr(e,m)
            if e.get('stroke-width'): sw=float(e.get('stroke-width').rstrip('px'))
            sc=abs(m.a)
            P=lambda x,y: fitz.Point(x,y)*m
            if t=='use':
                h=e.get('{http://www.w3.org/1999/xlink}href') or e.get('href')
                cp=int(h[1:5],16); x,y=float(e.get('x',0)),float(e.get('y',0))
                # glyphes verovio : 1000 unités/em, repère y vers le bas via scale
                g=m; size=1000*sc
                if e.get('width'): size=float(e.get('width').rstrip('px'))*sc
                tw=fitz.TextWriter(pg.rect); tw.append(P(x,y),chr(cp),font=font,fontsize=size); tw.write_text(pg)
            elif t=='rect':
                x,y,w,h=[float(e.get(a,0)) for a in('x','y','width','height')]
                pg.draw_rect(fitz.Rect(P(x,y),P(x+w,y+h)),color=None,fill=(0,0,0))
            elif t=='polygon' or t=='polyline':
                pts=[P(*map(float,q.split(','))) for q in e.get('points').split()]
                sh=pg.new_shape(); sh.draw_polyline(pts); sh.finish(fill=(0,0,0) if t=='polygon' else None,color=None if t=='polygon' else (0,0,0),width=sw*sc,closePath=t=='polygon'); sh.commit()
            elif t=='path':
                tk=re.findall(r'[A-Za-z]|-?[\d.]+(?:e-?\d+)?',e.get('d')); sh=pg.new_shape(); i=0; cur=None; n=0; curve=False;cmd=None
                while i<len(tk):
                    if tk[i].isalpha(): cmd=tk[i]; i+=1
                    if cmd in 'zZ': continue
                    if cmd=='M': cur=P(float(tk[i]),float(tk[i+1])); i+=2; cmd='L'
                    elif cmd=='L': q=P(float(tk[i]),float(tk[i+1])); i+=2; sh.draw_line(cur,q); cur=q
                    elif cmd=='C':
                        a=[P(float(tk[i+j]),float(tk[i+j+1])) for j in(0,2,4)]; i+=6; sh.draw_bezier(cur,*a); cur=a[2]; curve=True
                    else: raise Exception(cmd)
                w=e.get('stroke-width'); 
                sh.finish(color=(0,0,0),fill=(0,0,0) if curve else None,width=sw*sc,closePath=False); sh.commit()
            elif t=='ellipse' or t=='circle':
                rx=float(e.get('rx') or e.get('r')); pg.draw_circle(P(float(e.get('cx')),float(e.get('cy'))),rx*sc,color=None,fill=(0,0,0))
            elif t=='text':
                # texte simple : on parcourt les tspan
                pos=[float(e.get('x',0) or 0),float(e.get('y',0) or 0)]
                def ts(q,size,x,y):
                    if q.get('x'): x=float(q.get('x'))
                    if q.get('y'): y=float(q.get('y'))
                    if q.get('font-size'): size=float(q.get('font-size').rstrip('px'))
                    if q.text and q.text.strip() and size:
                        z=q.text.strip(); mus=any(0xE000<=ord(c)<=0xF8FF for c in z); f=font if mus else tf
                        tw=fitz.TextWriter(pg.rect); L=f.text_length(z,size*sc)
                        p=P(x,y)
                        if e.get('text-anchor')=='middle': p.x-=L/2
                        if e.get('text-anchor')=='end': p.x-=L
                        tw.append(p,z,font=f,fontsize=size*sc); tw.write_text(pg)
                        return x+L/sc,y
                    for c in q: x,y=ts(c,size,x,y)
                    return x,y
                ts(e,0,*pos)
                return
            for c in e: walk(c,m,sw)
        walk(root,fitz.Matrix(k,0,0,k,0,0),1)
    doc.subset_fonts() if False else None
    doc.save(out,deflate=True,garbage=3)
def faire(nom):
    import lilypond,verovio
    from music21 import corpus,converter
    ly=lilypond.executable(); d=pathlib.Path(ly).parent
    try:
        if nom!='exercice':
            x=SRC/(nom+'.musicxml')
            if not x.exists():
                s=corpus.parse(PIECES[nom]); s.write('musicxml',str(x))
            s=converter.parse(str(x),forceSource=True); verite(s,OUT/(nom+'.verite.json'))
            tk=verovio.toolkit(); tk.setOptions({'pageWidth':2100,'pageHeight':2970,'scale':40,'footer':'none','breaks':'auto','font':'Bravura','svgViewBox':False})
            tk.loadFile(str(x)); svgs=[tk.renderToSVG(i+1) for i in range(tk.getPageCount())]
            (OUT/(nom+'.svg')).write_text(svgs[0],encoding='utf8'); svg2pdf(svgs,OUT/(nom+'-bravura.pdf'))
            subprocess.run([sys.executable if False else str(d/'python.exe'),str(d/'musicxml2ly.py'),'-o',str(SRC/(nom+'.ly')),str(x)],check=True,capture_output=True)
            t=(SRC/(nom+'.ly')).read_text(encoding='utf8'); 
            t=re.sub(r'\\paper \{.*?\n *\}\n','',t,flags=re.S); t=re.sub(r'#\(set-global-staff-size[^)]*\)','',t); (SRC/(nom+'.ly')).write_text(t,encoding='utf8')
        r=subprocess.run([ly,'-dno-point-and-click','-o',str(OUT/(nom+'-lily')),str(SRC/(nom+'.ly'))],capture_output=True,text=True,errors='replace')
        return nom,r.returncode,r.stderr[-300:] if r.returncode else 'ok'
    except Exception as e:
        import traceback; return nom,'ERR',traceback.format_exc()[-900:]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    noms=sys.argv[1:] or ['exercice',*PIECES]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(faire,noms): print(*r)
