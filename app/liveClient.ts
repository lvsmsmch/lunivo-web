import { line } from "../shared/stories";
export const words = {
  asGuest: line("Chat as guest", "Als Gast chatten", "Начать как гость"),
  guest: line("Guest", "Gast", "Гость"),
  left: line("Messages left", "Übrig", "Осталось сообщений"),
  guestNotice: line(
    "Live AI chat · Up to 10 messages daily. Chats are stored on Lunivo. A 30-day cookie keeps access on this browser. Shared network and site limits apply.",
    "KI-Chat · Bis zu 10 Nachrichten täglich. Lunivo speichert die Chats. Ein Cookie hält den Zugang für 30 Tage. Netzwerk- und Tageslimits gelten.",
    "Чат с ИИ · До 10 сообщений в день. Чаты хранятся на сервере Lunivo. Cookie сохраняет доступ на 30 дней. Действуют общие лимиты сети и сайта.",
  ),
  leaveGuest: line(
    "Signing out removes access to this guest history. Sign out?",
    "Nach dem Abmelden verlierst du den Zugriff auf diese Gast-Chats. Abmelden?",
    "После выхода вы потеряете доступ к этим гостевым чатам. Выйти?",
  ),
  resetAt: line("Resets at", "Zurückgesetzt um", "Обновление в"),
  signIn: line("Sign in", "Anmelden", "Войти"),
  register: line("Create account", "Registrieren", "Регистрация"),
  logout: line("Sign out", "Abmelden", "Выйти"),
  password: line("Password", "Passwort", "Пароль"),
  sendCode: line("Send code", "Code senden", "Отправить код"),
  code: line("Email code", "Code aus der E-Mail", "Код из письма"),
  verify: line("Verify code", "Code prüfen", "Проверить код"),
  account: line("Lunivo account", "Lunivo-Konto", "Аккаунт Lunivo"),
  notice: line(
    "Use your Lunivo app account. AI chats sync with the app and use its message allowance.",
    "Deine KI-Chats werden mit der Lunivo-App synchronisiert und auf dein Nachrichtenlimit angerechnet.",
    "Вход через аккаунт приложения Lunivo. Чаты с ИИ синхронизируются с приложением и расходуют общий лимит сообщений.",
  ),
  intro: line("Start a conversation", "Chat beginnen", "Начать диалог"),
  privacy: line("Privacy", "Datenschutz", "Конфиденциальность"),
  close: line("Close", "Schließen", "Закрыть"),
  ai: line(
    "AI chat · Synced with Lunivo",
    "KI-Chat · Mit Lunivo synchronisiert",
    "Чат с ИИ · Синхронизация с Lunivo",
  ),
  failed: line(
    "Request failed. Please try again.",
    "Anfrage fehlgeschlagen. Bitte erneut versuchen.",
    "Не удалось выполнить запрос. Попробуйте ещё раз.",
  ),
  invalid: line(
    "Check your email, password or code.",
    "Bitte E-Mail, Passwort oder Code prüfen.",
    "Проверьте почту, пароль или код.",
  ),
  expired: line(
    "Session expired. Sign in again.",
    "Sitzung abgelaufen. Bitte erneut anmelden.",
    "Сессия истекла. Войдите ещё раз.",
  ),
  limit: line(
    "Limit reached. Try again later.",
    "Limit erreicht. Bitte später erneut versuchen.",
    "Достигнут лимит. Попробуйте позже.",
  ),
  more: line("Load more", "Mehr laden", "Показать ещё"),
  older: line("Earlier messages", "Ältere Nachrichten", "Ранние сообщения"),
  sync: line("Refresh", "Aktualisieren", "Обновить"),
  paused: line(
    "Updates paused. Lunivo may finish the reply on the server.",
    "Anzeige pausiert. Lunivo kann die Antwort auf dem Server fertigstellen.",
    "Показ приостановлен. Сервер Lunivo может завершить ответ.",
  ),
  resume: line("Resume", "Fortsetzen", "Продолжить"),
  retry: line("New reply", "Neue Antwort", "Новый ответ"),
  subscribed: line(
    "Web chat requires an active Lunivo subscription.",
    "Für den Webchat ist ein aktives Lunivo-Abo erforderlich.",
    "Для веб-чата нужна действующая подписка Lunivo.",
  ),
  image: line(
    "Image in the mobile app",
    "Bild in der App",
    "Изображение в приложении",
  ),
  pause: line("Pause updates", "Anzeige pausieren", "Приостановить показ"),
};
export class LiveError extends Error {
  constructor(public status: number) {
    super("Request failed");
  }
}
export async function post(data: object, signal?: AbortSignal) {
  const response = await fetch("/api/live", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Lunivo": "1" },
    body: JSON.stringify(data),
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new LiveError(response.status);
  return response;
}
export async function request<T>(
  action: string,
  fields: object = {},
  signal?: AbortSignal,
): Promise<T> {
  return (await post({ action, ...fields }, signal)).json();
}
