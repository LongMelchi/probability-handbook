% Synthetic ten equally likely input records, 2-bit ADC, 1 V per code.
u=[.2 .6 1.1 1.3 1.8 2.1 2.4 2.6 2.9 3.7]; x=floor(u);
counts=accumarray(x'+1,1,[4 1]); p=counts/numel(x);
disp([(0:3)' counts p]); assert(isequal(counts,[2;3;4;1]) && abs(sum(p)-1)<1e-12)
figure; bar(0:3,p); xlabel('Code'); ylabel('Mass')
