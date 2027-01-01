% 7.1.3 p 值与临界值 · 仿真数据
clear; close all; rng(7103, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
K=10; B=5000; X=randn(K,B);
V=abs(cumsum(X,1)./sqrt((1:K)')); c=za(.975);
rates=[mean(V(end,:)>=c) mean(max(V,[],1)>=c) mean(max(V,[],1)>=za(1-.025/K))];
bar(rates); ylabel('False positive rate'); disp(rates);
