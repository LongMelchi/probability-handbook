% Enumerate all samples of five boards. IDs 1 to 4 draw high current.
sets=nchoosek(1:20,5); count=sum(sets<=4,2);
disp([size(sets,1) mean(count)]); assert(mean(count)==1)
