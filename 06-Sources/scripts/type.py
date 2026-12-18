"""Prepare outlines from the actual NeoPC Android logo and working font instances."""
from pathlib import Path
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import json
base = Path(__file__).resolve().parents[2]
src = base / '06-Sources' / 'fonts'
tmp = base / '.work'
tmp.mkdir(exist_ok=True)
font=TTFont(src/'tektur_logo.ttf')
glyphs=font.getGlyphSet()
items=[]
x=0
for char in 'NeoPC':
    name=font.getBestCmap()[ord(char)]
    glyph=font['glyf'][name]
    pen=SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    items.append(dict(char=char,x=x,d=pen.getCommands(),bounds=[x+glyph.xMin,glyph.yMin,x+glyph.xMax,glyph.yMax]))
    x+=glyphs[name].width-0.02*font['head'].unitsPerEm
out=dict(x=items[0]['bounds'][0],y=max(i['bounds'][3] for i in items),w=items[-1]['bounds'][2]-items[0]['bounds'][0],h=max(i['bounds'][3] for i in items)-min(i['bounds'][1] for i in items),items=items)
print([(i['char'],i['bounds']) for i in items])
(base/'06-Sources'/'wordmark.json').write_text(json.dumps(out,indent=2),encoding='utf8')
for family,w in [('tektur',700),('tektur',800),('onest',550),('onest',750)]:
    var=TTFont(src/(family+'.ttf'),recalcTimestamp=False)
    axes={axis.axisTag:axis.defaultValue for axis in var['fvar'].axes}
    axes['wght']=w
    static=instantiateVariableFont(var,axes)
    static.save(tmp/f'{family}-{w}.ttf')
