% Every minute represents one time stamp in a day.
t=(0:1439)'; h=12*60;
groups=[t<h t>=h]; dup=[t<=h t>=h]; miss=[t<h t>h];
disp([sum(groups);sum(dup);sum(miss)])
assert(all(sum(groups,2)==1))
assert(isequal(t(sum(dup,2)==2),h) && isequal(t(sum(miss,2)==0),h))
figure; plot(t(719:723),[sum(dup(719:723,:),2) sum(miss(719:723,:),2)],'o-')
legend('Double count','Missing'); xlabel('Minute')
