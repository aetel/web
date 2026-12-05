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

%% Pregunta 7. Elegir la viñeta: G(s) = 500/(0.2 s + 1), ts = 304 ms (|ln 0.05| = pi)
G7 = tf(500, [0.2 1]);
ts7 = 0.304;
sigma7 = pi / ts7;
K7 = (sigma7 * 0.2 - 1) / 500;
vinetas = [0.0004 0.00212 0.00369];
polos_vineta = arrayfun(@(K) pole(feedback(K * G7, 1)), vinetas);
fprintf('\nP7: sigma = pi/ts = %.2f -> polo pedido en s = %.2f\n', sigma7, -sigma7)
for i = 1:numel(vinetas)
	fprintf('P7: viñeta K = %.5f -> polo %.2f\n', vinetas(i), polos_vineta(i))
end
fprintf('P7: K = (sigma*tau - 1)/500 = %.5f V/rpm = %.2f mV/rpm\n', K7, K7 * 1000)

%% Pregunta 8. Etiquetas en el plano z con zoom: B0G(z) = 0.0012(z + 0.9835)/((z-1)(z-0.9512)), T = 10 ms
T8 = 0.01;
n1 = 0.0012; c = 0.9835; a = 0.9512;
num8 = n1 * [1 c];
den8 = conv([1 -1], [1 -a]);
BG8 = tf(num8, den8, T);
figure('name', 'P8: LDR con zoom'); rlocus(BG8); axis([0.9 1.1 -0.5 0.5])

zb = -c + sqrt((c + 1) * (c + a));
ksb = ceil(-pi / log(zb) - 1e-9);
Kc = -(zb - 1) * (zb - a) / (n1 * (zb + c));
Kl = (1 - a) / (n1 * c);
polos_Kl = roots(den8 + Kl * [0 num8]);
fprintf('\nP8: punto de ruptura z = %.4f (K = %.4f), ts critico = %d muestras = %.2f s\n', zb, Kc, ksb, ksb * T8)
fprintf('P8: oscilacion permanente: K = %.2f, polos %s\n', Kl, mat2str(polos_Kl.', 4))
for kk = [1.5 2.5]
	ks = ceil(ksb * kk);
	r = exp(-pi / ks);
	Kr = -(r - 1) * (r - a) / (n1 * (r + c));
	Ks = (r^2 - a) / (n1 * c);
	fprintf('P8: ts = %.2f s (ks = %d, |p| = %.4f): sobreamortiguado z = %.4f (K = %.3f); subamortiguado |p| = %.4f (K = %.3f)\n', ...
		ks * T8, ks, r, r, Kr, r, Ks)
end
disp('P8: el ts critico es el minimo; sobre/subamortiguado ts mayor, por el eje real o por la rama compleja')

%% Pregunta 9. Contar valores de K: polo de la cadena abierta en z = 0.95
a9 = 0.95;
for ks = [30 10 70]
	r = exp(-pi / ks);
	cortes = [r -r];
	valen = cortes(cortes < a9 & cortes > -1);
	fprintf('\nP9: ts de %d -> |p| = %.3f -> %d valor(es) de K (polos en %s)\n', ks, r, numel(valen), mat2str(valen, 3))
end
disp('P9: tp de 30 o de 10 -> 0 valores (el LDR no tiene parte imaginaria)')

%% Pregunta 10. Contar valores de K: polos en 0 y -10
a10 = 10;
ts_critico = 2 * pi / a10;
fprintf('\nP10: tiempo fijo de la rama vertical: %.0f ms\n', ts_critico * 1000)
for ts = [0.3 0.5 0.7]
	sigma = pi / ts;
	if sigma < a10 / 2
		fprintf('P10: ts = %.0f ms -> 1 valor, K = %.2f (polo lento en s = %.2f)\n', ts * 1000, sigma * (a10 - sigma), -sigma)
	else
		fprintf('P10: ts = %.0f ms -> 0 valores\n', ts * 1000)
	end
end
for tp = [0.3 0.5]
	w = pi / tp;
	fprintf('P10: tp = %.0f ms -> 1 valor, K = w^2 + a^2/4 = %.2f\n', tp * 1000, w^2 + a10^2 / 4)
end

%% Pregunta 11. Justificar el efecto de K: B0G(z) = b/(z - a), T = 100 ms
T11 = 0.1;
a11 = exp(-T11 / 0.2);
b11 = 1 * (1 - a11);
BG11 = tf(b11, [1 -a11], T11);
Ka = a11 / b11;
Kl11 = (1 + a11) / b11;
fprintf('\nP11: a = %.4f, b = %.4f, K = a/b = %.3f (polo en el origen), K = (1+a)/b = %.3f (limite)\n', a11, b11, Ka, Kl11)
fprintf('%8s %10s %10s %10s %10s\n', 'K', 'polo', 'ts (ms)', 'tp (ms)', 'Mp (%)')
for K = [0.1 0.5 1.5 Ka 2.5 Kl11 * 0.95]
	p = pole(feedback(K * BG11, 1));
	M = feedback(K * BG11, 1);
	[y, t] = step(M, 4);
	yf = dcgain(M);
	Mp = max(0, 100 * (max(y) - yf) / yf);
	if abs(p) < 1e-9
		ts = T11 * 1000;
		tp = NaN;
	elseif p > 0
		ts = ceil(-pi / log(abs(p)) - 1e-9) * T11 * 1000;
		tp = NaN;
	else
		ts = ceil(-pi / log(abs(p)) - 1e-9) * T11 * 1000;
		tp = T11 * 1000;
	end
	fprintf('%8.3f %10.4f %10.0f %10.0f %10.2f\n', K, p, ts, tp, Mp)
end
disp('P11: polo real positivo (ts baja), real negativo (alterna, tp = T, Mp = |p|, ts sube), |p| > 1 inestable')

%% Pregunta 12. K para ts de 200 sin oscilacion: B0G(z) = 0.012(z + 0.9835)/((z-1)(z-0.9512))
n12 = 0.012; c12 = 0.9835; a12 = 0.9512;
ks12 = 200;
r12 = exp(-pi / ks12);
K12 = -(r12 - 1) * (r12 - a12) / (n12 * (r12 + c12));
zb12 = -c12 + sqrt((c12 + 1) * (c12 + a12));
fprintf('\nP12: |p| = %.5f; ks critico = %d (< %d: hay solucion sin oscilacion)\n', r12, ceil(-pi / log(zb12) - 1e-9), ks12)
fprintf('P12: K = %.5f V/grado = %.2f x10^-3 V/grado\n', K12, K12 * 1000)
M12 = feedback(K12 * tf(n12 * [1 c12], conv([1 -1], [1 -a12]), 0.01), 1);
fprintf('P12: polos de lazo cerrado: %s\n', mat2str(pole(M12).', 5))
