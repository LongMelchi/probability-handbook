% 6.1.4 矩方程的选取与可识别性 · 固定种子的仿真数据
rng(6104,'twister'); N=30000;
A=2; B=1; s=1; x=B+A*sin(2*pi*rand(N,1))+s*randn(N,1);
a=linspace(0,sqrt(6),200); figure;
plot(a,sqrt(max(0,3-a.^2/2))); xlabel('A (V)'); ylabel('Noise SD (V)');
for n=[10 100 1000 10000]
    d=x(1:n)-mean(x(1:n)); v=mean(d.^2); k=mean(d.^4)-3*v^2;
    if k>0
        fprintf('%d: positive fourth cumulant\n',n);
        continue
    end
    Ah=(-8*k/3)^.25; r=v-Ah^2/2;
    if r<0
        fprintf('%d: negative noise variance\n',n);
    else
        disp([n,Ah,sqrt(r)]);
    end
end
