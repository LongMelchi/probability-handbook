% 7.2.2 两个正态总体方差比的 F 检验 · 仿真数据
clear; close all; rng(7202, 'twister');
u=9; v=15; r=(1.4/0.8)^2;
p=betainc(v/(v+u*r),v/2,u/2);
z=betaincinv([0.025,0.975],u/2,v/2);
q=v*z./(u*(1-z));
disp('Right tail, two tails, interval'); disp([p,2*min(p,1-p),r./fliplr(q)]);
n=30; A=randn(n,1); B=randn(n,1);
pv=zeros(16,3);
for j=0:15
    x=[A B]; x(1,1)=x(1,1)+j;
    ratio=var(x(:,1))/var(x(:,2));
    pv(j+1,1)=2*betainc(1/(1+max(ratio,1/ratio)),(n-1)/2,(n-1)/2);
    centers=[mean(x);median(x)];
    for k=1:2
        d=abs(x-centers(k,:));
        w=n*diff(mean(d))^2/sum(var(d));
        pv(j+1,1+k)=betainc((2*n-2)/(2*n-2+w),n-1,0.5);
    end
end
plot(0:15,pv); legend('F','Levene','Brown-Forsythe'); xlabel('Spike'); ylabel('p');
