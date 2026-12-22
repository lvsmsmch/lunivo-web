<script setup lang="ts">
import {
  ArrowLeft,
  Flag,
  MessageCircle,
  Compass,
  MessagesSquare,
  Search,
  LogOut,
  Globe2,
} from "@lucide/vue";
import { categories } from "../shared/live";
import { community as ui } from "./community";
import People from "./CharacterList.vue";
import ReportDialog from "./ReportDialog.vue";
import Feed from "./DiscoverFeed.vue";
import Brand from "./LunivoBrand.vue";
import Chat from "./LiveConversation.vue";
import { labels } from "./labels";
import { LiveError, request, words } from "./liveClient";
import type { Lang } from "../shared/stories";
import type {
  Conversation,
  Person,
  Profile,
  Report,
  Creator,
  Category,
} from "../shared/live";
const props = defineProps<{ profile: Profile; start?: Person }>();
const emit = defineEmits<{ exit: [expired: boolean]; refresh: [] }>();
const lang = defineModel<Lang>("lang", { required: true });
const t = (k: keyof typeof labels) => labels[k][lang.value];
const w = (k: keyof typeof words) => words[k][lang.value];
function category(person: Person) {
  const code = person.code;
  return code && categories.some((c) => c === code)
    ? ui[code as Category][lang.value]
    : person.category;
}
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
const recent = ref<Conversation[]>([]),
  current = ref<Conversation>();

const drafts = reactive<Record<string, string>>({});
const pane = ref<HTMLElement>(),
  filter = ref(""),
  error = ref(""),
  opening = ref(false),
  loading = ref(false);
const character = ref<Person>(),
  creator = ref<Creator>(),
  report = ref<Report>();
