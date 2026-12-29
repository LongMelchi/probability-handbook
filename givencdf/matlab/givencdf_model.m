% 同时画出点条件与时间窗条件下的分布函数
t=0:.01:6; a=1; b=5;
S=(b-a)*(6-(a+b)/2);
F=1-(max(0,6-a-t).^2-max(0,6-b-t).^2)/(2*S);
G=min(1,t/3);
figure; plot(t,F,t,G,'--'); grid on; legend('Window','Midpoint')
xlabel('Threshold (ms)'); ylabel('CDF')
disp([F(201),G(201)])
