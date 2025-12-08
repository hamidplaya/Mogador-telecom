//useRenderCount.js
import { useRef } from "react";

export default function useRenderCount(componentName = "Component") {
  const renderCount = useRef(0);
  renderCount.current += 1;
  console.log(`🔁 ${componentName} rendered ${renderCount.current} times`);
}
