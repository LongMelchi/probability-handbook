u=[2;1;-1]; S=diag([1 4 1])+u*u.';
disp(S); figure; imagesc(S); colorbar; axis square
xticks(1:3); yticks(1:3); xticklabels({'X','Y','Z'}); yticklabels({'X','Y','Z'})
