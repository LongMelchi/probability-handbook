[H,A,B]=ndgrid([-1 1]); L=2*H(:)+A(:)+3; R=2*H(:)+B(:)+2;
v=mean((L-mean(L)).*(R-mean(R)));
w=mean(L.*R)-mean(L)*mean(R);
disp([mean(L.*R) v w]); assert(v==4 && v==w)
C=cov([L -R],1); assert(C(1,2)==-4)
