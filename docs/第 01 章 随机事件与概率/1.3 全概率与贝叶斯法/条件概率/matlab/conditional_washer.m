% Synthetic model for 1000 washer spin tests. No product measurements.
% U: imbalance. A: alarm. Each percentage point corresponds to 10 trials.
rate=(0:100)';
unbalanced=10*rate;
normal=1000-unbalanced;
trueAlarm=9*rate;       % 90% of imbalanced tests
falseAlarm=100-rate;    % 10% of balanced tests
alarm=trueAlarm+falseAlarm;
posterior=trueAlarm./alarm;
detection=nan(size(rate));
valid=unbalanced>0;
detection(valid)=trueAlarm(valid)./unbalanced(valid);
assert(all(trueAlarm<=unbalanced & falseAlarm<=normal))
assert(isnan(detection(1)) && all(abs(detection(valid)-.9)<1e-12))
assert(abs(posterior(2)-1/12)<1e-12 && posterior(11)==.5)
disp('Imbalance %, true alerts, false alerts, P(U|A)')
results=[rate trueAlarm falseAlarm posterior];
disp(results([1 2 11 51 101],:))
figure; plot(rate,100*posterior,rate,100*detection,'--','LineWidth',1.5)
legend('P(U|A)','P(A|U)','Location','southeast')
xlabel('Imbalance (%)'); ylabel('Percent'); grid on;
