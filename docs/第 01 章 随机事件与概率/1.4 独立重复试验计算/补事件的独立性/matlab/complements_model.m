% Rows: A succeeds or fails. Columns: B succeeds or fails.
p=.9; q=.8; M=[p;1-p]*[q 1-q]; disp(M)
assert(abs(sum(M(:))-1)<1e-12 && abs(M(2,2)-.02)<1e-12)
figure; bar(M,'stacked'); xticklabels({'A succeeds','A fails'}); legend('B succeeds','B fails')
