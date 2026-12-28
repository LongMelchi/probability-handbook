% Code probabilities for the four levels 0,...,3
p=[2 3 4 1]/10; k=0:3;
% Endpoint rules: (1,2], [1,2], (1,2), [1,2)
masks=[k>1 & k<=2; k>=1 & k<=2; k>1 & k<2; k>=1 & k<2];
prob=masks*p'; disp(prob')
assert(max(abs(prob-[.4;.7;0;.3]))<1e-12)
figure; bar(prob); xticklabels({'(1,2]','[1,2]','(1,2)','[1,2)'})
