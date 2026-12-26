% 对同一批 20 件产品逐件判定。每个编号恰好属于四个区域之一。
ids = 1:20;
A = ids <= 8;
overlap = (0:5)';
regions = zeros(numel(overlap),4);
isIndependent = false(size(overlap));
for row = 1:numel(overlap)
    k = overlap(row);
    B = ids >= 9-k & ids <= 13-k;
    membership = [A & ~B; A & B; ~A & B; ~(A | B)];
    assert(all(sum(membership,1) == 1));
    assert(isequal(~(A | B),~A & ~B) && isequal(~(A & B),~A | ~B));
    regions(row,:) = sum(membership,2)';
    assert(isequal(regions(row,:),[8-k k 5-k 7+k]));
    isIndependent(row) = nnz(A & B)*numel(ids) == nnz(A)*nnz(B);
end
atLeastOne = sum(regions(:,1:3),2);
exactlyOne = regions(:,1) + regions(:,3);
assert(isequal(atLeastOne,13-overlap) && isequal(exactlyOne,13-2*overlap));
assert(isequal(isIndependent,overlap == 2));
disp(table(overlap,regions(:,1),regions(:,2),regions(:,3),regions(:,4), ...
    atLeastOne,exactlyOne,isIndependent,'VariableNames', ...
    {'k','onlyA','both','onlyB','neither','atLeastOne','exactlyOne','independent'}));

figure('Name','事件关系与交集件数','Color','w');
bar(overlap,regions,'stacked');
colororder([0.13 0.46 0.72; 0.08 0.54 0.47; 0.92 0.58 0.17; 0.80 0.84 0.87]);
xlabel('交集件数 k');
ylabel('产品件数');
title('两项缺陷各自的件数不变，重叠部分发生变化');
xticks(overlap);
ylim([0 20]);
legend('仅外观','两项都有','仅尺寸','两项均无','Location','southoutside','Orientation','horizontal');
