% 正态读数的密度直方图。所有读数都是仿真值，温度单位为摄氏度。
mu = 25;
sigma = 0.5;
n = 10000;
width = 0.2;                % 每一组的宽度，单位为摄氏度
seed = 2026;
validateattributes(mu, {'numeric'}, {'real','scalar','finite'});
validateattributes(sigma, {'numeric'}, {'real','scalar','positive','finite'});
validateattributes(n, {'numeric'}, {'real','scalar','positive','integer','finite'});
validateattributes(width, {'numeric'}, {'real','scalar','finite','positive'});

rng(seed, 'twister');
X = mu + sigma * randn(n,1);
% 让两幅图共用分组并覆盖所有样本，两侧至少保留四个标准差。
m = ceil(max([abs(X - mu); 4*sigma]) / width) + 1;
edges = mu + (-m:m)*width;
gridX = linspace(edges(1), edges(end), 1001);
density = exp(-0.5*((gridX-mu)/sigma).^2) / (sqrt(2*pi)*sigma);
sizes = unique([min(50,n), n]);
figure('Name','正态抽样与组距');
for j = 1:numel(sizes)
    k = sizes(j);
    sample = X(1:k);
    counts = histcounts(sample, edges);
    heights = counts ./ (k*diff(edges));
    totalArea = sum(heights .* diff(edges));
    assert(sum(counts) == k && abs(totalArea-1) < 1e-10);
    fprintf('n = %d, mean = %.6f, area = %.8f\n', k, mean(sample), totalArea);
    if k > 1
        fprintf('sample variance (n-1) = %.6f\n', var(sample,0));
    else
        fprintf('sample variance (n-1) undefined for n = 1\n');
    end
    subplot(1,numel(sizes),j);
    histogram(sample, edges, 'Normalization','pdf', 'FaceColor',[0.35 0.65 0.53]);
    hold on;
    plot(gridX, density, 'Color',[0.74 0.33 0.11], 'LineWidth',1.8);
    xlim([edges(1),edges(end)]);
    xlabel('读数 (℃)'); ylabel('密度 (1/℃)');
    title(sprintf('前 %d 次测量', k));
    legend('频率 / 组距','理论密度','Location','best');
end
