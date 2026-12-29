% 5.2.2 卡方分布 · 独立仿真，使用 MATLAB 基础函数
rng(5202,'twister'); N=50000;
% 每行是一轮独立定位，坐标单位 m
p0=[100 200 50]; p=p0+randn(N,3); e=p-p0;
r=2; d2=cumsum(e.^2,2);
disp([mean(d2<=r^2,1);gammainc(repmat(r^2/2,1,3),(1:3)/2)]);
figure; [x,y,z]=sphere(32);
surf(r*x,r*y,r*z,'FaceAlpha',.1,'EdgeAlpha',.2); hold on
a=e(1:420,:); scatter3(a(:,1),a(:,2),a(:,3),12,d2(1:420,3)<=r^2,'filled');
axis equal; xlabel('East'); ylabel('North'); zlabel('Height'); rotate3d on;
