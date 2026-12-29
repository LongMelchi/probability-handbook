% 5.2.5 三大抽样分布的联系 · 独立仿真，使用 MATLAB 基础函数
rng(5205,'twister'); N=50000;
% 比较同一行的两种算法
n=6; z=randn(N,1); v=sum(randn(N,n).^2,2);
t=z./sqrt(v/n); f=z.^2./(v/n);
figure; plot(t.^2,f,'.'); axis equal; xlabel('T^2'); ylabel('F');
disp([max(abs(t.^2-f)),mean(abs(t)>2),mean(f>4)]);
