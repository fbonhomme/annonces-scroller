import { useState, useEffect } from 'react'

export interface OrientationState {
  orientation: 'portrait' | 'landscape'
  width: number
  height: number
}

export function useOrientation(): OrientationState {
  const [orientation, setOrientation] = useState<OrientationState>({
    orientation:
      window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    const handleResize = () => {
      setOrientation({
        orientation:
          window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  return orientation
}
