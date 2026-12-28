% Compare ordered paths with their unordered groups for A through D.
N = 4;
[i,j] = ndgrid(1:N,1:N);
figure;
for replace = 0:1
    keep = (i~=j) | logical(replace);
    paths = [i(keep) j(keep)];
    [groups,~,which] = unique(sort(paths,2),'rows');
    counts = accumarray(which,1);
    total = size(paths,1);
    same = groups(:,1)==groups(:,2);
    assert(total==N*(N-1+replace))
    assert(all(counts(same)==1) && all(counts(~same)==2))
    assert(sum(same)==replace*N && sum(counts)==total)
    labels = cellstr(char('A'+groups-1));
    fprintf('replacement=%d, ordered=%d, groups=%d\n',replace,total,numel(counts))
    disp(table(labels,counts,counts/total,'VariableNames',{'Group','Paths','Probability'}))
    subplot(2,1,replace+1); bar(counts/total); ylim([0 .2]);
    xticks(1:numel(labels)); xticklabels(labels); ylabel('Probability');
    title(sprintf('Replacement = %d',replace))
end
