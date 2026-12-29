% 时延三角形的竖截线，x 为识别时间
x=2; assert(x>=0 && x<6)
h=6-x; fx=h/18; f=(1/18)/fx;
disp([fx f])
figure; stairs([0 h 6],[f 0 0]); xlabel('Y (ms)'); ylabel('1/ms')
