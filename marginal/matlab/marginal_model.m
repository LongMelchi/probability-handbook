% 分别汇总联合概率表与连续模型
P=[4 2 0;1 5 2;0 2 4]/20;
disp(sum(P,1)); disp(sum(P,2))
fx=@(x) x.*(4-x)/9;
fy=@(y) min(3,4-y).^2/18;
figure; fplot(fx,[0 3]); hold on; fplot(fy,[0 4]);
legend('f_X','f_Y'); xlabel('ms'); ylabel('1/ms'); grid on
