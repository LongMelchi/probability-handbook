rng(33,'twister'); T=-10*log(rand(100000,3));
p=1-exp(-1); target=[1-exp(-3),p^3];
freq=[mean(any(T<=10,2)) mean(all(T<=10,2))];
assert(max(abs(freq-target))<.01)
sync=repmat(T(:,1),1,3);
assert(all(min(sync,[],2)==max(sync,[],2)))
disp([target;p p])
