% Sample polar coordinates using the same source uniforms
seed=42; state=seed; N=10000; uv=zeros(2,N);
for j=1:2*N
    state=mod(1664525*state+1013904223,2^32);
    uv(j)=state/2^32;
end
x=uv(1,:); y=uv(2,:);
theta=2*pi*y; radii=[x;sqrt(x)]; r=.5;
hits=sum(radii<=r,2); disp([hits hits/N [r;r^2]])
if seed==42 && r==.5
    assert(isequal(hits,[4973;2500]))
end
figure; labels={'Uniform radius','Uniform area'};
for j=1:2
    subplot(1,2,j); [a,b]=pol2cart(theta,radii(j,:));
    scatter(a(1:1000),b(1:1000),5,radii(j,1:1000)<=r,'filled')
    axis equal; xlim([-1 1]); ylim([-1 1]); title(labels{j})
end
