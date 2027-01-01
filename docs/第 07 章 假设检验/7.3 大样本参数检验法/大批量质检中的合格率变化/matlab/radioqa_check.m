% 7.3.5 大批量质检中的合格率变化 · 仿真数据
clear; close all; rng(7305, 'twister');
p=0.01; n=10000;
assert(abs(betainc(1-p,n-95,96)-0.33028551)<1e-7);
assert(abs(betainc(1-p,n-70,71)-0.00092557)<1e-7);
assert(abs(betainc(p,13,988)-0.20748840)<1e-7);
assert(betainc(p,130,9871)<0.05 && betainc(p,13,988)>0.05);
assert(abs(sqrt(p*(1-p)/1000)/sqrt(p*(1-p)/n)-sqrt(10))<1e-10);
disp('Check passed');
