% Two independent positions on the original stick. Integer grid approximates area.
m=500; t=((1:m)-0.5)/m;
[X,Y]=meshgrid(t); a=min(X,Y); b=abs(X-Y); c=1-max(X,Y);
ok=(a<0.5 & b<0.5 & c<0.5);
p=mean(ok(:)); disp([p 1/4])
assert(abs(p-1/4)<3/m)
assert(max([.30 .35 .35])<.5 && ~(max([.25 .50 .25])<.5))
figure; imagesc(t,t,ok); axis xy equal tight; xlabel('x'); ylabel('y')
colormap([.96 .94 .89; .06 .41 .32]); title('Triangle possible');
