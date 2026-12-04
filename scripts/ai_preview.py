import json, urllib.request, os, time
UA = {"User-Agent": "museum-hackathon-client/1.0"}
c = json.load(open("data/ai_candidates.json", encoding="utf-8"))
pick = {"alphago": [7, 12, 1], "transformer": [0], "chatgpt": [1, 6]}
os.makedirs("data/preview", exist_ok=True)
for k, ids in pick.items():
    for i in ids:
        u = c[k][i]["thumb"]
        for a in range(4):
            try:
                d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
                break
            except Exception:
                time.sleep(6 * (a + 1)); d = None
        if d:
            open("data/preview/%s-%d.jpg" % (k, i), "wb").write(d)
            print("saved", k, i, len(d))
        time.sleep(3)
