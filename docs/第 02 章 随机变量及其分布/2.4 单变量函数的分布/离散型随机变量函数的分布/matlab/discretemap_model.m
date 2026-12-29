% Uniform draw from ten synthetic input voltages, 2-bit ADC
v=[.2 .6 1.1 1.3 1.8 2.1 2.4 2.6 2.9 3.7];
codes=floor(v); p=accumarray(codes'+1,ones(numel(v),1),[4 1])/numel(v);
disp([(0:3)' p]); assert(max(abs(p-[.2;.3;.4;.1]))<1e-12)
figure; bar(0:3,p); xlabel('ADC code'); ylabel('Probability')
