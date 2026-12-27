% First draw weighted, second uniform among the other three
w=1:5; prob=zeros(size(w));
for t=1:numel(w)
    first=[w(t) 1 1 1]/(w(t)+3);
    paths=diag(first)*(ones(4)-eye(4))/3;
    groups=triu(paths+paths',1);
    assert(abs(sum(groups(:))-1)<1e-12)
    prob(t)=sum(groups(1,:));
end
assert(max(abs(prob-(w+1)./(w+3)))<1e-12)
disp([w' prob'])
figure; plot(w,prob,'-o'); hold on; yline(0.5,'--'); ylim([0 1]); xlabel('Weight of A'); ylabel('P(A selected)');
