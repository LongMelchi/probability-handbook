% 随机试验 03 | 每轮恢复为原来 20 件，再固定首件 07。
% 使用基础函数。两种规则使用相同的均匀数以便对照。
rng(2026,'twister')
trials = 10000;
first = 7;
ids = 1:20;
remaining = ids(ids ~= first);
u = rand(1,trials);
secondWith = ids(1+floor(u*numel(ids)));
secondWithout = remaining(1+floor(u*numel(remaining)));
n = 1:trials;
fWith = cumsum(secondWith == first)./n;
fWithout = cumsum(secondWithout == first)./n;
theory = 1/numel(ids);
assert(all(fWithout == 0))
assert(all(fWith >= 0 & fWith <= 1))
assert(all(ismember(secondWith,ids)) && all(ismember(secondWithout,remaining)))
fprintf('With replacement: %d/%d = %.4f%% (theory %.2f%%)\n', ...
    sum(secondWith==first), trials, 100*fWith(end), 100*theory);
fprintf('Without replacement: %d/%d = %.4f%%\n',sum(secondWithout==first),trials,100*fWithout(end));
fprintf('P(no repeat in 20 independent rounds) = %.6f\n',(1-theory)^20);

figure('Name','Repeat frequency','Color','w')
plot(n,100*fWith,'Color',[0.06 0.39 0.31]); hold on
plot(n,100*fWithout,'Color',[0.35 0.41 0.37])
yline(100*theory,'--','Color',[0.74 0.33 0.11])
hold off
ylim([-0.5 max(8,100*max(fWith)+1)])
xlabel('Rounds'); ylabel('Cumulative repeat frequency (%)')
legend('Replacement','No replacement','Theoretical 5%','Location','best')
grid on
