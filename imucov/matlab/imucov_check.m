% 以有限枚举核验理论矩阵、平移和不同方向的投影
[A,B,C,H]=ndgrid([-1 1]); Z=[A(:) 2*B(:) C(:)]+H(:)*[2 1 -1];
S=cov(Z,1); T=Z+[0 0 9810];
assert(isequal(S,[5 2 -2;2 5 -1;-2 -1 2]))
assert(isequal(cov(T,1),S)); disp(mean(T(:,3).^2))
for a=[0 45 90 135]
    w=[cosd(a);sind(a);0]; v=w.'*S*w; disp([a v])
    assert(abs(v-var(Z*w,1))<1e-10 && v>=0)
end
