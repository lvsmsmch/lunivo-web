<script setup lang="ts">
import { Info, MessageCircle } from "@lucide/vue";
import { community as ui } from "./community";
import type { Lang } from "../shared/stories";
import type { Person } from "../shared/live";
const props = defineProps<{
  people: Person[];
  lang: Lang;
  layout?: "rail" | "rows" | "tiles";
  busy?: boolean;
}>();
const emit = defineEmits<{
  open: [person: Person];
  detail: [person: Person];
}>();
const count = computed(
  () =>
    new Intl.NumberFormat(props.lang, {
      notation: "compact",
      maximumFractionDigits: 1,
    }),
);
</script>
<template>
  <div class="people" :class="layout">
    <article v-for="c in people" :key="c.id" class="person">
      <button class="poster" :disabled="busy" @click="emit('open', c)">
        <img
          :src="c.picture || '/icon.png'"
          alt=""
          referrerpolicy="no-referrer"
          loading="lazy"
        >
        <span class="bio">
          <strong>{{ c.name }}</strong>
          <span class="role">{{ c.description }}</span>
          <span class="traffic" :title="ui.messages[lang]"
            ><MessageCircle />{{ count.format(c.messages ?? 0) }}</span
          >
        </span>
      </button>
      <button
        class="details"
        :aria-label="ui.character[lang] + ' · ' + c.name"
        :title="ui.character[lang]"
        @click="emit('detail', c)"
      >
        <Info />
      </button>
    </article>
  </div>
</template>
