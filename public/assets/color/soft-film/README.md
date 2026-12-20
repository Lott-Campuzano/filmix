# Soft Film Contrast — LUT para DaVinci Resolve

```
▦  curva en S  ·  roll-off  ·  .cube
base fílmica para planos digitales limpios
```

LUT de contraste suave para planos que se sienten clínicos. Añade una curva en S
moderada, levanta un poco las sombras y deja que las luces rueden sin cortarse.

## Cómo importar en DaVinci Resolve

1. Abre **Color** y selecciona el clip.
2. Añade un nodo serial después del balance de blancos.
3. Haz clic derecho en el nodo → **LUTs** → **Open LUT Folder**.
4. Copia `soft-film-contrast.cube` ahí.
5. Actualiza la lista y aplica la LUT.

## Cómo usarla

- Úsala como **primer nodo creativo**, después de exposición y balance.
- En footage log, convierte antes a un espacio de trabajo con CST.
- Baja la intensidad al **60–80 %** si el plano ya tiene contraste.
- Para retrato, protege la piel con una máscara y aplica la LUT solo al fondo.
- Si las sombras se lavan demasiado, corrige el lift antes de subir la intensidad.

## Especificaciones

| Campo | Valor |
|---|---|
| Tipo | 3D LUT |
| Tamaño | 17 × 17 × 17 |
| Entrada | RGB 0–1 |
| Salida | RGB 0–1 |
| Formato | `.cube` |
| Uso | Base creativa, no transformación técnica |

## Cuándo pedir una licencia

CC0 permite uso personal y comercial sin atribución. Para garantías contractuales,
redistribución dentro de un producto o soporte, solicita una licencia a medida.

## Licencia

CC0 1.0. Ver [`LICENSE-ASSETS`](../../../LICENSE-ASSETS).

> DaVinci Resolve es una marca de Blackmagic Design. Filmix no está afiliado.
