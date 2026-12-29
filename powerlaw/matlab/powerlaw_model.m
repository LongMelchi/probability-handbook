% 示意仪表读数，独立均匀模型
rng(33,'twister'); U=4+2*rand(100000,1); I=1+rand(size(U));
P=U.*I; R=U./I; disp([mean(P<=8),mean(R<=4)])
figure; subplot(1,2,1); histogram(P,50); xlabel('W')
subplot(1,2,2); histogram(R,50); xlabel('Ohm')