const route = ref("");
const atHome = computed(() => !route.value);
const isPage = computed(() => /^#(user|character)\//.test(route.value));
const pages = new Map<string, Person | Creator>();
let disposed = false,
  position = 0,
  controller: AbortController | undefined;
function failed(e: unknown) {
  if (disposed) return;
  if (e instanceof LiveError && e.status === 401) emit("exit", true);
  else
    error.value = w(
      e instanceof LiveError && e.status === 429 ? "limit" : "failed",
    );
}
function top() {
  if (pane.value) pane.value.scrollTop = 0;
}
function navigate(path = "") {
  if (path === route.value) {
    top();
    return;
  }
  history.pushState({ lunivo: true }, "", path || location.pathname);
  void restore();
}
function back() {
  if (history.state?.lunivo) history.back();
  else {
    history.replaceState(null, "", location.pathname);
    void restore();
  }
}
function details(c: Person) {
  navigate("#character/" + c.id);
}
async function restore() {
  const hash = location.hash;
  if (atHome.value) position = pane.value?.scrollTop || 0;
  controller?.abort();
  report.value = undefined;
  error.value = "";
  loading.value = false;
  current.value = recent.value.find((c) => hash === "#chat/" + c.id);
  creator.value = undefined;
  character.value = undefined;
  route.value =
    current.value || /^#(user|character)\/[a-zA-Z0-9_-]{1,96}$/.test(hash)
      ? hash
      : "";
  if (isPage.value) void page();
  await nextTick();
  if (pane.value) pane.value.scrollTop = atHome.value ? position : 0;
}
async function page(more = false) {
  const path = route.value;
  const [kind, id] = path.slice(1).split("/");
  const ctl = new AbortController();
  controller = ctl;
  loading.value = true;
  error.value = "";
  try {
    const saved = pages.get(path);
    if (kind === "character") {
      const person =
        (saved as Person | undefined) ??
        (await request<Person>("character", { id }, ctl.signal));
      if (ctl.signal.aborted) return;
      character.value = person;
      pages.set(path, person);
    } else {
      const result =
        !more && saved
          ? (saved as Creator)
          : await request<Creator>(
              "user",
              { id, cursor: more ? creator.value?.nextCursor : undefined },
              ctl.signal,
            );
      if (ctl.signal.aborted) return;
      if (more && creator.value)
        result.characters = [...creator.value.characters, ...result.characters];
      creator.value = result;
      pages.set(path, result);
    }
  } catch (e) {
    if (!ctl.signal.aborted) failed(e);
  } finally {
    if (!ctl.signal.aborted) loading.value = false;
  }
}
function updateDraft(chatId: string, value: string) {
  drafts[chatId] = value;
}
function promote(chat: Conversation) {
  recent.value = [chat, ...recent.value.filter((c) => c.id !== chat.id)];
}
function show(chat: Conversation) {
  navigate("#chat/" + chat.id);
}
async function open(person: Person) {
  if (opening.value) return;
  const found = recent.value.find((c) => c.person.id === person.id);
  if (found) {
    show(found);
    return;
  }
  const from = route.value;
  opening.value = true;
  error.value = "";
  try {
    const result = await request<Conversation>("open", {
      character: person.id,
    });
    if (disposed) return;
    promote(result);
    if (route.value === from) show(result);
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
async function init() {
  if (!props.profile.canChat) return;
  const hash = location.hash;
  if (!hash.startsWith("#chat/")) void restore();
  try {
    const chats = await request<Conversation[]>("recents");
    if (disposed) return;
    const active = recent.value;
    recent.value = [
      ...active,
      ...chats.filter((c) => !active.some((a) => a.id === c.id)),
    ];
    if (hash === location.hash && hash.startsWith("#chat/")) void restore();
  } catch (e) {
    failed(e);
  }
  if (!disposed && props.start && atHome.value) void open(props.start);
}
onMounted(() => {
  window.addEventListener("popstate", restore);
  void init();
});
onBeforeUnmount(() => {
  disposed = true;
  controller?.abort();

  window.removeEventListener("popstate", restore);
});
</script>
<template>
  <div class="shell live" :class="{ talking: !!current }">
    <aside>
      <button class="logo" @click="navigate()"><Brand /></button>
      <button class="nav" :class="{ selected: atHome }" @click="navigate()">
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
            }}<small>{{ drafts[c.id] || category(c.person) }}</small></span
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
      <header :class="{ pagebar: isPage }">
        <button v-if="!atHome" :aria-label="ui.back[lang]" @click="back">
          <ArrowLeft />
        </button>
        <button
          v-if="current"
          class="chat-link"
          @click="details(current.person)"
        >
          <img
            :src="current.person.picture || '/icon.png'"
            alt=""
            referrerpolicy="no-referrer"
          >
          <span
            >{{ current.person.name
            }}<small>{{ category(current.person) }}</small></span
          >
        </button>
        <strong v-else-if="isPage">{{
          route.startsWith("#user/") ? ui.user[lang] : ui.character[lang]
        }}</strong>
        <Brand v-else class="mobile" />
        <label v-if="atHome && profile.canChat" class="search"
          ><Search /><input
            v-model="filter"
            type="search"
            maxlength="50"
            :placeholder="t('search')"
            :aria-label="t('search')"
        ></label>
        <label class="locale"
          ><Globe2 /><select v-model="lang" :aria-label="t('lang')">
            <option
              v-for="l in ['en', 'de', 'ru', 'uk', 'es']"
              :key="l"
              :value="l"
            >
              {{ l.toUpperCase() }}
            </option>
          </select></label
        >
        <button
          v-if="atHome"
          class="mobile"
          :aria-label="w('logout')"
          @click="logout"
        >
          <LogOut />
        </button>
      </header>
      <p v-if="error" role="alert">
        {{ error }}
        <button v-if="isPage" @click="page()">{{ t("retry") }}</button>
      </p>
      <section v-if="!profile.canChat">{{ w("subscribed") }}</section>
      <template v-else>
        <KeepAlive :max="12">
          <Chat
            v-if="current"
            :key="current.id"
            :conversation="current"
            :allowance="allowance"
            :limited="quota?.remaining === 0"
            :lang="lang"
            :draft="drafts[current.id] || ''"
            @quota="quota = $event"
            @report="report = $event"
            @detail="details(current.person)"
            @draft="updateDraft"
            @refresh="emit('refresh')"
            @expired="emit('exit', true)"
            @sent="promote"
          />
        </KeepAlive>
        <section v-if="isPage" class="profile-page">
          <div v-if="character" class="profile-body">
            <img
              :src="character.full || character.picture || '/icon.png'"
              alt=""
              referrerpolicy="no-referrer"
            >
            <div>
              <h1>{{ character.name }}</h1>
              <button
                v-if="character.author"
                class="author"
                @click="navigate('#user/' + character.author.id)"
              >
                @{{ character.author.username }}
              </button>
              <p>{{ character.description }}</p>
              <small
                >{{ ui.messages[lang] }} ·
                {{ (character.messages || 0).toLocaleString(lang) }}</small
              >
              <div class="commands">
                <button
                  class="primary"
                  :disabled="opening"
                  @click="open(character)"
                >
                  <MessageCircle />{{ t("chat") }}
                </button>
                <button
                  @click="report = { kind: 'character', id: character.id }"
                >
                  <Flag />{{ ui.report[lang] }}
                </button>
              </div>
            </div>
          </div>
          <template v-if="creator">
            <div class="profile-body byline">
              <img
                :src="creator.picture || '/icon.png'"
                alt=""
                referrerpolicy="no-referrer"
              >
              <div>
                <h1>{{ creator.name }}</h1>
                <small
                  >@{{ creator.username }} · {{ ui.followers[lang] }}
                  {{ creator.followers }}</small
                >
                <p v-if="creator.bio">{{ creator.bio }}</p>
                <div
                  v-if="profile.username !== creator.username"
                  class="commands"
                >
                  <button @click="report = { kind: 'user', id: creator.id }">
                    <Flag />{{ ui.report[lang] }}
                  </button>
                </div>
              </div>
            </div>
            <h2>{{ ui.characters[lang] }}</h2>
            <People
              :people="creator.characters"
              :lang="lang"
              :busy="opening"
              @open="open"
              @detail="details"
            />
            <button
              v-if="creator.nextCursor && !loading"
              class="more retry"
              @click="page(true)"
            >
              {{ w("more") }}
            </button>
          </template>
          <p v-if="loading" class="waiting" role="status">…</p>
        </section>
        <section v-show="atHome">
          <div v-if="recent.length" class="mobile quick">
            <button v-for="c in recent" :key="c.id" @click="show(c)">
              <img
                :src="c.person.picture || '/icon.png'"
                alt=""
                referrerpolicy="no-referrer"
              >{{ c.person.name }}
            </button>
          </div>
          <Feed
            v-model:filter="filter"
            :lang="lang"
            :busy="opening"
            @top="top"
            @open="open"
            @detail="details"
            @expired="emit('exit', true)"
          />
        </section>
        <ReportDialog
          v-if="report"
          :target="report"
          :lang="lang"
          @close="report = undefined"
          @expired="emit('exit', true)"
        />
      </template>
    </main>
  </div>
</template>
