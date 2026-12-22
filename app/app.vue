<script setup lang="ts">
import {
  UserRound,
  X,
  RotateCcw,
  Compass,
  MessagesSquare,
  Trash2,
  Globe2,
  Search,
  Flame,
  ChartNoAxesColumn,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Square,
  Clapperboard,
} from "@lucide/vue";
import { useChatScroll } from "./useChatScroll";
import Feed from "./DiscoverFeed.vue";
import LiveHome from "./LiveHome.vue";
import AccountDialog from "./AccountDialog.vue";
import { words, request, LiveError } from "./liveClient";
import type { Site, Profile, Person } from "../shared/live";
import Brand from "./LunivoBrand.vue";
import Spotlight from "./StorySpotlight.vue";
import { cast, rank, type Lang } from "../shared/stories";
import { fresh, restore, type Threads, type Turn } from "./threads";
import { labels } from "./labels";
const lang = ref<Lang>("en");
const account = ref<InstanceType<typeof AccountDialog>>();
const enabled = ref(false);
const guests = ref(false),
  joining = ref(false),
  guestError = ref("");
async function joinGuest() {
  if (joining.value) return;
  joining.value = true;
  guestError.value = "";
  try {
    const { profile } = await request<{ profile: Profile }>("guest");
    signed(profile);
  } catch (e) {
    if (e instanceof LiveError && e.status === 409) await getAccount();
    else
      guestError.value =
        words[e instanceof LiveError && e.status === 429 ? "limit" : "failed"][
          lang.value
        ];
  } finally {
    joining.value = false;
  }
}
const profile = ref<Profile>();
const choice = ref<Person>(),
  start = ref<Person>(),
  prompt = ref<HTMLDialogElement>(),
  demo = ref(false);
async function preview(person: Person) {
  choice.value = person;
  guestError.value = "";
  await nextTick();
  prompt.value?.showModal();
}
function login() {
  prompt.value?.close();
  account.value?.show();
}
function chooseDemo(value: boolean) {
  demo.value = value;
  filter.value = "";
  if (pane.value) pane.value.scrollTop = 0;
}

const expired = ref(false);
const offline = ref(false);
let accountRequest = 0;
let changes: BroadcastChannel | undefined;
function refreshVisible() {
  if (document.visibilityState === "visible" && profile.value)
    void getAccount();
}
async function getAccount() {
  const requestId = ++accountRequest;
  try {
    const result = await fetch("/api/live", { cache: "no-store" });
    if (!result.ok) throw Error();
    const site: Site = await result.json();
    if (requestId !== accountRequest) return;
    enabled.value = site.enabled;
    guests.value = !!site.guests;
    profile.value = site.profile;
    offline.value = false;
  } catch {
    if (requestId === accountRequest) offline.value = true;
  }
}
function signed(user: Profile) {
  accountRequest++;
  changes?.postMessage("session");
  remember();
  for (const controller of active.values()) controller.abort();
  start.value = choice.value;
  choice.value = undefined;
  demo.value = false;
  profile.value = user;
  guestError.value = "";
  expired.value = false;
  history.replaceState(null, "", location.pathname);
  id.value = "";
}
function exit(timedOut: boolean) {
  accountRequest++;
  if (!timedOut) changes?.postMessage("session");
  profile.value = undefined;
  start.value = undefined;
  choice.value = undefined;
  expired.value = timedOut;
  history.replaceState(null, "", location.pathname);
}

const t = (key: keyof typeof labels) => labels[key][lang.value];
useHead(() => ({ htmlAttrs: { lang: lang.value } }));
const id = ref(""),
  filter = ref(""),
  popular = ref(false);
const threads = ref<Threads>({});
const storageError = ref(false);
const current = computed(() => cast.find((c) => c.id === id.value));
const thread = computed(() => threads.value[id.value]);
const results = computed(() =>
  rank(popular.value).filter((c) =>
    [c.name, c.genre[lang.value], c.role[lang.value]]
      .join(" ")
      .toLowerCase()
      .includes(filter.value.toLowerCase().trim()),
  ),
);
const recent = computed(() =>
  cast
    .filter((c) => threads.value[c.id])
    .sort(
      (a, b) => threads.value[b.id]!.updated - threads.value[a.id]!.updated,
    ),
);
const active = new Map<string, AbortController>();
const pane = ref<HTMLElement>();
let catalogTop = 0;
const log = ref<HTMLElement>(),
  box = ref<HTMLTextAreaElement>(),
  heading = ref<HTMLElement>();
