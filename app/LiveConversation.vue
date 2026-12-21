<script setup lang="ts">
import { ArrowDown, ArrowUp, Pause, Flag } from "@lucide/vue";
import { community as ui, starters } from "./community";
import { words, request, post, LiveError } from "./liveClient";
import { labels } from "./labels";
import {
  lines,
  type Conversation,
  type LiveMessage,
  type HistoryPage,
  type EventText,
  type Quota,
  type SavedHistory,
  type Report,
} from "../shared/live";
import type { Lang } from "../shared/stories";
const props = defineProps<{
  conversation: Conversation;
  histories: Map<string, SavedHistory>;
  limited: boolean;
  draft: string;
  allowance: string;
  lang: Lang;
}>();
const emit = defineEmits<{
  draft: [value: string];
  detail: [];
  report: [value: Report];
  expired: [];
  refresh: [];
  sent: [];
  quota: [value: Quota];
}>();
const id = props.conversation.id;
const person = props.conversation.person;
const t = (key: keyof typeof labels) => labels[key][props.lang];
const w = (key: keyof typeof words) => words[key][props.lang];
const messages = ref<LiveMessage[]>([]),
  cursor = ref<string | null>();
const last = computed(() => messages.value.at(-1));
const busy = ref(false),
  watching = ref(false),
  paused = ref(false),
  error = ref(""),
  ready = ref(false);
const pane = ref<HTMLElement>(),
  box = ref<HTMLTextAreaElement>(),
  follow = ref(true);
