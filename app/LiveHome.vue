<script setup lang="ts">
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  MessagesSquare,
  Search,
  Flame,
  ChartNoAxesColumn,
  LogOut,
  RefreshCw,
  Globe2,
} from "@lucide/vue";
import Brand from "./LunivoBrand.vue";
import Chat from "./LiveConversation.vue";
import { labels } from "./labels";
import { LiveError, request, words } from "./liveClient";
import type { Lang } from "../shared/stories";
import type { Conversation, Person, Profile, Directory } from "../shared/live";
const props = defineProps<{ profile: Profile }>();
const emit = defineEmits<{ exit: [expired: boolean]; refresh: [] }>();
const lang = defineModel<Lang>("lang", { required: true });
const t = (k: keyof typeof labels) => labels[k][lang.value];
const w = (k: keyof typeof words) => words[k][lang.value];
const quota = ref(props.profile.quota);
watch(
  () => props.profile.quota,
  (next) => {
    quota.value = next;
  },
);
watch(
  () => quota.value?.resetsAt,
  (reset, _, cleanup) => {
    if (!reset) return;
    const wait = Date.parse(reset) - Date.now() + 1500;
    if (wait < 0 || wait > 86410000) return;
    const timer = setTimeout(() => emit("refresh"), wait);
    cleanup(() => clearTimeout(timer));
  },
  { immediate: true },
);
const allowance = computed(() => {
  if (!quota.value) return "";
  const time = new Date(quota.value.resetsAt).toLocaleTimeString(lang.value, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    w("left") + " " + quota.value.remaining + " · " + w("resetAt") + " " + time
  );
});
const people = ref<Person[]>([]),
  recent = ref<Conversation[]>([]),
  current = ref<Conversation>();
const drafts = reactive<Record<string, string>>({});
const busy = ref(false),
  opening = ref(false),
  filter = ref(""),
  popular = ref(false),
  error = ref(""),
  next = ref<string | null>();
const pane = ref<HTMLElement>();
let ctl: AbortController | undefined;
let position = 0,
  disposed = false;
