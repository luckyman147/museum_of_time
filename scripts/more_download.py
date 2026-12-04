import json, os, time, urllib.request
UA={"User-Agent":"museum-hackathon-client/1.0"}
cand=json.load(open("data/more_candidates.json",encoding="utf-8"))
def V(*a): return [{"youtubeId":v,"channel":c,"verified":"oEmbed uploader check"} for v,c in a]
PAST=[
("curiosity",2012,"space","Curiosity lands on Mars (6 Aug 2012)","Rover landed in Gale crater using the 'sky crane'. Image is a later (2018) selfie.",[("curiosity",3)],[],"NASA/JPL"),
("new-horizons",2015,"space","New Horizons flies past Pluto (14 July 2015)","First spacecraft to visit Pluto; revealed mountains and icy plains.",[("new-horizons",4)],V(("NEdvyrKokX4","NASA Video"),("B0xkupKwjfM","NASA Video")),"NASA/JHUAPL/SwRI"),
("parker",2021,"space","Parker Solar Probe touches the Sun","Entered the solar corona in April 2021 (announced Dec 2021); closest pass 24 Dec 2024. Video is a Parker overview.",[("parker",1)],V(("XBudjihQKsw","NASA Goddard")),"NASA"),
("dart-hera",2022,"space","DART hits Dimorphos (2022); Hera arrives (Nov 2026)","First test of asteroid deflection by impact; ESA Hera reached the Didymos system in November 2026 for follow-up.",[("dart",1),("hera",1)],V(("4RA8Tfa6Sck","NASA"),("lGgcxqjEqCA","European Space Agency, ESA")),"NASA, ESA, DLR news 25 Nov 2026"),
("ingenuity",2021,"space","Ingenuity: first powered flight on another planet (19 Apr 2021)","Mars helicopter flew 72 times before the mission ended in 2024. Image is a later Ingenuity photo on Mars.",[("ingenuity",3)],V(("wMnOo2zcjXA","NASA Jet Propulsion Laboratory")),"NASA/JPL"),
("osiris-rex",2023,"space","OSIRIS-REx returns asteroid Bennu samples (24 Sep 2023)","Capsule landed at the Utah Test and Training Range.",[("osiris-rex",0)],[],"NASA"),
("voyager",2012,"space","Voyager 1 enters interstellar space","Crossed the heliopause on 25 Aug 2012; NASA confirmed it in Sept 2013.",[("voyager",2)],V(("L4hf8HyP0LI","NASA Jet Propulsion Laboratory"),("8Ddt8xnnGGA","NASA")),"NASA/JPL"),
("cassini",2017,"space","Cassini Grand Finale (15 Sep 2017)","Ended 13 years at Saturn with a planned dive into the planet.",[("cassini",3)],[],"NASA/JPL"),
]
FUT=[
("europa-clipper",2030,"planned","Europa Clipper arrives at Jupiter","Launched Oct 2024; arrival at Jupiter targeted for April 2030 to study Europa's ice shell and ocean. Image is a spacecraft diagram. Video is NASA's documentary trailer.",[("europa-clipper",0)],V(("224QFgY9PTM","NASA")),"NASA, Scientific American; April 2030 is the most specific date found"),
("juice",2031,"planned","ESA Juice reaches Jupiter","Launched 14 April 2023; Jupiter arrival July 2031; 35 flybys of Europa, Ganymede and Callisto through Nov 2034.",[("juice",1)],[],"ESA Juice factsheet"),
("dragonfly",2034,"planned","Dragonfly rotorcraft lands on Titan","Launch July 2028 on a Falcon Heavy; arrival 2034; more than 3 years of surface exploration. Image is concept art.",[("dragonfly",1)],[],"NASA Dragonfly blog Sept 2025, JHUAPL"),
]
def build(items,sub):
    os.makedirs(f"media/images/{sub}",exist_ok=True); out=[]
    for id_,year,x,title,summary,imgs,vids,src in items:
        e={"id":id_,"year":year,"title":title,"summary":summary,"sources":src,"images":[],"videos":vids}
        if sub=="future": e["confidence"]=x
        else: e["room"]=x
        if not vids: e["videoStatus"]="pending: no verified official upload yet"
        for n,(k,i) in enumerate(imgs):
            c=cand[k][i]; ext=os.path.splitext(c["url"].split("?")[0])[1].lower()
            if ext not in (".jpg",".jpeg",".png"): ext=".jpg"
            fn=f"media/images/{sub}/{id_}-{n+1}{ext}"
            try:
                d=urllib.request.urlopen(urllib.request.Request(c["url"],headers=UA),timeout=60).read()
                open(fn,"wb").write(d)
                e["images"].append({"file":fn,"bytes":len(d),"title":c["title"],"sourcePage":c["page"],"license":c["license"],"author":c["author"]})
            except Exception as ex: print("FAIL",fn,ex)
            time.sleep(3)
        out.append(e)
    return out
past=build(PAST,"more"); fut=build(FUT,"future")
m=json.load(open("media/manifest.json",encoding="utf-8")); m+=past
json.dump(m,open("media/manifest.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
f=json.load(open("media/future_manifest.json",encoding="utf-8")); f+=fut
json.dump(f,open("media/future_manifest.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
print(len(m),"past exhibits",len(f),"future exhibits",sum(len(e["images"]) for e in past+fut),"new images")
