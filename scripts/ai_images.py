import json, urllib.request, urllib.parse, re, time, os
UA = {"User-Agent": "museum-hackathon-client/1.0"}
OK = re.compile(r"(public domain|cc0|cc by|cc-by|\bpd\b)", re.I)
def get(u):
    for a in range(5):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30))
        except Exception as e:
            time.sleep(6 * (a + 1))
    raise RuntimeError("failed " + u)
def search(q):
    p = {"action": "query", "format": "json", "generator": "search", "gsrsearch": "filetype:bitmap|drawing " + q, "gsrnamespace": "6", "gsrlimit": "12",
         "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": "1280"}
    d = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p))
    out = []
    for pg in d.get("query", {}).get("pages", {}).values():
        ii = pg["imageinfo"][0]; m = ii["extmetadata"]
        lic = m.get("LicenseShortName", {}).get("value", "")
        if not OK.search(lic) or "nc" in lic.lower().split() or "nd" in lic.lower().split(): continue
        desc = re.sub("<[^>]+>", "", m.get("ImageDescription", {}).get("value", ""))[:140]
        out.append({"title": pg["title"], "thumb": ii["thumburl"], "page": ii["descriptionurl"], "w": ii["width"], "license": lic,
                    "author": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", ""))[:90], "desc": desc})
    return out
Q = {"alphago": ["AlphaGo Lee Sedol match", "Google DeepMind Challenge Match", "AlphaGo", "DeepMind Go program"],
     "transformer": ["Transformer model architecture attention", "Attention is all you need transformer", "self-attention transformer diagram"],
     "chatgpt": ["ChatGPT", "OpenAI ChatGPT interface", "ChatGPT logo"]}
res = {}
for k, qs in Q.items():
    seen = {}
    for q in qs:
        for c in search(q):
            seen[c["title"]] = c
        time.sleep(3)
    res[k] = list(seen.values())
    print("##", k, len(res[k]))
    for i, c in enumerate(res[k]):
        print(i, c["license"][:12], c["w"], c["title"][:60].encode("ascii", "replace").decode(), "|", c["desc"][:70].encode("ascii", "replace").decode())
json.dump(res, open("data/ai_candidates.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