function failed(e: unknown) {
  if (disposed) return;
  if (e instanceof LiveError && e.status === 401) emit("exit", true);
  else
    error.value = w(
      e instanceof LiveError && e.status === 429 ? "limit" : "failed",
    );
}
async function load(more = false) {
  ctl?.abort();
  const controller = new AbortController();
  ctl = controller;
  busy.value = true;
  if (!more) {
    people.value = [];
    next.value = null;
  }
  error.value = "";
  try {
    const result = await request<Directory>(
      "directory",
      {
        query: filter.value.trim(),
        popular: popular.value,
        cursor: more ? next.value : undefined,
      },
      controller.signal,
    );
    if (!controller.signal.aborted) {
      people.value = more ? [...people.value, ...result.items] : result.items;
      next.value = result.nextCursor;
    }
  } catch (e) {
    if (!controller.signal.aborted) failed(e);
  } finally {
    if (controller === ctl) busy.value = false;
  }
}
watch([filter, popular], (_, __, clean) => {
  ctl?.abort();
  busy.value = true;
  people.value = [];
  next.value = null;
  const timer = setTimeout(() => void load(), 250);
  clean(() => clearTimeout(timer));
});
function show(chat?: Conversation, push = true) {
  if (!current.value) position = pane.value?.scrollTop || 0;
  current.value = chat;
  error.value = "";
  if (push)
    history.pushState(null, "", chat ? "#chat/" + chat.id : location.pathname);
  nextTick(() => {
    if (pane.value) pane.value.scrollTop = chat ? 0 : position;
  });
}
function back() {
  show(
    recent.value.find((c) => "#chat/" + c.id === location.hash),
    false,
  );
}
function promote(chat: Conversation) {
  recent.value = [chat, ...recent.value.filter((c) => c.id !== chat.id)];
}
async function open(person: Person) {
  if (opening.value) return;
  const found = recent.value.find((c) => c.person.id === person.id);
  if (found) {
    show(found);
    return;
  }
  opening.value = true;
  try {
    const result = await request<Conversation>("open", {
      character: person.id,
    });
    if (disposed) return;
    promote(result);
    show(result);
  } catch (e) {
    failed(e);
  } finally {
    opening.value = false;
  }
}
async function logout() {
  if (props.profile.guest && !confirm(w("leaveGuest"))) return;
  try {
    await request("logout");
    emit("exit", false);
  } catch (e) {
    failed(e);
  }
}
async function sync() {
  if (!props.profile.canChat) return;
  try {
    const chats = await request<Conversation[]>("recents");
    if (!disposed) {
      const selected = current.value;
      recent.value = chats;
      if (selected) promote(selected);
      else if (location.hash.startsWith("#chat/")) back();
    }
  } catch (e) {
    failed(e);
  }
}
onMounted(() => {
  window.addEventListener("popstate", back);
  if (props.profile.canChat) {
    void load();
    void sync();
  }
});
onUnmounted(() => {
  disposed = true;
  ctl?.abort();
  window.removeEventListener("popstate", back);
});
</script>
<template>
  <div class="shell live" :class="{ talking: !!current }">
    <aside>
      <button class="logo" @click="show()"><Brand /></button>
      <button class="nav" :class="{ selected: !current }" @click="show()">
        <Compass />{{ t("discover") }}
      </button>
      <h2><MessagesSquare />{{ t("chats") }}</h2>
      <p v-if="!recent.length" class="empty">{{ t("empty") }}</p>
      <div class="recents">
        <button
          v-for="c in recent"
          :key="c.id"
          :class="{ selected: current?.id === c.id }"
          @click="show(c)"
        >
          <img
            :src="c.person.picture || '/icon.png'"
            alt=""
            referrerpolicy="no-referrer"
          >
          <span
            >{{ c.person.name
            }}<small>{{ drafts[c.id] || c.person.category }}</small></span
          >
        </button>
      </div>
      <div class="foot">
        <strong>{{ profile.guest ? w("guest") : profile.username }}</strong>
        <p>{{ allowance || w("ai") }}</p>
        <button @click="logout"><LogOut />{{ w("logout") }}</button>
      </div>
    </aside>
    <main
      ref="pane"
      :style="
        current
          ? {
              backgroundImage:
                'linear-gradient(#0b0a0977,#0b0a092b 55%,#0b0a0980),url(' +
                current.person.scene +
                ')',
            }
          : {}
      "
    >
      <header>
        <button v-if="current" :aria-label="t('discover')" @click="show()">
          <ArrowLeft />
        </button>
        <img
          v-if="current"
          :src="current.person.picture || '/icon.png'"
          alt=""
          referrerpolicy="no-referrer"
        >
        <Brand v-else class="mobile" />
        <h1>
          {{ current?.person.name || t("discover")
          }}<small v-if="current">{{ current.person.category }}</small>
        </h1>
        <label v-if="!current && profile.canChat" class="search"
          ><Search /><input
            v-model="filter"
            type="search"
            maxlength="50"
            :placeholder="t('search')"
            :aria-label="t('search')"
        ></label>
        <label class="locale"
          ><Globe2 /><select v-model="lang" :aria-label="t('lang')">
            <option value="en">EN</option>
            <option value="ru">RU</option>
            <option value="de">DE</option>
          </select></label
        >
        <button class="mobile" :aria-label="w('logout')" @click="logout">
          <LogOut />
        </button>
      </header>
      <p v-if="error" role="alert">
        {{ error }}
        <button
          v-if="!current"
          @click="
            load();
            sync();
          "
        >
          {{ t("retry") }}
        </button>
      </p>
      <section v-if="!profile.canChat">{{ w("subscribed") }}</section>
      <Chat
        v-else-if="current"
        :key="current.id"
        :conversation="current"
        :allowance="allowance"
        :lang="lang"
        :draft="drafts[current.id] || ''"
        @quota="quota = $event"
        @draft="drafts[current.id] = $event"
        @refresh="emit('refresh')"
        @expired="emit('exit', true)"
        @sent="promote(current)"
      />
      <section v-else>
        <p class="note">{{ allowance || w("ai") }}</p>
        <div v-if="recent.length" class="mobile quick">
          <button v-for="c in recent" :key="c.id" @click="show(c)">
            <img
              :src="c.person.picture || '/icon.png'"
              alt=""
              referrerpolicy="no-referrer"
            >{{ c.person.name }}
          </button>
        </div>
        <div class="filters">
          <template v-if="!filter.trim()">
            <button :aria-pressed="!popular" @click="popular = false">
              <Flame />{{ t("trend") }}
            </button>
            <button :aria-pressed="popular" @click="popular = true">
              <ChartNoAxesColumn />{{ t("popular") }}
            </button>
          </template>
          <button
            class="reload-live"
            :aria-label="w('sync')"
            @click="
              load();
              sync();
            "
          >
            <RefreshCw />
          </button>
        </div>
        <div class="grid">
          <button
            v-for="(c, i) in people"
            :key="c.id"
            class="poster"
            :disabled="opening"
            :data-id="['nyla', 'dante', 'jin', 'zoe', 'max', 'selene'][i % 6]"
            @click="open(c)"
          >
            <img
              :src="c.picture || '/icon.png'"
              referrerpolicy="no-referrer"
              loading="lazy"
              alt=""
            >
            <span class="bio"
              ><strong>{{ c.name }}</strong
              ><span class="tag">{{ c.category }}</span
              ><span class="role">{{ c.description }}</span></span
            ><ArrowUpRight />
          </button>
        </div>
        <div v-if="!busy && !error && !people.length" class="none">
          {{ t("none")
          }}<button v-if="filter" @click="filter = ''">{{ t("reset") }}</button>
        </div>
        <p v-if="busy || opening" role="status">…</p>
        <button v-else-if="next" class="retry" @click="load(true)">
          {{ w("more") }}
        </button>
      </section>
    </main>
  </div>
</template>
