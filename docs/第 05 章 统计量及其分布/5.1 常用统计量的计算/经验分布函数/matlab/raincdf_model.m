% 与网页使用相同的均匀序列
s=41; n=180; u=zeros(1,n);
for j=1:n
    s=mod(1664525*s+1013904223,2^32); u(j)=(s+.5)/2^32;
end
x=max(0,ceil((u-.4)*8/.6));
t=-1:9; F=arrayfun(@(v) mean(x<=v),t);
figure; stairs(t,F); xlabel('Rain (mm)'); ylabel('Empirical CDF')
disp([sum(x>4) sum(x>=4) mean(x>4)])
