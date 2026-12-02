---
tracker_id: ""
type: epic
title: "Fotos reais dos lugares com crédito"
parent: initiative-memorias-do-potiguar
covers: ["R1"]
sources: ["_bmad-output/initiative-memorias-do-potiguar/initiative-memorias-do-potiguar.md"]
companions: ["_bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md"]
after: []
refined: true
risk: medium
---

# Fotos reais dos lugares com crédito

## Description

A história e o cartão do álbum de cada fase mostram uma foto real do lugar, com autor, licença e link.

## Outcome

A história e o cartão do álbum de cada fase mostram uma foto real do lugar, com autor, licença e link.

## Requirements

- R1 (parent R1): a tela de história de uma fase mostra a foto do lugar com texto alternativo e crédito visível (autor, licença, link).
- R2 (parent R1): o cartão do álbum mostra a foto do lugar com o mesmo crédito.
- R3 (parent R1, C3): o validador de fases recusa foto sem autor, licença, link ou texto alternativo, ou com licença fora de CC0, domínio público, CC BY e CC BY-SA.
- R4 (parent R1, C5): a foto é servida pelo próprio jogo, abre offline e é leve para celular modesto.

## Constraints

- C1 (parent C3): toda foto tem linha no `CREDITS.md` no mesmo PR.
- C2 (parent C1): crédito e texto alternativo são lidos por leitor de tela; nada só por cor.

## Done when

- As Fases 1 e 2 mostram a foto escolhida em `fotos-dos-locais.md` na história e no álbum, com autor, licença e link visíveis.
- O validador barra uma fase com foto sem crédito.
- Toda foto usada tem linha no `CREDITS.md`.
- A foto funciona offline e tem texto alternativo.

## Boundaries

- Fora: foto de bordado (sem foto aberta; fica ilustração).
- Fora: fotos das Fases 3 a 6; cada uma entra no épico da sua fase, com o mesmo campo.
- Must not change: a ilustração SVG continua aparecendo em fase sem foto.

## References

- parent — _bmad-output/initiative-memorias-do-potiguar/initiative-memorias-do-potiguar.md, Requirements R1
- companion — _bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md

## Notes

- Decision: 2026-12-02 (wendell) — na história a foto entra junto ao texto do lugar; no álbum a foto entra no lugar da ilustração SVG, que fica como reserva quando a fase não tem foto.
- Assumption: foto até 1280 px de largura e cerca de 200 KB, em JPEG ou WebP.
- Decision: 2026-12-02 — PRD de épico dispensado: o pai, `fotos-dos-locais.md` e as decisões de wendell bastam. Sem companheiro de UX (Sally) por ser mudança pequena de tela.
- Decision: 2026-12-02 — um só story, porque as Fases 1 e 2 usam o mesmo campo e a mesma tela.
