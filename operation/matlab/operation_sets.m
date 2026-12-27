% 从 20 个等可能编号逐件判断
id = 1:20;
A = id <= 8;
B = id >= 7 & id <= 11;
zones = [A & ~B; A & B; ~A & B; ~A & ~B];
assert(all(sum(zones,1)==1))
events = [A|B; A&B; A&~B; B&~A; ~A; xor(A,B); ~(A|B); ~(A&B)];
names = {'union','both','A only','B only','not A','exactly one','neither','not both'};
N = sum(events,2);
assert(isequal(N',[11 2 6 3 12 9 9 18]))
for j = 1:numel(names)
    fprintf('%s (%g%%) %s\n',names{j},5*N(j),mat2str(id(events(j,:))));
end
figure; bar(N/20); xticks(1:8); xticklabels(names); ylim([0 1]); ylabel('Probability'); grid on
