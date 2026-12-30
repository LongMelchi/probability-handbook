% 6.2.1 似然函数 · 仿真数据
clear; close all; rng(6201, 'twister');
p=0:.001:1;
L=p.^8.*(1-p).^2;
[peak,i]=max(L);
fprintf('p = %.3f, L = %.8f\n',p(i),peak);
plot(p,L/peak); xlabel('p'); ylabel('Relative likelihood');
