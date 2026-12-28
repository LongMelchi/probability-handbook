% T in ms. F(t) = t^2/16 on [0,4].
F=@(t) (min(4,max(0,t))/4).^2;
% Floor to a whole millisecond. P(T=4)=0.
p=diff(F(0:4)); disp(p)
continuous=F(3)-F(1); discrete=sum(p(3:4));
disp([continuous discrete]); assert(continuous==.5 && discrete==.75)
assert(sum(p)==1 && p(3)==5/16)
figure; bar(0:3,p); xlabel('Recorded ms'); ylabel('Mass')
