exec(open("run_ex.py").read().split("log = []")[0])
c1, c2 = cs[0], cs[1]
bad = []
for k in range(0, 17*20+1):
    s = F(k, 20)
    a = min(F(6), s - 1)
    if a < 0: continue
    ok = V.validate(P, [(c1, a), (c2, s)])
    bad.append((float(s), bool(ok)))
# print segments
cur=None
for s, ok in bad:
    if cur is None or cur[2]!=ok: 
        if cur: print(cur)
        cur=[s,s,ok]
    else: cur[1]=s
print(cur)
