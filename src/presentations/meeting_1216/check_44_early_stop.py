import random
from fractions import Fraction as Fr
random.seed(7)
def val(p,t):
    if t<=p[0][0]: return p[0][1]
    for (a,u),(b,v) in zip(p,p[1:]):
        if t<=b: return u+(v-u)*(t-a)/(b-a)
    return p[-1][1]
def bounds(ts,F,M,S,r2,stop):
    tau=S/r2; sm=None; x1=None; n=0; prev=None
    for t in ts:
        if stop and x1 is not None and t>=x1+tau: break  # 停止點 x1+τ2 固定已知
        if sm is not None: n+=1
        f=F(t)
        if sm is None and f>M:
            sm=t if prev is None or prev[1]>M else prev[0]+(t-prev[0])*(M-prev[1])/(f-prev[1])
            x1=sm; n+=1
        if f>M: sm=min(sm,t-(f-M)/r2)
        prev=(t,f)
    return sm,n
bad=0;stopbad=0;feas=0;tight=0;tested=0;tot=0;a1=a2=0
for _ in range(20000):
    M=Fr(random.randint(6,20)); S=Fr(random.randint(1,int(M))); r1=Fr(random.randint(1,6)); r2=Fr(random.randint(1,12),2)
    t=Fr(0);p=[(t,Fr(random.randint(0,int(M))) if 0 else Fr(0))]
    for i in range(random.randint(3,14)):
        t+=random.randint(1,5); p.append((t,Fr(random.randint(0,int(M)))))
    p.append((t+3,Fr(0)))
    R=lambda t:min(S,max(Fr(0),r1*(t-1)))
    F=lambda t:val(p,t)+R(t)
    ts=sorted({x for x,_ in p}|{Fr(1),1+S/r1}); 
    A,n1=bounds(ts,F,M,S,r2,False);B,n2=bounds(ts,F,M,S,r2,True)
    a1+=n1;a2+=n2;tot+=1
    if A!=B: stopbad+=1
    if A is not None:   # 逐條件驗證：s_max 可行、稍晚不可行（分段線性，查所有轉折點）
        for s,exp in ((A,True),(A+Fr(1,1000),False)):
            if s<1+max(Fr(0),S/r1-S/r2): continue
            q=lambda t:F(t)-min(S,max(Fr(0),r2*(t-s)))
            c=sorted(set(ts)|{s,s+S/r2}); ok=all(q(x)<=M for x in c)
            tested+=1
            if ok!=exp:
                if exp: feas+=1
                else: tight+=1
print('cases',tot,'stop_differs',stopbad,'s_max infeasible',feas,'later still ok',tight,'tested',tested,'x checked full/stop',a1,a2)
