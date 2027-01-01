% 7.3.4 检验功效与样本量 · 仿真数据
clear; close all; rng(7304, 'twister');
a=0.02; b=0.019; c=(a+b)/2; z=@(p) -sqrt(2)*erfcinv(2*p);
v0=sqrt(2*c*(1-c)); v1=sqrt(a*(1-a)+b*(1-b));
n=ceil(((z(0.95)*v0+z(0.9)*v1)/(a-b))^2);
t=1000:1000:1000000;
plot(t,erfc((z(0.95)*v0-sqrt(t)*(a-b))/(sqrt(2)*v1))/2);
xlabel('Packets per arm'); ylabel('Power');
% Inverse CDF by bisection for two independent binomial samples.
R=2000; u=rand(2,R); prob=repmat([a;b],1,R);
lo=zeros(2,R); hi=n*ones(2,R);
while any(lo(:)<hi(:))
    j=floor((lo+hi)/2);
    active=lo<hi;
    idx=find(active);
    below=betainc(1-prob(idx),n-j(idx),j(idx)+1)<u(idx);
    lo(idx(below))=j(idx(below))+1;
    hi(idx(~below))=j(idx(~below));
end
pc=sum(lo,1)/(2*n); den=sqrt(2*n*pc.*(1-pc));
disp('Per arm, minutes, simulated power');
fprintf('%d packets, %.3f min, power %.5f\n',n,2*n/6000,mean(den>0 & lo(1,:)-lo(2,:)>=z(0.95)*den));
