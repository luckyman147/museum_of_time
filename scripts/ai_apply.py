import json, urllib.request, os, time
UA = {"User-Agent": "museum-hackathon-client/1.0"}
cand = json.load(open("data/ai_candidates.json", encoding="utf-8"))
PICK = {"alphago": [7, 12], "transformer": [0], "chatgpt": [1]}
os.makedirs("media/images/ai", exist_ok=True)
man = json.load(open("media/manifest.json", encoding="utf-8"))
by = {e["id"]: e for e in man}
for k, ids in PICK.items():
    e = by[k]; e["images"] = []
    for n, i in enumerate(ids):
        c = cand[k][i]
        ext = os.path.splitext(c["thumb"].split("?")[0])[1].lower()
        if ext not in (".jpg", ".jpeg", ".png"): ext = ".jpg"
        fn = "media/images/ai/%s-%d%s" % (k, n + 1, ext)
        d = None
        for a in range(5):
            try:
                d = urllib.request.urlopen(urllib.request.Request(c["thumb"], headers=UA), timeout=60).read(); break
            except Exception:
                time.sleep(6 * (a + 1))
        if not d:
            print("FAILED", fn); continue
        open(fn, "wb").write(d)
        e["images"].append({"file": fn, "bytes": len(d), "title": c["title"], "sourcePage": c["page"], "license": c["license"], "author": c["author"] or "Wikimedia Commons contributor"})
        print("ok", fn, len(d), c["license"], "|", c["title"].encode("ascii", "replace").decode())
        time.sleep(3)
json.dump(man, open("media/manifest.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)

# update the three summaries so they no longer say there is no image
p = "scripts/merge.py"; s = open(p, encoding="utf-8").read()
def rep(a, b):
    global s
    assert a in s, a[:60]
    s = s.replace(a, b)
rep("No open-licensed image exists, so this exhibit is text and link only.", "Image: a redrawn diagram of the architecture, not the paper's own figure.")
rep("No open-licensed image exists; watch the documentary.", "Images: the decommissioned AlphaGo server rack, and the move record of Game 4, the one game Lee won.")
rep("No open-licensed image or verified official video was found for this exhibit.", "Image: a ChatGPT conversation from a later version of the interface. No verified official video was found.")
open(p, "w", encoding="utf-8").write(s)
print("done")
