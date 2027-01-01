% 7.1.8 配对样本均值检验 · 仿真数据
clear; close all; rng(7108, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
x=[120 85 210 150 65]; y=[116 80 204 146 59];
for k=[0 1]
    D=x-circshift(y,-k,2); v=mean(D)*sqrt(5)/std(D);
    disp([mean(D) std(D) v p2(v,4)]);
end
plot([1 2],[x;y],'-o'); xlim([.8 2.2]); ylabel('Time (ms)');
