import json, urllib.request, urllib.parse, re, sys, time
UA = {"User-Agent": "museum-hackathon-client/1.0"}
EX = [
 ("rosetta-philae",2014,"space","Rosetta Philae comet 67P landing","Rosetta Philae comet"),
 ("falcon9-landing",2015,"space","Falcon 9 first stage landing Landing Zone 1","Falcon 9 landing"),
 ("eht-black-hole",2019,"space","Event Horizon Telescope M87 black hole image","M87 black hole event horizon telescope"),
 ("crew-dragon-demo2",2020,"space","Crew Dragon Demo-2 SpaceX","Demo-2 Crew Dragon"),
 ("jwst-first-images",2022,"space","James Webb Space Telescope Deep Field SMACS 0723","Webb first deep field"),
 ("higgs-cern",2012,"physics","CERN Higgs boson CMS ATLAS event display","Higgs CERN"),
 ("ligo-gw",2015,"physics","LIGO Hanford detector gravitational waves","LIGO gravitational waves"),
 ("nif-fusion",2022,"physics","National Ignition Facility target chamber","National Ignition Facility fusion ignition"),
 ("crispr",2012,"life","CRISPR Cas9 Doudna Charpentier","CRISPR"),
 ("ips-cells",2012,"life","Induced pluripotent stem cells Yamanaka","iPS cells"),
 ("mrna-vaccine",2020,"life","mRNA vaccine COVID-19 vial","mRNA vaccine"),
 ("transformer",2017,"ai","Transformer neural network architecture diagram attention","transformer neural network"),
 ("alphago",2016,"ai","AlphaGo Lee Sedol Go match","AlphaGo"),
 ("alphafold",2020,"ai","AlphaFold protein structure prediction","AlphaFold protein"),
 ("chatgpt",2022,"ai","ChatGPT interface","ChatGPT"),
 ("tesla-roadster",2008,"energy","Tesla Roadster 2008","Tesla Roadster"),
 ("tesla-model-s",2012,"energy","Tesla Model S 2012","Tesla Model S"),
 ("li-ion",2019,"energy","Lithium-ion battery cell","lithium ion battery"),
 ("blue-led",2014,"energy","Blue LED light emitting diode","blue LED"),
 ("graphene",2010,"energy","Graphene structure Geim Novoselov","graphene"),
]
OK = re.compile(r"(public domain|cc0|cc by|cc-by|pd)", re.I)
def get(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30)
    return json.load(r)
def commons(q):
    p = {"action":"query","format":"json","generator":"search","gsrsearch":"filetype:bitmap "+q,"gsrnamespace":"6","gsrlimit":"8","prop":"imageinfo","iiprop":"url|extmetadata|size","iiurlwidth":"1280"}
    d = get("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p))
    out=[]
    for pg in d.get("query",{}).get("pages",{}).values():
        ii = pg["imageinfo"][0]; m = ii["extmetadata"]
        lic = m.get("LicenseShortName",{}).get("value","")
        if not OK.search(lic): continue
        if "nc" in lic.lower() or "nd" in lic.lower(): continue
        if ii["width"]<1000: continue
        out.append({"src":"commons","title":pg["title"],"url":ii["thumburl"],"page":ii["descriptionurl"],"w":ii["width"],
          "license":lic,"author":re.sub("<[^>]+>","",m.get("Artist",{}).get("value",""))[:80]})
    return out
def nasa(q):
    d = get("https://images-api.nasa.gov/search?"+urllib.parse.urlencode({"q":q,"media_type":"image"}))
    out=[]
    for it in d["collection"]["items"][:4]:
        dt=it["data"][0]
        out.append({"src":"nasa","title":dt["title"],"url":it["links"][0]["href"] if it.get("links") else "","page":"https://images.nasa.gov/details/"+dt["nasa_id"],
          "license":"NASA media (generally public domain; check credit)","author":dt.get("center","")})
    return out
res={}
for id_,y,room,cq,nq in EX:
    try:
        c=commons(cq)
    except Exception as e: c=[{"error":str(e)}]
    n=[]
    if room in ("space","physics"):
        try: n=nasa(nq)
        except Exception as e: n=[{"error":str(e)}]
    res[id_]={"year":y,"room":room,"candidates":c[:4]+n[:2]}
    time.sleep(0.4)
json.dump(res,open("museum/data/candidates.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
for k,v in res.items():
    print(k,len(v["candidates"]), [c.get("license","?")[:12] for c in v["candidates"]])
