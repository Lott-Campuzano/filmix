# Neon Drift — receta de bajo para Vital

```
~ ~ ~  neon drift  ~ ~ ~
bajo sintético / synthwave / 90 BPM
```

Receta original para reconstruir un bajo de synthwave en **Vital**. No es un archivo
`.vital` nativo: es una guía de parámetros por bloque para que puedas construir el
patch a mano (o comparar valores mientras diseñas el tuyo).

## Cómo suena

- Cuerpo redondo con un sub estable.
- Movimiento lento en el filtro, sin perder el ataque.
- Un toque de chorus para ensanchar sin embarrar.
- Reverb corta y delay rítmico para las notas largas.

## Construcción paso a paso

1. **Oscilador 1**: sierra, 3 voces de unison, detune bajo. Baja la ganancia a `0.55`.
2. **Oscilador 2**: onda cuadrada una octava abajo. Ganancia `0.22`.
3. **Sub**: seno a la fundamental. Ganancia `0.35`. No lo satures.
4. **Filtro**: low-pass 24 dB, corte base alrededor de `420 Hz`, resonancia `0.18`.
5. **Envolvente de filtro**: ataque `0.01 s`, decay `0.28 s`, sustain `0.35`, release `0.4 s`.
6. **Amp envelope**: ataque `0.005 s`, decay `0.2 s`, sustain `0.8`, release `0.35 s`.
7. **Chorus**: rate `0.18 Hz`, depth `0.22`, mix `0.18`.
8. **Delay**: 1/8 con feedback `0.22`, mix `0.12`, filtro en `4 kHz`.
9. **Reverb**: tamaño pequeño, mix `0.1`.
10. **Macro 1**: abre el filtro de `420` a `1400 Hz`. **Macro 2**: sube el delay de `0.12` a `0.3`.

## Tabla rápida

| Bloque | Parámetro | Valor |
|---|---|---|
| Osc 1 | Wave / Unison / Detune | Saw / 3 / 0.08 |
| Osc 1 | Gain | 0.55 |
| Osc 2 | Wave / Octave / Gain | Square / -1 / 0.22 |
| Sub | Wave / Gain | Sine / 0.35 |
| Filter | Type / Cutoff / Resonance | LP 24 / 420 Hz / 0.18 |
| Filter env | A / D / S / R | 0.01 / 0.28 / 0.35 / 0.4 |
| Amp env | A / D / S / R | 0.005 / 0.2 / 0.8 / 0.35 |
| Chorus | Rate / Depth / Mix | 0.18 / 0.22 / 0.18 |
| Delay | Time / Feedback / Mix | 1/8 / 0.22 / 0.12 |
| Reverb | Size / Mix | Small / 0.1 |

## Uso en mezcla

- High-pass alrededor de `28–32 Hz` si el kick ya tiene sub.
- Sidechain suave contra el kick para que no compitan.
- Si el bajo se siente estático, automatiza la macro 1 en las notas largas.
- Para un contexto más oscuro, baja el cutoff base a `300 Hz` y sube la resonancia a `0.24`.

## Licencia

CC0 1.0. Puedes usar, modificar y redistribuir esta receta sin atribución.
Ver [`LICENSE-ASSETS`](../../../LICENSE-ASSETS).

> Vital es un producto de su respectivo desarrollador. Filmix no está afiliado.
