% 同一帧的误差对照
rng(41,'twister'); x=2*rand(100000,1)-1; y=-x;
p=mean(abs(y-x)>.5); disp(p); assert(abs(p-.75)<.01)
for n=[1 4 20]
    grid=floor(n*x)/n;
    assert(all(x-grid>=-1e-12 & x-grid<=1/n+1e-12))
    disp([n 1/n double(1/n<=0) double(1/n<=.1)])
end
