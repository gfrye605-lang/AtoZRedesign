"""Make static, Latin-only Newsreader instances for main and italic headlines."""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

for style,name in [('normal','newsreader'),('italic','italic')]:
    font=TTFont(f'node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-{style}.woff2')
    instantiateVariableFont(font,{'wght':400},inplace=True)
    s=subset.Subsetter()
    s.populate(unicodes=list(range(32,256))+list(range(0x2000,0x2070)))
    s.subset(font)
    font.flavor='woff2'
    font.save('public/fonts/'+name+'.woff2')
