# RONI: el concepto y la app, para presentarla con seguridad

> **Crédito.** El concepto RONI, el modelo y la presentación original son de **Caro**. Nosotros desarrollamos la app que lo hace interactivo. Al presentarla, dilo así: «La idea y el modelo son de Caro; nosotros lo convertimos en una app que puedes tocar».
>
> **Alcance de este documento.** No tuve acceso a la presentación original de Caro (el archivo `RONI_Business_Republic PARA COMENTAR 05 octubre.pptx` no está en el proyecto). Lo que sigue sale de `SPEC.md`, que la cita como fuente, y del comportamiento real de la app. Antes de presentar, conviene que Caro confirme el vocabulario y las frases clave.

## 1. En una frase

**RONI mide cuánto negocio nace del networking presencial en Business Republic (BR), contacto por contacto, y muestra qué se perdería sin esa red.**

## 2. El concepto

Hay tres lecturas de la misma idea:

| Nombre | Significa | Pregunta que responde | Para quién |
|---|---|---|---|
| **RONI** | *Return on Networking Investment* | ¿Cuánto negocio me devolvió mi red por cada peso que invertí? | Miembros de BR |
| **RONI espejo** | *Return on Not Investing* | ¿Qué desaparecería si no hubiera dado seguimiento a un contacto, o a toda la red? | Miembros, para dimensionar el valor |
| **RONI proyectado** | RONI hacia adelante, a 3 años | ¿Cuánto podría generarme mi red en BR, y cuánto me cuesta esperar? | Prospectos que aún no son miembros |

### La idea de fondo

El networking se siente útil, pero rara vez se mide. RONI lo vuelve una cifra con dos giros:

1. **El valor no está solo en quien te compra.** El 88% del negocio del caso de ejemplo llegó por contactos que alguien presentó. Ana R. no compró nada, pero abrió 3 contactos que suman $4,420,000.
2. **No actuar también tiene un costo.** El espejo muestra lo que habría desaparecido, y el proyectado calcula lo que se deja de ganar cada mes de espera.

### Cómo se calcula (en simple)

- **Inversión anual** = membresía anual + gasto mensual en desayunos, cenas y sesiones × 12.
- **Inversión del periodo** = inversión anual × años.
- **Negocio de un contacto**:
  - *Proyecto*: un monto único.
  - *Recurrente*: fee mensual × meses de contrato.
  - *Alianza*: $0 directo, pero abre contactos.
- **RONI** = negocio generado ÷ inversión del periodo.
- **Espejo de un contacto** = su negocio + el de todos los que nacieron de él (la cadena de «presentado por»).
- **Apagar la red** = todo el negocio desaparece, y se compara contra lo que se habría ahorrado.
- **Proyectado (3 años)**: valor por cliente → reuniones al año (contactos de eventos × % que acepta, más juntas por BR Connections) → clientes directos (reuniones × % de cierre) → efecto red (referidos de clientes anteriores) → negocio ÷ inversión de 3 años.
- Tres escenarios: conservador (cierre ×0.5), base y optimista (cierre ×1.5).

Las fórmulas vienen de la hoja de cálculo *RONI Proyectado Business Republic con estándares BR*, que es la fuente de verdad. La app se prueba contra sus cifras.

> **Membresía vigente: $40,000 al año** (ajuste por feedback de BR). La presentación original y la hoja de Caro usan $100,000, así que sus cifras (**14x** en el caso real y **15x** en el proyectado) ya **no coinciden** con la app, que ahora muestra **27x** y **30x**. El negocio generado no cambia; solo baja la inversión. Si alguien trae la presentación original, es la explicación.

## 3. Mensajes clave (para repetir)

1. «Convierte el networking en una cifra: cuánto negocio nació de cada contacto.»
2. «Tu contacto más valioso quizá nunca te compró: te presentó a quien sí.»
3. «Mira el espejo: lo que no existiría si no hubieras dado seguimiento.»
4. «Si aún no eres miembro: tu red proyectada a 3 años, y lo que cuesta esperar.»
5. «Dos minutos, sin registro, sin guardar tus datos.»

## 4. Qué hace la app, pantalla por pantalla

Es una sola app con un inicio que ofrece dos caminos. Funciona en teléfono y tablet, se puede instalar y se usa sin conexión después de la primera carga.

### Camino 1 · RONI real (10 pantallas)

