% Mutually exclusive events of probabilities p and 0.2.
p=(0:80)/100; joint=zeros(size(p)); product=.2*p;
disp([p(31) product(31)]); assert(isequal(find(joint==product),1))
figure; plot(p,joint,p,product); legend('Exclusive joint','Product'); xlabel('P(A)')
