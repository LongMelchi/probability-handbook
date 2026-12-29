% 行为真实行程 Y，列为编码器脉冲数 X
N=[6 2 0;2 8 2;0 4 8]; k=10;
v=N(:,k-8);
assert(sum(v)>0,'该条件没有观测')
p=v/sum(v); disp(p.')
figure; bar(9:11,p); xlabel('Y (cm)'); ylabel('Conditional probability')
