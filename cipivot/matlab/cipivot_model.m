% 6.4.1 置信水平与枢轴量 · 仿真数据
clear; close all; rng(6401, 'twister');
z=sqrt(2)*erfinv(.95);
mu=.4; n=16; B=10000;
X=mu+randn(n,B); m=mean(X,1); h=z/sqrt(n);
lo=m-h; hi=m+h;
disp(mean(lo<=mu & mu<=hi));
errorbar(1:24,m(1:24),h*ones(1,24),'.'); hold on;
plot([1,24],[mu mu]); hold off; ylabel('mm');
