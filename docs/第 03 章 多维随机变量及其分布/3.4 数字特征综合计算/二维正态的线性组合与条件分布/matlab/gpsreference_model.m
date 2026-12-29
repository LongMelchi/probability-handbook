% 一维误差投影，U 为共同来源，V 为独立扰动
rng(34,'twister'); r=.8; U=randn(100000,1); V=randn(size(U));
X=2*U; Y=3*(r*U+sqrt(1-r^2)*V);
disp(cov([X Y],1)); disp(var([Y Y-X Y-1.5*r*X],1))
figure; scatter(X(1:800)/2,Y(1:800)/3,6,'filled'); axis equal
xlabel('Reference / 2'); ylabel('Vehicle / 3')
