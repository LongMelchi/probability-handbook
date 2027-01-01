% 7.4.4 单位时间故障次数的泊松拟合 · 仿真数据
clear; close all; rng(7404, 'twister');
records=[151 144 73 25 7;200 100 55 25 20];
pr=@(l) [exp(-l)*l.^(0:3)./factorial(0:3),gammainc(l,4,'lower')];
options=optimset('TolX',1e-9,'Display','off');
fitRate=@(o) fminbnd(@(l) -sum(o.*log(pr(l))),0.001,10,options);
for j=1:2
    O=records(j,:); l=fitRate(O); p=pr(l); E=400*p;
    Q=sum((O-E).^2./E); B=600; hits=0;
    edges=[0 cumsum(p)]; edges(end)=1;
    for b=1:B
        o=histcounts(rand(400,1),edges);
        e=400*pr(fitRate(o));
        hits=hits+(sum((o-e).^2./e)>=Q-1e-9);
    end
    fprintf('lambda %.6f, Q %.6f, p %.6g, bootstrap %.6f\n',l,Q,gammainc(Q/2,1.5,'upper'),(hits+1)/(B+1));
    subplot(2,1,j); bar(0:4,[O;E]'); legend('Observed','Expected'); xlabel('Events per hour (4+)');
end