Se puede trazar la red propia o abrir el **caso de ejemplo** (11 contactos precargados) con «Ver un caso real (demo)». La demo entra directo a la red.

| # | Pantalla | Qué muestra | Frase útil |
|---|---|---|---|
| 1 | Inicio | «¿Cuánto negocio te ha dado tu red?» Opciones: *Trazar mi red* o *Ver un caso real (demo)*. | «Dos minutos, sin registro.» |
| 2 | Origen e inversión | Dónde conociste a tu primer contacto clave (Desayuno BR, Networking Night, Summit o «Me presentó un miembro»), año de ingreso, membresía y gasto mensual en eventos. | «Todo empieza en un encuentro.» |
| 3 | Agregar contacto | Nombre o iniciales, quién lo presentó, cuándo lo conociste y qué generó la relación (proyecto, recurrente o alianza). | «Cada contacto cuelga de quien lo presentó.» |
| 4 | La red que crece | Mapa de círculos: el tamaño es el monto del negocio y el color indica el grado (directo, 2º, 3º). Muestra el negocio total. | «Toca un contacto para ver su cadena.» |
| 5 | **Tu RONI** (revelación) | El RONI (27x en el ejemplo), inversión, negocio generado, de dónde vino (12% directo, 88% presentado) y el contacto más valioso. | «Por cada peso invertido, tu red generó 27.» |
| 6 | Cadena de un contacto | Cuánto vale ese contacto con todo lo que nació de él. | «Este contacto vale $4.4 M, aunque no compró.» |
| 7 | Transición al espejo | Fondo oscuro: «Ahora veamos lo que no existiría». | «Ahora al revés.» |
| 8 | **Cortar un contacto** | Se toca un contacto y desaparece él y todo lo que nació de él, con lo perdido y lo que queda. | «Pasa tú el dedo y corta a alguien.» |
| 9 | **Apagar toda la red** | Compara lo ahorrado contra el negocio perdido. | «No invertir te habría costado 27 veces lo que te ahorrabas.» |
| 10 | Tarjeta **Mi RONI** | Resumen exportable como imagen, para compartir o conservar. | «La app no guarda tus datos; la tarjeta te lo llevas.» |

Al cerrar hay un **modo ventas** con «Calcula el tuyo en 2 minutos» y «Agendar llamada de seguimiento».

### Camino 2 · RONI proyectado (9 pantallas)

Para quien aún no es miembro. Se capturan 4 pasos (unos 3 minutos). Si no tiene un dato, parte de los valores sugeridos por BR.

| # | Pantalla | Qué pregunta o muestra | Valor del ejemplo |
|---|---|---|---|
| P1 | Inicio | «¿Cuánto podría generarte tu red en Business Republic?» | 4 pasos, 3 minutos |
| P2 | Producto | Ticket por proyecto, fee mensual y duración de contrato, % de clientes recurrentes, ciclo de venta. Calcula el valor promedio por cliente. | $255,000 por cliente |
| P3 | Conversión | De cada 10 contactos, cuántos aceptan reunión; de cada 10 reuniones, cuántas cierra; referidos por cliente; cuántos referidos cierra. | 2 de 10, 1 de 10, 1 referido, 4 de 10 |
| P4 | Exposición en BR | Eventos al mes (desayunos, cenas, summits), contactos nuevos por evento, reuniones con decisores por BR Connections. | 192 contactos y 62 reuniones al año |
| P5 | Inversión | Membresía y gasto mensual en eventos. | $64,000 al año, $192,000 en 3 años, $1,026 por reunión |
| P6 | Red proyectada | La red «se enciende» año por año, con clientes y negocio acumulado. | $5,680,584, 22 clientes, 23% por referidos |
| P7 | **RONI proyectado** | RONI, negocio por año, punto de equilibrio y tres escenarios. | 30x, mes 4, 15x / 30x / 44x |
| P8 | **El costo de esperar** | Lo que se deja de generar cada mes y cada día, y lo que se pierde en 3 años. | −$206,856 al mes, −$6,895 al día |
| P9 | Plan de cierre | Cuántos clientes recuperan la inversión del año, «A los 12 meses, compara esta proyección con tu RONI real», agendar llamada de seguimiento, enviar por correo o compartir como imagen. | |

## 5. Cifras que conviene memorizar (caso de ejemplo)

