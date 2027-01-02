# Takes the drawing and sound code of the teacher's GEPT site (same art style) and writes art.js for this game.
#   python3 tools/extract.py <path to the GEPT index.html>
import sys,re
L=open(sys.argv[1]).read().split('\n')
def at(s,start=0):
    for i in range(start,len(L)):
        if L[i].startswith(s): return i
    raise SystemExit('not found: '+s)
def cut(a,b): i=at(a); return '\n'.join(L[i:at(b,i+1)])+'\n'
o="/* Drawing and sound from the GEPT hero tower (made by tools/extract.py; change it there, not here) */\nconst XMAS = false;\n"
o+=cut("const canSpeak","/* ---------- 音效")
o+=cut("let AC = null","/* ---------- 圖示")
o+=cut("const IC = {","/* ====")
o+="const NARROW = (window.innerWidth || 720) < 560, W = NARROW ? 430 : 640, H = 300, GROUND = 238;\nconst DPR = Math.min(2, window.devicePixelRatio || 1);\n"
o+=cut("const THEMES = {","function drawCastle")
o+=cut("const TW = (o)","/* ---------- 聖誕")
o+=cut("const bgCache","function drawArcher")
o+=cut("const RX = {","// 圖鑑用")
o+=cut("function drawHero","function draw()")
def sub(a,b,n=1):
    global o
    if o.count(a)<1: raise SystemExit('no match: '+a[:60])
    o=o.replace(a,b) if n==0 else o.replace(a,b,n)
# no stairs and no castle: two fighters face each other
i=o.index("  // 往上一層的樓梯（右側）"); j=o.index("  // 木地板"); o=o[:i]+o[j:]
o=re.sub(r"^.*drawCastle\(g.*$","",o,flags=re.M)
sub("function drawFlag(g,T,t){\n  if(T.interior){ drawTorchFlames(g,T,t); if(XMAS) drawXmasLights(g,t); return; }","function drawFlag(g,T,t){\n  if(T.interior) drawTorchFlames(g,T,t);\n  return;")
# the knight can hold one of the three special swords; a boss can have a look of its own
sub("    g.rotate(a);\n    g.fillStyle = '#7a5634'; g.fillRect(-1,-1.6,6,3.2);","    g.rotate(a);\n    if(h.sword) drawSword(g, h.sword, t); else {\n    g.fillStyle = '#7a5634'; g.fillRect(-1,-1.6,6,3.2);")
sub("g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(9,-1.4,13,1);\n","g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(9,-1.4,13,1); }\n    g.strokeStyle = INK;\n")
sub("const RX_SILVER = Object.assign({}, RX);","RX.look = null;\nconst RX_SILVER = Object.assign({}, RX);")
sub("Object.assign(RX, e.black ? RX_BLACK : RX_SILVER);","Object.assign(RX, RX_SILVER, e.pal || {});")
sub("  // 後面的頭髮：","  if(RX.look) RX.look(g, t, 0); else {\n  // 後面的頭髮：")
sub("  // 臉（四分之三側臉","  }\n  g.strokeStyle = RX.ink; g.lineWidth = 1.4;\n  // 臉（四分之三側臉")
sub("  // 前面的瀏海：","  if(RX.look){ RX.look(g, t, 1); g.strokeStyle = RX.ink; return; }\n  // 前面的瀏海：")
open('art.js','w').write(o)
