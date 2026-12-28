% Simulated drive diagnostics. Rows: failed, healthy. Columns: alert, quiet.
N=10000; f=.01; s=.9; r=.02;
M=N*[f*s f*(1-s);(1-f)*r (1-f)*(1-r)];
disp(M); disp(M(1,1)/sum(M(:,1)))
assert(max(abs(M(:)-[90;198;10;9702]))<1e-9)
figure; bar(M(:,1)); xticklabels({'True alerts','False alerts'})
