% 每米 n 格，取网格左端点
n=4; t=-1:.005:1;
F=min(1,max(0,(floor(n*t)+n+1)/(2*n)));
figure; stairs(t,F); hold on; plot(t,(1+t)/2)
legend('Grid','Limit'); xlabel('Error (m)'); ylabel('CDF')
disp(max(abs(F-(1+t)/2)))
