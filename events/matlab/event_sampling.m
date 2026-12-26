% 独立、有放回地抽取编号。每次抽取都在同一件产品上判定两项缺陷。
seed = 2026;
n = 10000;
k = 2;
validateattributes(k,{'numeric'},{'scalar','real','integer','>=',0,'<=',5});
validateattributes(n,{'numeric'},{'scalar','real','integer','positive','finite'});
rng(seed,'twister');
draws = randi(20,n,1);
A = draws <= 8;
B = draws >= 9-k & draws <= 13-k;
hits = [A & B, A | B, xor(A,B), ~(A | B)];
assert(all(sum(hits(:,[1 3 4]),2) == 1));
theory = [k 13-k 13-2*k 7+k]/20;
steps = (1:n)';
frequencies = cumsum(hits,1)./steps;
counts = sum(hits,1);
labels = ["两项都有"; "至少一项"; "恰好一项"; "两项均无"];
disp(table(labels,counts',theory',frequencies(end,:)', ...
    'VariableNames',{'event','count','probability','frequency'}));
checkpoints = unique(min(n,[10 100 1000 n]));
disp(table(checkpoints',frequencies(checkpoints,2), ...
    'VariableNames',{'draws','atLeastOneFrequency'}));

figure('Name','至少一项缺陷的累计频率','Color','w');
semilogx(steps,frequencies(:,2),'Color',[0.13 0.46 0.72],'LineWidth',1.4);
yline(theory(2),'--','Color',[0.80 0.36 0.06],'LineWidth',1.6);
grid on;
ylim([0 1]);
xlabel('累计抽取次数（对数刻度）');
ylabel('累计频率');
title(sprintf('至少一项缺陷，交集为 %d 件',k));
legend('累计频率','理论概率','Location','best');
