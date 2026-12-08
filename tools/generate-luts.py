#!/usr/bin/env python3
"""Genera las LUTs .cube de Filmix.

Uso:
    python tools/generate-luts.py

Los archivos se escriben en assets/davinci-resolve/<asset>/. Son LUTs 3D de 17
puntos, ordenadas con rojo como componente más rápido (formato .cube estándar).
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SIZE = 17


def clamp(value: float) -> float:
    return max(0.0, min(1.0, value))


def luma(r: float, g: float, b: float) -> float:
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def s_curve(value: float, strength: float) -> float:
    # Suave en los extremos, más pendiente en los medios.
    return clamp(value + strength * (value - 0.5) * (1.0 - abs(2.0 * value - 1.0)))


def teal_orange(r: float, g: float, b: float) -> tuple[float, float, float]:
    r, g, b = s_curve(r, 0.18), s_curve(g, 0.18), s_curve(b, 0.18)
    level = luma(r, g, b)
    shadows = max(0.0, 1.0 - level * 2.0)
    highlights = max(0.0, (level - 0.5) * 2.0)

    r = clamp(r + 0.055 * highlights - 0.022 * shadows)
    g = clamp(g + 0.010 * highlights + 0.018 * shadows)
    b = clamp(b - 0.020 * highlights + 0.065 * shadows)
    return r, g, b


def soft_film(r: float, g: float, b: float) -> tuple[float, float, float]:
    r, g, b = s_curve(r, 0.28), s_curve(g, 0.28), s_curve(b, 0.28)
    level = luma(r, g, b)
    highlights = max(0.0, (level - 0.55) / 0.45)
    shadows = max(0.0, (0.35 - level) / 0.35)

    # Desaturación muy leve hacia la luma y roll-off de luces.
    r = clamp(level + (r - level) * 0.96 + 0.018 * highlights)
    g = clamp(level + (g - level) * 0.96 + 0.004 * highlights)
    b = clamp(level + (b - level) * 0.96 - 0.012 * highlights)
    # Levanta un pelo las sombras para una base menos digital.
    r = clamp(r + 0.012 * shadows)
    g = clamp(g + 0.014 * shadows)
    b = clamp(b + 0.020 * shadows)
    return r, g, b


def write_cube(path: Path, title: str, note: str, transform) -> None:
    lines = [
        f"# Filmix — {title}",
        f"# {note}",
        "# Licencia: CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/",
        "# Generado por tools/generate-luts.py",
        f'TITLE "{title}"',
        f"LUT_3D_SIZE {SIZE}",
        "DOMAIN_MIN 0.0 0.0 0.0",
        "DOMAIN_MAX 1.0 1.0 1.0",
        "",
    ]
    step = 1.0 / (SIZE - 1)
    for blue in range(SIZE):
        for green in range(SIZE):
            for red in range(SIZE):
                out_r, out_g, out_b = transform(red * step, green * step, blue * step)
                lines.append(f"{out_r:.6f} {out_g:.6f} {out_b:.6f}")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"escrito {path.relative_to(ROOT)} ({len(lines) - 8} entradas)")


def main() -> None:
    write_cube(
        ROOT / "assets/davinci-resolve/teal-orange/teal-orange-17.cube",
        "Filmix Teal Orange 17",
        "Split-tone suave: sombras frías, luces cálidas, contraste contenido.",
        teal_orange,
    )
    write_cube(
        ROOT / "assets/davinci-resolve/soft-film/soft-film-contrast.cube",
        "Filmix Soft Film Contrast",
        "Curva en S suave con roll-off de luces y sombras levantadas.",
        soft_film,
    )


if __name__ == "__main__":
    main()
