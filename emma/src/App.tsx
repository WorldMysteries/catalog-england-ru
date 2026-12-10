export default function App() {
  const reader = document.createElement("script");
  reader.src = new URL("./assets/edition.js", document.baseURI).href;
  document.head.append(reader);
}
