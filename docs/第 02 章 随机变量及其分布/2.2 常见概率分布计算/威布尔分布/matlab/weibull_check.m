age=0:200:1800; beta=[.5;1;2]; S=@(t)exp(-(t/1000).^beta);
risk=1-S(age+200)./S(age);
disp(table(age',risk(1,:)',risk(2,:)',risk(3,:)','VariableNames',{'Hours','Early','Constant','Wear'}))
assert(all(diff(risk(1,:))<0) && max(abs(diff(risk(2,:))))<1e-12 && all(diff(risk(3,:))>0))
