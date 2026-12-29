K=1:7;
for k=K
    Y=[repmat([7 9],1,8-k),repmat([12 16],1,k)];
    assert(abs(mean(Y)-(8+6*k/8))<1e-10)
end
% 对识别时间的边缘密度加权
a=integral(@(x) (6-x).^2/36,0,6);
b=integral2(@(x,y) y/18,0,6,0,@(x) 6-x);
disp([a b]); assert(abs(a-b)<1e-9 && abs(a-2)<1e-9)
