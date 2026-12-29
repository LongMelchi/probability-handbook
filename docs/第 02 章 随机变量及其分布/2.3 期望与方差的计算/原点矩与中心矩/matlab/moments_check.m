for shift=0:6
    x=[1 1 1 9]+shift; m=mean(x);
    c=mean(x.^3)-3*m*mean(x.^2)+2*m^3;
    disp([shift mean(x.^3) c]); assert(c==48 && mean((x-m).^3)==c)
end
