% 比较密度积分和面积占比
mass=@(t) integral2(@(x,y) x/9,0,t,0,@(x) 4-x);
areaTo=@(t) integral(@(x) 4-x,0,t);
disp([mass(2),areaTo(2)/areaTo(3)])
assert(abs(mass(3)-1)<1e-9 && abs(mass(2)-16/27)<1e-9)
assert(abs(areaTo(2)/areaTo(3)-.8)<1e-9)
