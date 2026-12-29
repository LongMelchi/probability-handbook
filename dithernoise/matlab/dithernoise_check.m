% 误差相对原始输入计算，量化后不减掉抖动
rng(33,'twister'); n=200000; U=rand(n,2)-.5;
for x=[0 .1 .25 .5]
    noise=[zeros(n,1) U(:,1) sum(U,2)];
    e=floor(x+noise+.5)-x; mse=mean(e.^2);
    disp([x mean(e(:,3)) mse])
    assert(abs(mse(3)-.25)<.005 && abs(mse(2)-x*(1-x))<.005)
end
