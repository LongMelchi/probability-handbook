% 由条件密度求等待时间的条件均值
for x=1:5
    h=6-x;
    m=integral(@(y) y/h,0,h);
    disp([x m]); assert(abs(m-h/2)<1e-10)
end
