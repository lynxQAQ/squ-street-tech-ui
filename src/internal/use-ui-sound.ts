import type { MaybeRefOrGetter } from 'vue'
import { onBeforeUnmount, toValue, watch } from 'vue'

interface UseUiSoundEffectResult {
  play: () => void
}

interface SharedUiSoundEffectPlayer {
  audio: HTMLAudioElement
  consumer_count: number
  release_after_playback: (() => void) | null
}

const shared_player_by_source = new Map<string, SharedUiSoundEffectPlayer>()

function create_shared_player(source: string): SharedUiSoundEffectPlayer | null {
  if (typeof Audio === 'undefined') {
    return null
  }

  const audio = new Audio(source)
  // Why: creating the shared player during component setup lets the browser fetch and decode the
  // short cue before the first click instead of delaying playback until the click handler finishes.
  audio.preload = 'auto'
  return {
    audio,
    consumer_count: 0,
    release_after_playback: null,
  }
}

function acquire_shared_player(source: string): SharedUiSoundEffectPlayer | null {
  const existing_player = shared_player_by_source.get(source)
  const player = existing_player ?? create_shared_player(source)
  if (!player) {
    return null
  }

  if (!existing_player) {
    shared_player_by_source.set(source, player)
  }
  player.consumer_count += 1
  return player
}

function dispose_shared_player(source: string, player: SharedUiSoundEffectPlayer): void {
  if (shared_player_by_source.get(source) !== player) {
    return
  }

  if (player.release_after_playback) {
    player.audio.removeEventListener?.('ended', player.release_after_playback)
    player.audio.removeEventListener?.('error', player.release_after_playback)
    player.release_after_playback = null
  }
  if (player.audio.paused === false) {
    player.audio.pause()
  }
  player.audio.removeAttribute?.('src')
  shared_player_by_source.delete(source)
}

function release_player_after_playback(source: string, player: SharedUiSoundEffectPlayer): boolean {
  if (
    player.release_after_playback
    || player.audio.paused !== false
    || player.audio.ended
    || typeof player.audio.addEventListener !== 'function'
  ) {
    return false
  }

  const handle_playback_finish = () => {
    player.audio.removeEventListener?.('ended', handle_playback_finish)
    player.audio.removeEventListener?.('error', handle_playback_finish)
    player.release_after_playback = null
    if (player.consumer_count === 0) {
      dispose_shared_player(source, player)
    }
  }
  player.release_after_playback = handle_playback_finish
  player.audio.addEventListener('ended', handle_playback_finish)
  player.audio.addEventListener('error', handle_playback_finish)
  return true
}

function release_shared_player(source: string, player: SharedUiSoundEffectPlayer): void {
  const current_player = shared_player_by_source.get(source)
  if (current_player !== player) {
    return
  }

  player.consumer_count = Math.max(0, player.consumer_count - 1)
  if (player.consumer_count > 0) {
    return
  }

  // Why: navigation is often emitted by the same click. Let an active cue finish even if that
  // click immediately unmounts the last button that currently consumes the shared player.
  if (!release_player_after_playback(source, player)) {
    dispose_shared_player(source, player)
  }
}

/**
 * 为单个交互组件提供可复用的短音效播放器。
 *
 * Why: UI 音效失败不应阻断点击或消息渲染；同音源共享预加载播放器，并在最后一个消费者
 * 卸载时释放，避免每个按钮各自持有一份音频资源。
 */
export function use_ui_sound_effect(
  source: string,
  enabled: MaybeRefOrGetter<boolean> = true,
): UseUiSoundEffectResult {
  if (!source)
    return { play() {} }

  let shared_player: SharedUiSoundEffectPlayer | null = null

  // Disabled consumers neither preload audio nor retain a shared player.
  watch(() => toValue(enabled), (is_enabled) => {
    if (is_enabled) {
      shared_player ??= acquire_shared_player(source)
    }
    else if (shared_player) {
      release_shared_player(source, shared_player)
      shared_player = null
    }
  }, { immediate: true, flush: 'sync' })

  function ensure_shared_player(): SharedUiSoundEffectPlayer | null {
    if (shared_player) {
      return shared_player
    }
    shared_player = acquire_shared_player(source)
    return shared_player
  }

  function play(): void {
    if (!toValue(enabled)) {
      return
    }

    const player = ensure_shared_player()
    if (!player) {
      return
    }

    try {
      // Why: repeated UI interactions should restart the cue instead of waiting for the prior play.
      player.audio.currentTime = 0
      const playback = player.audio.play()
      void playback?.catch(() => {
        // Autoplay policy and temporary decoding failures must not affect the triggering action.
        if (player.consumer_count === 0) {
          dispose_shared_player(source, player)
        }
      })
    }
    catch {
      // Some browsers can reject currentTime/play synchronously while media is not ready.
    }
  }

  onBeforeUnmount(() => {
    if (!shared_player) {
      return
    }

    release_shared_player(source, shared_player)
    shared_player = null
  })

  return {
    play,
  }
}
