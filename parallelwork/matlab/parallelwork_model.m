% 单核耗时服从均值 10 ms 的指数分布
rng(33,'twister'); T=-10*log(rand(100000,3));
first=min(T,[],2); last=max(T,[],2);
disp([mean(first<=10) mean(last<=10)])
t=0:.1:40; figure; plot(t,1-exp(-3*t/10),t,(1-exp(-t/10)).^3)
legend('First','All'); xlabel('Deadline (ms)'); ylabel('CDF')
