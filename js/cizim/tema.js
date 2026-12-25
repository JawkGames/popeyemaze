// Dünya temaları: labirent zemini, duvar renkleri ve duvar dokusu. Yeni dünya = yeni satır (config.js WORLDS.theme).
// pattern: planks (tahta) · rope (halat sarılı) · sand (kum) · coral (mercan) · stone (taş) · ice (buz) · rock (volkan taşı) · brick (tuğla)

export const THEMES = {
  harbor: { floor: '#1d3f5c', floor2: '#24506f', wall: '#b27a45', wall2: '#8a5a30', edge: '#3a2412', glow: '#ffd98a', pattern: 'planks', door: '#e8d4a6', leaf: '#3fbf4a', sky: ['#7fc6f0', '#d6f0ff'] },
  deck: { floor: '#3b2a1e', floor2: '#47331f', wall: '#c9a26a', wall2: '#9c7744', edge: '#2a1a0c', glow: '#fff0b8', pattern: 'rope', door: '#d9443a', leaf: '#4fd15a', sky: ['#f3a35c', '#ffe1a8'] },
  beach: { floor: '#2a83a8', floor2: '#2f92ba', wall: '#f0d79a', wall2: '#d9b66a', edge: '#6d4c1e', glow: '#ffffff', pattern: 'sand', door: '#ff8f6b', leaf: '#2fa83a', sky: ['#5fc0f5', '#e7f8ff'] },
  reef: { floor: '#0e2f5a', floor2: '#11386b', wall: '#ff8a7a', wall2: '#d9584f', edge: '#4a1220', glow: '#ffd0e0', pattern: 'coral', door: '#7ff0e6', leaf: '#5ee06a', sky: ['#0d4a85', '#2c8fd0'] },
  night: { floor: '#0f1630', floor2: '#141c3c', wall: '#56607e', wall2: '#3c4560', edge: '#0a0c18', glow: '#ffe38a', pattern: 'stone', door: '#ffcf4a', leaf: '#46c552', sky: ['#0a0f2a', '#2a2d5a'] },
  ice: { floor: '#163a5e', floor2: '#1b4570', wall: '#d8f2ff', wall2: '#9fd3f0', edge: '#20506e', glow: '#ffffff', pattern: 'ice', door: '#ff7a9a', leaf: '#35b94a', sky: ['#a9dcff', '#f2fbff'] },
  volcano: { floor: '#2a1210', floor2: '#341714', wall: '#5a4a48', wall2: '#3c302f', edge: '#140a08', glow: '#ff9a3a', pattern: 'rock', door: '#ff6a2a', leaf: '#5ad04e', sky: ['#4a1208', '#c2461a'] },
  fort: { floor: '#24221f', floor2: '#2c2925', wall: '#9a8f7c', wall2: '#766c5a', edge: '#1a1612', glow: '#ffe1a0', pattern: 'brick', door: '#c9372c', leaf: '#47c04f', sky: ['#4c5a78', '#a9b4c9'] },
};
