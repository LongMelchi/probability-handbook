% Conditional independence given each state, evidence abnormal / abnormal / normal
p=.1; L=[.8 .2;.8 .2;.2 .8]; history=p;
for k=1:size(L,1)
    p=p*L(k,1)/(p*L(k,1)+(1-p)*L(k,2));
    history(end+1)=p;
end
disp(history)
assert(max(abs(history-[.1 4/13 .64 4/13]))<1e-12)
figure; plot(0:3,history,'o-'); ylim([0 1]); xlabel('Test count')
