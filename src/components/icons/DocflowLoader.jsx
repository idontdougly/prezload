/**
 * TemplafyMark - The Templafy logo mark with individually animatable parts.
 *
 * Props:
 *  - size       (number)       - height in px (default 20); width scales proportionally
 *  - animation  (string|null)  - "loader" | "speak" | null for static
 *  - color      (string)       - fill color (default "currentColor")
 */

const LOADER_STYLES = `
  .tf-orbit {
    animation: tf-orbit 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
    transform-origin: 9.685px 18px;
  }
  .tf-orbit-slow {
    animation: tf-orbit 1.5s cubic-bezier(0.6, 0, 0.2, 1) infinite;
    transform-origin: 9.685px 18px;
  }
  .tf-short {
    animation: tf-short-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  .tf-short-br { transform-origin: 14.87px 24.81px; }
  .tf-short-tl { transform-origin: 4.5px 11.17px; }
  .tf-long {
    animation: tf-self-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  .tf-long-tr { transform-origin: 15.32px 8.29px; }
  .tf-long-bl { transform-origin: 4.05px 27.7px; }
  .tf-radial-br {
    animation: tf-radial-br 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  .tf-radial-tl {
    animation: tf-radial-tl 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }
  @keyframes tf-radial-br {
    0%   { transform: translate(0, 0); }
    37%  { transform: translate(1.5px, 2px); }
    75%  { transform: translate(0, 0); }
    100% { transform: translate(0, 0); }
  }
  @keyframes tf-radial-tl {
    0%   { transform: translate(0, 0); }
    37%  { transform: translate(-1.5px, -2px); }
    75%  { transform: translate(0, 0); }
    100% { transform: translate(0, 0); }
  }
  @keyframes tf-short-spin {
    0%   { transform: rotate(0deg); }
    75%  { transform: rotate(360deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes tf-orbit {
    0%   { transform: rotate(0deg); }
    75%  { transform: rotate(180deg); }
    100% { transform: rotate(180deg); }
  }
  @keyframes tf-self-spin {
    0%   { transform: rotate(0deg); }
    75%  { transform: rotate(180deg); }
    100% { transform: rotate(180deg); }
  }
`

const SPEAK_STYLES = `
  .tf-speak-tr {
    animation: tf-speak-tr 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .tf-speak-bl {
    animation: tf-speak-bl 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .tf-speak-br {
    animation: tf-speak-br 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .tf-speak-tl {
    animation: tf-speak-tl 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  @keyframes tf-speak-tr {
    0%   { transform: translate(0, 0); }
    35%  { transform: translate(1px, -1px); }
    100% { transform: translate(0, 0); }
  }
  @keyframes tf-speak-bl {
    0%   { transform: translate(0, 0); }
    35%  { transform: translate(-1px, 1px); }
    100% { transform: translate(0, 0); }
  }
  @keyframes tf-speak-br {
    0%   { transform: translate(0, 0); }
    35%  { transform: translate(1px, 1px); }
    100% { transform: translate(0, 0); }
  }
  @keyframes tf-speak-tl {
    0%   { transform: translate(0, 0); }
    35%  { transform: translate(-1px, -1px); }
    100% { transform: translate(0, 0); }
  }
`

