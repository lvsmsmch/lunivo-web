<script setup lang="ts">
// Same geometry as FaceLogo.kt in the mobile client, in hundredths of the circle.
const fill = useId();
</script>
<template>
  <span class="wordmark" role="img" aria-label="Lunivo"
    ><span aria-hidden="true">Luniv</span
    ><svg viewBox="-50 -50 100 100" aria-hidden="true">
      <defs>
        <linearGradient
          :id="fill"
          gradientUnits="userSpaceOnUse"
          x1="-40"
          y1="-40"
          x2="40"
          y2="40"
        >
          <stop stop-color="#12b76a" />
          <stop offset="1" stop-color="#0e9f9a" />
        </linearGradient>
      </defs>
      <circle r="50" :fill="'url(#' + fill + ')'" />
      <g class="eyes" fill="#fff">
        <rect x="-24.75" y="-18.75" width="12.5" height="22.5" rx="6.25" />
        <rect x="12.25" y="-18.75" width="12.5" height="22.5" rx="6.25" />
      </g>
      <path
        d="M-15 13.5C-8.4 24.83 8.4 24.83 15 13.5"
        fill="none"
        stroke="#fff"
        stroke-width="6.6"
        stroke-linecap="round"
      /></svg
  ></span>
</template>
<style scoped>
.wordmark {
  display: inline-flex;
  align-items: center;
  font: 800 42px/1 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.052em;
}
.wordmark svg {
  width: 0.72em;
  height: 0.72em;
  /* Centred on the capitals, not on the line box */
  margin: -0.1em 0 0 0.022em;
}
.eyes {
  transform-origin: 0 -7.5px;
  animation: blink 4.2s infinite;
}
@keyframes blink {
  0%,
  92%,
  100% {
    transform: none;
  }
  96% {
    transform: scaleY(0.24);
  }
}
@media (prefers-reduced-motion: reduce) {
  .eyes {
    animation: none;
  }
}
</style>
