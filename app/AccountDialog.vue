<script setup lang="ts">
import { community as ui } from "./community";
import { ArrowLeft, X } from "@lucide/vue";
import type { Lang } from "../shared/stories";
import type { Profile } from "../shared/live";
import { words, request, LiveError } from "./liveClient";
const props = defineProps<{ lang: Lang }>();
const emit = defineEmits<{ signed: [profile: Profile] }>();
const t = (key: keyof typeof words) => words[key][props.lang];
const dialog = ref<HTMLDialogElement>();
const mode = ref<"login" | "start" | "verify" | "signup">("login");
const email = ref(""),
  password = ref(""),
  code = ref(""),
  error = ref(""),
  busy = ref(false);
const label = computed(() =>
  t(
    (
      {
        login: "signIn",
        start: "sendCode",
        verify: "verify",
        signup: "register",
      } as const
    )[mode.value],
  ),
);
function back() {
  mode.value =
    mode.value === "signup"
      ? "verify"
      : mode.value === "verify"
        ? "start"
        : "login";
  password.value = "";
  code.value = "";
  error.value = "";
}
function reset() {
  mode.value = "login";
  password.value = "";
  code.value = "";
  email.value = "";
  error.value = "";
}
defineExpose({
  show: () => {
    reset();
    dialog.value?.showModal();
  },
});
async function submit() {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    const fields = {
      email: email.value.trim(),
      password: password.value,
      code: code.value,
    };
    if (mode.value === "start") {
      await request("start", { email: fields.email });
      mode.value = "verify";
    } else if (mode.value === "verify") {
      await request("verify", { email: fields.email, code: code.value });
      mode.value = "signup";
    } else {
      const result = await request<{ profile: Profile }>(mode.value, fields);
      dialog.value?.close();
      emit("signed", result.profile);
    }
  } catch (e) {
    error.value =
      e instanceof LiveError && e.status === 429
        ? t("limit")
        : e instanceof LiveError && e.status < 500
          ? t("invalid")
          : t("failed");
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <dialog
    ref="dialog"
    class="auth"
    :aria-label="t('account')"
    @close="reset"
    @cancel="busy && $event.preventDefault()"
  >
    <form @submit.prevent="submit">
      <div>
        <button
          v-if="mode !== 'login'"
          type="button"
          :aria-label="ui.back[lang]"
          :disabled="busy"
          @click="back"
        >
          <ArrowLeft />
        </button>
        <h2>{{ mode === "login" ? t("signIn") : t("register") }}</h2>
        <button
          type="button"
          :disabled="busy"
          :aria-label="t('close')"
          @click="dialog?.close()"
        >
          <X />
        </button>
      </div>
      <p v-if="mode === 'login'">{{ t("notice") }}</p>
      <label
        >Email<input
          v-model="email"
          required
          type="email"
          autocomplete="username"
          maxlength="254"
          :readonly="mode === 'verify' || mode === 'signup'"
      ></label>
      <label v-if="mode === 'verify'"
        >{{ t("code")
        }}<input
          v-model="code"
          required
          inputmode="numeric"
          pattern="[0-9]{6}"
          maxlength="6"
          autocomplete="one-time-code"
      ></label>
      <label v-if="mode === 'login' || mode === 'signup'"
        >{{ t("password")
        }}<input
          v-model="password"
          type="password"
          required
          :minlength="mode === 'signup' ? 8 : 1"
          maxlength="128"
          :autocomplete="
            mode === 'login' ? 'current-password' : 'new-password'
          "
      ></label>
      <p v-if="error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="busy">{{ busy ? "…" : label }}</button>
      <button
        v-if="mode !== 'start'"
        type="button"
        class="switch-mode"
        :disabled="busy"
        @click="
          mode === 'login'
            ? ((mode = 'start'), (password = ''), (error = ''))
            : reset()
        "
      >
        {{ mode === "login" ? t("register") : t("signIn") }}
      </button>
      <a
        href="https://lunivo.q7apps.online/privacy/"
        target="_blank"
        rel="noopener noreferrer"
        >{{ t("privacy") }}</a
      >
    </form>
  </dialog>
</template>
