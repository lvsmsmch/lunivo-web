<script setup lang="ts">
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "@lucide/vue";
import { cast, type Lang } from "../shared/stories";
import { labels } from "./labels";
const props = defineProps<{ lang: Lang }>();
defineEmits<{ open: [id: string] }>();
const slides = ["selene", "dante", "zoe"].map((id) =>
  cast.find((c) => c.id === id)!,
);
const index = ref(0);
const star = computed(() => slides[index.value]!);
function step(delta: number) {
  index.value = (index.value + delta + slides.length) % slides.length;
}
const t = (key: keyof typeof labels) => labels[key][props.lang];
</script>
<template>
  <div
    class="spotlight"
    @keydown.left.prevent="step(-1)"
    @keydown.right.prevent="step(1)"
  >
    <button
      class="hero"
      :style="{ backgroundImage: 'url(/scenes/' + star.id + '.webp)' }"
      @click="$emit('open', star.id)"
    >
      <img :src="'/' + star.id + '.jpg'" alt="" fetchpriority="high" >
      <span class="sticker"><Sparkles />{{ t("spotlight") }}</span>
      <span class="summary" aria-live="polite">
        <strong>{{ star.name }}</strong>
        <span>{{ star.role[lang] }}</span>
      </span>
      <span class="cta">{{ t("chat") }}<ArrowRight /></span>
    </button>
    <div class="steps">
      <button :aria-label="t('previous')" @click="step(-1)">
        <ChevronLeft />
      </button>
      <button
        v-for="(c, i) in slides"
        :key="c.id"
        :aria-label="c.name"
        class="dot"
        :aria-pressed="index === i"
        @click="index = i"
      />
      <button :aria-label="t('next')" @click="step(1)"><ChevronRight /></button>
    </div>
  </div>
</template>
