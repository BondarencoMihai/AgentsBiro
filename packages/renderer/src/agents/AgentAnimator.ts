import { AgentState } from "@agentsbiro/shared";

export type AnimationName = "typing" | "walking" | "thinking" | "reading" | "talking" | "idle";

export class AgentAnimator {
  static getAnimationName(state: AgentState): AnimationName {
    switch (state) {
      case AgentState.Working:
      case AgentState.RunningCommand:
      case AgentState.Browsing:
      case AgentState.Filing:
        return "typing";
      case AgentState.Walking:
      case AgentState.Connecting:
      case AgentState.Disconnecting:
        return "walking";
      case AgentState.Thinking:
        return "thinking";
      case AgentState.Reading:
      case AgentState.Searching:
        return "reading";
      case AgentState.Communicating:
        return "talking";
      case AgentState.Idle:
      case AgentState.WaitingForInput:
      default:
        return "idle";
    }
  }
}
