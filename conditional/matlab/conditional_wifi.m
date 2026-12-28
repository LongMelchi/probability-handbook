% Synthetic, equal-duration video windows. One row per window.
% W: weak Wi-Fi. C: playback stalled at least once.
id=(1:100)';
W=id<=20;
C=id<=8 | (id>20 & id<=22);
counts=[nnz(W&C) nnz(W&~C);nnz(~W&C) nnz(~W&~C)];
disp('Rows: weak / not weak. Columns: stall / no stall.')
disp(counts)
assert(isequal(counts,[8 12;2 78]))
p=[mean(C),mean(C(W)),mean(C(~W)),mean(W(C))];
disp('P(C), P(C|W), P(C|not W), P(W|C)')
disp(p)
assert(max(abs(p-[.10 .40 .025 .80]))<1e-12)
assert(abs(mean(C&W)-mean(W)*mean(C(W)))<1e-12)
% Guard the denominator when testing a different filter.
keep=id>100;
if ~any(keep)
    disp('Empty selection: conditional proportion undefined.')
end
figure; bar(100*p)
xticklabels({'All','Weak','Not weak','Weak given stall'})
ylabel('Percent'); ylim([0 100]); grid on;
