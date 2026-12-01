<template>
  <svg aria-hidden="true" focusable="false" width="0" height="0" class="absolute pointer-events-none">
    <defs>
      <filter v-for="shape in ['capsula', 'controle']" :id="'glass-' + shape" :key="shape" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB" primitiveUnits="objectBoundingBox">
        <feImage :href="'/material/' + shape + '.png'" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="rim" />
        <feDisplacementMap in="SourceGraphic" in2="rim" scale="0.045" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
</template>
