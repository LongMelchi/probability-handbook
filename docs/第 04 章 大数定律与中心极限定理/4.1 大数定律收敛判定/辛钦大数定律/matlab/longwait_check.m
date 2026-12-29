% 生存函数积分，先处理 0 到 1 秒
for a=[1 1.5 2 3]
    b=10; e=1+integral(@(t) t.^(-a),1,b);
    if a==1
        ref=1+log(b);
    else
        ref=1+(b^(1-a)-1)/(1-a);
    end
    disp([a e]); assert(abs(e-ref)<1e-9)
end
