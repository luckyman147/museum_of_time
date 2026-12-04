import sys, json, urllib.request, urllib.parse
for vid in sys.argv[1:]:
    u="https://www.youtube.com/oembed?format=json&url="+urllib.parse.quote("https://www.youtube.com/watch?v="+vid)
    try:
        d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"museum-hackathon-client/1.0"}),timeout=20))
        print(vid,"| OK embeddable |",d["author_name"].encode("ascii","replace").decode(),"|",d["title"][:70].encode("ascii","replace").decode())
    except Exception as e:
        print(vid,"| FAIL",e)
