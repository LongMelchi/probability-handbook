for h=[1 5 10 15]
    [X,N]=ndgrid(40+h*(-2:2),[-5 5]); X=X(:); Y=X+N(:);
    C=corrcoef(X,Y); K=corrcoef(X,-Y/100);
    disp([h C(1,2)])
    assert(abs(C(1,2)-sqrt(2*h^2/(2*h^2+25)))<1e-10)
    assert(abs(C(1,2)+K(1,2))<1e-10)
end
