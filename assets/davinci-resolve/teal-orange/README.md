# Teal / Orange 17 — LUT para DaVinci Resolve

```
▦  3D LUT  ·  17³  ·  .cube
sombras frías / luces cálidas / contraste suave
```

LUT de split-tone pensada para footage log y para planos con piel. El efecto es
deliberadamente contenido: sirve como base de color, no como “look final” imposible
de corregir.

## Cómo importar en DaVinci Resolve

1. Abre **Color** y selecciona un clip.
2. En el panel de nodos, añade un nodo serial después del balance.
3. Haz clic derecho en el nodo → **LUTs** → **Open LUT Folder**.
4. Copia `teal-orange-17.cube` en la carpeta que se abre.
5. Vuelve a Resolve y actualiza la lista de LUTs.
6. Aplica la LUT desde el menú del nodo.

También puedes arrastrar el `.cube` directamente sobre el visor o el nodo.

## Cómo usarla

- Corrige exposición y balance **antes** de la LUT.
- Empieza con la intensidad del nodo al **50–70 %**.
- Si la piel se va de naranja, baja la ganancia del nodo o corrige la temperatura.
- Para un look más frío, sube un poco el azul en las sombras después de la LUT.
- En log, aplasta primero el rango con un CST o una curva; la LUT no hace conversión de espacio.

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

La LUT es CC0: puedes usarla en proyectos personales y comerciales sin atribución.
Si necesitas **garantías contractuales, indemnización, integración en un producto que
se redistribuye o soporte**, solicita una licencia a medida desde la ficha del asset.

## Licencia

CC0 1.0. Ver [`LICENSE-ASSETS`](../../../LICENSE-ASSETS).

> DaVinci Resolve es una marca de Blackmagic Design. Filmix no está afiliado.
