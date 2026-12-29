% 用竖截线积分核对关键点
t=[1 2 3 4 5 6 6-4*sqrt(.05)];
F=arrayfun(@(v) integral(@(x) min(4,max(0,v-x)),0,2,'AbsTol',1e-12,'RelTol',1e-11)/8,t);
disp(F); assert(max(abs(F-[1/16 .25 .5 .75 15/16 1 .95]))<1e-7)
