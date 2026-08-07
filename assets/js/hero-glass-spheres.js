/*!
 * hero-glass-spheres.js — 3D floating liquid glass spheres for the Hero section.
 * Replaces the dark-veil canvas. Reuses liquidGlass() from liquid-glass.js.
 *
 * Physics: Verlet integration, boundary bounce, spring-home, cursor repulsion/attraction.
 * Visual: CSS 3D sphere (radial-gradient + pseudo-elements), liquidGlass refraction,
 *         backdrop-filter blur, per-sphere tilt on cursor hover.
 */

(function () {
  'use strict';

  /* -----------------------------------------------------------------------
   * 1.  TOOL DEFINITIONS — official SVG icon paths + brand colours
   * --------------------------------------------------------------------- */
  const TOOLS = [
    {
      name: 'Figma',
      color: '#1ABCFE',
      icon: `<svg viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 28.5C19 25.978 20.0009 23.5591 21.7825 21.7825C23.5641 20.0009 25.983 19 28.5 19C31.017 19 33.4359 20.0009 35.2175 21.7825C36.9991 23.5641 38 25.978 38 28.5C38 31.017 36.9991 33.4359 35.2175 35.2175C33.4359 36.9991 31.017 38 28.5 38C25.983 38 23.5641 36.9991 21.7825 35.2175C20.0009 33.4359 19 31.017 19 28.5Z" fill="#1ABCFE"/>
        <path d="M0 47.5C0 44.983 1.00089 42.5641 2.78249 40.7825C4.56408 39.0009 6.98298 38 9.5 38H19V47.5C19 50.017 17.9991 52.4359 16.2175 54.2175C14.4359 55.9991 12.017 57 9.5 57C6.98298 57 4.56408 55.9991 2.78249 54.2175C1.00089 52.4359 0 50.017 0 47.5Z" fill="#0ACF83"/>
        <path d="M19 0V19H28.5C31.017 19 33.4359 17.9991 35.2175 16.2175C36.9991 14.4359 38 12.017 38 9.5C38 6.98298 36.9991 4.56408 35.2175 2.78249C33.4359 1.00089 31.017 0 28.5 0H19Z" fill="#FF7262"/>
        <path d="M0 9.5C0 12.017 1.00089 14.4359 2.78249 16.2175C4.56408 17.9991 6.98298 19 9.5 19H19V0H9.5C6.98298 0 4.56408 1.00089 2.78249 2.78249C1.00089 4.56408 0 6.98298 0 9.5Z" fill="#F24E1E"/>
        <path d="M0 28.5C0 31.017 1.00089 33.4359 2.78249 35.2175C4.56408 36.9991 6.98298 38 9.5 38H19V19H9.5C6.98298 19 4.56408 20.0009 2.78249 21.7825C1.00089 23.5641 0 25.978 0 28.5Z" fill="#A259FF"/>
      </svg>`
    },
    {
      name: 'GitHub',
      color: '#e8eaea',
      icon: `<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
      </svg>`
    },
    {
      name: 'Framer',
      color: '#05F',
      icon: `<svg viewBox="0 0 14 21" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 0H14V7H7L14 14H7V21L0 14V7H7L0 0Z" fill="url(#framer-grad)"/>
        <defs>
          <linearGradient id="framer-grad" x1="0" y1="0" x2="14" y2="21" gradientUnits="userSpaceOnUse">
            <stop stop-color="#0055FF"/>
            <stop offset="1" stop-color="#00AAFF"/>
          </linearGradient>
        </defs>
      </svg>`
    },
    {
      name: 'React',
      color: '#61DAFB',
      icon: `<svg viewBox="-11.5 -10.232 23 20.463" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle r="2.05" fill="#61DAFB"/>
        <g stroke="#61DAFB" stroke-width="1" fill="none">
          <ellipse rx="11" ry="4.2"/>
          <ellipse rx="11" ry="4.2" transform="rotate(60)"/>
          <ellipse rx="11" ry="4.2" transform="rotate(120)"/>
        </g>
      </svg>`
    },
    {
      name: 'Next.js',
      color: '#ffffff',
      icon: `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="nxt-mask" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="180">
          <circle cx="90" cy="90" r="90" fill="black"/>
        </mask>
        <g mask="url(#nxt-mask)">
          <circle cx="90" cy="90" r="90" fill="black"/>
          <path d="M149.508 157.52L69.142 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.165 149.508 157.52Z" fill="url(#nxt-grad)"/>
          <rect x="115" y="54" width="12" height="72" fill="url(#nxt-grad2)"/>
        </g>
        <defs>
          <linearGradient id="nxt-grad" x1="109" y1="116.5" x2="144.5" y2="160.5" gradientUnits="userSpaceOnUse">
            <stop stop-color="white"/>
            <stop offset="1" stop-color="white" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="nxt-grad2" x1="115" y1="54" x2="115.5" y2="114.5" gradientUnits="userSpaceOnUse">
            <stop stop-color="white"/>
            <stop offset="1" stop-color="white" stop-opacity="0"/>
          </linearGradient>
        </defs>
      </svg>`
    },
    {
      name: 'TypeScript',
      color: '#3178C6',
      icon: `<svg viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="256" height="256" rx="20" fill="#3178C6"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M156.462 128.75v13.322c2.153 1.112 4.686 1.955 7.597 2.528 2.913.573 5.943.86 9.093.86 3.074 0 5.998-.29 8.774-.873 2.775-.582 5.21-1.547 7.305-2.898 2.094-1.35 3.758-3.111 4.994-5.283 1.235-2.171 1.852-4.81 1.852-7.918 0-2.283-.332-4.3-.996-6.05-.665-1.75-1.64-3.323-2.927-4.72-1.286-1.396-2.851-2.663-4.695-3.8-1.843-1.137-3.95-2.2-6.322-3.19-1.74-.706-3.32-1.387-4.74-2.044-1.42-.657-2.631-1.326-3.633-2.008-1.003-.682-1.784-1.408-2.343-2.179-.56-.771-.838-1.645-.838-2.624 0-.908.23-1.72.69-2.432.461-.714 1.108-1.32 1.942-1.822.835-.502 1.84-.89 3.017-1.165 1.176-.274 2.473-.411 3.89-.411 1.037 0 2.122.078 3.252.234 1.132.156 2.26.396 3.387.72 1.127.324 2.225.732 3.294 1.222 1.069.491 2.063 1.06 2.984 1.707V101.68c-1.884-.724-3.954-1.274-6.213-1.648-2.259-.374-4.79-.561-7.596-.561-3.049 0-5.938.333-8.668.999-2.73.666-5.136 1.672-7.217 3.016-2.08 1.345-3.73 3.064-4.946 5.157-1.217 2.093-1.826 4.566-1.826 7.42 0 3.673 1.062 6.828 3.187 9.466 2.124 2.638 5.362 4.896 9.712 6.774 1.8.757 3.484 1.484 5.052 2.18 1.567.697 2.925 1.415 4.072 2.155 1.148.74 2.054 1.54 2.72 2.4.664.86.997 1.857.997 2.99 0 .856-.196 1.641-.588 2.354-.393.713-.992 1.327-1.798 1.842-.806.515-1.814.918-3.026 1.21-1.211.291-2.622.437-4.23.437-2.751 0-5.5-.487-8.247-1.46-2.748-.974-5.32-2.45-7.716-4.428Zm-28.78-38.565H148v-11.75H96v11.75h19.26v54.815h12.422V90.185Z" fill="white"/>
      </svg>`
    },
    {
      name: 'Tailwind',
      color: '#38BDF8',
      icon: `<svg viewBox="0 0 54 54" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="54" height="54" rx="10" fill="#0F172A"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M27 13.5c-7.2 0-11.7 3.6-13.5 10.8 2.7-3.6 5.85-4.95 9.45-4.05 2.055.513 3.523 2.003 5.152 3.652C30.698 26.64 33.948 30 40.5 30c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.055-.513-3.523-2.003-5.152-3.652C36.802 16.86 33.552 13.5 27 13.5zM13.5 30C6.3 30 1.8 33.6 0 40.8c2.7-3.6 5.85-4.95 9.45-4.05 2.055.513 3.523 2.003 5.152 3.652C17.198 43.14 20.448 46.5 27 46.5c7.2 0 11.7-3.6 13.5-10.8-2.7 3.6-5.85 4.95-9.45 4.05-2.055-.513-3.523-2.003-5.152-3.652C23.302 33.36 20.052 30 13.5 30z" fill="#38BDF8"/>
      </svg>`
    },
    {
      name: 'VS Code',
      color: '#007ACC',
      icon: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <mask id="vsc-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M70.912 99.317a6.22 6.22 0 0 0 4.96-.19l20.589-9.907c1.73-.831 2.759-2.544 2.759-4.41V15.19a5 5 0 0 0-2.759-4.41L75.872.873a6.227 6.227 0 0 0-7.102 1.21L29.355 38.004 12.187 25.024a4.162 4.162 0 0 0-5.318.236l-5.506 5.009a4.168 4.168 0 0 0-.004 6.162L16.247 50 1.36 63.57a4.168 4.168 0 0 0 .004 6.162l5.506 5.01a4.162 4.162 0 0 0 5.318.236l17.168-12.98 39.415 35.92a6.224 6.224 0 0 0 2.141 1.399zm4.514-77.073L41.359 50l34.067 27.756V22.244z" fill="white"/>
        </mask>
        <g mask="url(#vsc-mask)">
          <path d="M96.22 5.184 75.63.874a6.226 6.226 0 0 0-7.1 1.21L1.35 63.57a4.168 4.168 0 0 0 .003 6.162l5.506 5.01a4.162 4.162 0 0 0 5.317.236l81.844-62.86c2.59-1.99 6.25-.164 6.25 3.1v-.26a5 5 0 0 0-2.82-4.507l.77.733z" fill="#0065A9"/>
          <path d="m96.22 94.816-20.59 4.31a6.224 6.224 0 0 1-7.1-1.21L1.35 36.43a4.168 4.168 0 0 1 .003-6.162l5.506-5.01a4.162 4.162 0 0 1 5.317-.236l81.844 62.86c2.59 1.99 6.25.164 6.25-3.1v.26a5 5 0 0 1-2.82 4.507l.77-.733z" fill="#007ACC"/>
          <path d="M75.63 99.126a6.224 6.224 0 0 1-7.1-1.21c2.28 2.28 6.15 1.67 7.65-.87V2.954c-1.5-2.54-5.37-3.15-7.65-.87a6.226 6.226 0 0 1 7.1-1.21l20.59 9.906A5 5 0 0 1 99 15.19v69.62a5 5 0 0 1-2.821 4.507L75.63 99.126z" fill="#1F9CF0"/>
        </g>
      </svg>`
    },
    {
      name: 'Excel',
      color: '#21A366',
      icon: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
        <defs><linearGradient id="xl-grad" x1="4.494" y1="-2092.086" x2="13.832" y2="-2075.914" gradientTransform="translate(0 2100)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#18884f"/><stop offset="0.5" stop-color="#117e43"/><stop offset="1" stop-color="#0b6631"/></linearGradient></defs>
        <path d="M19.581,15.35,8.512,13.4V27.809A1.192,1.192,0,0,0,9.705,29h19.1A1.192,1.192,0,0,0,30,27.809h0V22.5Z" fill="#185c37"/>
        <path d="M19.581,3H9.705A1.192,1.192,0,0,0,8.512,4.191h0V9.5L19.581,16l5.861,1.95L30,16V9.5Z" fill="#21a366"/>
        <path d="M8.512,9.5H19.581V16H8.512Z" fill="#107c41"/>
        <path d="M16.434,8.2H8.512V24.45h7.922a1.2,1.2,0,0,0,1.194-1.191V9.391A1.2,1.2,0,0,0,16.434,8.2Z" opacity="0.1"/>
        <path d="M15.783,8.85H8.512V25.1h7.271a1.2,1.2,0,0,0,1.194-1.191V10.041A1.2,1.2,0,0,0,15.783,8.85Z" opacity="0.2"/>
        <path d="M15.132,8.85H8.512V23.8h6.62a1.2,1.2,0,0,0,1.194-1.191V10.041A1.2,1.2,0,0,0,15.132,8.85Z" opacity="0.2"/>
        <path d="M3.194,8.85H15.132a1.193,1.193,0,0,1,1.194,1.191V21.959a1.193,1.193,0,0,1-1.194,1.191H3.194A1.192,1.192,0,0,1,2,21.959V10.041A1.192,1.192,0,0,1,3.194,8.85Z" fill="url(#xl-grad)"/>
        <path d="M5.7,19.873l2.511-3.884-2.3-3.862H7.758L9.013,14.6c.116.234.2.408.238.524h.017c.082-.188.169-.369.26-.546l1.342-2.447h1.7l-2.359,3.84,2.419,3.905H10.821l-1.45-2.711A2.355,2.355,0,0,1,9.2,16.8H9.176a1.688,1.688,0,0,1-.168.351L7.515,19.873Z" fill="#fff"/>
        <path d="M28.806,3H19.581V9.5H30V4.191A1.192,1.192,0,0,0,28.806,3Z" fill="#33c481"/>
        <path d="M19.581,16H30v6.5H19.581Z" fill="#107c41"/>
      </svg>`
    },
    {
      name: 'Notion',
      color: '#ffffff',
      icon: `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M5.716 29.2178L2.27664 24.9331C1.44913 23.9023 1 22.6346 1 21.3299V5.81499C1 3.86064 2.56359 2.23897 4.58071 2.10125L20.5321 1.01218C21.691 0.933062 22.8428 1.24109 23.7948 1.8847L29.3992 5.67391C30.4025 6.35219 31 7.46099 31 8.64426V26.2832C31 28.1958 29.4626 29.7793 27.4876 29.9009L9.78333 30.9907C8.20733 31.0877 6.68399 30.4237 5.716 29.2178Z" fill="white"/>
        <path d="M11.2481 13.5787V13.3756C11.2481 12.8607 11.6605 12.4337 12.192 12.3982L16.0633 12.1397L21.417 20.0235V13.1041L20.039 12.9204V12.824C20.039 12.303 20.4608 11.8732 20.9991 11.8456L24.5216 11.6652V12.1721C24.5216 12.41 24.3446 12.6136 24.1021 12.6546L23.2544 12.798V24.0037L22.1906 24.3695C21.3018 24.6752 20.3124 24.348 19.8036 23.5803L14.6061 15.7372V23.223L16.2058 23.5291L16.1836 23.6775C16.1137 24.1423 15.7124 24.4939 15.227 24.5155L11.2481 24.6926C11.1955 24.1927 11.5701 23.7456 12.0869 23.6913L12.6103 23.6363V13.6552L11.2481 13.5787Z" fill="#000000"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M20.6749 2.96678L4.72347 4.05585C3.76799 4.12109 3.02734 4.88925 3.02734 5.81499V21.3299C3.02734 22.1997 3.32676 23.0448 3.87843 23.7321L7.3178 28.0167C7.87388 28.7094 8.74899 29.0909 9.65435 29.0352L27.3586 27.9454C28.266 27.8895 28.9724 27.1619 28.9724 26.2832V8.64426C28.9724 8.10059 28.6979 7.59115 28.2369 7.27951L22.6325 3.49029C22.0613 3.10413 21.3702 2.91931 20.6749 2.96678ZM5.51447 6.057C5.29261 5.89274 5.3982 5.55055 5.6769 5.53056L20.7822 4.44711C21.2635 4.41259 21.7417 4.54512 22.1309 4.82088L25.1617 6.96813C25.2767 7.04965 25.2228 7.22563 25.0803 7.23338L9.08387 8.10336C8.59977 8.12969 8.12193 7.98747 7.73701 7.7025L5.51447 6.057ZM8.33357 10.8307C8.33357 10.311 8.75341 9.88177 9.29027 9.85253L26.203 8.93145C26.7263 8.90296 27.1667 9.30534 27.1667 9.81182V25.0853C27.1667 25.604 26.7484 26.0328 26.2126 26.0633L9.40688 27.0195C8.8246 27.0527 8.33357 26.6052 8.33357 26.0415V10.8307Z" fill="#000000"/>
      </svg>`
    },
    {
      name: 'Photoshop',
      color: '#31A8FF',
      icon: `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 12.1333C2 8.58633 2 6.81283 2.69029 5.45806C3.29749 4.26637 4.26637 3.29749 5.45806 2.69029C6.81283 2 8.58633 2 12.1333 2H19.8667C23.4137 2 25.1872 2 26.5419 2.69029C27.7336 3.29749 28.7025 4.26637 29.3097 5.45806C30 6.81283 30 8.58633 30 12.1333V19.8667C30 23.4137 30 25.1872 29.3097 26.5419C28.7025 27.7336 27.7336 28.7025 26.5419 29.3097C25.1872 30 23.4137 30 19.8667 30H12.1333C8.58633 30 6.81283 30 5.45806 29.3097C4.26637 28.7025 3.29749 27.7336 2.69029 26.5419C2 25.1872 2 23.4137 2 19.8667V12.1333Z" fill="#001E36"/>
        <path d="M8 22.5162V10.2034C8 10.1197 8.035 10.0718 8.11667 10.0718C9.3223 10.0718 10.5274 10 11.7333 10C13.6902 10 15.809 10.6691 16.5517 12.7162C16.7267 13.2188 16.82 13.7333 16.82 14.2718C16.82 15.3009 16.5867 16.1504 16.12 16.8205C14.8164 18.6923 12.557 18.6632 10.5317 18.6632V22.5043C10.5475 22.618 10.4506 22.6718 10.3567 22.6718H8.14C8.04667 22.6718 8 22.6239 8 22.5162ZM10.5433 12.3812V16.4017C11.3464 16.4605 12.1867 16.4669 12.9583 16.2103C13.8102 15.9645 14.2767 15.2272 14.2767 14.3436C14.3003 13.5907 13.8901 12.8683 13.1917 12.5966C12.4294 12.2796 11.3662 12.2606 10.5433 12.3812Z" fill="#31A8FF"/>
        <path d="M24.0967 15.6074C23.7437 15.4213 23.3677 15.2852 22.979 15.2028C22.4796 15.0853 20.5098 14.6737 20.509 15.7037C20.5265 16.2787 21.4393 16.5604 21.8426 16.7247C23.2585 17.2108 24.8607 18.0797 24.8292 19.8264C24.8725 22.0008 22.7657 22.8701 20.9598 22.8703C20.0197 22.88 19.0403 22.7344 18.1799 22.3308C18.0977 22.2873 18.0449 22.1944 18.0484 22.0996V20.019C18.0391 19.9356 18.1287 19.8627 18.1987 19.9227C19.0417 20.4325 20.0409 20.6801 21.0162 20.6933C21.4467 20.6933 22.2999 20.6516 22.2935 20.019C22.2935 19.412 21.2728 19.1329 20.8659 18.9787C20.2761 18.7682 19.7169 18.4765 19.2036 18.1118C18.4862 17.6001 18.0362 16.7797 18.0484 15.8771C18.0442 13.8297 19.9835 12.9107 21.73 12.9103C22.5464 12.9035 23.4232 12.964 24.1832 13.2956C24.2925 13.3277 24.3151 13.4429 24.3147 13.546V15.4918C24.3216 15.6126 24.1875 15.6537 24.0967 15.6074Z" fill="#31A8FF"/>
      </svg>`
    },
    {
      name: 'WordPress',
      color: '#3655e2',
      icon: `<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="#3655e2"/>
        <path d="M6.45538 16C6.45538 19.7823 8.65538 23.04 11.8369 24.5885L7.28462 12.1162C6.73798 13.338 6.45541 14.6615 6.45538 16ZM16 25.5446C17.1085 25.5446 18.1746 25.35 19.1731 25.0031L19.1054 24.8762L16.1692 16.8377L13.3092 25.1554C14.1554 25.4092 15.0608 25.5446 16 25.5446ZM17.3115 11.5238L20.7638 21.7877L21.72 18.6062C22.1262 17.2862 22.4392 16.3385 22.4392 15.5177C22.4392 14.3331 22.0162 13.5208 21.6608 12.8946C21.17 12.0992 20.7215 11.4308 20.7215 10.6523C20.7215 9.77231 21.3815 8.96 22.3292 8.96H22.4477C20.689 7.34546 18.3874 6.45141 16 6.45538C14.4192 6.45509 12.8632 6.84777 11.4718 7.59809C10.0805 8.34842 8.89746 9.43285 8.02923 10.7538L8.63846 10.7708C9.63692 10.7708 11.1769 10.6438 11.1769 10.6438C11.7015 10.6185 11.7608 11.3715 11.2446 11.4308C11.2446 11.4308 10.7285 11.4985 10.1446 11.5238L13.6308 21.8638L15.7208 15.6023L14.2315 11.5238C13.898 11.5054 13.565 11.4772 13.2331 11.4392C12.7169 11.4054 12.7762 10.6185 13.2923 10.6438C13.2923 10.6438 14.8662 10.7708 15.8054 10.7708C16.8038 10.7708 18.3438 10.6438 18.3438 10.6438C18.86 10.6185 18.9277 11.3715 18.4115 11.4308C18.4115 11.4308 17.8954 11.49 17.3115 11.5238ZM20.7977 24.25C22.2416 23.4104 23.4399 22.2066 24.2729 20.7589C25.1059 19.3112 25.5444 17.6703 25.5446 16C25.5446 14.3415 25.1215 12.7846 24.3769 11.4223C24.5281 12.9211 24.3012 14.4339 23.7169 15.8223L20.7977 24.25ZM16 27C13.0826 27 10.2847 25.8411 8.22183 23.7782C6.15893 21.7153 5 18.9174 5 16C5 13.0826 6.15893 10.2847 8.22183 8.22183C10.2847 6.15893 13.0826 5 16 5C18.9174 5 21.7153 6.15893 23.7782 8.22183C25.8411 10.2847 27 13.0826 27 16C27 18.9174 25.8411 21.7153 23.7782 23.7782C21.7153 25.8411 18.9174 27 16 27Z" fill="white"/>
      </svg>`
    },
    {
      name: 'Antigravity IDE',
      color: '#4B73FF',
      icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 15">
        <mask id="ag-mask" width="16" height="15" x="0" y="0" maskUnits="userSpaceOnUse" style="mask-type:alpha">
          <path fill="#000" d="M14.0777 13.984C14.945 14.6345 16.2458 14.2008 15.0533 13.0084C11.476 9.53949 12.2349 0 7.79033 0C3.34579 0 4.10461 9.53949 0.527295 13.0084C-0.773543 14.3092 0.635692 14.6345 1.50293 13.984C4.86344 11.7076 4.64663 7.69664 7.79033 7.69664C10.934 7.69664 10.7172 11.7076 14.0777 13.984Z"/>
        </mask>
        <g mask="url(#ag-mask)">
          <rect width="16" height="15" fill="url(#ag-grad)"/>
        </g>
        <defs>
          <linearGradient id="ag-grad" x1="0" y1="0" x2="16" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0" stop-color="#FFE432"/>
            <stop offset="0.25" stop-color="#FC413D"/>
            <stop offset="0.5" stop-color="#00B95C"/>
            <stop offset="0.75" stop-color="#3186FF"/>
            <stop offset="1" stop-color="#4B73FF"/>
          </linearGradient>
        </defs>
      </svg>`
    },
    {
      name: 'Canva',
      color: '#00C4CC',
      icon: `<svg viewBox="0 0 508 508" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" stroke-linejoin="round" stroke-miterlimit="2"><g transform="matrix(.26718 0 0 .26718 0 0)"><circle cx="950" cy="950" r="950" fill="#7d2ae7"/><circle cx="950" cy="950" r="950" fill="url(#cnv_Radial1)"/><circle cx="950" cy="950" r="950" fill="url(#cnv_Radial2)"/><circle cx="950" cy="950" r="950" fill="url(#cnv_Radial3)"/><circle cx="950" cy="950" r="950" fill="url(#cnv_Radial4)"/></g><path d="M446.744 276.845c-.665 0-1.271.43-1.584 1.33-4.011 11.446-9.43 18.254-13.891 18.254-2.563 0-3.6-2.856-3.6-7.336 0-11.21 6.71-34.982 10.095-45.82.392-1.312.646-2.485.646-3.483 0-3.15-1.722-4.696-5.987-4.696-4.598 0-9.547 1.8-14.36 10.233-1.663-7.435-6.691-10.683-13.715-10.683-8.12 0-15.965 5.224-22.421 13.696-6.456 8.471-14.048 11.25-19.76 9.88 4.108-10.057 5.634-17.57 5.634-23.145 0-8.746-4.324-14.028-11.308-14.028-10.624 0-16.747 10.134-16.747 20.797 0 8.237 3.736 16.708 11.954 20.817-6.887 15.573-16.943 29.66-20.758 29.66-4.93 0-6.379-24.123-6.105-41.38.176-9.9.998-10.408.998-13.401 0-1.722-1.115-2.896-5.595-2.896-10.448 0-13.676 8.844-14.165 18.998a50.052 50.052 0 01-1.8 11.406c-4.363 15.573-13.363 27.39-19.232 27.39-2.72 0-3.463-2.72-3.463-6.28 0-11.21 6.28-25.219 6.28-37.173 0-8.784-3.854-14.34-11.112-14.34-8.55 0-19.858 10.173-30.56 29.229 3.521-14.595 4.97-28.721-5.459-28.721a14.115 14.115 0 00-6.476 1.683 3.689 3.689 0 00-2.113 3.56c.998 15.535-12.521 55.329-25.336 55.329-2.328 0-3.463-2.524-3.463-6.593 0-11.23 6.691-34.943 10.056-45.801.43-1.409.666-2.622.666-3.678 0-2.974-1.84-4.5-6.007-4.5-4.578 0-9.547 1.741-14.34 10.174-1.683-7.435-6.711-10.683-13.735-10.683-11.523 0-24.397 12.19-30.051 28.076-7.572 21.208-22.832 41.692-43.375 41.692-18.645 0-28.486-15.515-28.486-40.03 0-35.392 25.982-64.308 45.253-64.308 9.215 0 13.617 5.869 13.617 14.869 0 10.897-6.085 15.964-6.085 20.112 0 1.272 1.057 2.524 3.15 2.524 8.374 0 18.234-9.841 18.234-23.262 0-13.422-10.897-23.243-30.168-23.243-31.851 0-63.898 32.047-63.898 73.113 0 32.673 16.121 52.374 44 52.374 19.017 0 35.628-14.79 44.588-32.047 1.018 14.302 7.513 21.776 17.413 21.776 8.804 0 15.925-5.243 21.364-14.458 2.094 9.645 7.65 14.36 14.87 14.36 8.275 0 15.201-5.243 21.794-14.986-.097 7.65 1.644 14.85 8.276 14.85 3.13 0 6.867-.725 7.533-3.464 6.984-28.877 24.24-52.453 29.523-52.453 1.565 0 1.995 1.507 1.995 3.287 0 7.846-5.537 23.928-5.537 34.2 0 11.092 4.716 18.43 14.459 18.43 10.8 0 21.775-13.227 29.092-32.556 2.29 18.058 7.24 32.633 14.987 32.633 9.508 0 26.392-20.014 36.625-41.203 4.01.509 10.036.372 15.827-3.717-2.465 6.241-3.912 13.07-3.912 19.897 0 19.663 9.39 25.18 17.47 25.18 8.785 0 15.907-5.243 21.365-14.458 1.8 8.315 6.398 14.34 14.85 14.34 13.225 0 24.71-13.519 24.71-24.612 0-2.934-1.252-4.715-2.72-4.715zm-274.51 18.547c-5.342 0-7.435-5.38-7.435-13.401 0-13.93 9.528-37.193 19.604-37.193 4.402 0 6.065 5.185 6.065 11.524 0 14.145-9.059 39.07-18.235 39.07zm182.948-41.574c-3.189-3.796-4.343-8.961-4.343-13.559 0-5.673 2.074-10.467 4.558-10.467 2.485 0 3.248 2.446 3.248 5.85 0 5.693-2.035 14.008-3.463 18.176zm41.418 41.574c-5.34 0-7.434-6.182-7.434-13.401 0-13.441 9.528-37.193 19.682-37.193 4.402 0 5.967 5.146 5.967 11.524 0 14.145-8.902 39.07-18.215 39.07z" fill="#fff" fill-rule="nonzero"/><defs><radialGradient id="cnv_Radial1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(1469.491) rotate(-49.416 1.37 .302)"><stop offset="0" stop-color="#6420ff"/><stop offset="1" stop-color="#6420ff" stop-opacity="0"/></radialGradient><radialGradient id="cnv_Radial2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="rotate(54.703 42.717 594.194) scale(1657.122)"><stop offset="0" stop-color="#00c4cc"/><stop offset="1" stop-color="#00c4cc" stop-opacity="0"/></radialGradient><radialGradient id="cnv_Radial3" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(1023 -1030 473.711 470.491 367 1684)"><stop offset="0" stop-color="#6420ff"/><stop offset="1" stop-color="#6420ff" stop-opacity="0"/></radialGradient><radialGradient id="cnv_Radial4" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="matrix(595.999 1372 -2298.41 998.431 777 256)"><stop offset="0" stop-color="#00c4cc" stop-opacity=".73"/><stop offset="0" stop-color="#00c4cc"/><stop offset="1" stop-color="#00c4cc" stop-opacity="0"/></radialGradient></defs></svg>`
    },
    {
      name: 'Cursor IDE',
      color: '#18181B',
      icon: `<svg viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="512" height="512" rx="122" fill="#000"/><g mask="url(#csr-mask)"><path d="M255.428 423l148.991-83.5L255.428 256l-148.99 83.5 148.99 83.5z" fill="url(#csr_p0)"/><path d="M404.419 339.5v-167L255.428 89v167l148.991 83.5z" fill="url(#csr_p1)"/><path d="M255.428 89l-148.99 83.5v167l148.99-83.5V89z" fill="url(#csr_p2)"/><path d="M404.419 172.5L255.428 423V256l148.991-83.5z" fill="#E4E4E4"/><path d="M404.419 172.5L255.428 256l-148.99-83.5h297.981z" fill="#fff"/></g><defs><mask id="csr-mask" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="85" y="89" width="343" height="334"><path d="M85 89h343v334H85V89z" fill="#fff"/></mask><linearGradient id="csr_p0" x1="255.428" y1="256" x2="255.428" y2="423" gradientUnits="userSpaceOnUse"><stop offset=".16" stop-color="#fff" stop-opacity=".39"/><stop offset=".658" stop-color="#fff" stop-opacity=".8"/></linearGradient><linearGradient id="csr_p1" x1="404.419" y1="173.015" x2="257.482" y2="261.497" gradientUnits="userSpaceOnUse"><stop offset=".182" stop-color="#fff" stop-opacity=".31"/><stop offset=".715" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="csr_p2" x1="255.428" y1="89" x2="112.292" y2="342.802" gradientUnits="userSpaceOnUse"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".667" stop-color="#fff" stop-opacity=".22"/></linearGradient></defs></svg>`
    },
    {
      name: 'Figma Weave',
      color: '#F24E1E',
      icon: `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="400" rx="80" fill="#000"/><path fill="#FFF" d="M266 401C177 401 89 401 1 401 1 268 1 134 1 1C134 1 267 1 401 1C401 134 401 268 401 401 356 401 311 401 266 401M164 249c0 0 0 0-1 1-10 0-20 0-30 0 0 0 0 0-1-1 0-51 0-103 0-155 0 0 0 0 0-1-1 0-3-1-4-1-13 0-26 0-39 0-10 0-19 0-29 0 0 54 0 107 0 160 17 0 34 0 52 0 0 28 0 56 0 84 24 0 48 0 72 0 0 0 0 0 0-1 0-28 0-55 0-83 6 0 11 0 17 0 5 0 10 0 15 1 0 0 0 0 1 1 0 25 0 50 0 76 0 5 2 6 6 6 20 0 40 0 60 0 2 0 4 0 6 0 0-28 0-56 0-84 0 0 0 0 1 0 17 0 34 0 51 0 0-54 0-107 0-160-24 0-48 0-72 0 0 53 0 106 0 158-11 0-22 0-33 0 0-53 0-106 0-159-24 0-48 0-72 0 0 2 0 3 0 6 0 46 0 92 0 138 0 5 0 9 0 14z"/><path fill="#F24E1E" d="M132 94c0 51 0 103 0 155 1 1 1 1 1 1 10 0 20 0 31 0 1 0 1 0 1-1 0-4 0-9 0-14 0-46 0-92 0-139 0-2 0-4 0-5 24 0 48 0 72 0 0 53 0 106 0 159 11 0 22 0 33 0 0-53 0-106 0-159 24 0 48 0 72 0 0 53 0 106 0 160-17 0-34 0-51 0 0 0 0 0-1 0 0 28 0 56 0 84-2 0-4 0-5 0-20 0-40 0-61 0-5 0-6-1-6-6 0-25 0-50 0-76 0-1 0-1-1-1-5 0-10 0-15-1-6 0-11 0-17 0 0 28 0 55 0 83 0 0 0 1 0 1-24 0-48 0-72 0 0-28 0-56 0-84-18 0-35 0-52 0 0-54 0-107 0-160 10 0 19 0 29 0 13 0 26 0 39 0 1 0 3 1 4 1 0 2 0 3 0 5z"/></svg>`
    }
  ];

  /* -----------------------------------------------------------------------
   * 2.  SPHERE SIZE — responsive
   * --------------------------------------------------------------------- */
  function getSphereSize() {
    const w = window.innerWidth;
    if (w < 480) return 44;
    if (w < 768) return 54;
    if (w < 1024) return 62;
    return 72;
  }

  /* -----------------------------------------------------------------------
   * 3.  SPHERE STATE
   * --------------------------------------------------------------------- */
  function makeState(x, y, vx, vy) {
    return {
      x, y, vx, vy,
      wanderAngle: Math.random() * Math.PI * 2, // current wander heading
      tiltX: 0, tiltY: 0
    };
  }

  /* -----------------------------------------------------------------------
   * 4.  MAIN INIT
   * --------------------------------------------------------------------- */
  function initHeroSpheres() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = document.getElementById('hero-spheres');
    const hero = document.getElementById('hero');
    if (!container || !hero) return;

    let size = getSphereSize();
    let W = hero.offsetWidth;
    let H = hero.offsetHeight;
    let mouse = { x: -9999, y: -9999 };

    /* ---- build home positions in a scattered ring ---- */
    function getHomePositions(w, h, s) {
      const count = TOOLS.length;
      const margin = s * 0.8;
      const positions = [];
      // Place them across both flanks with intentional asymmetry — 16 positions
      const zones = [
        { xMin: margin,      xMax: w * 0.22 },
        { xMin: w * 0.78,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.18 },
        { xMin: w * 0.82,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.15 },
        { xMin: w * 0.85,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.20 },
        { xMin: w * 0.80,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.23 },
        { xMin: w * 0.77,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.17 },
        { xMin: w * 0.83,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.21 },
        { xMin: w * 0.79,    xMax: w - margin },
        { xMin: margin,      xMax: w * 0.19 },
        { xMin: w * 0.81,    xMax: w - margin }
      ];
      const yBands = [
        h * 0.10, h * 0.22, h * 0.36, h * 0.52,
        h * 0.66, h * 0.78, h * 0.90, h * 0.44,
        h * 0.16, h * 0.30, h * 0.60, h * 0.82,
        h * 0.70, h * 0.28, h * 0.40, h * 0.85
      ];
      for (let i = 0; i < count; i++) {
        const z = zones[i % zones.length];
        const hx = z.xMin + Math.random() * (z.xMax - z.xMin);
        const hy = Math.max(s * 0.5, Math.min(h - s * 0.5, yBands[i] + (Math.random() - 0.5) * h * 0.08));
        positions.push({ hx, hy });
      }
      return positions;
    }

    let homes = getHomePositions(W, H, size);

    /* ---- create DOM elements ---- */
    const els = [];
    const states = [];

    TOOLS.forEach((tool, i) => {
      const sphere = document.createElement('div');
      sphere.className = 'hgs-sphere';
      sphere.setAttribute('aria-label', tool.name);
      sphere.innerHTML = `
        <div class="hgs-glass-wrap">
          <div class="hgs-icon">${tool.icon}</div>
          <div class="hgs-glare"></div>
          <div class="hgs-rim"></div>
        </div>
      `;
      sphere.style.cssText = `
        --hgs-color: ${tool.color};
        width: ${size}px;
        height: ${size}px;
      `;
      container.appendChild(sphere);
      els.push(sphere);

      // random initial velocity — enough to start moving immediately
      const speed = 0.8 + Math.random() * 0.8;
      const angle = Math.random() * Math.PI * 2;
      const { hx, hy } = homes[i];
      const st = makeState(hx, hy, Math.cos(angle) * speed, Math.sin(angle) * speed);
      states.push(st);

      // Bubble pop sound + impulse kick when sphere is tapped/clicked
      sphere.addEventListener('pointerdown', () => {
        if (typeof window.playBubblePop === 'function') {
          const pitch = 0.85 + Math.random() * 0.45;
          window.playBubblePop(pitch, 0.3);
        }
        const bounceAng = Math.random() * Math.PI * 2;
        st.vx += Math.cos(bounceAng) * 3.5;
        st.vy += Math.sin(bounceAng) * 3.5;
      });

      // Apply liquid glass refraction if available
      if (typeof window.liquidGlass === 'function') {
        const wrap = sphere.querySelector('.hgs-glass-wrap');
        window.liquidGlass(wrap, {
          scale: -68,
          chroma: 4,
          border: 0.10,
          mapBlur: 18,
          blur: 4,
          saturate: 1.8,
          radius: size / 2,
          fallbackBlur: 14
        });
      }
    });

    /* ---- set initial positions ---- */
    function applyTransforms() {
      states.forEach((s, i) => {
        const el = els[i];
        el.style.transform = `translate(${s.x - size / 2}px, ${s.y - size / 2}px) rotateX(${s.tiltX}deg) rotateY(${s.tiltY}deg)`;
      });
    }

    /* ---- physics loop ---- */
    // Wander steering — each sphere has a slowly-drifting heading angle
    const WANDER_SPEED   = 1.1;     // cruise speed (px/frame)
    const WANDER_TURN    = 0.035;   // max angle change per frame (radians)
    const WANDER_FORCE   = 0.055;   // acceleration toward wander heading
    const MIN_SPEED      = 0.5;     // floor — spheres never fully stop
    const MAX_SPEED      = 2.2;     // ceiling — cap runaway velocity
    const DAMPING        = 0.978;   // light damping (won't damp to zero with wander)
    const REPEL_R        = size * 1.6;  // cursor repulsion radius
    const ATTRACT_R      = size * 3.2;  // cursor attraction radius
    const REPEL_STR      = 0.65;
    const ATTRACT_STR    = 0.10;
    const BOUNCE         = 0.70;    // energetic wall bounce
    const MAX_TILT       = 14;
    const TILT_SMOOTH    = 0.07;

    let rafId = null;
    let isVisible = false;

    function tick() {
      const half = size / 2;

      states.forEach((s, i) => {
        // ── 1. Wander: nudge heading angle randomly each frame ──────────────
        s.wanderAngle += (Math.random() - 0.5) * WANDER_TURN * 2;
        s.vx += Math.cos(s.wanderAngle) * WANDER_FORCE;
        s.vy += Math.sin(s.wanderAngle) * WANDER_FORCE;

        // ── 2. Cursor interaction ───────────────────────────────────────────
        const dx = s.x - mouse.x;
        const dy = s.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;

        if (dist < REPEL_R) {
          const force = (REPEL_R - dist) / REPEL_R * REPEL_STR;
          s.vx += (dx / dist) * force;
          s.vy += (dy / dist) * force;
          // cursor-hit: also steer wander away from cursor
          s.wanderAngle = Math.atan2(dy, dx);
        } else if (dist < ATTRACT_R) {
          const force = ((dist - REPEL_R) / (ATTRACT_R - REPEL_R)) * ATTRACT_STR;
          s.vx -= (dx / dist) * force;
          s.vy -= (dy / dist) * force;
        }

        // ── 3. Sphere-sphere soft collision ─────────────────────────────────
        for (let j = i + 1; j < states.length; j++) {
          const t = states[j];
          const cx = s.x - t.x;
          const cy = s.y - t.y;
          const cd = Math.sqrt(cx * cx + cy * cy) || 1;
          if (cd < size) {
            const push = (size - cd) / size * 0.22;
            s.vx += (cx / cd) * push;
            s.vy += (cy / cd) * push;
            t.vx -= (cx / cd) * push;
            t.vy -= (cy / cd) * push;
            // deflect wander angles away from each other
            s.wanderAngle = Math.atan2(cy, cx);
            t.wanderAngle = Math.atan2(-cy, -cx);
          }
        }

        // ── 4. Damping ───────────────────────────────────────────────────────
        s.vx *= DAMPING;
        s.vy *= DAMPING;

        // ── 5. Speed floor — guarantee perpetual motion ──────────────────────
        const spd = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
        if (spd < MIN_SPEED) {
          // Accelerate in current wander direction to restore cruise speed
          const boost = (MIN_SPEED - spd) / MIN_SPEED;
          s.vx += Math.cos(s.wanderAngle) * boost * WANDER_SPEED;
          s.vy += Math.sin(s.wanderAngle) * boost * WANDER_SPEED;
        }

        // ── 6. Speed ceiling ────────────────────────────────────────────────
        const spd2 = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
        if (spd2 > MAX_SPEED) {
          const scale = MAX_SPEED / spd2;
          s.vx *= scale;
          s.vy *= scale;
        }

        // ── 7. Integrate ────────────────────────────────────────────────────
        s.x += s.vx;
        s.y += s.vy;

        // ── 8. Boundary bounce — energetic, also deflects wander angle ───────
        if (s.x < half) {
          s.x = half;
          s.vx = Math.abs(s.vx) * BOUNCE;
          s.wanderAngle = Math.PI - s.wanderAngle; // reflect horizontal
        }
        if (s.x > W - half) {
          s.x = W - half;
          s.vx = -Math.abs(s.vx) * BOUNCE;
          s.wanderAngle = Math.PI - s.wanderAngle;
        }
        if (s.y < half) {
          s.y = half;
          s.vy = Math.abs(s.vy) * BOUNCE;
          s.wanderAngle = -s.wanderAngle; // reflect vertical
        }
        if (s.y > H - half) {
          s.y = H - half;
          s.vy = -Math.abs(s.vy) * BOUNCE;
          s.wanderAngle = -s.wanderAngle;
        }

        // ── 9. Tilt toward cursor ────────────────────────────────────────────
        const targetTiltY = dist < ATTRACT_R
          ? Math.max(-MAX_TILT, Math.min(MAX_TILT, (mouse.x - s.x) / ATTRACT_R * MAX_TILT))
          : s.vx * 4; // when no cursor, tilt with velocity direction
        const targetTiltX = dist < ATTRACT_R
          ? Math.max(-MAX_TILT, Math.min(MAX_TILT, -(mouse.y - s.y) / ATTRACT_R * MAX_TILT))
          : -s.vy * 4;
        s.tiltX += (targetTiltX - s.tiltX) * TILT_SMOOTH;
        s.tiltY += (targetTiltY - s.tiltY) * TILT_SMOOTH;
      });

      applyTransforms();
      rafId = requestAnimationFrame(tick);
    }

    /* ---- intersection observer — pause when out of view ---- */
    const observer = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if (!isVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }, { threshold: 0 });
    observer.observe(hero);

    /* ---- mouse / touch tracking ---- */
    function onMouseMove(e) {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
    function onTouchMove(e) {
      if (e.touches.length === 0) return;
      const rect = hero.getBoundingClientRect();
      mouse.x = e.touches[0].clientX - rect.left;
      mouse.y = e.touches[0].clientY - rect.top;
    }
    function onMouseLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }

    hero.addEventListener('mousemove', onMouseMove, { passive: true });
    hero.addEventListener('touchmove', onTouchMove, { passive: true });
    hero.addEventListener('mouseleave', onMouseLeave);

    /* ---- resize ---- */
    let resizeTimer = null;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        size = getSphereSize();
        W = hero.offsetWidth;
        H = hero.offsetHeight;
        homes = getHomePositions(W, H, size);
        // Update home positions and element sizes
        states.forEach((s, i) => {
          s.homeX = homes[i].hx;
          s.homeY = homes[i].hy;
          els[i].style.width = size + 'px';
          els[i].style.height = size + 'px';
        });
      }, 150);
    }
    window.addEventListener('resize', onResize);
  }

  /* -----------------------------------------------------------------------
   * 5.  INJECT CSS
   * --------------------------------------------------------------------- */
  const style = document.createElement('style');
  style.textContent = `
    #hero-spheres {
      perspective: 800px;
      transform-style: preserve-3d;
    }

    .hgs-sphere {
      position: absolute;
      top: 0;
      left: 0;
      border-radius: 50%;
      will-change: transform;
      transform-origin: center center;
      transform-style: preserve-3d;
      cursor: default;
      transition: filter 0.4s ease;
    }

    .hgs-sphere:hover {
      filter: brightness(1.12) drop-shadow(0 0 20px color-mix(in srgb, var(--hgs-color, #7ca9ff) 55%, transparent));
    }

    .hgs-glass-wrap {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      position: relative;
      overflow: hidden;

      /* 3D sphere base — multi-stop radial gradient mimicking light/shadow */
      background:
        radial-gradient(
          ellipse 60% 50% at 38% 32%,
          rgba(255, 255, 255, 0.38) 0%,
          rgba(255, 255, 255, 0.08) 40%,
          transparent 70%
        ),
        radial-gradient(
          circle at 50% 50%,
          color-mix(in srgb, var(--hgs-color, #7ca9ff) 14%, transparent) 0%,
          color-mix(in srgb, var(--hgs-color, #7ca9ff) 6%, transparent) 45%,
          rgba(0, 0, 0, 0.18) 100%
        ),
        radial-gradient(
          ellipse 80% 80% at 50% 120%,
          rgba(0, 0, 0, 0.35) 0%,
          transparent 60%
        );

      /* Glass tint */
      background-color: rgba(255, 255, 255, 0.06);

      /* Borders — top highlight + bottom shadow */
      border: 1px solid rgba(255, 255, 255, 0.28);
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 0.55),
        inset 0 -6px 18px rgba(0, 0, 0, 0.22),
        0 8px 32px rgba(0, 0, 0, 0.38),
        0 2px 8px rgba(0, 0, 0, 0.25),
        0 0 0 0.5px rgba(255, 255, 255, 0.12);

      /* Backdrop glass */
      backdrop-filter: blur(12px) saturate(1.6);
      -webkit-backdrop-filter: blur(12px) saturate(1.6);
    }

    /* Icon — centred, scaled to fit */
    .hgs-icon {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }

    .hgs-icon svg,
    .hgs-icon img {
      width: 42%;
      height: 42%;
      filter: drop-shadow(0 1px 4px rgba(0,0,0,0.35));
      object-fit: contain;
    }

    /* Top-left specular glare spot */
    .hgs-glare {
      position: absolute;
      top: 10%;
      left: 14%;
      width: 38%;
      height: 26%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse at 40% 35%,
        rgba(255, 255, 255, 0.75) 0%,
        rgba(255, 255, 255, 0.22) 45%,
        transparent 75%
      );
      pointer-events: none;
      z-index: 3;
      transform: rotate(-15deg);
    }

    /* Rim light — bottom right edge */
    .hgs-rim {
      position: absolute;
      bottom: 8%;
      right: 8%;
      width: 28%;
      height: 14%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse,
        rgba(255, 255, 255, 0.30) 0%,
        transparent 70%
      );
      pointer-events: none;
      z-index: 3;
      transform: rotate(15deg);
    }

    /* Floating animation — soft bob, staggered per sphere */
    .hgs-sphere:nth-child(1)  .hgs-glass-wrap { animation: hgsFloat 7.2s ease-in-out infinite; }
    .hgs-sphere:nth-child(2)  .hgs-glass-wrap { animation: hgsFloat 8.5s ease-in-out infinite 1.1s; }
    .hgs-sphere:nth-child(3)  .hgs-glass-wrap { animation: hgsFloat 6.8s ease-in-out infinite 0.5s; }
    .hgs-sphere:nth-child(4)  .hgs-glass-wrap { animation: hgsFloat 9.1s ease-in-out infinite 2.0s; }
    .hgs-sphere:nth-child(5)  .hgs-glass-wrap { animation: hgsFloat 7.6s ease-in-out infinite 0.8s; }
    .hgs-sphere:nth-child(6)  .hgs-glass-wrap { animation: hgsFloat 8.0s ease-in-out infinite 1.7s; }
    .hgs-sphere:nth-child(7)  .hgs-glass-wrap { animation: hgsFloat 6.4s ease-in-out infinite 3.2s; }
    .hgs-sphere:nth-child(8)  .hgs-glass-wrap { animation: hgsFloat 9.4s ease-in-out infinite 0.3s; }
    .hgs-sphere:nth-child(9)  .hgs-glass-wrap { animation: hgsFloat 7.8s ease-in-out infinite 2.6s; }
    .hgs-sphere:nth-child(10) .hgs-glass-wrap { animation: hgsFloat 8.9s ease-in-out infinite 1.4s; }
    .hgs-sphere:nth-child(11) .hgs-glass-wrap { animation: hgsFloat 6.6s ease-in-out infinite 0.9s; }
    .hgs-sphere:nth-child(12) .hgs-glass-wrap { animation: hgsFloat 9.7s ease-in-out infinite 3.5s; }
    .hgs-sphere:nth-child(13) .hgs-glass-wrap { animation: hgsFloat 7.4s ease-in-out infinite 2.1s; }
    .hgs-sphere:nth-child(14) .hgs-glass-wrap { animation: hgsFloat 8.2s ease-in-out infinite 1.8s; }
    .hgs-sphere:nth-child(15) .hgs-glass-wrap { animation: hgsFloat 6.9s ease-in-out infinite 1.2s; }
    .hgs-sphere:nth-child(16) .hgs-glass-wrap { animation: hgsFloat 8.8s ease-in-out infinite 2.5s; }

    @keyframes hgsFloat {
      0%, 100% { transform: translateY(0px) scale(1); }
      50%       { transform: translateY(-8px) scale(1.015); }
    }

    /* Reduced motion — disable float but keep static sphere */
    @media (prefers-reduced-motion: reduce) {
      .hgs-glass-wrap { animation: none !important; }
    }

    /* Mobile: make spheres slightly more opaque */
    @media (max-width: 767px) {
      .hgs-glass-wrap {
        background-color: rgba(255, 255, 255, 0.09);
      }
    }
  `;
  document.head.appendChild(style);

  /* -----------------------------------------------------------------------
   * 6.  BOOT
   * --------------------------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroSpheres);
  } else {
    initHeroSpheres();
  }

})();
