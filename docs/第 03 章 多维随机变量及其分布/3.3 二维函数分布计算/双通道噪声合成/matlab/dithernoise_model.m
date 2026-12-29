% 与网页相同的伪随机序列，每行两个独立均匀输入
seed=33; n=2000; z=zeros(2*n,1);
for k=1:2*n
    seed=mod(1664525*seed+1013904223,2^32);
    z(k)=(seed+0.5)/2^32-0.5;
end
Z=reshape(z,2,[]).';
D=sum(Z,2); disp(nnz(abs(D)<=.5))
figure; histogram(D,-1:1/16:1,'Normalization','pdf'); hold on
plot([-1 0 1],[0 1 0],'LineWidth',2); xlabel('LSB')
