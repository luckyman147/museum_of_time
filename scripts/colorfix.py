def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)
p = "js/room.js"; s = rd(p)
def rep(a, b):
    global s
    assert a in s, a[:70]
    s = s.replace(a, b)
rep('var rs=new THREE.Scene();rs.background=new THREE.Color("#05051a");rs.fog=new THREE.FogExp2(0x05051a,.011);',
    'function lin(c){return new THREE.Color(c).convertSRGBToLinear()}\nvar BG_OUT=lin("#05051a"),BG_IN=lin("#04041a");\nvar rs=new THREE.Scene();rs.background=BG_OUT.clone();rs.fog=new THREE.FogExp2(0x000000,.011);rs.fog.color.copy(BG_OUT);')
rep('function basic(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:o!=null,opacity:o==null?1:o})}',
    'function basic(c,o){return new THREE.MeshBasicMaterial({color:lin(c),transparent:o!=null,opacity:o==null?1:o})}')
rep('pal=[a,b,d,new THREE.Color(ACID),new THREE.Color(0xffffff)];','pal=[a,b,d,new THREE.Color(ACID),new THREE.Color(0xffffff)].map(function(q){return q.clone().convertSRGBToLinear()});')
rep('bpal=[new THREE.Color(CYAN),new THREE.Color(MAG),new THREE.Color(ACID),new THREE.Color(0xffffff),new THREE.Color(VIO)];','bpal=[CYAN,MAG,ACID,0xffffff,VIO].map(lin);')
rep('shock2.material.color.set(MAG);','shock2.material.color.copy(lin(MAG));')
rep('rs.background.set(inside?"#04041a":"#05051a");rs.fog.color.set(inside?0x04041a:0x05051a);','rs.background.copy(inside?BG_IN:BG_OUT);rs.fog.color.copy(inside?BG_IN:BG_OUT);')
wr(p, s)
print("color fix applied")
