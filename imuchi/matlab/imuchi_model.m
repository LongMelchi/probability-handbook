% 7.2.1 单个正态总体方差的卡方检验 · 仿真数据
clear; close all; rng(7201, 'twister');
n=32; b=0.8; x=b+randn(n,1);
c=[mean(x),b,0];
Q=sum((x-c).^2,1);
disp('Estimated center / known center / forced zero');
disp(Q);
subplot(2,1,1); plot(x); ylabel('deg/s');
subplot(2,1,2); histogram(x); xlabel('deg/s');
% Fixed exam summary
df=9; q=df*1.4^2;
cut=2*gammaincinv(0.95,df/2);
p=gammainc(q/2,df/2,'upper');
disp([q,cut,p,q/cut]);
% Same marginal variance, different observation models
z=randn(n,5000); r=0.8; ar=z;
for i=2:n
    ar(i,:)=r*ar(i-1,:)+sqrt(1-r^2)*z(i,:);
end
mix=z.*(1+4*(rand(size(z))<0.05))/sqrt(2.2);
h=2*gammaincinv(0.95,(n-1)/2)/(n-1);
disp(mean([var(z);var(mix);var(ar)]>h,2));
