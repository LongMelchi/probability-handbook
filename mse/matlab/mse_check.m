% All 16 equiprobable noise sequences for four independent readings
noise=6*(dec2bin(0:15,4)-'0')-3; err=4+noise;
a=mean(mean(err,2).^2); b=mean((err(:,1)-4).^2);
c=mean((mean(err,2)-4).^2); disp([a b c])
assert(isequal([a b c],[18.25 9 2.25]))
