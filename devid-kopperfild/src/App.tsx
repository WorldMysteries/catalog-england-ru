/**
 * Статическое многостраничное издание «Дэвида Копперфилда» собирается
 * генератором scripts/build-site.mjs в обычные .html-файлы (public/*.html).
 *
 * Этот компонент оставлен как техническая заглушка на случай, если проект
 * запустить через dev-сервер с точкой входа src/main.tsx: он показывает
 * структуру издания и ведёт на готовые страницы.
 */
const chapters = 23;
const letters = 23;

export default function App() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "3rem 1.5rem",
        fontFamily: '"Iowan Old Style", Georgia, serif',
        background: "#f7f3ea",
        color: "#241f1a",
      }}
    >
      <article style={{ maxWidth: "42rem", lineHeight: 1.7 }}>
        <p
          style={{
            fontFamily: "system-ui, sans-serif",
            fontSize: ".7rem",
            letterSpacing: ".22em",
            textTransform: "uppercase",
            color: "#8a2f1f",
          }}
        >
          Многостраничное издание для чтения
        </p>
        <h1 style={{ fontSize: "2.4rem", margin: "0 0 .4rem" }}>Дэвид Копперфилд</h1>
        <p style={{ margin: "0 0 1.4rem", fontStyle: "italic" }}>
          Чарльз Диккенс, 1849—1850
        </p>
        <p>
          Издание собрано из отдельных страниц: {chapters} главы первой части,
          {letters} писем второй, два предисловия и справочные разделы.
        </p>
        <ul style={{ paddingLeft: "1.1rem" }}>
          <li>
            <a href="/index.html">Обложка и начало чтения</a>
          </li>
          <li>
            <a href="/contents.html">Оглавление</a>
          </li>
          <li>
            <a href="/poslanie.html">Послание к читателю</a>
          </li>
          <li>
            <a href="/ch01.html">Глава первая</a>
          </li>
          <li>
            <a href="/heroes.html">Герои и места</a>
          </li>
          <li>
            <a href="/quotes.html">Цитаты</a>
          </li>
        </ul>
      </article>
    </main>
  );
}
