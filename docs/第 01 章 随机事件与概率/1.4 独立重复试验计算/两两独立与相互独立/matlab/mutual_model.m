% Four input combinations. Lamp C lights when A and B disagree.
A=[0;0;1;1]; B=[0;1;0;1]; C=xor(A,B);
X=[A B C]; pairs=[mean(A&B) mean(A&C) mean(B&C)];
disp(X); disp([pairs mean(A&B&C) prod(mean(X))])
assert(all(pairs==.25) && mean(A&B&C)==0)
figure; imagesc(X); xticks(1:3); xticklabels({'A','B','C'})
