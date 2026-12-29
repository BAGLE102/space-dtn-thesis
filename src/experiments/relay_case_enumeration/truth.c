/* 標準答案：每個 s、每個 p 逐一試，逐時刻檢查 O(t)+已收-已送 <= M。不使用 Q_max、z、alpha、beta、s_max。
   時間以 1/G 秒為一格；top[i] 是第 i 格背景佔用（跳變取較大側）。 */
#include <math.h>
#define EPS 1e-9
static double ramp(int t,int a,int b,double S){ return t<=a?0: t>=b?S: S*(t-a)/(double)(b-a); }
/* cand[s]: 步驟 3 是否允許（由呼叫端獨立檢查）；seg: 主程式回傳的可用區間（秒）。
   out: [0] 主程式放過但其實會爆 [1] 主程式刪掉但其實可用 [2] 有別的 p 可行但最晚 p 不可行
        [3..5] 剛好接上：候選數、可用數、可用段數；[6..8] 會早到：同上 */
void check(int G,int ns,const unsigned char*cand,const double*top,double S,double M,
           int hi1,int d1,int t1,int t2,int nseg,const double*seg,int*out){
  int D=t1>t2?t1-t2:0, prev=0;
  for(int i=0;i<9;i++) out[i]=0;
  for(int s=0;s<ns;s++){
    int any=0,last=0, pm=s-d1-D; if(pm>hi1) pm=hi1;
    if(cand[s]) for(int p=pm;p>=0;p--){
      int h=p+d1,A=h+t1,f=s+t2,ok=1;
      for(int t=h;t<=f&&ok;t++) if(top[t]+ramp(t,h,A,S)-ramp(t,s,f,S)>M+EPS) ok=0;
      if(ok){ any=1; if(p==pm) last=1; }
      if(any&&last) break;
    }
    if(any&&!last) out[2]++;
    int in=0; double x=s/(double)G;
    for(int k=0;k<nseg;k++) if(x>=seg[2*k]-EPS&&x<=seg[2*k+1]+EPS) in=1;
    if(in&&!any) out[0]++;
    if(!in&&any) out[1]++;
    int late=s>hi1+d1+D;
    if(cand[s]) out[late?6:3]++;
    if(any){ out[late?7:4]++; if(!(prev&&prev==(late?2:1))) out[late?8:5]++; }
    prev=any?(late?2:1):0;
  }
}
