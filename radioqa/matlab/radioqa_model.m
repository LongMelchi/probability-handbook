% 7.3.5 大批量质检中的合格率变化 · 仿真数据
clear; close all; rng(7305, 'twister');
n=10000; k=25+70; p=0.01;
disp('On time, rate, exact lower tail');
fprintf('%d on time, rate %.5f, p %.7f\n',n-k,1-k/n,betainc(1-p,n-k,k+1));
groups=rand(1,1000)<p; packets=repelem(groups,10);
assert(abs(mean(groups)-mean(packets))<1e-12);
subplot(2,1,1); stairs(packets); xlabel('Packet ID'); ylabel('Failure');
% Fixed record with 13 failed groups
w=1:20; right=betainc(p,13*w,987*w+1);
subplot(2,1,2); plot(w,right,'o-',w,right(1)*ones(size(w)));
legend('Assuming independent packets','Independent groups'); xlabel('Group size'); ylabel('Upper p');
disp([right(10),right(1)]);