const PLAYFUL_STYLES = `
  /* Left group wrappers: push + squeeze (0-12%) */
  .tf-push-g { animation: tf-push 7s ease-in-out infinite; }
  .tf-squeeze-g { animation: tf-squeeze 7s ease-in-out infinite; transform-origin: 4.05px 35.77px; }

  /* Left group morphs (38-50%) */
  .tf-morph-tl { animation: tf-morph-square 7s ease-in-out infinite; }
  .tf-morph-bl { animation: tf-morph-pill 7s ease-in-out infinite; }

  /* TR: skew (20-32%) + flip (58-70%) */
  .tf-flip-g { animation: tf-flip 7s ease-in-out infinite; transform-origin: 15.32px 8.29px; }
  .tf-skew-tr { animation: tf-skew 7s ease-in-out infinite; transform-origin: 15.32px 8.29px; }

  /* BR: circle morph (8-20%) + rotate (76-88%) */
  .tf-morph-br { animation: tf-morph-circle 7s ease-in-out infinite, tf-rotate-br 7s ease-in-out infinite; transform-origin: 15.33px 24.01px; }

  @keyframes tf-push {
    0% { transform: translateY(0); }
    6% { transform: translateY(6px); }
    10% { transform: translateY(-2px); }
    12% { transform: translateY(0); }
    100% { transform: translateY(0); }
  }
  @keyframes tf-squeeze {
    0% { transform: scaleY(1); }
    6% { transform: scaleY(0.82); }
    10% { transform: scaleY(1.07); }
    12% { transform: scaleY(1); }
    100% { transform: scaleY(1); }
  }

  @keyframes tf-morph-circle {
    0% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    8% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    15% { d: path("M12.84,20.25 C10.64,21.71 10.17,24.72 11.80,26.79 C11.99,27.04 12.22,27.27 12.46,27.47 C14.12,28.84 16.56,28.85 18.21,27.47 C20.38,25.66 20.38,22.36 18.21,20.55 C16.69,19.28 14.49,19.16 12.84,20.25Z"); }
    18% { d: path("M14.04,22.13 C12.87,23.30 12.16,25.06 12.10,27.08 C12.07,26.94 12.03,28.59 12.03,28.59 C12.03,28.59 19.40,28.59 19.40,28.59 C19.40,28.59 19.40,19.18 19.40,19.18 C17.18,19.18 15.19,20.13 14.04,22.13Z"); }
    20% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    100% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
  }

  @keyframes tf-skew {
    0% { transform: skewX(0deg); }
    20% { transform: skewX(0deg); }
    27% { transform: skewX(20deg); }
    30% { transform: skewX(-5deg); }
    32% { transform: skewX(0deg); }
    100% { transform: skewX(0deg); }
  }

  @keyframes tf-morph-square {
    0% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    38% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    45% { d: path("M7.85,16.55 C7.85,16.55 7.85,8.97 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C0.24,16.55 7.85,16.55 7.85,16.55Z"); }
    48% { d: path("M5.30,14.70 C6.70,13.20 7.85,11.20 7.85,9.10 C7.85,9.10 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.20,16.55 4.00,15.90 5.30,14.70Z"); }
    50% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    100% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
  }
  @keyframes tf-morph-pill {
    0% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    38% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    45% { d: path("M7.87,31.95 C7.87,31.95 7.87,23.24 7.87,23.24 C7.87,18.15 0.23,18.15 0.23,23.24 C0.23,23.24 0.23,31.95 0.23,31.95 C0.23,37.04 7.87,37.04 7.87,31.95Z"); }
    48% { d: path("M7.87,36.00 C7.87,36.00 7.87,26.90 7.87,26.90 C7.87,22.60 4.50,19.20 0.10,19.20 C0.10,19.20 0.10,28.30 0.10,28.30 C0.10,32.50 3.60,36.00 7.87,36.00Z"); }
    50% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    100% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
  }

  @keyframes tf-flip {
    0% { transform: scaleX(1); }
    58% { transform: scaleX(1); }
    65% { transform: scaleX(-1); }
    68% { transform: scaleX(1.1); }
    70% { transform: scaleX(1); }
    100% { transform: scaleX(1); }
  }

  @keyframes tf-rotate-br {
    0% { transform: rotate(0deg); }
    76% { transform: rotate(0deg); }
    84% { transform: rotate(360deg); }
    87% { transform: rotate(370deg); }
    88% { transform: rotate(360deg); }
    100% { transform: rotate(360deg); }
  }
`

