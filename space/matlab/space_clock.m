% 样本空间与样本点 | 同一批模拟到达时刻，不同记录精度
% 单位 ms，均匀分布在 [0,60)，向下取整，左闭右开。
rng(2026,'twister')
T = 60;
t0 = 23.4;
steps = [10 5 1];
n = 10000;
times = T*rand(n,1);
figure('Name','One sample, three clocks','Color','w')
for i = 1:numel(steps)
    d = steps(i);
    assert(mod(T,d)==0 && t0>=0 && t0<T)
    left = floor(t0/d)*d;
    right = left+d;
    records = floor(times/d)*d;
    hit = records==left;
    assert(isequal(hit,times>=left & times<right))
    assert(all(records>=0 & records<T))
    p = d/T;
    fprintf('Step %g ms | [%g,%g) | %d labels | p=%.6f | hits=%d/%d\n', ...
        d,left,right,T/d,p,sum(hit),n);
    counts = histcounts(times,0:d:T);
    assert(sum(counts)==n && counts(left/d+1)==sum(hit))
    subplot(3,1,i)
    bar(0:d:T-d,counts/n,0.85,'FaceColor',[0.06 0.39 0.31]); hold on
    bar(left,sum(hit)/n,0.7*d,'FaceColor',[0.74 0.33 0.11])
    yline(p,'--'); hold off
    xlim([-d/2 T-d/2]); ylabel('Frequency')
    title(sprintf('Step %g ms, selected label %g ms',d,left))
end
xlabel('Recorded time (ms)')
