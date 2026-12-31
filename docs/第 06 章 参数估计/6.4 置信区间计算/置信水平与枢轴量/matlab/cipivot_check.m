% 6.4.1 置信水平与枢轴量 · 仿真数据
clear; close all; rng(6401, 'twister');
z=sqrt(2)*erfinv(.95);
for mu=[.4 4]
    m=mu+mean(randn(16,10000),1); h=z/4;
    hit=(m-h<=mu & mu<=m+h);
    assert(isequal(hit,abs(4*(m-mu))<=z));
    assert(abs(mean(hit)-.95)<.012);
end
disp('Check passed');
