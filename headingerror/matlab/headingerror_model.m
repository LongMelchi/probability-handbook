% 角度单位为度，横向位移以厘米计
a=(-2:2)'; y=1000*sind(a); D=abs(y);
figure; plot(a,y,'o-',a,D,'s--'); xlabel('Heading (deg)'); ylabel('cm')
legend('Signed','Absolute')
disp(corrcoef(a,y)); disp(corrcoef(a,D))
