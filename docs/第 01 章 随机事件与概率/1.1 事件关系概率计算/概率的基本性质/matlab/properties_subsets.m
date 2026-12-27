% All subsets; weights are percentage points.
E=dec2bin(0:15,4)=='1'; w=[10;20;30;40];
P=double(E)*w; Q=double(~E)*w;
assert(all(P+Q==100) && P(1)==0 && P(end)==100)
assert(all(P>=0 & P<=100))
disp([P Q])
figure; bar(0:15,[P Q],'stacked'); xlabel('Subset index'); ylabel('Percent'); legend('Event','Complement');
