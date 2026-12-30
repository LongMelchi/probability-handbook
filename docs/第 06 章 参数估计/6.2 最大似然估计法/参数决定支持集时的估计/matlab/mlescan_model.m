% 6.2.6 参数决定支持集时的估计 · 仿真数据
clear; close all; rng(6206, 'twister');
x=[1 2 3 4 15]; M=max(x); disp([2*mean(x),M]);
t=1:.01:35; L=zeros(size(t)); ok=t>=M;
L(ok)=(M./t(ok)).^numel(x);
plot(t,L); xlabel('Period (s)'); ylabel('Relative likelihood');
