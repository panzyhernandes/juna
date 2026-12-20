import { useEffect, useRef, useState } from 'react'

function fullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement
}

function exitNativeFullscreen() {
  const exit = document.exitFullscreen || document.webkitExitFullscreen
  try {
    Promise.resolve(exit?.call(document)).catch(() => {})
  } catch {
    // The browser may already have left fullscreen.
  }
}

export function useGameFullscreen(stageRef) {
  const [expanded, setExpanded] = useState(false)
  const wanted = useRef(false)

  useEffect(() => {
    const stage = stageRef.current
    const orientation = window.screen.orientation
    let native = false
    let orientationLocked = false

    function unlockOrientation() {
      if (!orientationLocked) return
      orientationLocked = false
      orientation?.unlock?.()
    }

    function onFullscreenChange() {
      if (fullscreenElement() === stage) {
        if (!wanted.current) {
          exitNativeFullscreen()
          return
        }
        if (native) return
        native = true
        if (orientation?.lock && window.matchMedia('(any-pointer: coarse)').matches) {
          orientation.lock('landscape').then(() => {
            orientationLocked = true
            if (fullscreenElement() !== stage) unlockOrientation()
          }).catch(() => {}) // Rotation still works manually when locking is unavailable.
        }
      } else if (native) {
        native = false
        unlockOrientation()
        wanted.current = false
        setExpanded(false)
      }
    }

    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('webkitfullscreenchange', onFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange)
      unlockOrientation()
      if (fullscreenElement() === stage) exitNativeFullscreen()
    }
  }, [stageRef])

  function close() {
    wanted.current = false
    setExpanded(false)
    if (fullscreenElement() === stageRef.current) exitNativeFullscreen()
  }

  useEffect(() => {
    if (!expanded) return
    document.body.classList.add('jogo-fullscreen-open')
    function onEscape(event) {
      if (event.key === 'Escape' && fullscreenElement() !== stageRef.current) close()
    }
    window.addEventListener('keydown', onEscape)
    return () => {
      document.body.classList.remove('jogo-fullscreen-open')
      window.removeEventListener('keydown', onEscape)
    }
  }, [expanded, stageRef])

  function toggle() {
    if (wanted.current) {
      close()
      return
    }

    const stage = stageRef.current
    if (!stage) return
    wanted.current = true
    setExpanded(true)
    // Keep the viewport-filling layout when native fullscreen is denied or missing.
    const request = stage.requestFullscreen || stage.webkitRequestFullscreen
    try {
      Promise.resolve(request?.call(stage)).then(() => {
        if (!stage.isConnected && fullscreenElement() === stage) exitNativeFullscreen()
      }).catch(() => {})
    } catch {
      // Some mobile browsers expose an unusable fullscreen method.
    }
  }

  return [expanded, toggle]
}
