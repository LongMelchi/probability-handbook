% 用二重积分求系数，再画密度高度
c=1/integral2(@(x,y) x,0,3,0,@(x) 4-x);
[X,Y]=meshgrid(0:.025:3,0:.025:4);
Z=c*X; Z(X+Y>4)=NaN;
disp(c); figure; surf(X,Y,Z,'EdgeColor','none');
xlabel('X (ms)'); ylabel('Y (ms)'); zlabel('Density (1/ms^2)')
