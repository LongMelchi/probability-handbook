% 在分段点两侧用数值积分核查横截线
fy=@(y) min(3,4-y).^2/18;
for y=[0 .5 1 1.5 2 3.9]
    p=integral(@(x) x/9,0,min(3,4-y));
    disp([y p]); assert(abs(p-fy(y))<1e-9)
end
assert(abs(integral(fy,0,4,'Waypoints',1)-1)<1e-9)
assert(abs(integral(@(x) x.*(4-x)/9,0,3)-1)<1e-9)
