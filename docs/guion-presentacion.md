# Presentación de la calculadora RONI: guion y checklist

**Esta es una versión demo, no la final.** Preséntala como un avance para recibir opinión, no como un producto terminado. Eso te quita presión y vuelve la conversación el objetivo.

Frase de apertura: «Te muestro una primera versión de la calculadora RONI. Quiero que la toques y me digas qué te falta o qué cambiarías.»

Formato: desayuno, persona a persona, tablet en las manos del invitado.
URL: https://roni-br.vercel.app (Vercel publica `main` automáticamente).
Duración objetivo: 3 a 5 minutos de demo, el resto es conversación.

## Esta noche (15 min)

- [ ] Carga la tablet al 100 % y lleva el cargador.
- [ ] Abre la URL **con Wi-Fi**, instala la app (Safari: Compartir → *Agregar a pantalla de inicio*; Chrome: *Instalar app*) y ábrela desde el ícono.
- [ ] Activa **modo avión** y recorre la demo completa. Si funciona sin conexión, el Wi-Fi del desayuno ya no te preocupa. Este es el único punto de `docs/deploy.md` que nadie ha verificado en un dispositivo real.
- [ ] Prueba **Compartir tarjeta** en la pantalla 10 (necesita conexión HTTPS la primera vez).
- [ ] Ajustes de la tablet: brillo alto, bloqueo de rotación **en vertical** (el manifiesto fija `portrait`), No molestar, notificaciones apagadas, cierre de otras apps.
- [ ] Si es iPad: *Acceso guiado* (triple clic al botón lateral) evita que el invitado salga de la app por accidente.
- [ ] Ten un plan B: la misma URL en tu teléfono y una captura o video de la demo por si falla todo.

## Qué debes saber antes de entrar

0. **Al abrir la app aparece el aviso de privacidad.** Pídele que lo lea, marque la casilla y toque «Continuar»: dice que lo que captura solo se usa para calcular en el momento, que no se guarda en ninguna base de datos ni se envía a ningún servidor, y que los resultados son estimaciones. Una vez aceptado, el dispositivo recuerda **durante 24 horas** (solo la hora de aceptación, nada de lo capturado) y no lo vuelve a pedir, ni al recargar. Para mostrarlo de nuevo en otra demo en el mismo aparato, abre la app en una pestaña privada o borra los datos del sitio. El texto vive en `src/data/legal.ts`.
1. **El botón «Agendar llamada de seguimiento»** abre el calendario de BR en una pestaña nueva (`followUpCallUrl` en `src/data/br-config.ts`). Úsalo para cerrar: la llamada es para platicar con Business Republic, no una visita a un desayuno.
2. **Las cifras son datos de ejemplo.** La pantalla lo marca con la etiqueta «Datos de ejemplo». Preséntalo así: «caso compuesto, no un miembro real». Los valores de conversión, contactos por evento y juntas por plataforma siguen por validar con BR.
2b. **Si alguien conoce la presentación original, verá otras cifras (14x y 15x).** Esa presentación usa la membresía anterior de $100,000; la app usa los **$40,000** vigentes por feedback de BR. El negocio generado ($6,980,000) es el mismo; solo baja la inversión, por eso el RONI sube a 27x y 30x. Dilo tú primero: «La membresía bajó a $40,000, así que el retorno es mayor.»
3. **Los estándares BR están por entregarse** (`br-standards.ts`). En el flujo proyectado verás «Pendiente estándar BR» donde iría la comparación contra el promedio. No lo ocultes: «BR nos entrega los rangos y aquí se actualizan solos».
4. **No guarda nada.** Si recargas la página, pierdes el avance. Usa la flecha de la app para volver, no el botón del navegador, y no recargues a media demo. Esto también es un argumento de venta: «tus datos no salen de tu tablet».
5. Estado técnico (verificado el 2026-11-03): typecheck, lint, 416 pruebas unitarias, 105 E2E locales y build pasan. Lighthouse móvil: 98 de rendimiento y 100 de accesibilidad (medición anterior). El E2E contra la URL publicada no se ha corrido (Vercel bloqueó los navegadores automáticos).

## Guion de la demo (flujo real, caso precargado)

Idea central: **el negocio que sí ves viene de contactos que no te compraron nada.**

