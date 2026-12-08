import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const SUNRISE_CHIME_ASSET = require('../../assets/sounds/sunrise-chime.wav');

let activePlayer = null;

export async function startTestAlarmSound() {
  await stopTestAlarmSound();

  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'doNotMix',
    });

    const player = createAudioPlayer(SUNRISE_CHIME_ASSET);
    player.loop = true;
    player.volume = 0.85;
    player.play();
    activePlayer = player;
    return true;
  } catch {
    activePlayer = null;
    return false;
  }
}

export async function stopTestAlarmSound() {
  if (!activePlayer) return;
  const player = activePlayer;
  activePlayer = null;

  try {
    player.pause();
  } catch {
    // Ignore pause errors if already released
  }

  try {
    player.remove();
  } catch {
    // Ignore release errors
  }
}

