% 每组包含两次制动，改变瓷砖组数
K=1:7; avg=zeros(size(K));
for k=K
    Y=[repmat([7 9],1,8-k),repmat([12 16],1,k)];
    avg(k)=mean(Y);
end
disp(avg(2))
figure; plot(K/8,avg,'o-',K/8,11*ones(size(K)),'--')
xlabel('Tile probability'); ylabel('Mean (cm)')
