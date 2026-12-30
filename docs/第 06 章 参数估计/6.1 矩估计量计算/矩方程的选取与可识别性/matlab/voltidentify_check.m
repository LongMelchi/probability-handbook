% 6.1.4 矩方程的选取与可识别性 · 固定种子的仿真数据
rng(6104,'twister'); N=30000;
for A=[0 sqrt(2) 2]
    s2=3-A^2/2;
    h=3*A^4/8+3*A^2*s2+3*s2^2;
    k=h-3*3^2;
    assert(abs(k+3*A^4/8)<1e-10);
    disp([A,sqrt(s2),h,k]);
end
x=[zeros(1,7) 10]; d=x-mean(x);
assert(mean(d.^4)>3*mean(d.^2)^2);
d=[-1 1]; k=mean(d.^4)-3*mean(d.^2)^2;
assert(mean(d.^2)-sqrt(-2*k/3)<0);
