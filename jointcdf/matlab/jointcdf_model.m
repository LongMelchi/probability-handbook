% 按 Y、X 排序后展开成同步记录，比较累计次数和直接筛选
N=[4 2 0;1 5 2;0 2 4];
[X,Y]=meshgrid(0:2);
pairs=repelem([reshape(X.',[],1),reshape(Y.',[],1)],reshape(N.',[],1),1);
F=@(x,y) mean(pairs(:,1)<=x & pairs(:,2)<=y);
disp(pairs(10,:))
disp(F(1,1))
figure; imagesc(0:2,0:2,cumsum(cumsum(N,1),2)/sum(N,'all'));
axis xy; xticks(0:2); yticks(0:2); xlabel('X'); ylabel('Y'); colorbar
