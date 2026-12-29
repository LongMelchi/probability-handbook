% 每批取 n 个独立的定位读数，重复 5000 批
rng(41,'twister'); n=16; e=.5;
M=mean(2*randn(5000,n),2);
disp([mean(abs(M)>e) erfc(e*sqrt(n/8))])
figure; histogram(M,30); xlabel('Mean error (m)'); ylabel('Batches')
