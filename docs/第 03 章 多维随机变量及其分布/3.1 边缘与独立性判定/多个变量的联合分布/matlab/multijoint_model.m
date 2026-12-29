% 枚举四种输入，行按 ABC 的二进制顺序排列
A=[0;0;1;1]; B=[0;1;0;1]; C=xor(A,B);
idx=1+4*A+2*B+C;
p=accumarray(idx,ones(4,1)/4,[8 1]);
disp([A B C]); disp(p.')
figure; bar(0:7,[p ones(8,1)/8]); xticks(0:7)
xticklabels(cellstr(dec2bin(0:7,3))); legend('XOR','Independent')
