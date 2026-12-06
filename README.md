# AI FUTURE

Site web pentru proiectul școlar la **TIC** cu tema **Inteligența Artificială**.

Realizat de Victor Margineanu.

## Pagini

| Fișier | Conținut |
| --- | --- |
| `index.html` | Acasă – ce este AI, cum funcționează, exemple din viața de zi cu zi |
| `tehnologii.html` | Tehnologii AI – ChatGPT și asistenți virtuali, robotică, generare de imagini, AI în medicină, educație și transport |
| `viitor.html` | Viitorul AI – oportunități, avantaje, dezavantaje, riscuri, utilizare responsabilă, curiozități și quiz |

## Structură

```
ai-future/
├── index.html
├── tehnologii.html
├── viitor.html
├── css/style.css       ← stil comun pentru toate paginile
├── js/main.js          ← script comun (animații, meniu, tab-uri, quiz etc.)
├── assets/img/         ← ilustrații SVG originale
└── .nojekyll
```

Site-ul folosește doar HTML, CSS și JavaScript simplu: fără framework-uri, fără backend,
fără formulare și fără colectare de date. Toate linkurile sunt relative, deci funcționează
direct pe GitHub Pages sau deschizând `index.html` în browser.

## Publicare pe GitHub Pages

1. În repository: **Settings → Pages**.
2. La **Source** alege **Deploy from a branch**.
3. Selectează ramura (de ex. `main`) și folderul `/ (root)`, apoi **Save**.
4. După 1–2 minute site-ul va fi disponibil la `https://<utilizator>.github.io/ai-future/`.
