% 沿路线的一维定位，g 和 o 是两路独立误差的标准差
g=3; o=1; w=0:.01:1;
v=(w*g).^2+((1-w)*o).^2; best=o^2/(g^2+o^2);
disp([best min(v) v(51)])
figure; plot(w,v); xlabel('GPS weight'); ylabel('Variance (m^2)')
