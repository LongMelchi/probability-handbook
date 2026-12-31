% 7.1.2 两类错误与显著性水平 · 仿真数据
clear; close all; rng(7102, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
n=4; A=1; s=1/sqrt(n); h=.5;
x=mean(randn(n,10000),1); y=A+mean(randn(n,10000),1);
disp([mean(x>h) mean(y<=h) Phi(-h/s) Phi((h-A)/s)]);
g=-2:.01:3; plot(Phi(-g/s),Phi((A-g)/s)); xlabel('False alarm'); ylabel('Detection');
