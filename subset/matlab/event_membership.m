% 行为编号，列为事件。绿色表示属于该事件。
ids=(1:20)';
M=[false(20,1),ids==3,ids<=5,mod(ids,2)==0,true(20,1)];
p=mean(M,1);
assert(isequal(sum(M,1),[0 1 5 10 20]))
assert(isequal(M(3,:),logical([0 1 1 0 1])))
disp(p)
figure('Color','w')
imagesc(M); colormap([.96 .95 .92;.06 .39 .31])
xticks(1:5); xticklabels({'Empty','03','01-05','Even','All'})
yticks(1:20); ylabel('Outcome ID'); title('Green = membership')
weights=1+double(ids<=5);
pWeighted=sum(weights(ids<=5))/sum(weights);
assert(abs(pWeighted-.4)<1e-12)
disp(pWeighted)
