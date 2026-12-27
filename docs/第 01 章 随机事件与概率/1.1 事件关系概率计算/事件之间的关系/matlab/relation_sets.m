% 每行代表一个编号。按列统计仅 A、交集、仅 B、两者都不属于。
u=1:8;
A=ismember(u,[1 2 3]);
B=ismember(u,[4 5 6 7]);
regions=[A & ~B; A & B; ~A & B; ~A & ~B];
assert(all(sum(regions,1)==1))
disp(sum(regions,2)')
assert(~any(A & B) && ~all(A | B))
B(8)=true;
assert(isequal(B,~A))
% 穷举八点空间的所有事件对，逐一验证关系
sets=dec2bin(0:255,8)=='1';
totals=zeros(1,4);
for i=1:256
    x=sets(i,:);
    subset=all(~x | sets,2);
    equal=all(x==sets,2);
    disjoint=~any(x & sets,2);
    opposite=all(~x==sets,2);
    assert(isequal(equal,subset & all(~sets | x,2)))
    assert(isequal(opposite,disjoint & all(x | sets,2)))
    totals=totals+sum([subset equal disjoint opposite],1);
end
disp(totals)
assert(isequal(totals,[6561 256 6561 256]))
figure('Color','w')
imagesc(regions); colormap([.96 .95 .92;.06 .39 .31])
xticks(1:8); yticks(1:4); yticklabels({'A only','Both','B only','Neither'})
xlabel('Item ID'); title('Before adding item 8 to B')