| Concepto | Cifra |
|---|---|
| Membresía anual | $40,000 (precio vigente) más $2,000 al mes en eventos |
| Inversión en 4 años | $256,000 ($64,000 al año) |
| Negocio generado | $6,980,000 |
| RONI | 27x |
| Contactos | 11 (5 proyectos, 4 recurrentes, 2 alianzas), 3 generaciones |
| Vino de contactos presentados | 88% |
| Contacto más valioso | Ana R.: $4,420,000 |
| Red sin Ana R. | $2,560,000 |
| Proyectado, 3 años | $5,680,584, 30x, equilibrio mes 4 (inversión de 3 años: $192,000) |
| Escenarios | $2,840,292 (15x) · $5,680,584 (30x) · $8,520,876 (44x) |
| Costo de esperar | −$206,856 al mes, −$6,895 al día |

**Todo es de ejemplo.** La app lo marca con «Datos de ejemplo» o «Proyección de ejemplo».

## 6. Lo que sí es y lo que aún no es

**Ya funciona**
- Flujo real, espejo y proyectado completos; caso precargado y red propia.
- Tarjeta Mi RONI y resumen proyectado exportables como imagen.
- Teléfono y tablet; instalable; funciona sin conexión tras la primera carga.
- Sin registro, sin backend y sin analítica: los nombres de los contactos viven solo en memoria y desaparecen al recargar.
- Aviso de privacidad al abrir la app (los datos solo se usan para calcular y no se guardan); se recuerda 24 horas en el dispositivo.

**Pendiente o por validar con BR**
- Estándares oficiales de BR (promedio y rango de asistencia a eventos, contactos por evento y juntas): hoy la app muestra «Pendiente estándar BR».
- Valores de ejemplo de conversión, contactos por evento y juntas por plataforma: son de ejemplo y hay que validarlos con BR.
- Versión para PC y guardado de redes: no están en esta fase.

## 7. Preguntas difíciles

| Pregunta | Respuesta |
|---|---|
| ¿La idea es de ustedes? | No: el concepto RONI y la presentación son de Caro. Nosotros desarrollamos la app. |
| ¿Son datos reales? | Es un caso compuesto de ejemplo. Con tus contactos reales el cálculo es el mismo. |
| ¿De dónde salen las fórmulas? | De la hoja de cálculo del modelo. La app se prueba contra sus cifras (416 pruebas automáticas). |
| ¿Guarda mis datos? | No. Todo ocurre en el dispositivo, sin cuentas ni servidor. |
| ¿Por qué 30x en el proyectado? | Son supuestos de ejemplo que se pueden ajustar. Con conversión de 10%, 62 reuniones al año y una inversión de $64,000 al año (membresía de $40,000) sale ese resultado. Los rangos oficiales de BR están por entregarse. |
| ¿Es una garantía de resultados? | No. Es una proyección con supuestos del propio usuario; sirve para decidir con números. |
| ¿Por qué el espejo es tan fuerte? | Porque muestra el costo de no dar seguimiento: lo que nunca habría existido. |
| ¿Cuándo está la versión final? | Es una demo para recoger opiniones. Lo que se aprenda define qué sigue. |

## 8. Glosario

- **BR**: Business Republic.
- **Contacto directo**: lo conociste tú, sin que nadie te lo presentara.
- **Contacto presentado (2º o 3er grado)**: te lo presentó alguien de tu red.
- **Proyecto / recurrente / alianza**: tipos de relación; la alianza no genera negocio directo pero abre contactos.
- **BR Connections**: plataforma de juntas con decisores; la app pregunta cuántas hace al mes.
- **Punto de equilibrio**: mes en que el negocio proyectado cubre la inversión.
- **Ciclo de venta**: meses entre el primer contacto y el cierre.
- **Escenarios**: conservador, base y optimista, que mueven el porcentaje de cierre.

## 9. Pitch listo

**30 segundos.** «RONI mide cuánto negocio nace de tu networking en Business Republic. Ves tu red contacto por contacto, descubres que tus contactos más valiosos quizá nunca te compraron, y con el espejo ves lo que no existiría si no les hubieras dado seguimiento. Si aún no eres miembro, proyecta a 3 años y te dice cuánto te cuesta esperar. La idea es de Caro; esta es una primera versión que puedes tocar.»

**2 minutos.** Sigue el guion de [guion-presentacion.md](guion-presentacion.md): caso de ejemplo, pantalla de 27x, contacto más valioso, espejo (que él corte el contacto), apagar la red, y si hay tiempo el proyectado y el costo de esperar.