const UNDERSTANDING_STYLES = `
  /*
    14 events, each animation plays twice, heavily overlapped (7s cycle)
    Round 1: LEFT-A BR-A TR-B BL-B TR-A TL-B BR-B
    Round 2: BL-B TR-B LEFT-A BR-A TL-B TR-A BR-B
  */

  .tfu-push-g { animation: tfu-push 7s ease-in-out infinite; }
  .tfu-squeeze-g { animation: tfu-squeeze 7s ease-in-out infinite; transform-origin: 4.05px 35.77px; }
  .tfu-morph-tl { animation: tfu-morph-square 7s ease-in-out infinite; }
  .tfu-morph-bl { animation: tfu-morph-pill 7s ease-in-out infinite; }
  .tfu-flip-g { animation: tfu-flip 7s ease-in-out infinite; transform-origin: 15.32px 8.29px; }
  .tfu-skew-tr { animation: tfu-skew 7s ease-in-out infinite; transform-origin: 15.32px 8.29px; }
  .tfu-morph-br { animation: tfu-morph-circle 7s ease-in-out infinite, tfu-rotate-br 7s ease-in-out infinite; transform-origin: 15.33px 24.01px; }

  /* LEFT-A push+squeeze: 0-8%, 56-64% */
  @keyframes tfu-push {
    0% { transform: translateY(0); }
    4% { transform: translateY(6px); }
    7% { transform: translateY(-2px); }
    8% { transform: translateY(0); }
    56% { transform: translateY(0); }
    60% { transform: translateY(6px); }
    63% { transform: translateY(-2px); }
    64% { transform: translateY(0); }
    100% { transform: translateY(0); }
  }
  @keyframes tfu-squeeze {
    0% { transform: scaleY(1); }
    4% { transform: scaleY(0.82); }
    7% { transform: scaleY(1.07); }
    8% { transform: scaleY(1); }
    56% { transform: scaleY(1); }
    60% { transform: scaleY(0.82); }
    63% { transform: scaleY(1.07); }
    64% { transform: scaleY(1); }
    100% { transform: scaleY(1); }
  }

  /* BR-A circle morph: 5-13%, 62-70% */
  @keyframes tfu-morph-circle {
    0% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    5% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    10% { d: path("M12.84,20.25 C10.64,21.71 10.17,24.72 11.80,26.79 C11.99,27.04 12.22,27.27 12.46,27.47 C14.12,28.84 16.56,28.85 18.21,27.47 C20.38,25.66 20.38,22.36 18.21,20.55 C16.69,19.28 14.49,19.16 12.84,20.25Z"); }
    12% { d: path("M14.04,22.13 C12.87,23.30 12.16,25.06 12.10,27.08 C12.07,26.94 12.03,28.59 12.03,28.59 C12.03,28.59 19.40,28.59 19.40,28.59 C19.40,28.59 19.40,19.18 19.40,19.18 C17.18,19.18 15.19,20.13 14.04,22.13Z"); }
    13% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    62% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    67% { d: path("M12.84,20.25 C10.64,21.71 10.17,24.72 11.80,26.79 C11.99,27.04 12.22,27.27 12.46,27.47 C14.12,28.84 16.56,28.85 18.21,27.47 C20.38,25.66 20.38,22.36 18.21,20.55 C16.69,19.28 14.49,19.16 12.84,20.25Z"); }
    69% { d: path("M14.04,22.13 C12.87,23.30 12.16,25.06 12.10,27.08 C12.07,26.94 12.03,28.59 12.03,28.59 C12.03,28.59 19.40,28.59 19.40,28.59 C19.40,28.59 19.40,19.18 19.40,19.18 C17.18,19.18 15.19,20.13 14.04,22.13Z"); }
    70% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
    100% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); }
  }

  /* TR skew: 11-19%, 50-58% */
  @keyframes tfu-skew {
    0% { transform: skewX(0deg); }
    11% { transform: skewX(0deg); }
    16% { transform: skewX(20deg); }
    18% { transform: skewX(-5deg); }
    19% { transform: skewX(0deg); }
    50% { transform: skewX(0deg); }
    55% { transform: skewX(20deg); }
    57% { transform: skewX(-5deg); }
    58% { transform: skewX(0deg); }
    100% { transform: skewX(0deg); }
  }

  /* BL pill morph: 17-25%, 44-52% */
  @keyframes tfu-morph-pill {
    0% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    17% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    22% { d: path("M7.87,31.95 C7.87,31.95 7.87,23.24 7.87,23.24 C7.87,18.15 0.23,18.15 0.23,23.24 C0.23,23.24 0.23,31.95 0.23,31.95 C0.23,37.04 7.87,37.04 7.87,31.95Z"); }
    24% { d: path("M7.87,36.00 C7.87,36.00 7.87,26.90 7.87,26.90 C7.87,22.60 4.50,19.20 0.10,19.20 C0.10,19.20 0.10,28.30 0.10,28.30 C0.10,32.50 3.60,36.00 7.87,36.00Z"); }
    25% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    44% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    49% { d: path("M7.87,31.95 C7.87,31.95 7.87,23.24 7.87,23.24 C7.87,18.15 0.23,18.15 0.23,23.24 C0.23,23.24 0.23,31.95 0.23,31.95 C0.23,37.04 7.87,37.04 7.87,31.95Z"); }
    51% { d: path("M7.87,36.00 C7.87,36.00 7.87,26.90 7.87,26.90 C7.87,22.60 4.50,19.20 0.10,19.20 C0.10,19.20 0.10,28.30 0.10,28.30 C0.10,32.50 3.60,36.00 7.87,36.00Z"); }
    52% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
    100% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); }
  }

  /* TR flip: 23-31%, 74-82% */
  @keyframes tfu-flip {
    0% { transform: scaleX(1); }
    23% { transform: scaleX(1); }
    28% { transform: scaleX(-1); }
    30% { transform: scaleX(1.1); }
    31% { transform: scaleX(1); }
    74% { transform: scaleX(1); }
    79% { transform: scaleX(-1); }
    81% { transform: scaleX(1.1); }
    82% { transform: scaleX(1); }
    100% { transform: scaleX(1); }
  }

  /* TL square morph: 29-37%, 68-76% */
  @keyframes tfu-morph-square {
    0% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    29% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    34% { d: path("M7.85,16.55 C7.85,16.55 7.85,8.97 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C0.24,16.55 7.85,16.55 7.85,16.55Z"); }
    36% { d: path("M5.30,14.70 C6.70,13.20 7.85,11.20 7.85,9.10 C7.85,9.10 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.20,16.55 4.00,15.90 5.30,14.70Z"); }
    37% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    68% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    73% { d: path("M7.85,16.55 C7.85,16.55 7.85,8.97 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C0.24,16.55 7.85,16.55 7.85,16.55Z"); }
    75% { d: path("M5.30,14.70 C6.70,13.20 7.85,11.20 7.85,9.10 C7.85,9.10 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.20,16.55 4.00,15.90 5.30,14.70Z"); }
    76% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
    100% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); }
  }

  /* BR rotate: 35-45%, 80-95% */
  @keyframes tfu-rotate-br {
    0% { transform: rotate(0deg); }
    35% { transform: rotate(0deg); }
    43% { transform: rotate(360deg); }
    44% { transform: rotate(370deg); }
    45% { transform: rotate(360deg); }
    80% { transform: rotate(360deg); }
    90% { transform: rotate(720deg); }
    93% { transform: rotate(730deg); }
    95% { transform: rotate(720deg); }
    100% { transform: rotate(720deg); }
  }
`

