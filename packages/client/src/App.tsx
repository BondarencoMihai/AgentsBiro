import { TabBar } from "./components/TabBar.js";
import { OfficeCanvas } from "./components/OfficeCanvas.js";
import { SidePanel } from "./components/SidePanel.js";
import { WindowManager } from "./components/WindowManager.js";
import { MinimizedBar } from "./components/MinimizedBar.js";
import { useWebSocket } from "./hooks/useWebSocket.js";

export function App() {
  const wsUrl = `ws://${window.location.host}/ws`;
  const { send } = useWebSocket(wsUrl);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <TabBar />
      <div style={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>
        <OfficeCanvas />
        <SidePanel send={send} />
        <WindowManager send={send} />
      </div>
      <MinimizedBar />
    </div>
  );
}
