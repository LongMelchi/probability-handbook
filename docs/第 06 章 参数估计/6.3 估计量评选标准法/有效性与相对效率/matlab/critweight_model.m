% 6.3.2 有效性与相对效率 · 仿真数据
clear; close all; rng(6302, 'twister');
B=10000; X=10+randn(1,B); Y=10+2*randn(1,B);
T=[.5*(X+Y);.8*X+.2*Y]; V=var(T,1,2);
disp([mean(T,2),V]); disp(V(1)/V(2));
w=0:.01:1; plot(w,w.^2+4*(1-w).^2);
xlabel('Weight on channel 1'); ylabel('Variance');
