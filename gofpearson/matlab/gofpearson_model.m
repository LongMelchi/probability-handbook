% 7.4.2 Pearson 卡方拟合优度检验 · 仿真数据
clear; close all; rng(7402, 'twister');
O=[970 10 20]; E=[970 20 10];
parts=(O-E).^2./E; Q=sum(parts);
disp('Contributions, Q, upper p'); disp([parts Q gammainc(Q/2,1,'upper')]);
u=rand(1000,1000);
obs=[sum(u<.97);sum(u>=.97 & u<.99);sum(u>=.99)];
q=sum((obs-E').^2./E',1);
fprintf('Monte Carlo p = %.6f\n',(1+sum(q>=Q-1e-10))/1001);
histogram(q,30,'Normalization','pdf'); hold on;
x=0:.02:15; plot(x,exp(-x/2)/2); xlabel('Q'); ylabel('Density');
