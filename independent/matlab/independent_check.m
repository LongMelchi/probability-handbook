% Fixed margins, intersection ranges from zero to 20 windows.
both=0:20; cond=both/20; marginal=.30;
disp([both' cond']); assert(isequal(both(abs(cond-marginal)<1e-12),6))
figure; plot(both,cond); yline(marginal,'--'); xlabel('Joint count'); ylabel('P(stall | upload)')
