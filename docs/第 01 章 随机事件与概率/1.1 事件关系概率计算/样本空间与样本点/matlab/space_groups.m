% 样本空间与样本点 | 从等可能的编号到合并后的记录
% 精确枚举，不使用实测数据。需要 MATLAB 基础函数。
items = 1:20;
failed = items <= 5;
pStatus = [sum(failed), sum(~failed)]/numel(items);
assert(isequal(pStatus,[0.25 0.75]))
fprintf('20 item IDs -> fail %.2f, pass %.2f\n',pStatus);

% 另取 4 件产品。1、2 不合格，3、4 合格。
% 第一列和第二列分别表示第一件和第二件。
[a,b] = ndgrid(1:4,1:4);
pairs = [a(:) b(:)];
figure('Name','Sample spaces','Color','w')
for mode = 1:2
    if mode == 1
        raw = pairs;
        label = 'With replacement';
    else
        raw = pairs(pairs(:,1) ~= pairs(:,2),:);
        label = 'Without replacement';
    end
    total = size(raw,1);
    % 每行按编号从小到大排列，保留重复值，再按行合并。
    [labels,~,group] = unique(sort(raw,2),'rows');
    weights = accumarray(group,1);
    pUnordered = weights/total;
    k = sum(raw <= 2,2);
    counts = accumarray(k+1,1,[3 1]);
    pK = counts/total;
    assert(abs(sum(pK)-1)<1e-12 && abs(sum(pUnordered)-1)<1e-12)
    if mode == 1
        assert(total==16 && size(labels,1)==10)
        assert(isequal(counts,[4;8;4]))
        assert(all(weights(labels(:,1)==labels(:,2))==1))
        assert(all(weights(labels(:,1)~=labels(:,2))==2))
    else
        assert(total==12 && size(labels,1)==6)
        assert(isequal(counts,[2;8;2]) && all(weights==2))
    end
    fprintf('%s: ordered %d, unordered %d, K counts [%d %d %d]\n', ...
        label,total,size(labels,1),counts(1),counts(2),counts(3));
    disp(table(labels,weights,pUnordered))
    subplot(1,2,mode)
    bar(0:2,pK,0.65,'FaceColor',[0.06 0.39 0.31])
    xticks(0:2); ylim([0 1]); grid on
    xlabel('Number of failed draws K'); ylabel('Probability'); title(label)
end
