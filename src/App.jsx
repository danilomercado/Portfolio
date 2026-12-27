import { Suspense } from "react";
import Escritorio from "./components/escritorio/Escritorio";

export default function App() {
  return (
    <Suspense fallback={null}>
      <Escritorio />
    </Suspense>
  );
}
