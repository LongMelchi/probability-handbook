% 7.3.3 两总体比例差检验 · 仿真数据
clear; close all; rng(7303, 'twister');
n=[10000 100000 1000000];
a=0.02; b=0.018; pooled=(a+b)/2; d=a-b;
se=sqrt(2*pooled*(1-pooled)./n);
p=erfc(d./se/sqrt(2))/2;
h=sqrt(2)*erfcinv(0.05)*sqrt((a*(1-a)+b*(1-b))./n);
disp('Per arm, one-sided p, two-sided CI'); fprintf('%8d   %.7g   [%+.7f, %+.7f]\n',[n;p;d-h;d+h]);
errorbar(1:3,100*d*ones(1,3),100*h,'o'); hold on;
plot([0.5 3.5],[0.5 0.5]); set(gca,'XTick',1:3,'XTickLabel',{'10k','100k','1M'});
xlabel('Packets per arm'); ylabel('Percentage points');
for both=[0 160]
    x=200-both; y=180-both;
    disp([both, min(1,2*betainc(0.5,x,y+1))]);
end
