% 验证 (a,b] × (c,e]，包括负下界和空矩形
N=[4 2 0;1 5 2;0 2 4]; P=N/sum(N,'all');
[X,Y]=meshgrid(0:2);
F=@(x,y) sum(P(X<=x & Y<=y));
for a=-1:2
    for c=-1:2
        r=F(2,2)-F(a,2)-F(2,c)+F(a,c);
        assert(abs(r-sum(P(X>a & Y>c)))<1e-12)
    end
end
disp(F(2,2)-F(0,2)-F(2,0)+F(0,0))
