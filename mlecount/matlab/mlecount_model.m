% 6.2.3 离散型总体的最大似然估计 · 仿真数据
clear; close all; rng(6203, 'twister');
frames=[2 5 4 3 6]; ms=2;
rate=sum(frames)/(numel(frames)*ms); disp(rate);
mu=4; u=rand(16); x=zeros(size(u)); p=exp(-mu); F=p;
for k=1:100
    x=x+(u>F);
    p=p*mu/k; F=F+p;
    if F>=max(u(:)), break; end
end
disp([mean(x(:)),std(x(:))/mean(x(:))]);
imagesc(x,[0 2*mu]); axis image; colormap(gray);
