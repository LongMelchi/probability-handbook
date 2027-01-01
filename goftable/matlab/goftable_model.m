% 7.4.5 列联表与独立性检验 · 仿真数据
clear; close all; rng(7405, 'twister');
O=[90 8 2;70 12 18]; n=sum(O(:));
E=sum(O,2)*sum(O,1)/n; parts=(O-E).^2./E;
Q=sum(parts(:)); V=sqrt(Q/n);
disp('Expected'); disp(E); disp('Contributions'); disp(parts);
fprintf('Q %.4f, p %.7f, V %.5f\n',Q,gammainc(Q/2,1,'upper'),V);
imagesc(parts); colorbar; set(gca,'XTick',1:3,'XTickLabel',{'Pass','Rework','Scrap'},'YTick',1:2); ylabel('Line');
