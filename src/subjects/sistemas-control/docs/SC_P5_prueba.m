% Practica 5: resolucion de los ejercicios de la prueba (lugar de las raices)
% Criterio del curso: ts = 3/sigma si se da L(0.05) ~ -3 (3.14 si se usa pi), en discreto ks = ceil(ts/T), |p| = exp(-pi/ks)
clear; close all; clc

%% Pregunta 1. Primer orden: G(s) = 500/(0.2 s + 1), F = K, H = 1
G1 = tf(500, [0.2 1]);
figure('name', 'P1: LDR de G(s)'); rlocus(G1)
ts_pedido = 1;
sigma_pedido = 3 / ts_pedido;
polo_origen = pole(G1);
ts_abierto = 3 / abs(polo_origen);
K1 = (sigma_pedido * 0.2 - 1) / 500;

fprintf('P1: polo de partida %.2f, ts con K=0: %.2f s\n', polo_origen, ts_abierto)
fprintf('P1: K = %.5f para ts = %.1f s\n', K1, ts_pedido)
if K1 <= 0
	disp('P1: no hay ningun K > 0 con ts = 1 s (el polo solo se mueve hacia la izquierda)')
end

for K = [0.001 0.01 0.1]
	p = pole(feedback(K * G1, 1));
	fprintf('P1: K = %.3f -> polo %.2f, ts = %.3f s\n', K, p, 3 / abs(p))
end

%% Pregunta 2. Leer el LDR discreto: BoG(z) = 24.39/(z - 0.9512), H(z) = 1/z
bg = tf([24.39], [1 -0.9512], 0.01);
ca = series(bg, tf(1, [1 0], 0.01));
figure('name', 'P2: LDR de ca(z)'); rlocus(ca)

K2 = 0.0186;
p_lazo = pole(feedback(K2 * ca, 1));
fprintf('P2: polos de la planta: %s\n', mat2str(pole(bg), 4))
fprintf('P2: polos del sistema de control con K = %.4f: %s\n', K2, mat2str(p_lazo, 4))
fprintf('P2: producto de polos = %.4f = K*24.39 = %.4f\n', prod(p_lazo), K2 * 24.39)

%% Pregunta 3. Variacion de K en un orden 2 con polos en 0 y -a
a = 10;
G3 = tf(1, [1 a 0]);
figure('name', 'P3: LDR'); rlocus(G3)
Kcrit = a^2 / 4;
tabla = [0 0.5 Kcrit 50 100 200];
fprintf('\nP3: polo en 0 y en -%d, K critica = %.1f\n', a, Kcrit)
fprintf('%8s %24s %8s %8s %8s\n', 'K', 'polos', 'ts', 'tp', 'Mp(%)')
figure('name', 'P3: respuestas al escalon'); hold on
for K = tabla
	if K == 0
		fprintf('%8.1f %24s   marginalmente estable (polo en el origen)\n', K, mat2str(pole(G3), 3))
		continue
	end
	M = feedback(K * G3, 1);
	p = pole(M);
	[y, t] = step(M, 2);
	plot(t, y)
	yf = y(end);
	[ymax, imax] = max(y);
	Mp = max(0, 100 * (ymax - yf) / yf);
	if abs(imag(p(1))) > 1e-6
		ts = 3 / abs(real(p(1)));
		tp = pi / abs(imag(p(1)));
	else
		ts = 3 / min(abs(real(p)));
		tp = NaN;
	end
	fprintf('%8.1f %24s %8.3f %8.3f %8.2f\n', K, mat2str(p.', 3), ts, tp, Mp)
end
disp('P3: ts constante (parte real = -a/2), tp = pi/w baja con K, Mp sube, periodo = 2 tp')
hold off; grid on

%% Pregunta 4. Ganancia para un tiempo de pico de 628 ms: G(s) = 1/(s(s+10))
tp = 0.628;
wd = pi / tp;
K4 = wd^2 + a^2 / 4;
M4 = feedback(K4 * G3, 1);
fprintf('\nP4: wd = pi/tp = %.3f rad/s -> K = wd^2 + a^2/4 = %.2f\n', wd, K4)
fprintf('P4: polos con ese K: %s\n', mat2str(pole(M4).', 4))
p4 = pole(M4);
fprintf('P4: tp teorico = %.3f s\n', pi / abs(imag(p4(1))))
figure('name', 'P4: LDR y rectas de tp'); rlocus(G3); hold on
plot([-12 2], [1 1] * wd, 'r:'); plot([-12 2], -[1 1] * wd, 'r:')
axis([-12 2 -6 6])

%% Pregunta 5. Ganancia para ts = 2.7 s (discreto, T = 0.1 s)
T = 0.1;
ts5 = 2.7;
BGp = tf(0.0266 * [1 0.8467], conv([1 -1], [1 -0.6065]), T);
figure('name', 'P5: LDR de BGp(z)'); rlocus(BGp); hold on
ks = ceil(ts5 / T);
r = exp(-pi / ks);
th = linspace(0, 2 * pi, 400);
plot(r * cos(th), r * sin(th), 'r:')
axis([-1 1.2 -1.1 1.1])
fprintf('\nP5: ks = %d, |p| = exp(-pi/ks) = %.4f\n', ks, r)

[num, den] = tfdata(BGp, 'v');
num = [zeros(1, numel(den) - numel(num)) num];
Kv = logspace(-3, 2, 4000);
modulo = zeros(size(Kv));
for i = 1:numel(Kv)
	modulo(i) = max(abs(roots(den + Kv(i) * num)));
end
cruce = find(diff(sign(modulo - r)) ~= 0);
for i = cruce
	Ki = interp1(modulo([i i + 1]), Kv([i i + 1]), r);
	pk = roots(den + Ki * num);
	fprintf('P5: K = %.3f V/rad -> polos %s\n', Ki, mat2str(pk.', 4))
end

opciones = [0.884 17.4 8.02 0.633];
for K = opciones
	p = roots(den + K * num);
	fprintf('P5: opcion K = %6.3f -> |p| max = %.4f (pedido %.4f)\n', K, max(abs(p)), r)
end
[~, mejor] = min(abs(arrayfun(@(K) max(abs(roots(den + K * num))), opciones) - r));
fprintf('P5: la opcion correcta es K = %.3f V/rad\n', opciones(mejor))

%% Pregunta 6. De ts al polo: G(s) = 500/(0.5 s + 1)
G6 = tf(500, [0.5 1]);
ts6 = [0.375 0.5 0.75];
sigma = 3 ./ ts6;
K6 = (sigma * 0.5 - 1) / 500;
figure('name', 'P6: LDR y polos pedidos'); rlocus(G6); hold on
plot(-sigma, 0, 'ro')
axis([-12 2 -6 6])
fprintf('\nP6: polo de partida %.1f, ts con K=0: %.2f s\n', pole(G6), 3 / abs(pole(G6)))
for i = 1:numel(ts6)
	fprintf('P6: ts = %3d ms -> polo en s = %.0f, K = %.4f\n', round(ts6(i) * 1000), -sigma(i), K6(i))
end
