% Practica 5: analisis de sistemas de control mediante el lugar de raices
% Criterio del curso: ts = pi/sigma (continuo), ks = ceil(ts/T) y |p| = exp(-pi/ks) (discreto),
% tp = pi/wd (continuo), angulo del polo = pi/kp con kp = tp/T (discreto)
% Las ganancias "medidas" se obtienen buscando numericamente el punto del LDR que cumple la especificacion
% (equivale a pinchar sobre el LDR o a usar rlocfind) y se comprueban con step().
clear; close all; clc

tau = 0.03;
T = 5e-3;
KGv = 0.3;
KGp = 4;
ts_obj = [0.6 0.075];
tp_obj = [0.195 0.09];

%% 3.1 y 3.3 Plantas continuas; 3.2 y 3.4 equivalentes discretos
Gv = tf(KGv, [tau 1]);
Gp = tf(KGp, [tau 1 0]);
BGv = c2d(Gv, T, 'zoh');
BGp = c2d(Gp, T, 'zoh');

nombre = {'3.1 Velocidad, continuo', '3.2 Velocidad, discreto', '3.3 Posicion, continuo', '3.4 Posicion, discreto'};
sist = {Gv, BGv, Gp, BGp};
usa_tp = [0 0 1 1];

%% Preliminar: valores teoricos
a = exp(-T / tau);
b = KGv * (1 - a);
n1 = KGp * (T - tau * (1 - a));
n0 = KGp * (tau * (1 - a) - a * T);
c = n0 / n1;

K_prel = nan(4, 4);

sigma = pi ./ ts_obj;
K_prel(1, 1:2) = (sigma * tau - 1) / KGv;

r = exp(-pi ./ ceil(ts_obj / T));
K_prel(2, 1:2) = (a - r) / b;
neg = K_prel(2, 1:2) <= 0;
K_prel(2, neg) = (a + r(neg)) / b;

K_prel(3, 1:2) = sigma .* (1 / tau - sigma) * tau / KGp;
wd = pi ./ tp_obj;
K_prel(3, 3:4) = tau * (wd .^ 2 + (1 / (2 * tau))^2) / KGp;

K_prel(4, 1:2) = -(r - 1) .* (r - a) ./ (n1 * (r + c));

K_prel(K_prel <= 0) = NaN;
%% LDR, rango de estabilidad, ganancias y respuestas
Kv = logspace(-4, 4, 6000);
for i = 1:4
	G = sist{i};
	disc = i == 2 || i == 4;
	[num, den] = tfdata(G, 'v');
	num = [zeros(1, numel(den) - numel(num)) num];

	figure('name', ['LDR ' nombre{i}]); rlocus(G); hold on
	for k = 1:numel(ts_obj)
		if disc
			th = linspace(0, 2 * pi, 400);
			rk = exp(-pi / ceil(ts_obj(k) / T));
			plot(rk * cos(th), rk * sin(th), 'r:')
		else
			plot([-1 -1] * pi / ts_obj(k), [-1 1] * 50, 'r:')
		end
	end
	if usa_tp(i)
		for k = 1:numel(tp_obj)
			if disc
				plot([0 1], [0 tan(pi / round(tp_obj(k) / T))], 'b:')
			else
				plot([-120 10], [1 1] * pi / tp_obj(k), 'b:')
			end
		end
	end
	if disc
		axis([-1 1 -1 1])
	else
		axis([-120 10 -50 50])
	end

	gs = zeros(size(Kv));
	gi = zeros(size(Kv));
	for j = 1:numel(Kv)
		p = roots(den + Kv(j) * num);
		if disc
			gs(j) = max(abs(p));
			arriba = angle(p(imag(p) > 1e-9));
			gi(j) = max([0; arriba(:)]);
		else
			gs(j) = max(real(p));
			gi(j) = max(abs(imag(p)));
		end
	end

	lim_obj = disc * 1;
	jl = find(gs >= lim_obj, 1);
	if isempty(jl)
		Klim = Inf;
	else
		Klim = interp1(gs([jl - 1 jl]), Kv([jl - 1 jl]), lim_obj);
	end
	fprintf('\n%s\n', nombre{i})
	fprintf('  Rango de estabilidad: 0 < K < %g\n', Klim)

	buscar = @(g, obj) arrayfun(@(q) interp1(g([q q + 1]), Kv([q q + 1]), obj), find(diff(sign(g - obj)) ~= 0));
	espec = {};
	for k = 1:numel(ts_obj)
		if disc
			obj = exp(-pi / ceil(ts_obj(k) / T));
		else
			obj = -pi / ts_obj(k);
		end
		espec{end + 1} = {sprintf('ts = %d ms', round(ts_obj(k) * 1000)), buscar(gs, obj), ts_obj(k)};
	end
	if usa_tp(i)
		for k = 1:numel(tp_obj)
			if disc
				obj = pi / round(tp_obj(k) / T);
			else
				obj = pi / tp_obj(k);
			end
			Kk = buscar(gi, obj);
			espec{end + 1} = {sprintf('tp = %d ms', round(tp_obj(k) * 1000)), Kk(Kk < Klim), tp_obj(k)};
		end
	end

	for e = 1:numel(espec)
		Ks = espec{e}{2};
		if isempty(Ks)
			fprintf('  %s: --- (no existe)\n', espec{e}{1})
			continue
		end
		for K = Ks
			M = feedback(K * G, 1);
			tfin = max(4 * espec{e}{3}, 0.5);
			[y, t] = step(M, tfin);
			yf = dcgain(M);
			fuera = find(abs(y - yf) > 0.05 * abs(yf), 1, 'last');
			ts_med = t(min(fuera + 1, numel(t)));
			Mp = max(0, 100 * (max(y) - yf) / yf);
			e_rp = 100 * (1 - yf);
			fprintf('  %s: K = %.4f | ts medido = %.0f ms | error RP = %.2f %% | Mp = %.2f %% | polos %s\n', ...
				espec{e}{1}, K, ts_med * 1000, e_rp, Mp, mat2str(pole(M).', 4))
			figure('name', sprintf('%s, K = %.4f', nombre{i}, K)); hold on
			if disc
				stairs(t, y)
			else
				plot(t, y)
			end
			plot([t(1) t(end)], [1 1] * yf, 'k:')
			plot([t(1) t(end)], [1 1] * yf * 0.95, 'r:')
			plot([t(1) t(end)], [1 1] * yf * 1.05, 'r:')
		end
	end
end

%% Tablas resumen (ganancia calculada en el preliminar)
etq = {'ts = 600 ms', 'ts = 75 ms', 'tp = 195 ms', 'tp = 90 ms'};
for i = 1:4
	fprintf('\nTabla %d - %s: ganancia calculada (preliminar)\n', i, nombre{i})
	for k = 1:4
		if isnan(K_prel(i, k))
			fprintf('  %-12s ---\n', etq{k})
		else
			fprintf('  %-12s %.4f\n', etq{k}, K_prel(i, k))
		end
	end
end
