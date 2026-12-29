% 单位为字节，行是第二个包，列是第一个包
N=[6 2 0;2 4 1;0 1 4]; P=N/sum(N,'all');
[X,Y]=meshgrid(100:100:300); sizes=200:100:600;
p=arrayfun(@(s) sum(P(X+Y==s)),sizes);
disp(p); disp(sum(p(sizes>400)))
figure; bar(sizes,p); xlabel('Payload (B)'); ylabel('Probability')
