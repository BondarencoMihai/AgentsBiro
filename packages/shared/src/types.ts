export enum AgentState {
  Working = "working",
  RunningCommand = "running_command",
  Thinking = "thinking",
  Reading = "reading",
  Searching = "searching",
  Browsing = "browsing",
  Filing = "filing",
  Communicating = "communicating",
  WaitingForInput = "waiting_for_input",
  Idle = "idle",
  Walking = "walking",
  Connecting = "connecting",
  Disconnecting = "disconnecting",
}

export enum Zone {
  WorkArea = "work_area",
  Library = "library",
  Whiteboard = "whiteboard",
  BreakArea = "break_area",
  ConferenceRoom = "conference_room",
  BrowserStation = "browser_station",
  FilingCabinet = "filing_cabinet",
  Entrance = "entrance",
  Corridor = "corridor",
}

export interface AgentInfo {
  id: string;
  name: string;
  color: string;
  state: AgentState;
  zone: Zone;
  action: string;
  tokens: number;
  startedAt: number;
}

export interface ProjectInfo {
  path: string;
  name: string;
  agents: AgentInfo[];
}

export interface GridPos {
  col: number;
  row: number;
}

export interface ScreenPos {
  x: number;
  y: number;
}
