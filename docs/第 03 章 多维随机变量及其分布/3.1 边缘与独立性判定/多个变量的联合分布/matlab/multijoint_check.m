% 各取两列，枚举对应的二维概率表
A=[0;0;1;1]; B=[0;1;0;1]; Z=[A B xor(A,B)];
pairs=nchoosek(1:3,2);
for k=1:3
    P=accumarray(Z(:,pairs(k,:))+1,ones(4,1)/4,[2 2]);
    disp(P); assert(all(P==1/4,'all'))
end
p111=mean(all(Z==1,2)); p000=mean(all(Z==0,2));
disp([p111 p000 prod(mean(Z))])
assert(p111==0 && p000==1/4 && prod(mean(Z))==1/8)
