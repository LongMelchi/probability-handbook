% 7.3.1 大样本均值检验 · 仿真数据
clear; close all; rng(7301, 'twister');
% Independent delays, one replication per column
n=30; R=1000;
x=10+10*exp(1.3*randn(n,R)-1.3^2/2);
m=mean(x); score=sqrt(n)*(m-20)./std(x);
cut=sqrt(2)*erfcinv(0.1);
disp('Null rejection frequency'); disp(mean(score>=cut));
subplot(3,1,1); histogram(x(:),50); xlabel('Delay (ms)');
subplot(3,1,2); histogram(m,40); xlabel('Mean delay (ms)');
subplot(3,1,3); histogram(score,40,'Normalization','pdf'); hold on;
t=-5:0.05:5; plot(t,exp(-t.^2/2)/sqrt(2*pi)); xlabel('Z');
disp('Fixed summary: Z and upper p');
z=(21.6-20)/(8/sqrt(100)); disp([z,erfc(z/sqrt(2))/2]);
