% Improve one conditional success rate at a time by five percentage points.
p=[.9 .8 .95]; base=prod(p);
changed=min(1,repmat(p,3,1)+.05*eye(3));
gain=prod(changed,2)-base;
disp(100*gain)
assert(max(abs(gain-[.038;.04275;.036]))<1e-12)
figure; bar(100*gain); ylabel('Gain (percentage points)'); xticklabels({'Scan','Auth','Door'})