const last = computed(() => thread.value?.turns.at(-1)),
  busy = computed(() => last.value?.status === "stream");
const key = "lunivo.stories.v1";
useChatScroll(log, () => thread.value?.top === null);
watch(lang, () => {
  try {
    localStorage.setItem(key + ".locale", lang.value);
  } catch {
    storageError.value = true;
  }
});
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(threads.value));
    localStorage.setItem(key + ".locale", lang.value);
  } catch {
    storageError.value = true;
  }
}
function remember() {
  const el = log.value;
  if (el?.isConnected && el.clientHeight && thread.value) {
    thread.value.top =
      el.scrollHeight - el.scrollTop - el.clientHeight < 22
        ? null
        : el.scrollTop;
    save();
  }
}
function bottom() {
  if (thread.value) thread.value.top = null;
  if (log.value) log.value.scrollTop = log.value.scrollHeight;
}
async function go(next = "", push = true) {
  remember();
  if (!id.value && pane.value) catalogTop = pane.value.scrollTop;
  if (!cast.some((c) => c.id === next)) next = "";
  if (push && id.value !== next)
    history.pushState(null, "", next ? "#" + next : location.pathname);
  id.value = next;
  if (next) {
    demo.value = true;
    threads.value[next] ??= fresh();
    threads.value[next]!.updated = Date.now();
    save();
  }
  await nextTick();
  if (pane.value) pane.value.scrollTop = next ? 0 : catalogTop;
  if (log.value)
    log.value.scrollTop = thread.value?.top ?? log.value.scrollHeight;
  heading.value?.focus({ preventScroll: true });
}
function sync() {
  if (!profile.value) void go(location.hash.slice(1), false);
}
function fitKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport || viewport.scale !== 1) return;
  document.documentElement.style.setProperty(
    "--viewport",
    viewport.height + "px",
  );
  if (thread.value?.top === null) nextTick(bottom);
}
onMounted(() => {
  fitKeyboard();
  window.visualViewport?.addEventListener("resize", fitKeyboard);
  try {
    threads.value = restore(localStorage.getItem(key) || "{}");
    const locale = localStorage.getItem(key + ".locale");
    if (
      locale === "de" ||
      locale === "ru" ||
      locale === "es" ||
      locale === "uk"
    )
      lang.value = locale;
  } catch {
    storageError.value = true;
  }
  sync();
  void getAccount();
  document.addEventListener("visibilitychange", refreshVisible);
  if ("BroadcastChannel" in window) {
    changes = new BroadcastChannel("lunivo-session");
    changes.onmessage = () => {
      profile.value = undefined;
      void getAccount();
    };
  }
  window.addEventListener("popstate", sync);
  window.addEventListener("pagehide", leave);
  window.addEventListener("pageshow", restoreSession);
});
onUnmounted(() => {
  window.visualViewport?.removeEventListener("resize", fitKeyboard);
  for (const a of active.values()) a.abort();
  changes?.close();
  document.removeEventListener("visibilitychange", refreshVisible);
  window.removeEventListener("popstate", sync);
  window.removeEventListener("pagehide", leave);
  window.removeEventListener("pageshow", restoreSession);
});
function restoreSession(e: PageTransitionEvent) {
  if (e.persisted) location.reload();
}
function leave() {
  for (const controller of active.values()) controller.abort();
  if (Object.keys(threads.value).length) save();
}
function restart() {
  const who = id.value;
  if (!who || !confirm(t("restartConfirm"))) return;
  active.get(who)?.abort();
  active.delete(who);
  threads.value[who] = { ...fresh(), updated: Date.now() };
  save();
  box.value?.focus({ preventScroll: true });
}
function clearData() {
  if (!confirm(t("confirm"))) return;
  for (const a of active.values()) a.abort();
  active.clear();
  threads.value = {};
  filter.value = "";
  lang.value = "en";
  popular.value = false;
  history.replaceState(null, "", location.pathname);
  id.value = "";
  try {
    localStorage.removeItem(key);
    localStorage.removeItem(key + ".locale");
    storageError.value = false;
  } catch {
    storageError.value = true;
  }
}
async function send(message?: string, retry = false) {
  const chat = thread.value,
    who = id.value;
  if (!chat || active.has(who)) return;
  const text = (message ?? chat.draft).trim();
  if (!text) return;
  if (!retry && message === undefined) chat.draft = "";
  const controller = new AbortController();
  active.set(who, controller);
  const previous = retry ? chat.turns.at(-1) : undefined;
  const turn: Turn =
    previous ?? reactive({ text, reply: "", status: "stream" });
  if (previous) {
    previous.status = "stream";
    previous.reply = "";
  } else chat.turns.push(turn);
  chat.updated = Date.now();
  save();
  await nextTick();
  if (id.value === who) {
    bottom();
    box.value?.focus({ preventScroll: true });
  }
  try {
    const result = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: who,
        text,
        lang: lang.value,
        turn: chat.turns.length - 1,
      }),
      signal: controller.signal,
    });
    if (!result.ok || !result.body) throw Error();
    const reader = result.body.pipeThrough(new TextDecoderStream()).getReader();
    while (!controller.signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      // Respect manual scrolling even before its scroll event arrives.
      const viewport = log.value;
      if (
        id.value === who &&
        viewport &&
        viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 22
      )
        chat.top = viewport.scrollTop;
      turn.reply += value;
      await nextTick();
      if (id.value === who && chat.top === null) bottom();
    }
    turn.status = controller.signal.aborted
      ? "stopped"
      : turn.reply
        ? "done"
        : "error";
  } catch {
    turn.status = controller.signal.aborted ? "stopped" : "error";
  } finally {
    if (active.get(who) === controller) {
      active.delete(who);
      save();
      await nextTick();
      if (id.value === who && chat.top === null) bottom();
    }
  }
}
function enter(e: KeyboardEvent) {
  if (!e.shiftKey && !e.isComposing) {
    e.preventDefault();
    if (!e.repeat) void send();
  }
}
</script>
<template>
  <LiveHome
    v-if="profile"
    :key="profile.username + profile.guest"
    v-model:lang="lang"
    :profile="profile"
    :start="start"
    @refresh="getAccount"
    @exit="exit"
  />
  <div
    v-else
    class="shell"
    :class="{ talking: !!current, preview: guests && !demo && !current }"
  >
    <aside>
      <button
        class="logo"
        @click="
          chooseDemo(false);
          go();
        "
      >
        <Brand />
      </button>
      <button class="nav" :class="{ selected: !current }" @click="go()">
        <Compass />{{ t("discover") }}
      </button>
      <h2 v-if="!guests || demo || current">
        <MessagesSquare />{{ t("chats") }}
      </h2>
      <p v-if="(!guests || demo || current) && !recent.length" class="empty">
        {{ t("empty") }}
      </p>
      <div v-if="!guests || demo || current" class="recents">
        <button
          v-for="c in recent"
          :key="c.id"
          :class="{ selected: c.id === id }"
          @click="go(c.id)"
        >
          <img :src="'/' + c.id + '.jpg'" alt="" ><span
            >{{ c.name
            }}<small>{{
              threads[c.id]?.draft ||
              threads[c.id]?.turns.at(-1)?.reply ||
              c.genre[lang]
            }}</small></span
          >
        </button>
      </div>
      <div v-if="!guests || demo || current" class="foot">
        <strong><Clapperboard />{{ t("demo") }}</strong>
        <p>{{ t("info") }}</p>
        <button @click="clearData"><Trash2 />{{ t("clear") }}</button>
      </div>
    </aside>
    <main
      ref="pane"
      :style="
        current
          ? {
              backgroundImage:
                'linear-gradient(#0b0a0977,#0b0a092b 55%,#0b0a0980),url(/scenes/' +
                id +
                '.webp)',
            }
          : {}
      "
    >
      <header>
        <button v-if="current" :aria-label="t('discover')" @click="go()">
          <ArrowLeft />
        </button>
        <img v-if="current" :src="'/' + id + '.jpg'" alt="" >
        <Brand v-if="!current" class="mobile" />
        <h1 v-if="current" ref="heading" tabindex="-1">
          {{ current.name }}
          <small v-if="current">{{ current.genre[lang] }}</small>
        </h1>
        <label v-if="!current" class="search"
          ><Search /><input
            v-model="filter"
            maxlength="50"
            type="search"
            :aria-label="t('search')"
            :placeholder="t('search')"
        ></label>
        <button
          v-if="current"
          class="restart"
          :aria-label="t('restart')"
          :title="t('restart')"
          @click="restart"
        >
          <RotateCcw />
        </button>
        <div v-if="guests && !demo && !current" class="guest-entry">
          <button
            :disabled="joining"
            @click="
              choice = undefined;
              prompt?.showModal();
            "
          >
            {{ words.asGuest[lang] }}
          </button>
        </div>
        <button
          v-if="!current && enabled"
          class="signin"
          :disabled="joining"
          :aria-label="words.signIn[lang]"
          @click="
            choice = undefined;
            account?.show();
          "
        >
          <UserRound /><span>{{ words.signIn[lang] }}</span>
        </button>
        <label class="locale"
          ><Globe2 /><select
            v-model="lang"
            :aria-label="t('lang')"
            @change="nextTick(save)"
          >
            <option value="en">EN</option>
            <option value="de">DE</option>
            <option value="ru">RU</option>
            <option value="uk">UK</option>
            <option value="es">ES</option>
          </select></label
        >
        <button
          v-if="!guests || demo || current"
          class="mobile"
          :aria-label="t('clear')"
          @click="clearData"
        >
          <Trash2 />
        </button>
      </header>
      <AccountDialog
        v-if="enabled"
        ref="account"
        :lang="lang"
        @signed="signed"
      />
      <p v-if="expired" role="alert">{{ words.expired[lang] }}</p>
      <p v-if="offline" role="alert">
        {{ words.failed[lang] }}
        <button @click="getAccount">{{ t("retry") }}</button>
      </p>
      <p v-if="storageError" role="alert">{{ t("storage") }}</p>
      <div v-if="current && thread" class="chat">
        <div :key="id" ref="log" class="log" tabindex="0" @scroll="remember">
          <div class="messages">
            <div class="speaker">
              <img :src="'/' + id + '.jpg'" alt="" >{{ current.name }}
            </div>
            <p class="bubble opening">{{ current.opening[lang] }}</p>
            <template v-for="(turn, i) in thread.turns" :key="i">
              <p class="bubble mine">{{ turn.text }}</p>
              <p
                v-if="turn.reply || turn.status === 'stream'"
                class="bubble response"
                :aria-label="current.name"
                aria-live="polite"
                :aria-busy="turn.status === 'stream'"
              >
                {{ turn.reply || "…" }}
              </p>
              <small
                v-if="turn.status === 'error' || turn.status === 'stopped'"
                role="status"
                >{{ t(turn.status) }}</small
              >
            </template>
            <button
              v-if="
                last && (last.status === 'error' || last.status === 'stopped')
              "
              class="retry"
              @click="send(last.text, true)"
            >
              {{ t("retry") }}
            </button>
          </div>
        </div>
        <div class="compose">
          <button
            v-if="thread.top !== null"
            class="down"
            :aria-label="t('latest')"
            @click="bottom"
          >
            <ArrowDown />
          </button>
          <div v-if="!thread.turns.length" class="suggestions">
            <button
              v-for="c in current.choices"
              :key="c.en"
              @click="send(c[lang])"
            >
              {{ c[lang] }}
            </button>
          </div>
          <form @submit.prevent="send()">
            <textarea
              ref="box"
              v-model="thread.draft"
              :aria-label="t('input')"
              :placeholder="t('input')"
              rows="1"
              maxlength="1200"
              @input="nextTick(save)"
              @keydown.enter="enter"
            />
            <button
              v-if="busy"
              type="button"
              :aria-label="t('stop')"
              @click="active.get(id)?.abort()"
            >
              <Square fill="currentColor" />
            </button>
            <button
              v-else
              type="submit"
              :disabled="!thread.draft.trim()"
              :aria-label="t('send')"
            >
              <ArrowUp />
            </button>
          </form>
          <small>{{ t("demo") }} · {{ t("info") }}</small>
        </div>
      </div>
      <section v-else>
        <template v-if="guests && !demo">
          <dialog
            ref="prompt"
            class="auth guest-dialog"
            :aria-label="words.asGuest[lang]"
            @cancel="joining && $event.preventDefault()"
          >
            <form @submit.prevent="joinGuest">
              <div>
                <h2>{{ choice?.name || words.asGuest[lang] }}</h2>
                <button
                  type="button"
                  :disabled="joining"
                  :aria-label="words.close[lang]"
                  @click="
                    prompt?.close();
                    choice = undefined;
                  "
                >
                  <X />
                </button>
              </div>
              <img
                v-if="choice"
                :src="choice.picture || '/icon.png'"
                alt=""
                referrerpolicy="no-referrer"
              >
              <p v-if="choice">{{ choice.description }}</p>
              <div>
                <p>
                  {{ words.guestNotice[lang] }}
                  <a
                    href="https://lunivo.q7apps.online/privacy/"
                    target="_blank"
                    rel="noopener noreferrer"
                    >{{ words.privacy[lang] }}</a
                  >
                </p>
                <p v-if="guestError" role="alert">{{ guestError }}</p>
              </div>
              <button type="submit" :disabled="joining">
                {{ joining ? "…" : words.asGuest[lang] }}
              </button>
              <button
                class="switch-mode"
                type="button"
                :disabled="joining"
                @click="login"
              >
                {{ words.signIn[lang] }}
              </button>
              <button
                type="button"
                class="demo-link"
                :disabled="joining"
                @click="
                  prompt?.close();
                  choice = undefined;
                  chooseDemo(true);
                "
              >
                {{ t("demo") }}
              </button>
            </form>
          </dialog>
          <Feed
            v-model:filter="filter"
            :lang="lang"
            preview
            :busy="joining"
            @open="preview"
            @detail="preview"
            @top="pane && (pane.scrollTop = 0)"
          />
        </template>
        <template v-else>
          <button v-if="guests" class="retry" @click="chooseDemo(false)">
            <ArrowLeft />{{ t("discover") }}
          </button>
          <p :class="{ mobile: !guests }" class="note">
            {{ t("demo") }} · {{ t("info") }}
          </p>
          <div v-if="recent.length" class="mobile quick">
            <button v-for="c in recent" :key="c.id" @click="go(c.id)">
              <img :src="'/' + c.id + '.jpg'" alt="" >{{ c.name }}
            </button>
          </div>
          <Spotlight v-if="!filter.trim()" :lang="lang" @open="go" />
          <div class="filters">
            <button :aria-pressed="!popular" @click="popular = false">
              <Flame />{{ t("trend") }}</button
            ><button :aria-pressed="popular" @click="popular = true">
              <ChartNoAxesColumn />{{ t("popular") }}
            </button>
          </div>
          <div v-if="!results.length" class="none">
            {{ t("none")
            }}<button @click="filter = ''">{{ t("reset") }}</button>
          </div>
          <div class="grid">
            <button
              v-for="c in results"
              :key="c.id"
              class="poster"
              :data-id="c.id"
              @click="go(c.id)"
            >
              <img :src="'/' + c.id + '.jpg'" alt="" >
              <span class="bio">
                <strong>{{ c.name }}</strong>
                <span class="tag">{{ c.genre[lang] }}</span>
                <span class="role">{{ c.role[lang] }}</span>
              </span>
              <ArrowUpRight />
            </button>
          </div>
        </template>
      </section>
    </main>
  </div>
</template>
