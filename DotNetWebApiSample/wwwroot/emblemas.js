
const emblemas = {

    // 00 - GOTEI XIII
    gotei: `
        <path d="M50 8 L92 50 L50 92 L8 50 Z"/>
        <text x="50" y="59" text-anchor="middle"
              font-size="25" font-weight="bold"
              fill="currentColor" stroke="none">XIII</text>
    `,

    // 01 - ICHIGO
    ichigo: `
        <path d="M75 10 Q95 70 25 88
                 Q65 65 60 30 Z"/>
        <path d="M15 55 Q35 15 78 15"/>
        <path d="M25 75 L80 20"/>
    `,

    // 02 - BYAKUYA
    byakuya: `
        <ellipse cx="50" cy="30" rx="10" ry="20"/>
        <ellipse cx="50" cy="30" rx="10" ry="20"
                 transform="rotate(72 50 50)"/>
        <ellipse cx="50" cy="30" rx="10" ry="20"
                 transform="rotate(144 50 50)"/>
        <ellipse cx="50" cy="30" rx="10" ry="20"
                 transform="rotate(216 50 50)"/>
        <ellipse cx="50" cy="30" rx="10" ry="20"
                 transform="rotate(288 50 50)"/>
        <circle cx="50" cy="50" r="6"/>
    `,

    // 03 - HITSUGAYA
    hitsugaya: `
        <path d="M50 5 L85 30 L85 70
                 L50 95 L15 70 L15 30 Z"/>
        <path d="M50 5 V95 M15 30 L85 70
                 M85 30 L15 70"/>
        <path d="M50 25 L70 40 L70 60
                 L50 75 L30 60 L30 40 Z"/>
    `,

    // 04 - YAMAMOTO
    yamamoto: `
        <path d="M50 5
                 Q80 35 65 50
                 Q85 40 85 65
                 Q80 95 50 95
                 Q15 95 15 65
                 Q15 45 35 30
                 Q30 60 45 55
                 Q60 30 50 5 Z"/>
        <path d="M50 55
                 Q75 85 50 88
                 Q25 85 50 55 Z"/>
    `,

    // 05 - RUKIA
    rukia: `
        <path d="M50 5 V95
                 M11 27 L89 73
                 M11 73 L89 27"/>
        <path d="M38 15 L50 27 L62 15
                 M38 85 L50 73 L62 85
                 M12 42 L30 38 L25 20
                 M88 58 L70 62 L75 80
                 M12 58 L30 62 L25 80
                 M88 42 L70 38 L75 20"/>
        <circle cx="50" cy="50" r="10"/>
    `,

    // 06 - KENPACHI
    kenpachi: `
        <path d="M20 20 L80 20 L92 45
                 L72 80 L60 90 L40 90
                 L28 80 L8 45 Z"/>
        <path d="M25 38 L43 48 L25 57 Z
                 M75 38 L57 48 L75 57 Z"/>
        <path d="M38 72 H62 M45 72 V85
                 M55 72 V85"/>
        <path d="M55 20 L42 35 L55 48 L45 62"/>
    `,

    // 07 - UNOHANA
    unohana: `
        <path d="M50 5
                 C50 5 15 48 15 65
                 A35 35 0 0 0 85 65
                 C85 48 50 5 50 5 Z"/>
        <path d="M32 62 Q30 80 48 85"/>
        <path d="M50 30 L60 60 L40 60 Z"/>
    `,

    // 08 - SHUNSUI
    shunsui: `
        <path d="M65 8
                 A43 43 0 1 0 90 75
                 A35 35 0 0 1 65 8 Z"/>
        <path d="M15 85 L85 15
                 M15 65 L65 15"/>
        <circle cx="72" cy="30" r="5"/>
    `,

    // 09 - URAHARA
    urahara: `
        <circle cx="25" cy="75" r="13"/>
        <circle cx="75" cy="75" r="13"/>
        <path d="M35 65 L80 10 L60 65
                 M65 65 L20 10 L40 65"/>
        <circle cx="50" cy="45" r="4"/>
    `,

    // 10 - RENJI
    renji: `
        <path d="M20 10 L40 20 L30 40
                 L60 50 L50 70 L80 90"/>
        <path d="M10 20 L30 10
                 M25 35 L45 45
                 M45 55 L65 65
                 M60 75 L85 65"/>
        <path d="M65 90 L90 90 L85 70"/>
    `,

    // 11 - MAYURI
    mayuri: `
        <circle cx="50" cy="50" r="42"/>
        <circle cx="50" cy="30" r="18"/>
        <circle cx="32" cy="62" r="18"/>
        <circle cx="68" cy="62" r="18"/>
        <circle cx="50" cy="50" r="7"/>
    `,

    // 12 - SOI FON
    soifon: `
        <path d="M50 5 L62 35 L95 50
                 L62 65 L50 95 L38 65
                 L5 50 L38 35 Z"/>
        <path d="M50 25 L75 50
                 L50 75 L25 50 Z"/>
        <circle cx="50" cy="50" r="6"/>
    `,

    // 13 - KOMAMURA
    komamura: `
        <path d="M15 15 H85 L90 55
                 L50 95 L10 55 Z"/>
        <path d="M25 30 H75 L78 55
                 L50 80 L22 55 Z"/>
        <path d="M50 30 V80
                 M25 45 H75"/>
    `,

    // 14 - GIN
    gin: `
        <path d="M45 5 L55 5 L58 70
                 L42 70 Z"/>
        <path d="M25 70 H75 V77 H25 Z"/>
        <path d="M45 77 H55 V95 H45 Z"/>
        <path d="M50 15 V65"/>
    `,

    // 15 - TOSEN
    tosen: `
        <circle cx="50" cy="50" r="43"/>
        <circle cx="50" cy="50" r="32"/>
        <circle cx="50" cy="50" r="20"/>
        <circle cx="50" cy="50" r="9"
                fill="currentColor"/>
    `,

    // 16 - SHINJI
    shinji: `
        <path d="M50 5 L95 50 L50 95 L5 50 Z"/>
        <path d="M20 20 H80 V80 H20 Z"/>
        <path d="M50 25 L75 50
                 L50 75 L25 50 Z"/>
        <circle cx="50" cy="50" r="8"/>
    `,

    // 17 - ROSE
    rose: `
        <path d="M35 70 V20 L75 10 V60
                 M35 30 L75 20"/>
        <ellipse cx="23" cy="75" rx="13" ry="9"
                 fill="currentColor"/>
        <ellipse cx="63" cy="65" rx="13" ry="9"
                 fill="currentColor"/>
        <path d="M10 90 Q50 75 90 90"/>
    `,

    // 18 - KENSEI
    kensei: `
        <path d="M5 30 Q30 5 60 25
                 Q85 40 95 15"/>
        <path d="M5 50 Q30 25 60 45
                 Q85 60 95 35"/>
        <path d="M5 70 Q30 45 60 65
                 Q85 80 95 55"/>
        <path d="M20 90 L80 90"/>
    `,

    // 19 - CHOJIRO
    chojiro: `
        <path d="M55 5 L15 55 H43
                 L32 95 L88 35 H58
                 L75 5 Z"/>
        <path d="M10 15 L20 25 L10 35
                 M90 65 L80 75 L90 85"/>
    `,

    // 20 - IKKAKU
    ikkaku: `
        <path d="M50 5 L90 28 L90 72
                 L50 95 L10 72 L10 28 Z"/>
        <path d="M50 5 L50 95
                 M10 28 L90 72
                 M90 28 L10 72"/>
        <path d="M30 38 L50 25 L70 38
                 L70 62 L50 75 L30 62 Z"/>
    `
};

// CAMBIAR EL EMBLEMA

function cambiarEmblema(nombre) {

    const contenedor = document.getElementById("emblemaBankai");

    if (!contenedor) return;

    const dibujo = emblemas[nombre] || emblemas.gotei;

    contenedor.innerHTML = `
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="emblema-svg"
            aria-hidden="true"
        >
            ${dibujo}
        </svg>
    `;
}
