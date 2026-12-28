% Code probabilities for the four levels 0,...,3
p=[2 3 4 1]/10; k=0:3;
% Candidate right-continuous step CDFs with zero left tail
values=[cumsum(p);.2 .5 .4 1;.2 .5 .9 .95];
jumps=diff([zeros(3,1) values],1,2);
ok=all(jumps>=0,2) & abs(values(:,end)-1)<1e-12;
disp([values ok]); assert(isequal(ok,logical([1;0;0])))
figure; stairs([-1 k 4],[zeros(3,1) values values(:,end)]'); legend('Valid','Decreases','Wrong limit')
