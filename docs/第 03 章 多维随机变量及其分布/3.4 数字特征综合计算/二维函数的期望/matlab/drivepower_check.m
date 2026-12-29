for p=[0 .25 .5 1]
    w=[1-p p]; I=[1;3]; U=12-.5*I;
    delta=w*(U.*I)-(w*U)*(w*I);
    disp([p delta]); assert(abs(delta+2*p*(1-p))<1e-10)
end
