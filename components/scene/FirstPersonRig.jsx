'use client';

// Backward-compatible wrapper delegating to PlayerController
import PlayerController from '@/components/scene/PlayerController';

export default function FirstPersonRig(props) {
  return <PlayerController {...props} />;
}
