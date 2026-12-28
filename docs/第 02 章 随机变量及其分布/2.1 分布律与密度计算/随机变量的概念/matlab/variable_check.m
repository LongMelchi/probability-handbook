% Synthetic ten equally likely input records, 2-bit ADC, 1 V per code.
u=[.2 .6 1.1 1.3 1.8 2.1 2.4 2.6 2.9 3.7]; x=floor(u);
for j=0:3
    ids=find(x==j);
    fprintf('Code %d: ',j); disp(ids)
    assert(all(u(ids)>=j & u(ids)<j+1))
end
assert(isequal(find(x==2),6:9))
assert(isequal(floor([1.999 2 2.999 3]),[1 2 2 3]))
figure; stem(1:10,x); xlabel('Record'); ylabel('Code')