| # | Pantalla | Qué dices | Cifra en pantalla |
|---|---|---|---|
| 1 | Inicio | «Dos preguntas: qué te ha dado tu red y qué te daría.» Toca **RONI real**. | |
| 2 | RONI real | Toca **Ver un caso real (demo)**. «Sin registro, dos minutos.» | |
| 3 | Red | «Esta es una red trazada contacto por contacto. El tamaño del círculo es el negocio.» Deja que toque un círculo y vea la cadena. | **$6,980,000**, 11 contactos, 3 generaciones |
| 4 | **Ver mi RONI** | «Por cada peso invertido en BR, la red generó 27.» | **27x**; inversión $256,000; 88 % vino de contactos que te presentaron |
| 5 | Contacto más valioso | **El momento de impacto.** «Ana R. no te compró nada, pero te abrió 3 contactos y $4.42 M.» | $4,420,000 |
| 6 | **¿Y si no hubieras dado seguimiento?** → **Activar el espejo** | «Ahora al revés: pasa tú el dedo y corta a alguien.» **Entrégale la tablet.** | |
| 7 | Cortar a Ana R. | Que lo haga él. La red cae de $6.98 M a $2.56 M. | −$4,420,000 |
| 8 | **Apagar toda la red** | «Ahorraste $256 mil. Perdiste $6.98 M.» Silencio de 3 segundos. | $256,000 vs $6,980,000 |
| 9 | Cierre (modo ventas) | **Calcula el tuyo en 2 minutos**, o agenda desayuno. | |

**Tu momento interactivo es el paso 6.** Que el invitado corte el contacto con su propio dedo hace más que cualquier explicación.

## Si hay tiempo o interés: flujo proyectado (invitado no miembro)

1. Inicio → **RONI proyectado** → **Proyectar mi RONI** (4 pasos, 3 minutos). Puedes dejar los valores de ejemplo y solo ajustar uno o dos sliders con él.
2. Resultado con los valores de ejemplo: **30x**, $5,680,584 en 3 años, equilibrio en el **mes 4**, costo por reunión $1,026.
3. Escenarios: $2.84 M (15x) / $5.68 M (30x) / $8.52 M (44x). «Aun en el escenario conservador recuperas quince veces.»
4. **Costo de esperar:** −$206,856 al mes, −$6,895 al día. Cierra con: «Cada día que pasa sin entrar cuesta casi siete mil pesos.»
5. Plan de cierre → **Agendar llamada de seguimiento** o **Enviar mi proyección por correo**.

Qué flujo usar: si la persona **ya es miembro**, usa el real y su caso. Si **no es miembro**, usa el proyectado. Si dudas, empieza por el real (es más corto y más visual) y salta al proyectado con «Calcula el tuyo».

## Preguntas que te van a hacer

| Pregunta | Respuesta honesta |
|---|---|
| ¿Son datos reales? | Es un caso compuesto de ejemplo; en la app dice «Datos de ejemplo». Con tus contactos reales se calcula igual. |
| ¿De dónde salen las fórmulas? | De la hoja *RONI Proyectado Business Republic con estándares BR*. Cada cifra de la demo está verificada contra esa hoja con pruebas automáticas. |
| ¿Guarda mis datos? | No. Todo se calcula en la tablet, sin servidor, sin cuentas y sin analítica. Al cerrar, se borra. |
| ¿Funciona sin internet? | Sí, una vez instalada (verifícalo esta noche). |
| ¿Puedo llevármela? | Puedes compartir la tarjeta «Mi RONI» como imagen. Un enlace compartible no existe en esta fase. |
| ¿Por qué 30x en el proyectado? | Supuestos de ejemplo: 62 reuniones al año, 10 % de cierre, valor por cliente $255,000, efecto de referidos y una inversión de $64,000 al año (membresía de $40,000). Se ajustan con sliders, y los rangos oficiales de BR están por entregarse. |
| ¿Cuándo está la versión final? | Esto es una demo para recoger opiniones. Lo que me digas hoy define qué sigue (PC, guardado, rangos BR). No te prometo fecha todavía. |

## Cómo presentarlo como demo

- Pide **feedback concreto** al final, no aprobación: «¿Qué pantalla te impactó más?», «¿Qué le faltaría para que lo usaras con un prospecto?», «¿Con qué dato tuyo lo probarías?». Anótalo en el momento.
- Si algo se ve incompleto, nómbralo tú antes que él: «esto se completa en la versión final».
- Qué viene (úsalo como cierre, sin prometer fechas): rangos oficiales de BR, validar supuestos con datos reales de miembros, versión para PC y, si hay interés, guardar redes.

## Reglas de oro en la mesa

- Que **él** toque la pantalla desde el paso 6. Tú narras.
- No expliques fórmulas a menos que pregunte. Muestra el 27x y el −$4.42 M.
- Si algo falla, no recargues: toca la flecha atrás. Si no responde, pasa al plan B y cuenta la historia con la cifra.
- Cierra con una acción concreta: agendar la llamada de seguimiento, o su correo para la proyección.

## Pendientes que dependen de BR (no bloquean la demo)

- Estándares BR → `src/data/br-standards.ts`
- Validar valores de ejemplo → `src/data/projected-example.ts`
- Tarea T16 abierta: E2E contra la URL publicada, y confirmar instalación, modo avión y compartir en dispositivos reales.
