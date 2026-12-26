% 密度、分布函数、区间概率与标准化。可自行设置读数区间 [a,b]。
mu = 25;
sigma = 0.5;
a = 24.5;
b = 25.5;
validateattributes(mu, {'numeric'}, {'real','scalar','finite'});
validateattributes(sigma, {'numeric'}, {'real','scalar','positive','finite'});
validateattributes(a, {'numeric'}, {'real','scalar','finite'});
validateattributes(b, {'numeric'}, {'real','scalar','finite','>=',a});

phi = @(z) exp(-z.^2/2)/sqrt(2*pi);
Phi = @(z) erfc(-z/sqrt(2))/2;
f = @(x) phi((x-mu)/sigma)/sigma;
F = @(x) Phi((x-mu)/sigma);
za = (a-mu)/sigma;
zb = (b-mu)/sigma;
% 在右尾用对称性，避免两个极接近 1 的数相减。
if za >= 0
    pInterval = Phi(-za)-Phi(-zb);
else
    pInterval = F(b)-F(a);
end
pOutside = Phi(za)+Phi(-zb);
assert(abs(pInterval + pOutside - 1) < 1e-12);
fprintf('z = [%.6f, %.6f], F(a) = %.8f, F(b) = %.8f\n',za,zb,F(a),F(b));
fprintf('P(inside) = %.8f, P(outside) = %.8f\n', pInterval, pOutside);
fprintf('phi(0) = %.8f, Phi(0) = %.8f\n',phi(0),Phi(0));
for k = 1:3
    fprintf('k = %d, coverage = %.8f\n', k, 2*Phi(k)-1);
end

x = linspace(min(mu-4*sigma,a),max(mu+4*sigma,b),1601);
segment = linspace(a,b,501);
green = [0.06 0.39 0.31];
orange = [0.74 0.33 0.11];
figure('Name','同一事件的三种表示');
subplot(3,1,1);
area(segment, f(segment), 'FaceColor',[0.78 0.88 0.81], 'EdgeColor','none');
hold on;
plot(x,f(x),'Color',green,'LineWidth',1.8);
xline(a,'--'); xline(b,'--');
xlim([x(1) x(end)]); ylabel('密度 (1/℃)');
title(sprintf('读数区间 [%.3g, %.3g] ℃ 的概率为 %.6f',a,b,pInterval));
subplot(3,1,2);
plot(x,F(x),'Color',green,'LineWidth',1.8);
hold on;
plot([a b],[F(a) F(b)],'o','Color',orange,'MarkerFaceColor',orange);
plot([a b b],[F(a) F(a) F(b)],'--','Color',orange,'LineWidth',1.5);
xlim([x(1) x(end)]); ylim([0 1]); ylabel('F(x)'); xlabel('读数 (℃)');
subplot(3,1,3);
z = (x-mu)/sigma;
subZ = (segment-mu)/sigma;
area(subZ,phi(subZ),'FaceColor',[0.78 0.88 0.81],'EdgeColor','none');
hold on;
plot(z,phi(z),'Color',green,'LineWidth',1.8);
xline(za,'--'); xline(zb,'--');
xlim([z(1) z(end)]); ylabel('标准正态密度'); xlabel('标准化读数 z');
