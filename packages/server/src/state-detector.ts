import { AgentState, Zone } from "@agentsbiro/shared";

const TOOL_CALL_PATTERN = /<invoke name="(\w+)">/;
const INPUT_PROMPT_PATTERN = /\[Y\/n\]|\[y\/N\]|Press Enter|Enter .*:/i;
const IDLE_TIMEOUT_MS = 30_000;

interface ToolStateMapping {
  state: AgentState;
  zone: Zone;
}

const TOOL_MAP: Record<string, ToolStateMapping> = {
  Edit: { state: AgentState.Working, zone: Zone.WorkArea },
  Bash: { state: AgentState.RunningCommand, zone: Zone.WorkArea },
  Read: { state: AgentState.Reading, zone: Zone.Library },
  Grep: { state: AgentState.Searching, zone: Zone.Library },
  Glob: { state: AgentState.Searching, zone: Zone.Library },
  WebSearch: { state: AgentState.Browsing, zone: Zone.BrowserStation },
  WebFetch: { state: AgentState.Browsing, zone: Zone.BrowserStation },
  Write: { state: AgentState.Filing, zone: Zone.FilingCabinet },
  Agent: { state: AgentState.Communicating, zone: Zone.ConferenceRoom },
};

export class StateDetector {
  private _state: AgentState = AgentState.Idle;
  private _zone: Zone = Zone.Entrance;
  private _lastActivityAt: number = Date.now();

  get state(): AgentState {
    return this._state;
  }

  get zone(): Zone {
    return this._zone;
  }

  feed(chunk: string): void {
    this._lastActivityAt = Date.now();

    const toolMatch = chunk.match(TOOL_CALL_PATTERN);
    if (toolMatch) {
      const toolName = toolMatch[1];
      const mapping = TOOL_MAP[toolName];
      if (mapping) {
        this._state = mapping.state;
        this._zone = mapping.zone;
        return;
      }
    }

    if (INPUT_PROMPT_PATTERN.test(chunk)) {
      this._state = AgentState.WaitingForInput;
      this._zone = Zone.BreakArea;
      return;
    }

    if (chunk.trim().length > 0) {
      this._state = AgentState.Thinking;
      this._zone = Zone.Whiteboard;
    }
  }

  checkIdle(now: number = Date.now()): void {
    if (now - this._lastActivityAt > IDLE_TIMEOUT_MS) {
      this._state = AgentState.Idle;
      this._zone = Zone.BreakArea;
    }
  }

  reset(): void {
    this._state = AgentState.Connecting;
    this._zone = Zone.Entrance;
    this._lastActivityAt = Date.now();
  }
}
