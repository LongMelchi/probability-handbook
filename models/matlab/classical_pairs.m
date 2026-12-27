% 一行是一组抽取结果。每组开始前恢复原有的 10 件零件。
seed = 2026;
n = 10000;
eventIndex = 1;  % 1 至少一次，2 恰好一次，3 两次，4 零次
validateattributes(n,{'numeric'},{'scalar','real','integer','positive','finite'});
validateattributes(eventIndex,{'numeric'},{'scalar','real','integer','>=',1,'<=',4});
rng(seed,'twister');

% 不放回时只列较小编号在前的组合。有放回时保留抽取次序。
pairs = nchoosek(1:10,2);
[first,second] = ndgrid(1:10,1:10);
ordered = [first(:),second(:)];
spaces = {pairs,ordered};
rules = ["不放回"; "有放回"];
labels = ["至少一次"; "恰好一次"; "两次"; "零次"];
events = @(k) [k>=1,k==1,k==2,k==0];
expected = [24 21 3 21; 51 42 9 49];
steps = (1:n)';
theory = zeros(2,4);
counts = zeros(2,4);
frequencies = zeros(n,2);

for rule = 1:2
    space = spaces{rule};
    total = size(space,1);
    k = sum(space<=3,2);
    favorable = sum(events(k),1);
    assert(isequal(favorable,expected(rule,:)));
    theory(rule,:) = favorable/total;

    % 每次独立地抽取一行。行内的放回规则已由样本空间确定。
    sample = randi(total,n,1);
    hits = events(k(sample));
    assert(all(sum(hits(:,2:4),2)==1));
    counts(rule,:) = sum(hits,1);
    frequencies(:,rule) = cumsum(hits(:,eventIndex))./steps;
    disp(rules(rule));
    disp(table(labels,favorable',repmat(total,4,1),theory(rule,:)', ...
        counts(rule,:)',counts(rule,:)'/n,'VariableNames', ...
        {'event','favorable','total','probability','count','frequency'}));
end

figure('Name','抽样规则与累计频率','Color','w');
tiledlayout(2,1);
for rule = 1:2
    nexttile;
    semilogx(steps,frequencies(:,rule),'Color',[0.06 0.39 0.31],'LineWidth',1.2);
    yline(theory(rule,eventIndex),'--','Color',[0.74 0.33 0.10],'LineWidth',1.5);
    grid on;
    ylim([0 1]);
    title(rules(rule)+" · "+labels(eventIndex)+"抽到不合格件");
    xlabel('累计试验次数（对数刻度）');
    ylabel('频率');
    legend('累计频率','理论概率','Location','best');
end
