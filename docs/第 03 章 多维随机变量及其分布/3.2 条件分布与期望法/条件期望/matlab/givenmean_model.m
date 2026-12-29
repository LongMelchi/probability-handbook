% 两组各有两个等概率行程
Y=[7 9;12 16]; p=[.75 .25];
m=mean(Y,2); disp(m); disp(p*m)
figure; bar(m); xticklabels({'Rubber','Tile'}); ylabel('Mean (cm)')
