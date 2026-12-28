% Fixed individual write rates. Increase joint failure from .02 to .10.
d=.02:.01:.10; cells=[.7+d;.2-d;.1-d;d];
assert(max(abs(sum(cells)-1))<1e-12)
disp(cells(:,[1 end]))
figure; plot(d,cells(1,:)-.72,d,cells(4,:)-.02,'--'); xlabel('Joint failure'); ylabel('Joint minus product')
