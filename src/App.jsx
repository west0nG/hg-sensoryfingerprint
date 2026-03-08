import { useState, useEffect, useRef, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'

import { useSensorCapture } from './hooks/useSensorCapture.js'
import { useAmbientLight } from './hooks/useAmbientLight.js'
import { useCheckInTimer } from './hooks/useCheckInTimer.js'
import { useAttributionEngine } from './hooks/useAttributionEngine.js'

import OnboardingCard from './components/OnboardingCard.jsx'
import LiveMonitor from './components/LiveMonitor.jsx'
import CheckInStrip from './components/CheckInStrip.jsx'
import SessionControls from './components/SessionControls.jsx'
import AttributionReport from './components/AttributionReport.jsx'
import EndSessionModal from './components/EndSessionModal.jsx'
import SessionSummary from './components/SessionSummary.jsx'

import {
  getSession,
  setSession,
  getCheckIns,
  appendCheckIn,
  getTracked,
  setTracked,
  archiveSession,
  clearSession,
} from './services/storage.js'

export default function App() {
  const [view, setView] = useState('onboarding') // 'onboarding' | 'monitoring' | 'summary'
  const [sessionMeta, setSessionMeta] = useState(null) // { sessionId, startTime, status }
  const [checkIns, setCheckIns] = useState([])
  const [showEndModal, setShowEndModal] = useState(false)
  const [permissionError, setPermissionError] = useState(null)
  const [lastCheckedIn, setLastCheckedIn] = useState(null) // 'focused'|'distracted'|'struggling'|null

  const frameBufferRef = useRef([])

  const { lux, lightDelta, available: lightAvailable } = useAmbientLight()

  // Provide light data to sensor via onLightUpdate callback
  const luxRef = useRef(null)
  const lightDeltaRef = useRef(null)
  useEffect(() => { luxRef.current = lux }, [lux])
  useEffect(() => { lightDeltaRef.current = lightDelta }, [lightDelta])

  const onLightUpdate = useCallback(() => ({
    lux: luxRef.current,
    lightDelta: lightDeltaRef.current,
  }), [])

  const { start: startSensor, stop: stopSensor, latestFrame } = useSensorCapture({ onLightUpdate })

  const { isPulsing, resetPulse } = useCheckInTimer({
    intervalMs: 20 * 60 * 1000,
    isActive: sessionMeta?.status === 'active',
  })

  const { compute, profile } = useAttributionEngine()

  // Merge light data into latestFrame
  const mergedFrame = latestFrame ? {
    ...latestFrame,
    lightLux: lightAvailable ? lux : null,
    lightDelta: lightAvailable ? lightDelta : null,
  } : null

  // On mount: restore session state from localStorage
  useEffect(() => {
    const saved = getSession()
    if (saved) {
      if (saved.status === 'ended') {
        setSessionMeta(saved)
        const savedCheckIns = getCheckIns()
        setCheckIns(savedCheckIns)
        setView('summary')
      } else if (saved.status === 'active') {
        setSessionMeta({ ...saved, status: 'paused' })
        const savedCheckIns = getCheckIns()
        setCheckIns(savedCheckIns)
        setView('monitoring')
      }
    }
  }, [])

  // Push new frames into frameBufferRef when latestFrame updates
  useEffect(() => {
    if (latestFrame) {
      frameBufferRef.current = [...frameBufferRef.current, latestFrame].slice(-7200)
    }
  }, [latestFrame])

  const handleStart = useCallback(async () => {
    setPermissionError(null)
    const result = await startSensor()
    if (result && result.success === false) {
      setPermissionError(result.error || 'Microphone access denied.')
      return
    }
    const sessionId = uuidv4()
    const meta = { sessionId, startTime: Date.now(), status: 'active' }
    setSessionMeta(meta)
    setSession(meta)
    setCheckIns([])
    frameBufferRef.current = []
    setView('monitoring')
  }, [startSensor])

  const handleCheckIn = useCallback((focusState) => {
    resetPulse()
    const frame = mergedFrame || {
      timestamp: Date.now(),
      voiceBandEnergy: 0,
      broadbandLevel: 0,
      highFreqContent: 0,
      lightLux: null,
      lightDelta: null,
    }
    const checkIn = {
      timestamp: Date.now(),
      focusState,
      sensorSnapshot: frame,
    }
    appendCheckIn(checkIn)
    const updatedCheckIns = [...checkIns, checkIn]
    setCheckIns(updatedCheckIns)
    setLastCheckedIn(focusState)
    setTimeout(() => setLastCheckedIn(null), 600)
    if (sessionMeta?.sessionId) {
      compute(updatedCheckIns, frameBufferRef.current, sessionMeta.sessionId)
    }
  }, [mergedFrame, checkIns, sessionMeta, compute, resetPulse])

  const handlePause = useCallback(() => {
    stopSensor()
    const updated = { ...sessionMeta, status: 'paused' }
    setSessionMeta(updated)
    setSession(updated)
  }, [sessionMeta, stopSensor])

  const handleResume = useCallback(async () => {
    const result = await startSensor()
    if (result && result.success === false) return
    const updated = { ...sessionMeta, status: 'active' }
    setSessionMeta(updated)
    setSession(updated)
  }, [sessionMeta, startSensor])

  const handleEndSession = useCallback(() => {
    setShowEndModal(true)
  }, [])

  const handleConfirmEnd = useCallback(() => {
    setShowEndModal(false)
    stopSensor()
    if (sessionMeta?.sessionId) {
      compute(checkIns, frameBufferRef.current, sessionMeta.sessionId)
    }
    const ended = { ...sessionMeta, status: 'ended', endTime: Date.now() }
    setSessionMeta(ended)
    setSession(ended)
    archiveSession(ended)
    setView('summary')
  }, [sessionMeta, checkIns, compute, stopSensor])

  const handleNewSession = useCallback(async () => {
    clearSession()
    frameBufferRef.current = []
    setCheckIns([])
    const result = await startSensor()
    if (result && result.success === false) {
      setView('onboarding')
      setPermissionError(result.error || 'Microphone access denied.')
      return
    }
    const sessionId = uuidv4()
    const meta = { sessionId, startTime: Date.now(), status: 'active' }
    setSessionMeta(meta)
    setSession(meta)
    setView('monitoring')
  }, [startSensor])

  const handleToggleTracked = useCallback((label) => {
    const current = getTracked()
    const next = !current[label]
    setTracked(label, next)
    if (sessionMeta?.sessionId) {
      compute(checkIns, frameBufferRef.current, sessionMeta.sessionId)
    }
  }, [sessionMeta, checkIns, compute])

  if (view === 'onboarding') {
    return <OnboardingCard onStart={handleStart} permissionError={permissionError} />
  }

  if (view === 'summary') {
    return (
      <SessionSummary
        profile={profile}
        sessionMeta={sessionMeta}
        checkInCount={checkIns.length}
        onNewSession={handleNewSession}
        onToggleTracked={handleToggleTracked}
      />
    )
  }

  // monitoring view
  return (
    <div className="min-h-screen bg-gray-950 pb-24 animate-fade-in">
      {sessionMeta && (
        <SessionControls
          startTime={sessionMeta.startTime}
          status={sessionMeta.status}
          onPause={handlePause}
          onResume={handleResume}
          onEndSession={handleEndSession}
        />
      )}
      <main className="max-w-2xl mx-auto px-6 py-6 space-y-6">
        <LiveMonitor frame={mergedFrame} lightAvailable={lightAvailable} />
        <AttributionReport profile={profile} onToggleTracked={handleToggleTracked} />
      </main>
      <CheckInStrip
        onCheckIn={handleCheckIn}
        isPulsing={isPulsing}
        lastCheckedIn={lastCheckedIn}
      />
      {showEndModal && (
        <EndSessionModal onConfirm={handleConfirmEnd} onCancel={() => setShowEndModal(false)} />
      )}
    </div>
  )
}
