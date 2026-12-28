% Sequential parcel locker test. Each rate is conditional on reaching that step.
p=[.9 .8 .95]; pass=cumprod(p);
leaves=[1-pass(1) pass(1)-pass(2) pass(2)-pass(3) pass(3)];
assert(abs(sum(leaves)-1)<1e-12 && max(abs(leaves-[.1 .18 .036 .684]))<1e-12)
disp(1000*leaves)
figure; bar(leaves); xticklabels({'Scan fail','Auth fail','Door fail','Success'})
