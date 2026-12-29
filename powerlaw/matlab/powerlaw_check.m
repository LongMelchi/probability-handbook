% 固定电压，对允许的电流区间长度积分
p=integral(@(u) 8./u-1,4,6)/2;
r=integral(@(u) 2-u/4,4,6)/2;
signed=.5+integral(@(u) 1-u/5,4,5)/4;
disp([p r signed])
assert(max(abs([p r signed]-[4*log(1.5)-1 .75 .525]))<1e-10)
