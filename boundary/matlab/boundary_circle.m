% Uniform integer grid on the square, NOT rounded continuous coordinates
[x,y]=meshgrid(-5:5); s=x.^2+y.^2;
r=0:5; counts=zeros(numel(r),3);
for j=1:numel(r)
    counts(j,:)=[nnz(s<r(j)^2) nnz(s==r(j)^2) nnz(s<=r(j)^2)];
end
disp([r' counts])
assert(isequal(counts(end,:),[69 12 81]))
assert(all(counts(:,1)+counts(:,2)==counts(:,3)))
figure; scatter(x(:),y(:),35,double(s(:)<25)+2*double(s(:)==25),'filled')
axis equal; colormap([.8 .8 .8;.1 .45 .32;.9 .35 .08]); title('Inside / boundary / outside');
