import json
T={ # id: (title, summary, extra source links)
"rosetta-philae":("Philae lands on a comet","On 12 November 2014 ESA's Rosetta mission released the Philae lander onto comet 67P/Churyumov-Gerasimenko, the first soft landing on a comet. It bounced twice before settling.",[]),
"falcon9-landing":("First orbital rocket booster lands upright","On 21 December 2015 a SpaceX Falcon 9 first stage returned to Landing Zone 1 at Cape Canaveral after launching 11 ORBCOMM satellites, the first landing of an orbital-class booster.",[]),
"eht-black-hole":("First image of a black hole","On 10 April 2019 the Event Horizon Telescope collaboration released the first image of a black hole's shadow, the supermassive black hole at the centre of galaxy M87.",[]),
"crew-dragon-demo2":("Crew Dragon carries NASA astronauts","On 30 May 2020 Robert Behnken and Douglas Hurley launched on SpaceX's Crew Dragon, the first crewed orbital launch from US soil since 2011 and the first on a commercially built spacecraft.",[]),
"jwst-first-images":("Webb's first images","On 12 July 2022 NASA, ESA and CSA released the James Webb Space Telescope's first full-colour images, including the deep field of galaxy cluster SMACS 0723.",[]),
"higgs-cern":("Higgs boson announced","On 4 July 2012 the ATLAS and CMS experiments at CERN announced the discovery of a particle consistent with the Higgs boson. Image: the CMS detector, not the discovery itself.",[]),
"ligo-gw":("Gravitational waves detected","LIGO detected gravitational waves from two merging black holes on 14 September 2015 (event GW150914) and announced it on 11 February 2016.",[]),
"nif-fusion":("Fusion ignition at the National Ignition Facility","On 5 December 2022 a laser shot at NIF produced more fusion energy than the laser energy delivered to the target; the US Department of Energy announced it on 13 December.",[]),
"crispr":("CRISPR-Cas9, programmable gene editing","In 2012 Jennifer Doudna and Emmanuelle Charpentier's teams showed CRISPR-Cas9 can be programmed to cut DNA at chosen sites. They won the 2020 Nobel Prize in Chemistry.",[("Nobel Prize in Chemistry 2020","https://www.nobelprize.org/prizes/chemistry/2020/summary/")]),
"ips-cells":("Reprogramming cells: the 2012 Nobel","Shinya Yamanaka showed in 2006 that adult cells can be reprogrammed into stem-cell-like cells (iPS cells). He shared the 2012 Nobel Prize in Physiology or Medicine with John Gurdon.",[("Nobel Prize in Medicine 2012","https://www.nobelprize.org/prizes/medicine/2012/summary/")]),
"mrna-vaccine":("mRNA COVID-19 vaccines","Vaccines based on modified mRNA were authorised from December 2020. Katalin Kariko and Drew Weissman received the 2023 Nobel Prize in Physiology or Medicine for the underlying work.",[("Nobel Prize in Medicine 2023","https://www.nobelprize.org/prizes/medicine/2023/summary/")]),
"transformer":("The Transformer paper","In 2017 Google researchers published 'Attention Is All You Need', introducing the Transformer architecture behind today's large language models. Image: a redrawn diagram of the architecture, not the paper's own figure.",[("Paper on arXiv","https://arxiv.org/abs/1706.03762")]),
"alphago":("AlphaGo beats Lee Sedol","In March 2016 DeepMind's AlphaGo beat world champion Lee Sedol 4 to 1 at Go, a game long thought out of reach for computers. Images: the decommissioned AlphaGo server rack, and the move record of Game 4, the one game Lee won.",[]),
"alphafold":("AlphaFold predicts protein structures","In 2020 DeepMind's AlphaFold 2 reached near-experimental accuracy at the CASP14 protein-structure challenge. Demis Hassabis and John Jumper shared the 2024 Nobel Prize in Chemistry with David Baker.",[("Nobel Prize in Chemistry 2024","https://www.nobelprize.org/prizes/chemistry/2024/summary/")]),
"chatgpt":("ChatGPT launches","OpenAI released ChatGPT on 30 November 2022 and it became one of the fastest-growing consumer apps ever. Image: a ChatGPT conversation from a later version of the interface. No verified official video was found.",[]),
"tesla-roadster":("Tesla Roadster","Deliveries of the Tesla Roadster began in 2008. It was the first production electric car to use lithium-ion battery cells. No verified official video was found.",[]),
"tesla-model-s":("Tesla Model S","Tesla began delivering the Model S sedan in June 2012. Image: a Model S shown at the 2012 Detroit auto show. No verified official video was found.",[]),
"li-ion":("Lithium-ion batteries: 2019 Nobel","John Goodenough, M. Stanley Whittingham and Akira Yoshino received the 2019 Nobel Prize in Chemistry for developing lithium-ion batteries.",[("Nobel Prize in Chemistry 2019","https://www.nobelprize.org/prizes/chemistry/2019/summary/")]),
"blue-led":("Blue LED: 2014 Nobel","Isamu Akasaki, Hiroshi Amano and Shuji Nakamura received the 2014 Nobel Prize in Physics for the efficient blue light-emitting diode, enabling bright, energy-saving white light.",[("Nobel Prize in Physics 2014","https://www.nobelprize.org/prizes/physics/2014/summary/")]),
"graphene":("Graphene: 2010 Nobel","Andre Geim and Konstantin Novoselov received the 2010 Nobel Prize in Physics for experiments on graphene, a single layer of carbon atoms.",[("Nobel Prize in Physics 2010","https://www.nobelprize.org/prizes/physics/2010/summary/")]),
}
ROOMNAME={"space":"Space","physics":"Physics","life":"Life sciences","ai":"Artificial intelligence","energy":"Energy and materials"}
past=json.load(open("media/manifest.json",encoding="utf-8"))
fut=json.load(open("media/future_manifest.json",encoding="utf-8"))
ex=[]
def links(e,extra):
    L=[]
    for im in e["images"]: L.append({"label":"Image source: "+im["title"].replace("File:",""),"url":im["sourcePage"]})
    for v in e["videos"]: L.append({"label":"Video: "+v["channel"],"url":"https://www.youtube.com/watch?v="+v["youtubeId"]})
    for l,u in extra: L.append({"label":l,"url":u})
    return L
