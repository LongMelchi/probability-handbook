% 7.4.3 分组、参数估计与自由度 · 仿真数据
clear; close all; rng(7403, 'twister');
O=[151 144 73 25 5 1 1];
for k=6:-1:3
    p=exp(-1)./factorial(0:k-1);
    E=sum(O)*[p 1-sum(p)];
    counts=[O(1:k) sum(O(k+1:end))];
    fprintf('Tail >= %d, min E = %.4f, fixed df = %d, fitted df = %d\n',k,min(E),k,k-1);
    subplot(2,2,7-k); bar(0:k,[counts;E]'); title(sprintf('Last group >= %d',k));
end
