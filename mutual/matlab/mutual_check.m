% Compare XOR, XNOR, and an independent fair lamp using eight equal-weight rows.
x=dec2bin(0:7)-'0'; A=x(:,1); B=x(:,2);
lamps=[xor(A,B) A==B x(:,3)];
joint=mean((A&B).*lamps,1); disp(joint)
assert(isequal(joint,[0 .25 .125]))
figure; bar(joint); yline(.125,'--'); xticklabels({'XOR','XNOR','Independent'})
