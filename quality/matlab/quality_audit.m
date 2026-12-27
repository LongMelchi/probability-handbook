% Audit all proposed union sizes.
u=(0:20)'; k=13-u; cells=[8-k k 5-k 20-u];
valid=all(cells>=0,2);
assert(isequal(u(valid),(8:13)'))
assert(all(sum(cells(valid,:),2)==20))
disp([u(valid) cells(valid,:)])
figure; bar(u(valid),cells(valid,:),'stacked'); xlabel('Union count'); ylabel('Count'); legend('A only','Both','B only','Neither');
