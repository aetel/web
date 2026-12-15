%% SC_T4.m  Tema 4: diseño directo (Truxal) y regulación PID
% Cada sección es independiente (ejecútala con Ctrl+Enter).
clear; close all; clc;

%% 1. Cancelación polo-cero en lazo abierto (continuo y discreto)
G  = tf(4, [0.2 1]);                 % planta continua
Fs = tf(0.25*[0.2 1], [0.5 1]);      % F(s) = 0.25 (0.2s+1)/(0.5s+1)
figure; step(series(Fs, G)); title('Cancelación en lazo abierto: constante de tiempo 0,5 s');

T  = 0.05;
BG = c2d(G, T, 'zoh');               % equivalente discreto: b/(z-a)
[nb, db] = tfdata(BG, 'v');
a = -db(2); b = nb(2);               % z-a en el denominador; b en el numerador
pM = exp(-T/0.5); KM = 1 - pM;
Fz = tf(KM/b*[1 -a], [1 -pM], T);
figure; step(series(Fz, BG)); title('El mismo diseño en discreto');

%% 2. Truxal, ejemplo con retardos y error del 20 % (planta 0.5/(z^2 (z-0.6)))
z  = tf('z', 1);
BG = 0.5/(z^2*(z - 0.6));
Mp = 0.25; kp = 5; erp = 0.2;
gr = 3;                              % grado relativo de la planta
r  = max(0, gr - 2);                 % retardos que hay que añadir (modelo de 2.º orden)
kp1 = kp - r;
p   = Mp^(1/kp1); fase = pi/kp1;
DM  = conv([1 -2*p*cos(fase) p^2], [1 zeros(1, r)]);
KM  = (1 - erp)*polyval(DM, 1);
[nG, dG] = tfdata(BG, 'v');
NF = KM*dG;                          % N_M * D_G
DMN = DM; DMN(end) = DMN(end) - KM;  % D_M - N_M (N_M es una constante)
DF = 0.5*DMN;                        % N_G * (D_M - N_M)
F  = minreal(tf(NF, DF, 1));
M  = feedback(series(F, BG), 1);
figure; step(M, 40); title('Truxal: Mp = 25 %, pico en la muestra 5, erp = 20 %');
fprintf('Retardos añadidos r = %d, |p| = %.4f, KM = %.4f\n', r, p, KM);

%% 3. Coeficientes del PID discreto
Kp = 2; Ti = 0.5; Td = 0.1; T = 0.05;
q0 = Kp*(1 + T/(2*Ti) + Td/T);
q1 = Kp*(-1 + T/(2*Ti) - 2*Td/T);
q2 = Kp*Td/T;
Fpid = tf([q0 q1 q2], [1 -1 0], T);
fprintf('q0 = %.4f, q1 = %.4f, q2 = %.4f, suma = %.4f\n', q0, q1, q2, q0 + q1 + q2);

%% 4. Sintonía de un PI discreto con la condición angular
Gp = tf(2, [0.3 1]); T = 0.06;
BG = c2d(Gp, T, 'zoh');
[nb, db] = tfdata(BG, 'v'); a = -db(2); b = nb(2);
ts = 1.2; Tosc = 0.9;
ks = ts/T; kd = Tosc/T;
zr = exp(-pi/ks)*exp(1j*2*pi/kd);                         % polo pedido
fi = mod(angle(zr - a) + angle(zr - 1) - pi, 2*pi);
c  = real(zr) - imag(zr)/tan(fi);                          % posición del cero
K  = abs(zr - a)*abs(zr - 1)/(b*abs(zr - c));              % condición del módulo
Ti = T*(1 + c)/(2*(1 - c)); Kp = K*2*Ti/(2*Ti + T);
fprintf('c = %.4f, K = %.4f, Ti = %.4f s, Kp = %.4f\n', c, K, Ti, Kp);
F  = tf(K*[1 -c], [1 -1], T);
figure; rlocus(series(F, BG)); hold on; plot(real(zr), imag(zr), 'rx'); zgrid;
figure; step(feedback(series(F, BG), 1), 5); title('PI discreto sintonizado por LDR');

%% 5. Sintonía de un PD continuo (planta con integrador)
G = tf(10, [1 2 0]);
sg = pi/1; w = pi*sg/log(1/0.1); sr = -sg + 1j*w;
fi = mod(angle(sr - 0) + angle(sr + 2) - pi, 2*pi);
c  = real(sr) - imag(sr)/tan(fi);
K  = abs(sr)*abs(sr + 2)/(10*abs(sr - c));
fprintf('PD: c = %.4f, K = %.4f, Kp = %.4f, Td = %.4f s\n', c, K, -K*c, -1/c);
figure; step(feedback(series(tf(K*[1 -c], 1), G), 1), 4);

%% 6. Saturación y windup (lazo discreto simulado a mano)
a = 0.95; b = 0.05; T = 0.1; Kp = 1.2; Ti = 1; U = 5; N = 400;
modos = {'sin antiwindup', 'limitar integral', 'integración condicional'};
figure;
for m = 1:3
	y = zeros(1, N); I = 0; ek1 = 0; yk = 0;
	for k = 1:N
		rk = 8*(k <= 150) + 2*(k > 150);
		ek = rk - yk;
		dI = Kp*T/(2*Ti)*(ek + ek1);
		bruto = Kp*ek + I + dI;
		sat = max(-U, min(U, bruto));
		if m == 3
			if ~(bruto ~= sat && sign(ek) == sign(bruto))
				I = I + dI;
			end
		else
			I = I + dI;
			if m == 2
				I = max(-U, min(U, I));
			end
		end
		y(k) = yk; ek1 = ek;
		yk = a*yk + b*sat;
	end
	subplot(3, 1, m); plot((0:N-1)*T, y); title(modos{m}); grid on;
end
