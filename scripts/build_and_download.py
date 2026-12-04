import json, os, time, urllib.request
UA={"User-Agent":"museum-hackathon-client/1.0"}
cand=json.load(open("data/candidates.json",encoding="utf-8"))
PICK={"rosetta-philae":[0,3],"falcon9-landing":[3],"eht-black-hole":[2],"crew-dragon-demo2":[2,3],"jwst-first-images":[3],
"higgs-cern":[0],"ligo-gw":[1],"nif-fusion":[1],"crispr":[1],"ips-cells":[0,1],"mrna-vaccine":[0],"alphafold":[0],
"tesla-roadster":[1],"tesla-model-s":[2],"li-ion":[0],"blue-led":[4],"graphene":[1]}
VID={"rosetta-philae":[("wlcv6tZ9TII","European Space Agency, ESA"),("9qpZ2sqCRyg","European Space Agency, ESA")],
"falcon9-landing":[("ANv5UfZsvZQ","SpaceX"),("hCeIG06iAEA","NASA's Kennedy Space Center")],
"eht-black-hole":[("26I_M7Q-aqA","National Science Foundation News")],
"crew-dragon-demo2":[("4ZOIYEuf5F4","NASA's Kennedy Space Center"),("bIraXAtdQlk","NASA Video")],
"jwst-first-images":[("QUjnYNNJFe0","Space Telescope Science Institute")],
"higgs-cern":[("m-dNqCbRc_Y","CERN")],"ligo-gw":[("aEPIwEJmZyE","National Science Foundation News")],
"nif-fusion":[("71gqaFoix1w","Lawrence Livermore National Laboratory"),("K2ktAL4rGuY","U.S. Department of Energy")],
"crispr":[("e8OX5lNAMO4","Nobel Prize")],"li-ion":[("zy1BhVhpGN0","Periodic Videos (third-party educational)")],
"blue-led":[("VqvoEDa7F54","Nobel Prize")],"graphene":[("y0m74fV4GhY","Nobel Prize")],
"alphago":[("WXuK6gekU1Y","Google DeepMind")],"alphafold":[("gg7WjuFs8F4","Google DeepMind")]}
meta={r[0]:r[1:] for r in [
("rosetta-philae",2014,"space"),("falcon9-landing",2015,"space"),("eht-black-hole",2019,"space"),("crew-dragon-demo2",2020,"space"),
("jwst-first-images",2022,"space"),("higgs-cern",2012,"physics"),("ligo-gw",2015,"physics"),("nif-fusion",2022,"physics"),
("crispr",2012,"life"),("ips-cells",2012,"life"),("mrna-vaccine",2020,"life"),("transformer",2017,"ai"),("alphago",2016,"ai"),
("alphafold",2020,"ai"),("chatgpt",2022,"ai"),("tesla-roadster",2008,"energy"),("tesla-model-s",2012,"energy"),
("li-ion",2019,"energy"),("blue-led",2014,"energy"),("graphene",2010,"energy")]}
manifest=[];ok=fail=0
for id_,(year,room) in meta.items():
    e={"id":id_,"year":year,"room":room,"images":[],"videos":[{"youtubeId":v,"channel":c,"verified":"oEmbed uploader check"} for v,c in VID.get(id_,[])]}
    if not e["videos"]: e["videoStatus"]="pending: no verified official upload yet"
    for n,i in enumerate(PICK.get(id_,[])):
        c=cand[id_]["candidates"][i]
        ext=os.path.splitext(c["url"].split("?")[0])[1].lower() or ".jpg"
        if ext not in (".jpg",".jpeg",".png"): ext=".jpg"
        fn=f"media/images/{id_}-{n+1}{ext}"
        try:
            req=urllib.request.Request(c["url"],headers=UA)
            data=urllib.request.urlopen(req,timeout=60).read()
            open(fn,"wb").write(data); ok+=1
            e["images"].append({"file":fn,"bytes":len(data),"title":c["title"],"sourcePage":c["page"],"license":c["license"],"author":c["author"]})
        except Exception as ex:
            fail+=1; print("FAIL",fn,ex)
        time.sleep(3)
    manifest.append(e)
json.dump(manifest,open("media/manifest.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
print("downloaded",ok,"failed",fail)
