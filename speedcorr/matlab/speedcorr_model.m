X=(20:10:60)'; Y=1.2*X+5;
disp([X Y]); disp(corrcoef(X,Y))
figure; plot(X,Y,'o-',X,X,'--'); xlabel('Ground speed'); ylabel('Wheel speed')
legend('Reported','Ideal')
