% Synthetic ten equally likely input records, 2-bit ADC, 1 V per code.
u=[.2 .6 1.1 1.3 1.8 2.1 2.4 2.6 2.9 3.7]; x=floor(u);
hit=x>=2;
disp([(1:10)' u' x' hit'])
assert(isequal(x,[0 0 1 1 1 2 2 2 2 3]) && nnz(hit)==5)
figure; stairs(0:4,[0:3 3]); hold on; scatter(u,x,'filled'); xlabel('Input (V)'); ylabel('ADC code')
