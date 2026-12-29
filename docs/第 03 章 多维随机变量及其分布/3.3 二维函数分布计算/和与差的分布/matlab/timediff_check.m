% 两个角的面积与密度积分
step=1; t=[.1 .2 .5 .8 .9];
p=1-(1-t/step).^2;
area=arrayfun(@(u) 2*integral(@(x) (step-x)/step^2,0,u),t);
disp([t.' p.']); assert(max(abs(p-area))<1e-10)
assert(abs(step*(1-sqrt(1-.99))-.9)<1e-10)
