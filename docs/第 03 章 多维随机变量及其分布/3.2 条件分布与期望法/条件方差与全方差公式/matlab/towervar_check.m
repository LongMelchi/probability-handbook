% 显式枚举四个结果，使用概率权重
Y=[7 9;12 16]; m=mean(Y,2); v=var(Y,1,2);
for p=[0 .25 .5 1]
    w=[1-p p]; mu=w*m;
    total=w*mean((Y-mu).^2,2);
    parts=[w*v w*(m-mu).^2];
    disp([p parts total])
    assert(abs(sum(parts)-total)<1e-10)
    if p==.25, assert(total==8.5), end
end