export function TemplafyMark({ size = 20, animation = null, color = 'currentColor' }) {
  const aspectRatio = 19.37 / 36
  const width = size * aspectRatio
  const isLoader = animation === 'loader'
  const isSpeak = animation === 'speak'
  const isPlayful = animation === 'playful'
  const isUnderstanding = animation === 'understanding'

  const partClass = (part) => {
    if (isLoader) {
      const map = {
        'short-br': 'tf-short tf-short-br',
        'long-tr': 'tf-long tf-long-tr',
        'short-tl': 'tf-short tf-short-tl',
        'long-bl': 'tf-long tf-long-bl',
      }
      return map[part]
    }
    return undefined
  }

  const groupClass = (part) => {
    if (isLoader) {
      if (part === 'short-br' || part === 'short-tl') return 'tf-orbit-slow'
      return 'tf-orbit'
    }
    if (isSpeak) {
      const map = {
        'short-br': 'tf-speak-br',
        'long-tr': 'tf-speak-tr',
        'short-tl': 'tf-speak-tl',
        'long-bl': 'tf-speak-bl',
      }
      return map[part]
    }
    return undefined
  }

  // Playful mode uses a completely different SVG structure with path morphing
  if (isPlayful) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 19.37 36"
        width={width}
        height={size}
        fill={color}
        style={{ flexShrink: 0, overflow: 'visible' }}
      >
        <style>{PLAYFUL_STYLES}</style>

        {/* Bottom-right short (circle morph + rotate) */}
        <path className="tf-morph-br" d="M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z" strokeWidth="0" data-part="short-br" />

        {/* Top-right long (flip + skew) */}
        <g className="tf-flip-g" data-part="long-tr">
          <path className="tf-skew-tr" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z" strokeWidth="0" />
        </g>

        {/* Top-left short (push + square morph) */}
        <g className="tf-push-g" data-part="short-tl">
          <path className="tf-morph-tl" d="M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z" strokeWidth="0" />
        </g>

        {/* Bottom-left long (squeeze + pill morph) */}
        <g className="tf-squeeze-g" data-part="long-bl">
          <path className="tf-morph-bl" d="M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z" strokeWidth="0" />
        </g>
      </svg>
    )
  }

  // Understanding mode - same morph structure as playful but animations play twice per cycle
  if (isUnderstanding) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 19.37 36"
        width={width}
        height={size}
        fill={color}
        style={{ flexShrink: 0, overflow: 'visible' }}
      >
        <style>{UNDERSTANDING_STYLES}</style>

        {/* Bottom-right short (circle morph + rotate) */}
        <path className="tfu-morph-br" d="M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z" strokeWidth="0" data-part="short-br" />

        {/* Top-right long (flip + skew) */}
        <g className="tfu-flip-g" data-part="long-tr">
          <path className="tfu-skew-tr" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z" strokeWidth="0" />
        </g>

        {/* Top-left short (push + square morph) */}
        <g className="tfu-push-g" data-part="short-tl">
          <path className="tfu-morph-tl" d="M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z" strokeWidth="0" />
        </g>

        {/* Bottom-left long (squeeze + pill morph) */}
        <g className="tfu-squeeze-g" data-part="long-bl">
          <path className="tfu-morph-bl" d="M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z" strokeWidth="0" />
        </g>
      </svg>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 19.37 36"
      width={width}
      height={size}
      fill={color}
      style={{ flexShrink: 0, overflow: 'visible' }}
    >
      {isLoader && <style>{LOADER_STYLES}</style>}
      {isSpeak && <style>{SPEAK_STYLES}</style>}

      {/* Bottom-right short */}
      <g className={groupClass('short-br')} data-part="short-br">
        {isLoader ? (
          <g className="tf-radial-br">
            <path className={partClass('short-br')} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z" strokeWidth="0" />
          </g>
        ) : (
          <path d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z" strokeWidth="0" />
        )}
      </g>

      {/* Top-right long */}
      <g className={groupClass('long-tr')} data-part="long-tr">
        <path className={partClass('long-tr')} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z" strokeWidth="0" />
      </g>

      {/* Top-left short */}
      <g className={groupClass('short-tl')} data-part="short-tl">
        {isLoader ? (
          <g className="tf-radial-tl">
            <path className={partClass('short-tl')} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z" strokeWidth="0" />
          </g>
        ) : (
          <path d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z" strokeWidth="0" />
        )}
      </g>

      {/* Bottom-left long */}
      <g className={groupClass('long-bl')} data-part="long-bl">
        <path className={partClass('long-bl')} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z" strokeWidth="0" />
      </g>
    </svg>
  )
}

export default TemplafyMark
