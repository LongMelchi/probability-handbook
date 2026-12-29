% 构造边缘相同的独立联合表
P=[4 2 0;1 5 2;0 2 4]/20;
Q=sum(P,2)*sum(P,1);
disp([P(3,3),Q(3,3)])
figure; imagesc(0:2,0:2,P-Q); axis xy; colorbar;
xticks(0:2); yticks(0:2); xlabel('X'); ylabel('Y'); title('P - Q')
