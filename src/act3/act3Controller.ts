export type MemoryId = "first" | "hard" | "home";

export type Act3ControllerState = {
  hasDownloaded: boolean;
  musicPlaying: boolean;
  activeTrackIndex: number;
  activeMemory: MemoryId | null;
};

export type Act3Controller = {
  state: Act3ControllerState;
  downloadWallpaper: () => void;
  togglePlay: () => void;
  nextTrack: () => void;
  openMemory: (id: MemoryId) => void;
  closeMemory: () => void;
};

export function createAct3Controller(): Act3Controller {
  return {
    state: {
      hasDownloaded: false,
      musicPlaying: false,
      activeTrackIndex: 0,
      activeMemory: null,
    },
    downloadWallpaper() {
      this.state.hasDownloaded = true;
    },
    togglePlay() {
      this.state.musicPlaying = !this.state.musicPlaying;
    },
    nextTrack() {
      this.state.activeTrackIndex = (this.state.activeTrackIndex + 1) % 3;
    },
    openMemory(id) {
      this.state.activeMemory = id;
    },
    closeMemory() {
      this.state.activeMemory = null;
    },
  };
}
