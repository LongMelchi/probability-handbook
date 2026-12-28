% 100 equal-weight frames. Exclusive mode codes versus a separate status flag.
frame=1:100; A=frame<=30; B=frame>=31 & frame<=50;
C=frame<=6 | (frame>=31 & frame<=44);
disp([mean(A&B) mean(A)*mean(B);mean(A&C) mean(A)*mean(C)])
assert(~any(A&B) && abs(mean(A&C)-mean(A)*mean(C))<1e-12)
figure; imagesc([A;B;C]); yticks(1:3); yticklabels({'A','B','C'}); xlabel('Frame')
