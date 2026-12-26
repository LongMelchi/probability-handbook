% 测温模型。改变 bias、sigma 或 tolerance，重新比较理论值和仿真频率。
truth = 25;
bias = 0;                   % 误差均值，单位为摄氏度
sigma = 0.5;                % 误差标准差，单位为摄氏度
tolerance = 0.5;            % 允许偏离真值的最大幅度
n = 10000;
seed = 2026;
validateattributes(truth, {'numeric'}, {'real','scalar','finite'});
validateattributes(bias, {'numeric'}, {'real','scalar','finite'});
validateattributes(sigma, {'numeric'}, {'real','scalar','finite','positive'});
validateattributes(tolerance, {'numeric'}, {'real','scalar','finite','nonnegative'});
validateattributes(n, {'numeric'}, {'real','scalar','positive','integer','finite'});

Phi = @(z) erfc(-z/sqrt(2))/2;
pLow = Phi((-tolerance-bias)/sigma);
pHigh = Phi((bias-tolerance)/sigma);
pOver = pLow+pHigh;
rng(seed, 'twister');
errors = bias + sigma*randn(n,1);
readings = truth + errors;
over = abs(errors) > tolerance;
running = cumsum(over)./(1:n)';
fprintf('P(low) = %.8f, P(high) = %.8f\n', pLow, pHigh);
fprintf('P(inside) = %.8f, P(outside) = %.8f\n', 1-pOver, pOver);
fprintf('simulated outside = %d/%d = %.8f\n', sum(over), n, running(end));
fprintf('theoretical standard deviation of frequency = %.8f\n',sqrt(pOver*(1-pOver)/n));

green = [0.06 0.39 0.31];
orange = [0.74 0.33 0.11];
figure('Name','读数与超限频率');
subplot(2,1,1);
idx = 1:min(100,n);
plot(idx,readings(idx),'.-','Color',green);
hold on;
bad = idx(over(idx));
plot(bad,readings(bad),'o','Color',orange);
yline(truth+tolerance,'--'); yline(truth-tolerance,'--');
xlabel('测量序号'); ylabel('读数 (℃)');
title('圆圈标出超限读数，两条虚线为允许范围的边界');
subplot(2,1,2);
semilogx(1:n,running,'.-','Color',green);
hold on;
yline(pOver,'--','Color',orange,'LineWidth',1.5);
ylim([0 1]); xlabel('累计测量次数（对数刻度）'); ylabel('超限比例');
legend('累计样本频率','理论超限概率','Location','best');
