energy=[3.3 29.7]; p=[.75 .25]; m=sum(p.*energy);
t=1:40; exact=arrayfun(@(u)sum(p(energy>=u)),t);
upper=min(1,m./t); disp([m exact(18) upper(18)])
assert(all(exact<=upper+1e-12) && abs(upper(18)-.55)<1e-12)
figure; plot(t,upper,t,exact); xlabel('Budget (mJ)'); legend('Markov','Exact')
