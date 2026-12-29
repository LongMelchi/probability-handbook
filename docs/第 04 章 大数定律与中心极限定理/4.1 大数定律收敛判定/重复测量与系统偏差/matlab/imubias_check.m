% 用独立标定批次验证额外的 1/m 项
rng(41,'twister'); n=100; m=25;
y=.2+.6/sqrt(n)*randn(100000,1);
cal=.2+.6/sqrt(m)*randn(size(y));
e=mean([y y-.2 y-cal].^2);
ref=[.2^2+.36/n .36/n .36/n+.36/m];
disp([e;ref]); assert(max(abs(e./ref-1))<.03)
