% 5.2.3 t 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5203,'twister'); N=50000;
% 标定和待测读数相互独立
n=3; z=randn(N,1); v=sum(randn(N,n).^2,2);
t=z./sqrt(v/n);
figure; edges=-6:.2:6;
histogram(z,edges,'Normalization','pdf'); hold on
histogram(t,edges,'Normalization','pdf'); legend('Z','T');
disp([mean(abs(z)>2),mean(abs(t)>2)]);
