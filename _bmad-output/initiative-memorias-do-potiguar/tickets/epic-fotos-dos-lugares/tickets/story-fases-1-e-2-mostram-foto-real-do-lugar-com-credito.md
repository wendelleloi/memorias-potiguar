---
id: 1
type: story
title: "Fases 1 e 2 mostram foto real do lugar com crédito"
parent: epic-fotos-dos-lugares
covers: [R1, R2, R3, R4]
after: []
refined: true
hitl: true
risk: low
---

# Fases 1 e 2 mostram foto real do lugar com crédito

## Description

O aluno vê a foto do Forte dos Reis Magos e do Museu de Mossoró na história e no álbum, com autor, licença e link. Uma pessoa baixa as fotos originais do Commons se o agente não tiver acesso à internet.

## Requirements

1. **Foto na história** (R1)
   **Given** a Fase 1 aberta
   **When** a tela de história aparece
   **Then** a foto do Forte dos Reis Magos aparece junto ao texto do lugar
   **And** abaixo dela se lê o autor, a licença e um link para a página do arquivo no Commons

2. **Foto no álbum** (R2)
   **Given** o aluno venceu a Fase 2
   **When** o cartão do álbum aparece
   **Then** mostra a foto do Museu de Mossoró com o mesmo crédito, no lugar da ilustração

3. **Fase sem foto** (R2)
   **Given** uma fase cujo JSON não tem foto
   **When** a história e o álbum aparecem
   **Then** a história não mostra espaço vazio e o álbum mostra a ilustração SVG de antes

4. **Crédito obrigatório** (R3)
   **Given** o JSON de uma fase com foto sem autor, sem link, sem texto alternativo ou com licença "CC BY-NC"
   **When** roda `npm run validate:levels`
   **Then** a validação falha com uma mensagem em português dizendo o que falta

5. **Offline e leve** (R4)
   **Given** o jogo gerado por `npm run build` e a rede desligada
   **When** o aluno abre a Fase 1 e a Fase 2
   **Then** as duas fotos carregam
   **And** cada arquivo de foto tem até 1280 px de largura e cerca de 200 KB

6. **Acessível** (C2)
   **Given** um leitor de tela na tela de história
   **When** o foco passa pela foto e pelo crédito
   **Then** o texto alternativo descreve o lugar e o crédito é lido como texto

7. **Créditos registrados** (C1)
   **Given** o PR desta história
   **When** alguém abre o `CREDITS.md`
   **Then** há uma linha por foto com item, autor, licença e link

## Boundaries

- Must not change: o fluxo história → puzzle → minijogo → reflexão e os gabaritos das Fases 1 e 2.
- Must not change: a ilustração SVG das fases sem foto.

## References

- parent — _bmad-output/initiative-memorias-do-potiguar/tickets/epic-fotos-dos-lugares/epic-fotos-dos-lugares.md, Requirements R1 a R4
- companion — _bmad-output/initiative-memorias-do-potiguar/fotos-dos-locais.md, "Escolha principal por fase" (Fase 1 e Fase 2)
- schema — docs/LEVEL_SCHEMA.md (descrever o campo novo)
- credits — CREDITS.md

## Notes

- Fotos: Fase 1 "Forte dos Reis Magos (Natal).JPG" (Alexanderps, domínio público); Fase 2 "Museu Municipal Jornalista Lauro da Escóssia, Mossoró (RN).jpg" (Marcos Elias de Oliveira Júnior, CC0). Links no companion.
- hitl: se o agente de build não conseguir baixar do Commons, wendell baixa os dois originais e coloca na pasta do projeto.
- Decision: 2026-12-02 (wendell) — no álbum a foto substitui a ilustração; na história ela fica junto ao texto do lugar, e o Caju continua.
