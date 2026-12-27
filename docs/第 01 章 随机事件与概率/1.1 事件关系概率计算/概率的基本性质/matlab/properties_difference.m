% Check difference and monotonicity for all ordered pairs.
E=dec2bin(0:15,4)=='1'; w=[10;20;30;40]; D=zeros(16);
for i=1:16
    for j=1:16
        A=E(i,:); B=E(j,:);
        D(i,j)=double(A&~B)*w;
        assert(D(i,j)==double(A)*w-double(A&B)*w)
        if ~any(B&~A)
            assert(double(A)*w>=double(B)*w)
        end
    end
end
assert(D(13,7)==10 && D(7,13)==30)
disp([D(13,7) D(7,13)])
figure; imagesc(0:15,0:15,D); colorbar; xlabel('B index'); ylabel('A index'); title('A minus B (%)');
