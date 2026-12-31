% 5.2.6 分布识别与错误构造辨析 · 独立仿真，使用 MATLAB 基础函数
rng(5206,'twister'); N=50000;
% 已知相关性下的误差圆和椭圆
x=randn(N,1); w=randn(N,1); y=.8*x+.6*w;
c=-2*log(.05); a=linspace(0,2*pi,361);
u=sqrt(c)*cos(a); v=sqrt(c)*sin(a);
figure; plot(x(1:420),y(1:420),'.',u,v,'--',u,.8*u+.6*v,'-');
axis equal; legend('Errors','Circle','Ellipse');
disp([mean(x.^2+y.^2<=c),mean(x.^2+((y-.8*x)/.6).^2<=c)]);
