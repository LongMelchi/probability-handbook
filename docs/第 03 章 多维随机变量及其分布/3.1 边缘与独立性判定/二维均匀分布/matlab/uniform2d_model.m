% 与网页一致的伪随机序列，过斜边的点做镜面反射
seed=42; n=2000; u=zeros(2*n,1);
for k=1:2*n
    seed=mod(1664525*seed+1013904223,2^32);
    u(k)=(seed+.5)/2^32;
end
Z=4*reshape(u,2,[]).';
mask=sum(Z,2)>4; Z(mask,:)=4-Z(mask,[2 1]);
hits=cumsum(Z(:,1)<=1); disp(hits([100 500 2000]))
figure; scatter(Z(:,1),Z(:,2),6,double(Z(:,1)<=1),'filled')
axis equal; xlabel('X (mm)'); ylabel('Y (mm)')
