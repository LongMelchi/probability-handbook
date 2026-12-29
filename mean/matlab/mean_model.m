% Uniform observation time, two states (mA)
I=[1 9]; p=[.75 .25]; avg=sum(I.*p);
charge=4*avg; energy=3.3*charge;
disp([avg charge energy]); assert(abs(energy-39.6)<1e-10)
figure; bar(I.*p); xticklabels({'Sleep','Active'}); ylabel('Mean contribution (mA)')
