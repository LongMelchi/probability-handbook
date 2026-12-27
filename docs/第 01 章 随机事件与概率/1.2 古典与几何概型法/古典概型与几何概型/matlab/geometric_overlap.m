% 两信号独立、均匀地在 60 秒内启动。配对规则为时间差的绝对值不超过 d。
seed = 2026;
n = 10000;
T = 60;
d = 10;
validateattributes(n,{'numeric'},{'scalar','real','integer','positive','finite'});
validateattributes(d,{'numeric'},{'scalar','real','finite','>=',0,'<=',T});
rng(seed,'twister');
x = T*rand(n,1);
y = T*rand(n,1);
gap = abs(x-y);
success = gap<=d;

% 对每个容差复用同一组时刻，从小到大放宽配对条件。
tolerances = unique([0:T,d])';
theory = 1-((T-tolerances)/T).^2;
counts = arrayfun(@(a) nnz(gap<=a),tolerances);
frequencies = counts/n;
assert(all(diff(counts)>=0) && counts(end)==n);
assert(theory(1)==0 && theory(end)==1);
assert(nnz(success)==counts(tolerances==d));
report = ismember(tolerances,[0 10 20 30 60 d]);
disp(table(tolerances(report),theory(report),counts(report),frequencies(report), ...
    'VariableNames',{'seconds','probability','count','frequency'}));

figure('Name','信号配对与容差','Color','w','Position',[120 120 950 430]);
tiledlayout(1,2);
nexttile;
% 仅绘制前 1000 组，统计使用全部 n 组。
shown = (1:n)'<=1000;
hit = shown & success;
miss = shown & ~success;
scatter(x(miss),y(miss),9,[0.67 0.70 0.68],'filled');
hold on;
scatter(x(hit),y(hit),10,[0.06 0.39 0.31],'filled');
plot([0 T-d],[d T],'Color',[0.74 0.33 0.10],'LineWidth',1.5);
plot([d T],[0 T-d],'Color',[0.74 0.33 0.10],'LineWidth',1.5);
axis equal;
axis([0 T 0 T]);
xlabel('X（秒）');
ylabel('Y（秒）');
title(sprintf('前 %d 组，容差 %g 秒',nnz(shown),d));
legend('未配对','配对成功','边界','Location','southoutside','Orientation','horizontal');

nexttile;
plot(tolerances,theory,'Color',[0.06 0.39 0.31],'LineWidth',1.6);
hold on;
plot(tolerances,frequencies,'.','Color',[0.74 0.33 0.10],'MarkerSize',10);
xline(d,'--');
axis([0 T 0 1]);
grid on;
xlabel('容差（秒）');
ylabel('概率或频率');
title(sprintf('全部 %d 组',n));
legend('理论概率','模拟频率','当前容差','Location','southoutside','Orientation','horizontal');
