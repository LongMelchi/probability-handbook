% 合并正态误差和泊松计数
rng(33,'twister'); Z=randn(100000,2)*[3;4]; disp(std(Z,1))
k=0:12; p=@(a) exp(-a)*a.^k./factorial(k);
v=conv(p(2),p(3)); figure; bar(k,v(1:13)); xlabel('Count')
disp(v(6))
