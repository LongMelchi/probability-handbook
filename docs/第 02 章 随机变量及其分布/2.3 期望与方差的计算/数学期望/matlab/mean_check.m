% Independent numerical checks: discrete time allocation and linear ramp
i=[ones(1,75) 9*ones(1,25)]; ramp=@(t) 1+8*t;
v=[mean(i) integral(ramp,0,1)]; disp(v)
assert(max(abs(v-[3 5]))<1e-10)
