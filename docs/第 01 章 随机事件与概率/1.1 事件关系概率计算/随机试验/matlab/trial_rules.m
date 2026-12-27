% 随机试验 01、02 | 候选编号与记录方式。使用 MATLAB 基础函数。
% 一次试验固定首件为 07，只模拟第二次抽取。所有数据均为仿真。
N = 20;
first = 7;
ids = 1:N;
withPool = ids;
withoutPool = ids(ids ~= first);
pWith = mean(withPool == first);
pWithout = mean(withoutPool == first);
assert(numel(withPool) == 20 && numel(withoutPool) == 19)
assert(pWith == 1/20 && pWithout == 0)
fprintf('First %02d | replacement %d choices, %.2f%% | no replacement %d choices, %.2f%%\n', ...
    first, numel(withPool), 100*pWith, numel(withoutPool), 100*pWithout);

% 换一项试验。每次独立抽一件，放回、混匀后再抽。
% 01 到 05 预先标为不合格。两种记录使用相同的抽样序列。
rng(2026,'twister')
obs = ids(randi(N,1,12));
failed = obs <= 5;
assert(mean(ids <= 5) == 1/4)
disp(table((1:numel(obs))',obs',failed','VariableNames',{'Trial','ItemID','Failed'}))

figure('Name','Trial rules','Color','w')
subplot(2,1,1)
plot(ids,ones(1,N),'o','MarkerSize',8)
hold on
plot(withoutPool,zeros(size(withoutPool)),'o','MarkerSize',8)
plot(first,0,'rx','MarkerSize',10,'LineWidth',2)
hold off
xlim([0.5 N+0.5]); ylim([-0.5 1.5])
xticks(ids); yticks([0 1]); yticklabels({'No replacement','Replacement'})
xlabel('Candidate ID'); title('Second draw after 07 (cross = unavailable)')
subplot(2,1,2)
stem(1:numel(obs),obs,'filled')
hold on
plot(find(failed),obs(failed),'ro','MarkerSize',10,'LineWidth',1.5)
yline(5.5,'--')
hold off
ylim([0 N+1]); xticks(1:numel(obs))
xlabel('Trial'); ylabel('Item ID'); title('Same observations, red rings mark IDs 01 to 05')
