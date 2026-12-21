import { line } from "../shared/stories";
export const words = {
  asGuest: line(
    "Chat as guest",
    "Als Gast chatten",
    "Начать как гость",
    "Увійти як гість",
    "Entrar como invitado",
  ),
  guest: line("Guest", "Gast", "Гость", "Гість", "Invitado"),
  left: line(
    "Messages left",
    "Übrig",
    "Осталось сообщений",
    "Залишилося повідомлень",
    "Mensajes disponibles",
  ),
  guestNotice: line(
    "Live AI chat · Up to 10 messages daily. Chats are stored on Lunivo. A 30-day cookie keeps access on this browser. Shared network and site limits apply.",
    "KI-Chat · Bis zu 10 Nachrichten täglich. Lunivo speichert die Chats. Ein Cookie hält den Zugang für 30 Tage. Netzwerk- und Tageslimits gelten.",
    "Чат с ИИ · До 10 сообщений в день. Чаты хранятся на сервере Lunivo. Cookie сохраняет доступ на 30 дней. Действуют общие лимиты сети и сайта.",
    "Чат із ШІ · До 10 повідомлень на добу. Lunivo зберігає чати. Cookie дає доступ на 30 днів. Діють спільні ліміти мережі й сайту.",
    "Chat con IA · Hasta 10 mensajes al día. Lunivo guarda los chats y una cookie permite el acceso durante 30 días. Hay límites por red y por sitio.",
  ),
  leaveGuest: line(
    "Signing out removes access to this guest history. Sign out?",
    "Nach dem Abmelden verlierst du den Zugriff auf diese Gast-Chats. Abmelden?",
    "После выхода вы потеряете доступ к этим гостевым чатам. Выйти?",
    "Після виходу ви втратите доступ до гостьових чатів. Вийти?",
    "Al salir perderás el acceso al historial de invitado. ¿Salir?",
  ),
  resetAt: line(
    "Resets at",
    "Zurückgesetzt um",
    "Обновление в",
    "Оновлення о",
    "Se renueva a las",
  ),
  signIn: line("Sign in", "Anmelden", "Войти", "Увійти", "Iniciar sesión"),
  register: line(
    "Create account",
    "Registrieren",
    "Регистрация",
    "Реєстрація",
    "Crear cuenta",
  ),
  logout: line("Sign out", "Abmelden", "Выйти", "Вийти", "Cerrar sesión"),
  password: line("Password", "Passwort", "Пароль", "Пароль", "Contraseña"),
  sendCode: line(
    "Send code",
    "Code senden",
    "Отправить код",
    "Надіслати код",
    "Enviar código",
  ),
  code: line(
    "Email code",
    "Code aus der E-Mail",
    "Код из письма",
    "Код із листа",
    "Código del correo",
  ),
  verify: line(
    "Verify code",
    "Code prüfen",
    "Проверить код",
    "Перевірити код",
    "Verificar código",
  ),
  account: line(
    "Lunivo account",
    "Lunivo-Konto",
    "Аккаунт Lunivo",
    "Акаунт Lunivo",
    "Cuenta de Lunivo",
  ),
  notice: line(
    "Use your Lunivo app account. AI chats sync with the app and use its message allowance.",
    "Deine KI-Chats werden mit der Lunivo-App synchronisiert und auf dein Nachrichtenlimit angerechnet.",
    "Вход через аккаунт приложения Lunivo. Чаты с ИИ синхронизируются с приложением и расходуют общий лимит сообщений.",
    "Використайте акаунт Lunivo. Чати із ШІ та ліміт повідомлень спільні із застосунком.",
    "Usa tu cuenta de Lunivo. Los chats con IA y el límite de mensajes se comparten con la aplicación.",
  ),
  intro: line(
    "Start a conversation",
    "Chat beginnen",
    "Начать диалог",
    "Почати розмову",
    "Iniciar conversación",
  ),
  privacy: line(
    "Privacy",
    "Datenschutz",
    "Конфиденциальность",
    "Конфіденційність",
    "Privacidad",
  ),
  close: line("Close", "Schließen", "Закрыть", "Закрити", "Cerrar"),
  ai: line(
    "AI chat · Synced with Lunivo",
    "KI-Chat · Mit Lunivo synchronisiert",
    "Чат с ИИ · Синхронизация с Lunivo",
    "Чат із ШІ · Синхронізовано з Lunivo",
    "Chat con IA · Sincronizado con Lunivo",
  ),
  failed: line(
    "Request failed. Please try again.",
    "Anfrage fehlgeschlagen. Bitte erneut versuchen.",
    "Не удалось выполнить запрос. Попробуйте ещё раз.",
    "Не вдалося виконати запит. Спробуйте ще раз.",
    "No se pudo completar la solicitud. Inténtalo de nuevo.",
  ),
  invalid: line(
    "Check your email, password or code.",
    "Bitte E-Mail, Passwort oder Code prüfen.",
    "Проверьте почту, пароль или код.",
    "Перевірте пошту, пароль або код.",
    "Comprueba el correo, la contraseña o el código.",
  ),
  expired: line(
    "Session expired. Sign in again.",
    "Sitzung abgelaufen. Bitte erneut anmelden.",
    "Сессия истекла. Войдите ещё раз.",
    "Сесія закінчилася. Увійдіть знову.",
    "Sesión caducada. Vuelve a iniciar sesión.",
  ),
  limit: line(
    "Limit reached. Try again later.",
    "Limit erreicht. Bitte später erneut versuchen.",
    "Достигнут лимит. Попробуйте позже.",
    "Ліміт вичерпано. Спробуйте пізніше.",
    "Límite alcanzado. Inténtalo más tarde.",
  ),
  more: line(
    "Load more",
    "Mehr laden",
    "Показать ещё",
    "Показати ще",
    "Ver más",
  ),
  older: line(
    "Earlier messages",
    "Ältere Nachrichten",
    "Ранние сообщения",
    "Попередні повідомлення",
    "Mensajes anteriores",
  ),
  paused: line(
    "Updates paused. Lunivo may finish the reply on the server.",
    "Anzeige pausiert. Lunivo kann die Antwort auf dem Server fertigstellen.",
    "Показ приостановлен. Сервер Lunivo может завершить ответ.",
    "Показ призупинено. Lunivo може завершити відповідь на сервері.",
    "Visualización en pausa. Lunivo puede terminar la respuesta en el servidor.",
  ),
  resume: line("Resume", "Fortsetzen", "Продолжить", "Продовжити", "Continuar"),
  subscribed: line(
    "Web chat requires an active Lunivo subscription.",
    "Für den Webchat ist ein aktives Lunivo-Abo erforderlich.",
    "Для веб-чата нужна действующая подписка Lunivo.",
    "Для вебчату потрібна активна підписка Lunivo.",
    "Necesitas una suscripción activa a Lunivo para chatear en la web.",
  ),
  image: line(
    "Image in the mobile app",
    "Bild in der App",
    "Изображение в приложении",
    "Зображення в застосунку",
    "Imagen en la aplicación",
  ),
  pause: line(
    "Pause updates",
    "Anzeige pausieren",
    "Приостановить показ",
    "Призупинити показ",
    "Pausar la visualización",
  ),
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
