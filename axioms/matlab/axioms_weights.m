% Integer percentage points avoid floating point equality issues.
w=[10;20;30;40]; assert(all(w>=0) && sum(w)==100)
E=dec2bin(0:15,4)=='1'; P=E*w;
pairs=0;
for a=1:16
    for b=1:16
        if ~any(E(a,:)&E(b,:))
            pairs=pairs+1;
            assert(P(a)+P(b)==double(E(a,:)|E(b,:))*w)
        end
    end
end
assert(pairs==81)
M=[1 1 0 0;0 1 1 0;0 0 1 1];
total=sum(M*w); covered=double(any(M,1))*w;
disp([pairs total covered total-covered])
assert(~any(all(M,1)) && total-covered==50)
figure; bar([sum(M,1);any(M,1)]'); xticks(1:4);
legend('Membership count','Union'); xlabel('Outcome'); ylabel('Times counted');
