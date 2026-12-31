X=[0 4 4 4 0 0;0 2 6 2 2 0];
for shift=[0 2 5]
    Y=X+shift; D=Y-mean(Y,2);
    C=[mean(D.^2,2) mean(D.^3,2) mean(D.^4,2)];
    assert(isequal(C,[4 0 16;4 8 48]))
    assert(all(abs(C(:,1)*6/5-var(Y,0,2))<1e-12))
    disp(C)
end
