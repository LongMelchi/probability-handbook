% 组内和组间分量随路面比例变化
p=0:.01:1; within=1+3*p; between=36*p.*(1-p);
figure; plot(p,within,p,between,p,within+between)
legend('Within','Between','Total'); xlabel('Tile probability'); ylabel('cm^2')
disp([within(26),between(26),within(26)+between(26)])
