% 20 件等可能产品，A 固定有 8 件，改变 B 中的件数与交集大小
N=20; a=8;
result=[];
for b=0:N
    for k=max(0,a+b-N):min(a,b)
        counts=[a-k k b-k N-a-b+k];
        assert(all(counts>=0) && sum(counts)==N)
        result(end+1,:)=[b k counts (a+b-k)/N];
    end
end
% 列 1、2 为 b 和 k，列 3:6 为四区件数，列 7 为覆盖概率
disp(result((result(:,1)==5 & result(:,2)==0) | ...
    (result(:,1)==12 & result(:,2)<=1),:))
opposite=result(:,2)==0 & result(:,6)==0;
assert(nnz(opposite)==1 && result(opposite,1)==12)
figure('Color','w')
scatter(result(:,1),result(:,2),50,result(:,7),'filled')
hold on
plot(12,0,'ko','MarkerSize',13,'LineWidth',2)
xlabel('Size of B'); ylabel('Overlap'); title('Coverage probability')
colorbar; grid on; ylim([-0.5 8.5])
