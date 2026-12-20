# OpenMAX — 9 dispositivos Max for Live

Suite de dispositivos **Max for Live** de código abierto para Ableton Live,
generados por código con Python + [py2max](https://github.com/shakfu/py2max).
Cada dispositivo incluye dos archivos:

- `.amxd` — listo para arrastrar a Ableton Live.
- `.maxpat` — el patch abierto, para verlo o editarlo en Max.

Autor original: **Lott-Campuzano / Lott-Campuzano**. Licencia MIT.
Repositorio: <https://github.com/Lott-Campuzano/OpenMAX>

## Dispositivos

| Dispositivo | Tipo | Qué hace |
|---|---|---|
| **OpenDrummer** | Efecto MIDI | Secuenciador de batería de 16 pasos, 4 voces y 5 patrones, sincronizado al transporte de Live. |
| **OpenSynth** | Instrumento | Sintetizador sustractivo monofónico con sierra/seno, filtro resonante y envolvente por velocidad. |
| **OpenChord** | Efecto MIDI | Convierte cada nota en un acorde de 3 notas (8 tipos); la nota original pasa intacta. |
| **OpenGrain** | Instrumento | Sampler granular con posición, spray, tamaño, pitch y densidad, más 9 efectos. |
| **OpenVisual** | Efecto de audio | Visuales de letras con OpenCV: grano, aberración cromática, ojo de pez y desenfoque. |
| **OpenGrowl** | Efecto de audio | Growls de dubstep, drum & bass e hybrid trap con drive, filtro, wobble y bitcrush. |
| **OpenColor** | Efecto de audio | Texturas de color bass y chiptune con bitcrush, arpegiador, filtro y osciladores. |
| **OpenNature** | Efecto de audio | Agua, viento y ambiente inspirados en *Nurture* de Porter Robinson. |
| **OpenGenius** | Efecto de audio | Asistente que crea 3 pistas con dispositivos nativos de Ableton a partir de una descripción. |

## Instalación

1. Copia los `.amxd` a tu biblioteca de usuario:
   - **OpenDrummer**, **OpenChord** → `Documentos\Ableton\User Library\Max MIDI Effects\`
   - **OpenSynth**, **OpenGrain** → `Documentos\Ableton\User Library\Max Instruments\`
   - **OpenVisual**, **OpenGrowl**, **OpenColor**, **OpenNature**, **OpenGenius** → `Documentos\Ableton\User Library\Max Audio Effects\`
2. En Live, arrastra el dispositivo desde el navegador:
   - Efectos MIDI → pista MIDI, antes del instrumento.
   - Instrumento → pista MIDI.
   - Efectos de audio → pista de audio.
3. Requisitos: **Ableton Live 10, 11 o 12** con **Max for Live**.
4. Para **OpenVisual**: Python 3 con OpenCV (`py -3.13 -m pip install opencv-python numpy`).

## Controles rápidos

- **OpenDrummer**: Pattern (Rock, Funk, Techno, Hip Hop, Breaks), Run, Velocity, Decay.
- **OpenSynth**: Wave (Saw/Sine), Cutoff, Resonance, Level.
- **OpenChord**: Chord (8 tipos), Velocity, Hold.
- **OpenGrain**: Sample, Position, Spray, Grain, Pitch, Density, Level y 9 efectos con interruptor y cantidad.
- **OpenVisual**: modo (letras marcadas, texto plano o SVG), color RGB, grano, aberración, ojo de pez, desenfoque y sincronía con el transporte.
- **OpenGrowl**: Modo, Drive, Filtro, Resonancia, Wobble rate/depth, Bitcrush, Nivel.
- **OpenColor**: Modo, Osc, Bitcrush, Arp rate, Filtro, Resonancia, Mix, Nivel.
- **OpenNature**: Modo, Flujo, Filtro, Resonancia, Pad, Espacio, Nivel.
- **OpenGenius**: descripción libre, tipo (Todo, Sonido, Loop, Batería) y «Crear 3 pistas».

## Créditos y agradecimientos

- [py2max](https://github.com/shakfu/py2max) — shakfu. Convierte los patches Python en `.amxd` válidos.
- [fors-fm/lode](https://github.com/fors-fm/lode) — plantilla de dispositivo M4L (MIT).
- [versioduo/max4live](https://github.com/versioduo/max4live) — dispositivos M4L abiertos.
- [AffeZwei/AZ-Devices](https://github.com/AffeZwei/AZ-Devices), [little-scale](https://github.com/little-scale/littlescale-max-for-live), [MikCas/generative-synth](https://github.com/MikCas/generative-synth), [zchrome/modulation_sequencer](https://github.com/zchrome/modulation_sequencer) y [albincorreya/Freesound_M4L_Devices](https://github.com/albincorreya/Freesound_M4L_Devices) — referencias y patrones de la comunidad Max for Live.

Gracias a la comunidad de Max for Live por documentar los patrones de cableado
MIDI (`makenote → pack → midiformat → midiout`) que hacen posibles estos dispositivos.

## Licencia

MIT. Consulta [`LICENSE`](LICENSE). El aviso de copyright debe conservarse al
redistribuir.
