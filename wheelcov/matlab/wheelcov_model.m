% 枚举三个独立随机符号，分别对应共同、左轮和右轮误差
[H,A,B]=ndgrid([-1 1]); L=2*H(:)+A(:); R=2*H(:)+B(:);
disp([L R]); disp(cov([L R],1))
figure; scatter(L,R,50,'filled'); axis equal; xlabel('L (cm)'); ylabel('R (cm)')
