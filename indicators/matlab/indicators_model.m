p=[.1 .1 .1 .1 .4 .4 .4 .4]; disp(sum(p)); assert(abs(sum(p)-2)<1e-12)
k=0:8; independent=arrayfun(@(j)nchoosek(8,j)*.25^j*.75^(8-j),k);
linked=[.75 zeros(1,7) .25]; P=[independent;linked];
disp([P*k' P*((k-2).^2)']); assert(isequal(P*k',[2;2]))
figure; bar(k,P'); xlabel('Active windows'); legend('Independent','Linked')
