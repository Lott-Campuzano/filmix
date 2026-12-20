# Glass Choir — pad para Vital

```
·  ·  glass choir  ·  ·
pad cristalino / ambient / score
```

Pad brillante con una capa espectral, ruido filtrado y movimiento lento. Pensado para
ambient, música incidental y capas superiores que necesitan aire sin tapar la mezcla.

## Cómo suena

- Ataque lento, cola larga.
- Brillo controlado por la macro 1.
- Una ligera desafinación que evita el sonido “MIDI limpio”.
- Reverb amplia, pero con los medios bajos para no encharcar.

## Construcción paso a paso

1. **Oscilador 1**: onda espectral, unison 5, detune `0.12`, ganancia `0.4`.
2. **Oscilador 2**: triángulo una octava arriba, ganancia `0.16`.
3. **Ruido**: filtrado en banda alrededor de `2.8 kHz`, ganancia `0.04`.
4. **Filtro**: low-pass 12 dB, corte `1800 Hz`, resonancia `0.12`.
5. **Amp envelope**: ataque `1.8 s`, decay `2.5 s`, sustain `0.75`, release `4.5 s`.
6. **Filter envelope**: ataque `2.2 s`, decay `3 s`, sustain `0.5`, release `4 s`.
7. **LFO 1**: seno a `0.07 Hz` sobre el corte, cantidad `0.18`.
8. **LFO 2**: seno a `0.11 Hz` sobre el pan de la capa 2, cantidad `0.25`.
9. **Chorus**: rate `0.09 Hz`, depth `0.35`, mix `0.3`.
10. **Reverb**: hall grande, mix `0.42`, predelay `30 ms`, low-cut `180 Hz`.
11. **Macro 1 (AIR)**: lleva el corte de `1200` a `4200 Hz`. **Macro 2 (DRIFT)**: sube el detune de `0.12` a `0.22`.

## Tabla rápida

| Bloque | Parámetro | Valor |
|---|---|---|
| Osc 1 | Wave / Unison / Detune | Spectral / 5 / 0.12 |
| Osc 1 | Gain | 0.4 |
| Osc 2 | Wave / Octave / Gain | Triangle / +1 / 0.16 |
| Noise | Band / Gain | 2.8 kHz / 0.04 |
| Filter | Type / Cutoff / Resonance | LP 12 / 1800 Hz / 0.12 |
| Amp env | A / D / S / R | 1.8 / 2.5 / 0.75 / 4.5 |
| Filter env | A / D / S / R | 2.2 / 3 / 0.5 / 4 |
| Chorus | Rate / Depth / Mix | 0.09 / 0.35 / 0.3 |
| Reverb | Size / Mix / Low-cut | Hall / 0.42 / 180 Hz |

## Uso en mezcla

- Este pad vive arriba: high-pass entre `180` y `250 Hz`.
- Si compite con la voz, baja la macro 1 antes de tocar el fader.
- Para trailers, duplica la pista una octava abajo con un seno suave.
- Automatiza la macro 2 en las transiciones para abrir el pad sin añadir más reverb.

## Licencia

CC0 1.0. Sin atribución obligatoria. Ver [`LICENSE-ASSETS`](../../../LICENSE-ASSETS).

> Vital es un producto de su respectivo desarrollador. Filmix no está afiliado.
