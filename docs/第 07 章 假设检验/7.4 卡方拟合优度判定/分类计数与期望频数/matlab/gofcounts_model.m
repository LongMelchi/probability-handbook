% 7.4.1 分类计数与期望频数 · 仿真数据
clear; close all; rng(7401, 'twister');
p=[.97;.02;.01]; n=1000; R=1000;
u=rand(n,R);
O=[sum(u<.97);sum(u>=.97 & u<.99);sum(u>=.99)];
disp('Expected, empirical mean, empirical sd'); disp([n*p,mean(O,2),std(O,0,2)]);
bar([n*p,mean(O,2)]); legend('Expected','Mean'); ylabel('Packets');
set(gca,'XTickLabel',{'On time','Late','Missing'});
