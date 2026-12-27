% Synthetic logs: only A, both, only B, neither
A = (1:20)<=8;
B = (1:20)>=7 & (1:20)<=11;
quiet = [~(A|B); ~(A&B)];
assert(isequal(quiet,[~A&~B; ~A|~B]))
p = mean(quiet,2);
disp(p)
assert(isequal(p,[0.45;0.9]))
figure; bar(p); ylim([0 1]); xticks(1:2); xticklabels({'OR alarm','AND alarm'}); ylabel('Quiet fraction');
