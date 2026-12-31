% 5.2.4 F 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5204,'twister'); N=50000;
% 两台仪器的标准差以 cm 表示
m=4; n=8; k=2; a=k*randn(N,m); b=randn(N,n);
raw=mean(a.^2,2)./mean(b.^2,2); f=raw/k^2;
figure; edges=0:.15:12;
histogram(raw,edges); hold on; histogram(f,edges);
legend('Raw ratio','F'); disp([mean(raw>2),mean(f>2)]);
