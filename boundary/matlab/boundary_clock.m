% T uniform on [0,60), K=floor(T). Each displayed second is equally likely.
k=0:59; cutoff=30;
p=[mean(k<cutoff),mean(k<=cutoff),mean(k==cutoff)];
disp(p)
assert(max(abs(p-[30 31 1]/60))<1e-12)
step=10.^-(0:3); mass=step/60;
fprintf('step = %.3f s, probability = %.9f\n',[step;mass])
assert(all(mass>0) && abs(mass(end)-1/60000)<1e-12)
figure; subplot(1,2,1); bar([.5 .5;p(1:2)])
xticklabels({'Time','Display'}); legend('<','<=')
subplot(1,2,2); loglog(step,mass,'o-'); xlabel('Resolution (s)'); ylabel('P(display = 30)');
