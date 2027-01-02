import re
R='/home/user/rexcambridge.github.io/'
g=lambda f:open(R+f).read()
h=re.sub(r'<script src="([^?"]+)[^>]*></script>',lambda m:'<script>'+('window.TRIAL=true;\n' if m[1]=='art.js' else '')+g(m[1]).replace('</script','<\\/script')+'</script>',g('index.html'))
h=h.replace('<title>劍橋字彙王</title>','<title>劍橋字彙王 試玩</title>')
open('/home/user/preview/index.html','w').write(h); print(len(h))
