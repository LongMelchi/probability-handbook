% Merge unequal probability masses by output value
p=[.2 .3 .4 .1]; k=0:3;
high=floor(k/2); capped=min(k,2);
a=accumarray(high'+1,p'); b=accumarray(capped'+1,p');
disp(a'); disp(b')
assert(max(abs(a-[.5;.5]))<1e-12 && max(abs(b-[.2;.3;.5]))<1e-12)
assert(abs(sum(p(k>=2))-sum(p(k>2))-.4)<1e-12)
