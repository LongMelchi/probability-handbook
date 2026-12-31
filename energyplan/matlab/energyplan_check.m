p=@(n,B) gammainc((B-8*n)/2,n,'upper');
assert(p(100,1033)>.05 && p(100,1034)<=.05)
n=1:400; risk=p(n,10.5*n);
candidate=ceil((2*sqrt(2)*erfcinv(.1)/.5)^2);
first=find(risk<=.05,1);
disp([candidate first risk(44) risk(47) risk(48)])
assert(candidate==44 && first==48)