let watchingController: AbortController | undefined;
let gone = false;
const controller = new AbortController();
let readAt = 0;
onBeforeUnmount(() => {
  if (
    ready.value &&
    !busy.value &&
    !watching.value &&
    !paused.value &&
    !error.value
  ) {
    if (props.histories.size >= 20)
      props.histories.delete(props.histories.keys().next().value!);
    props.histories.set(id, {
      messages: messages.value,
      nextCursor: cursor.value,
      at: readAt,
      top: follow.value ? null : (pane.value?.scrollTop ?? null),
    });
  }
  gone = true;
  controller.abort();
  watchingController?.abort();
});
function bottom() {
  if (pane.value) pane.value.scrollTop = pane.value.scrollHeight;
  follow.value = true;
}
function position() {
  const el = pane.value;
  if (el) follow.value = el.scrollHeight - el.scrollTop - el.clientHeight < 30;
}
function failed(e: unknown) {
  if (gone) return;
  if (e instanceof LiveError && e.status === 401) emit("expired");
  else
    error.value = w(
      e instanceof LiveError && e.status === 429 ? "limit" : "failed",
    );
}
async function watchReply(message: LiveMessage) {
  if (watching.value || gone) return;
  const stream = new AbortController();
  watchingController = stream;
  watching.value = true;
  paused.value = false;
  error.value = "";
  try {
    const res = await post(
      { action: "stream", chat: id, message: message.id },
      stream.signal,
    );
    if (!res.body) throw Error();
    for await (const line of lines(res.body)) {
      if (stream.signal.aborted) return;
      const update: EventText = JSON.parse(line);
      position();
      message.text = update.chunk;
      message.isCompleted = update.isComplete;
      message.isFailedCompleting = update.isFailed;
      await nextTick();
      if (follow.value) bottom();
      if (update.isComplete || update.isFailed) return;
    }
    throw Error();
  } catch (e) {
    if (!stream.signal.aborted) failed(e);
    paused.value = true;
  } finally {
    watching.value = false;
    if (stream.signal.aborted) paused.value = true;
  }
}
async function read(older = false) {
  if (busy.value || watching.value) return;
  busy.value = true;
  error.value = "";
  const prev = pane.value?.scrollHeight || 0;
  try {
    const result = await request<HistoryPage>(
      "history",
      { chat: id, cursor: older ? cursor.value : undefined },
      controller.signal,
    );
    messages.value = older
      ? [...result.messages, ...messages.value]
      : result.messages;
    cursor.value = result.nextCursor;
    if (!older) readAt = Date.now();
    ready.value = true;
    await nextTick();
    if (older && pane.value)
      pane.value.scrollTop += pane.value.scrollHeight - prev;
    else bottom();
    const tail = last.value;
    if (
      !older &&
      tail &&
      !tail.isFromUser &&
      !tail.isCompleted &&
      !tail.isFailedCompleting &&
      !tail.isImage
    )
      void watchReply(tail);
  } catch (e) {
    failed(e);
  } finally {
    busy.value = false;
  }
}
onMounted(async () => {
  const hit = props.histories.get(id);
  props.histories.delete(id);
  if (!hit || Date.now() - hit.at > 120000) {
    void read();
    return;
  }
  readAt = hit.at;
  messages.value = hit.messages;
  cursor.value = hit.nextCursor;
  ready.value = true;
  await nextTick();
  if (hit.top === null) bottom();
  else if (pane.value) {
    pane.value.scrollTop = hit.top;
    position();
  }
});
async function send(prompt?: string) {
  const text = prompt ?? props.draft.trim();
  if (busy.value || watching.value || !ready.value || props.limited || !text)
    return;
  if (prompt) emit("draft", text);
  busy.value = true;
  error.value = "";
  paused.value = false;
  try {
    const result = await request<{
      message: string;
      mine?: string;
      quota?: Quota;
    }>("send", { chat: id, text }, controller.signal);
    if (gone) return;
    if (result.quota) emit("quota", result.quota);
    if (props.draft.trim() === text) emit("draft", "");
    messages.value.push({
      chatId: id,
      id: result.mine!,
      text,
      isFromUser: true,
      isCompleted: true,
      isFailedCompleting: false,
    });
    readAt = Date.now();
    messages.value.push({
      chatId: id,
      id: result.message,
      text: "",
      isFromUser: false,
      isCompleted: false,
      isFailedCompleting: false,
    });
    emit("sent");
    await nextTick();
    bottom();
    box.value?.focus({ preventScroll: true });
    void watchReply(last.value!);
  } catch (e) {
    if (!gone && e instanceof LiveError && e.status === 429) emit("refresh");
    failed(e);
  } finally {
    busy.value = false;
  }
}
function key(e: KeyboardEvent) {
  if (!e.shiftKey && !e.isComposing) {
    e.preventDefault();
    void send();
  }
}
</script>
<template>
  <div class="chat">
    <div ref="pane" class="log" tabindex="0" @scroll="position">
      <div class="messages">
        <button
          v-if="cursor"
          class="retry"
          :disabled="busy || watching"
          @click="read(true)"
        >
          {{ w("older") }}
        </button>
        <div v-if="ready && !messages.length" class="bubble">
          <button @click="emit('detail')">{{ person.name }}</button>
          <p>{{ person.intro || person.description }}</p>
        </div>
        <template v-for="msg in messages" :key="msg.id">
          <div v-if="!msg.isFromUser" class="speaker">
            <button @click="emit('detail')">
              <img
                :src="person.picture || '/icon.png'"
                alt=""
                referrerpolicy="no-referrer"
              >{{ person.name }}
            </button>
            <button
              v-if="msg.isCompleted || msg.isFailedCompleting"
              class="flag"
              :aria-label="ui.message[lang]"
              :title="ui.message[lang]"
              @click="
                emit('report', {
                  kind: 'message',
                  id: msg.id,
                  chat: id,
                  cursor: msg.cursor,
                })
              "
            >
              <Flag />
            </button>
          </div>
          <p
            class="bubble"
            :class="{ mine: msg.isFromUser, response: !msg.isFromUser }"
          >
            {{
              msg.isImage
                ? w("image")
                : msg.text || (msg.isFailedCompleting ? t("error") : "…")
            }}
          </p>
        </template>
        <p v-if="busy" class="bubble" role="status">…</p>
        <small v-if="paused && last && !last.isCompleted">{{
          w("paused")
        }}</small>
        <p v-if="error" role="alert">{{ error }}</p>

        <button v-if="!busy && !ready && error" class="retry" @click="read()">
          {{ t("retry") }}
        </button>
        <button
          v-if="
            paused &&
            last &&
            !last.isFromUser &&
            !last.isImage &&
            !last.isCompleted &&
            !last.isFailedCompleting &&
            !watching
          "
          class="retry"
          @click="watchReply(last)"
        >
          {{ w("resume") }}
        </button>
      </div>
    </div>
    <div class="compose">
      <div
        v-if="
          ready &&
          !limited &&
          !draft.trim() &&
          !busy &&
          !watching &&
          (!messages.length || (messages.length === 1 && !last?.isFromUser))
        "
        class="suggestions"
      >
        <button
          v-for="suggestion in starters"
          :key="suggestion.en"
          @click="send(suggestion[lang])"
        >
          {{ suggestion[lang] }}
        </button>
      </div>
      <button
        v-if="!follow"
        class="down"
        :aria-label="t('latest')"
        @click="bottom"
      >
        <ArrowDown />
      </button>
      <form @submit.prevent="send()">
        <textarea
          ref="box"
          :value="draft"
          :aria-label="t('input')"
          :placeholder="t('input')"
          rows="1"
          maxlength="1000"
          @input="emit('draft', ($event.target as HTMLTextAreaElement).value)"
          @keydown.enter="key"
        />
        <button
          v-if="watching"
          type="button"
          :aria-label="w('pause')"
          @click="watchingController?.abort()"
        >
          <Pause />
        </button>
        <button
          v-else
          type="submit"
          :aria-label="t('send')"
          :disabled="limited || !ready || busy || !draft.trim()"
        >
          <ArrowUp />
        </button>
      </form>
      <small>{{ allowance || w("ai") }}</small>
    </div>
  </div>
</template>
