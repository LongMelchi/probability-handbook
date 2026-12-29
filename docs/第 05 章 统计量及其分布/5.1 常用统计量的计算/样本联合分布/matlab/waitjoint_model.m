rng(41); B=30000; u=6*rand(B,5);
counts=[5 3 1]; freq=zeros(1,3);
for j=1:3
    freq(j)=mean(all(u(:,1:counts(j))<=2,2));
end
disp([freq;(1/3).^counts])
figure; bar([freq;(1/3).^counts]'); legend('Simulated','Model')
xticklabels({'5 groups','3 groups','1 group'})
