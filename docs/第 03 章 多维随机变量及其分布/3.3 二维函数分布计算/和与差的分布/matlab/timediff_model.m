% 与网页相同的伪随机序列，每行两个独立均匀输入
seed=33; n=2000; z=zeros(2*n,1);
for k=1:2*n
    seed=mod(1664525*seed+1013904223,2^32);
    z(k)=(seed+0.5)/2^32-0.5;
end
Z=reshape(z,2,[]).';
step=1; diffTime=step*(Z(:,1)-Z(:,2));
x=linspace(-step,step,501);
figure; histogram(diffTime,32,'Normalization','pdf'); hold on
plot(x,(step-abs(x))/step^2,'LineWidth',2); xlabel('Difference (ms)')
disp(nnz(abs(diffTime)<=.5))
