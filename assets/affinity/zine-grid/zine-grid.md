# Zine Grid — especificaciones

## 1. Formato

| Medida | Valor |
|---|---|
| Tamaño cerrado | 148 × 210 mm (A5) |
| Sangrado | 3 mm por lado |
| Tamaño con sangrado | 154 × 216 mm |
| Páginas | 16 |
| Encuadernación | Grapado a caballo |

## 2. Márgenes

| Margen | Valor |
|---|---|
| Exterior | 12 mm |
| Interior (lomo) | 15 mm |
| Superior | 12 mm |
| Inferior | 15 mm |

La caja de texto queda en **121 × 183 mm**. El margen inferior es más generoso para
que el número de página no choque con la grapa ni con el borde.

## 3. Retícula

- 12 columnas.
- Gutter: 3 mm.
- Ancho de columna: `(121 − (11 × 3)) / 12 = 7,33 mm`.
- Retícula base: 4,5 mm (línea de texto de 4,5 mm y leading de 13,5 pt).
- Usa múltiplos de 4,5 mm para bloques y espacios verticales.

### Zonas sugeridas

| Zona | Columnas | Uso |
|---|---|---|
| A | 1–7 | Texto principal |
| B | 8–12 | Imagen, notas, citas |
| C | 1–12 | Portada, doble página, cierre |

## 4. Imposición para grapado

Con 16 páginas hay 4 pliegos. La imposición de un pliego a caballo es:

| Pliego | Cara exterior | Cara interior |
|---|---|---|
| 1 | 16 · 1 | 2 · 15 |
| 2 | 14 · 3 | 4 · 13 |
| 3 | 12 · 5 | 6 · 11 |
| 4 | 10 · 7 | 8 · 9 |

Cada cara se imprime en una hoja A4 horizontal (dos A5). Al doblar y grapar, el orden
de lectura queda correcto. Si tu imprenta pide otro esquema, respeta su plantilla.

## 5. Márgenes de seguridad

- Mantén texto y logos a **5 mm** dentro del margen.
- No pongas información crítica a menos de **8 mm del lomo**.
- Las imágenes que sangran deben llegar a los **3 mm** extra.
- Los números de página van a **10 mm** del borde inferior.

## 6. Jerarquía tipográfica

| Nivel | Tamaño | Leading | Uso |
|---|---|---|---|
| Titular | 28–36 pt | 0,95 | Portada y dobles |
| Subtítulo | 14–16 pt | 1,1 | Entradillas |
| Cuerpo | 9–10 pt | 13,5 pt | Texto corrido |
| Pie | 7–8 pt | 1,2 | Créditos, folios |

Usa una sola familia con dos pesos como máximo. Si mezclas familias, que una sea
geométrica y la otra humanista, no dos sans neutras.

## 7. Exportación

- PDF/X-4 con sangrado y marcas de corte.
- Perfil CMYK de la imprenta.
- Imágenes a 300 ppi al tamaño final.
- Fuentes incrustadas o convertidas a curvas.
- Negro de texto solo en K; negro rico para fondos grandes.
