i=[1 9]; p=[.75 .25]; raw=arrayfun(@(j)sum(p.*i.^j),1:3);
m=raw(1); center=arrayfun(@(j)sum(p.*(i-m).^j),1:3);
disp([raw; center]); assert(isequal(raw,[3 21 183]) && isequal(center,[0 12 48]))
figure; bar(p.*(i-m).^3); xticklabels({'Sleep','Active'}); ylabel('Weighted cube (mA^3)')
