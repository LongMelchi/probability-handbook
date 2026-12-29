% 行为 Y，列为 X，首行首列均从码 0 开始
N=[4 2 0;1 5 2;0 2 4];
P=N/sum(N,'all');
disp([P sum(P,2);sum(P,1) 1])
disp([trace(P),1-trace(P),P(3,3)])
figure; imagesc(0:2,0:2,P); axis xy; colorbar
xticks(0:2); yticks(0:2); xlabel('X'); ylabel('Y')
