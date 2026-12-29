% 直接积分每条截线内的命中长度
for w=[2 1 .5 .1]
    a=3-w; b=3+w;
    total=integral(@(x) 6-x,a,b);
    % 在截线长度正好等于门槛处拆分，避免数值积分跨过折点
    split=min(b,4);
    hit=2*(split-a)+integral(@(x) 6-x,split,b);
    disp([w hit/total])
    if w==2
        assert(abs(hit/total-5/8)<1e-8)
    else
        assert(abs(hit/total-2/3)<1e-8)
    end
end
