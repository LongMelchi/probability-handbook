X=[0 4 4 4 0 0;0 2 6 2 2 0];
raw=zeros(2,4); central=zeros(2,4);
for k=1:4
    raw(:,k)=mean(X.^k,2);
    central(:,k)=mean((X-mean(X,2)).^k,2);
end
disp(raw); disp(central)
figure; bar(central'); xlabel('Order'); ylabel('Central moment'); legend('A','B')
