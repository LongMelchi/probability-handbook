% Test normalization and nonnegativity separately.
w=[2 3 4 1]; c=1/sum(w);
P=[c*w; .08*w; .2 .3 .6 -.1];
valid=all(P>=0,2) & abs(sum(P,2)-1)<1e-12;
disp([P sum(P,2) valid]); assert(isequal(valid,logical([1;0;0])))
tail=fliplr(cumsum(fliplr(P(1,:)))); disp(tail)
figure; stairs(0:4,[tail 0]); xlabel('Integer lower bound'); ylabel('Upper tail')
