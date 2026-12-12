import home from "./home.html?raw";

export default function App() {
  const root = document.getElementById("root");
  if (root) root.innerHTML = home;
  window.dispatchEvent(new Event("reader:rendered"));
}