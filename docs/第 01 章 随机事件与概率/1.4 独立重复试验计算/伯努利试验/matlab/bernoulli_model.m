% Synthetic handshake times in milliseconds, sampled with equal weight.
ms=[120 180 200 240 260 280 300 310 360 420]; limit=300;
hit=ms<=limit; disp(hit); disp([mean(hit) mean(~hit)])
assert(nnz(hit)==7 && nnz(ms<limit)==6)
figure; bar(ms); yline(limit,'--'); xlabel('Trial'); ylabel('ms')
