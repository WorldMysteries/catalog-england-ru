import { useEffect } from "react";
import homeMarkup from "./home.html?raw";
import { initBook } from "../public/reader.js";

export default function App() {
  useEffect(() => initBook(), []);
  return <div dangerouslySetInnerHTML={{ __html: homeMarkup }} />;
}
