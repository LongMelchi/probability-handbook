X=[0 4 4 4 0 0;0 2 6 2 2 0];
disp([sum(X,2) mean(X,2) var(X,0,2) std(X,0,2) max(X,[],2)])
figure; bar(1:6,X'); xlabel('Ten-minute interval'); ylabel('Rain (mm)'); legend('A','B')
