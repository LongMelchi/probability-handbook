% 5.2.1 自由度与分位数 · 独立仿真，使用 MATLAB 基础函数
rng(5201,'twister'); N=50000;
% 已知控制点和拟合中心
n=10; h=50+0.02*randn(n,1);
d=h-mean(h);
figure; bar(100*[h-50,d]); ylabel('Difference (cm)');
legend('Known reference','Sample mean');
disp([sum(h-50),sum(d)]);
% 旋转查看三个离差的约束平面
[x,y]=meshgrid(-2:0.25:2);
figure; surf(x,y,-x-y,'FaceAlpha',0.35); hold on;
plot3(1,1,-2,'ro','MarkerFaceColor','r'); axis equal; rotate3d on;
