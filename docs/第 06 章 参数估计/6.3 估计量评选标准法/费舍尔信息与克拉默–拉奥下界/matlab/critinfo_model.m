% 6.3.6 费舍尔信息与克拉默–拉奥下界 · 仿真数据
clear; close all; rng(6306, 'twister');
s=[1;2;1;2]; B=10000; v=2; g=1; E=s'*s;
Y=g*s+sqrt(v)*randn(numel(s),B);
fit=s'*Y/E; plain=mean(Y./s,1); U=s'*(Y-s*g)/v;
assert(max(abs(fit-g-U/(E/v)))<1e-10);
disp([var(fit,1),var(plain,1),v/E,mean(U.^2)]);
bar([var(fit,1),var(plain,1),v/E]); ylabel('Variance');
