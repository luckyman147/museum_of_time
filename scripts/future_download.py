import json, os, time, urllib.request
UA={"User-Agent":"museum-hackathon-client/1.0"}
cand=json.load(open("data/future_candidates.json",encoding="utf-8"))
os.makedirs("media/images/future",exist_ok=True)
E=[
("eclipse-2027",2027,"certain","Total solar eclipse, 2 August 2027","Totality up to ~6 min 23 s; path crosses Spain, Morocco, Algeria, Tunisia, Libya, Egypt, Saudi Arabia, Yemen. Image shows the 2024 eclipse, not 2027.",
  [("eclipse-2027",0)],[],"Verify path/duration at NASA eclipse page https://eclipse.gsfc.nasa.gov"),
("sparc-cfs",2027,"company target","SPARC first plasma (Commonwealth Fusion Systems)","CFS aims for first plasma in 2027 (earlier target was 2026); ARC power plant targeted early 2030s in Virginia.",
  [("sparc-cfs",1)],[("ZTzkmQei2oY","Commonwealth Fusion Systems"),("i6kTlEsai0s","Commonwealth Fusion Systems")],"IEEE Spectrum, ANS Nuclear News Feb 2026"),
("artemis",2028,"planned, shifting","Artemis: first crewed landing now Artemis IV","Feb 2026 restructure: Artemis III becomes an Earth-orbit docking test (mid-2027 target); first landing targeted early 2028 on Artemis IV. Dates have slipped before. Image: Artemis I (2022).",
  [("artemis",0)],[],"NASA, NPR 27 Feb 2026, Space.com"),
("apophis",2029,"certain","Apophis flyby, 13 April 2029","~375 m asteroid passes under 32,000 km from Earth's surface. ESA Ramses (launch April 2028) would arrive Feb 2029; NASA OSIRIS-APEX arrives ~1 month after.",
  [("apophis",1)],[("_mqk_5L3H08","European Space Agency, ESA")],"ESA Planetary Defence pages; ESA status wording differs (proposal vs committed Nov 2025) - verify"),
("ibm-quantum",2029,"company target","IBM Starling then Blue Jay","IBM targets Starling (200 logical qubits, 100 million gates) by 2029 and Blue Jay (2,000 logical qubits, 1 billion gates) 2033+. Image: IBM System Two at Ikerbasque, not Starling.",
  [("ibm-quantum",0)],[],"IBM newsroom 10 June 2025; ibm.com/roadmaps/quantum"),
("elt",2029,"planned","Extremely Large Telescope: first light","ESO moved first light to March 2029 and scientific first light to December 2030. Image 1 is an artist's impression.",
  [("elt",0),("elt",3)],[("KRcVJf0imso","European Southern Observatory (ESO)")],"ESO announcement ann25001 (March 2025)"),
("iter",2034,"planned (proposal)","ITER: research operation 2034, D-T 2039","2024 baseline: start of research operation 2034, full magnetic energy 2036, deuterium-tritium operation 2039. Cost and dates still being validated.",
  [("iter",2)],[("sA39vMTt-TM","iterorganization"),("l4qrv4meu9g","iterorganization")],"ITER baseline press conference 3 July 2024"),
("lisa",2035,"planned","LISA: gravitational waves from space","ESA's three-spacecraft observatory adopted Jan 2024; launch planned 2035 on Ariane 6; OHB contract June 2025. Image is an artist's impression.",
  [("lisa",3)],[],"ESA LISA factsheet"),
("eclipse-2045",2045,"certain","Total solar eclipse, 12 August 2045","Central duration ~6 min 6 s; greatest eclipse near the Bahamas; visible as total in parts of the US, Caribbean and South America. Image shows the 2017 eclipse.",
  [("eclipse-2045",3)],[],"NASA GSFC eclipse page SE2045Aug12T; verify exact US path"),
]
out=[]
for id_,year,conf,title,summary,imgs,vids,src in E:
    e={"id":id_,"year":year,"confidence":conf,"title":title,"summary":summary,"sources":src,"images":[],
       "videos":[{"youtubeId":v,"channel":c,"verified":"oEmbed uploader check"} for v,c in vids]}
    if not vids: e["videoStatus"]="pending: no verified official upload yet"
    for n,(k,i) in enumerate(imgs):
        c=cand[k][i]; ext=os.path.splitext(c["url"].split("?")[0])[1].lower()
        if ext not in (".jpg",".jpeg",".png"): ext=".jpg"
        fn=f"media/images/future/{id_}-{n+1}{ext}"
        try:
            d=urllib.request.urlopen(urllib.request.Request(c["url"],headers=UA),timeout=60).read()
            open(fn,"wb").write(d)
            e["images"].append({"file":fn,"bytes":len(d),"title":c["title"],"sourcePage":c["page"],"license":c["license"],"author":c["author"]})
        except Exception as ex: print("FAIL",fn,ex)
        time.sleep(3)
    out.append(e)
json.dump(out,open("media/future_manifest.json","w",encoding="utf-8"),indent=1,ensure_ascii=False)
print(sum(len(e["images"]) for e in out),"images")
