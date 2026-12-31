% 6.4.2 正态总体均值区间（方差已知） · 仿真数据
clear; close all; rng(6402, 'twister');
p=[.90 .95 .99]; z=sqrt(2)*erfinv(p); n=25; s=.2;
h=z*s/sqrt(n); disp([p;10.1-h;10.1+h;2*h]);
bar(p,2*h); ylabel('Width (mm)');