for e in past:
    if e["id"] in T: t,s,x=T[e["id"]]
    else: t,s,x=e["title"],e["summary"],[]
    srcline=e.get("sources","")
    ex.append({"id":e["id"],"wing":"past","room":e["room"],"year":e["year"],"title":t,"summary":s,"credit":srcline,
      "images":e["images"],"videos":e["videos"],"links":links(e,x)})
for e in fut:
    ex.append({"id":e["id"],"wing":"future","room":"future","year":e["year"],"title":e["title"],"summary":e["summary"],
      "confidence":e["confidence"],"credit":e.get("sources",""),"images":e["images"],"videos":e["videos"],"links":links(e,[])})
ex.sort(key=lambda e:(e["year"],e["id"]))
nob=json.load(open("data/nobel_raw.json",encoding="utf-8"))["nobelPrizes"]
N={}
for p in nob:
    N.setdefault(p["awardYear"],[]).append({"category":p["category"]["en"],
      "laureates":[{"name":l.get("knownName",l.get("orgName",{})).get("en","?"),"motivation":l.get("motivation",{}).get("en","")} for l in p.get("laureates",[])]})
TOUR=["higgs-cern","crispr","ligo-gw","alphago","alphafold","eht-black-hole","falcon9-landing","jwst-first-images","nif-fusion","dart-hera","apophis","elt","iter"]
data={"rooms":ROOMNAME,"exhibits":ex,"nobel":N,"tour":TOUR}
open("data/exhibits.js","w",encoding="utf-8").write("window.MUSEUM="+json.dumps(data,ensure_ascii=False)+";")
print(len(ex),"exhibits;",len(N),"nobel years; tour",len(TOUR))
ids={e["id"] for e in ex}; print([t for t in TOUR if t not in ids])
