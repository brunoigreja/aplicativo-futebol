import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SEAT_ID, SEATS } from './data/seats';
import {
  createInitialMatchState,
  createMatchEvent,
  pickRandomAutoEventType,
} from './data/initialMatch';
import StadiumScene from './components/StadiumScene';
import SeatSelector from './components/SeatSelector';
import LiveHud from './components/LiveHud';
import MatchSimulator from './components/MatchSimulator';

const MAX_MATCH_SECONDS = 94 * 60;

export default function App() {
  const [selectedSeat, setSelectedSeat] = useState(
    () => SEATS.find((seat) => seat.id === DEFAULT_SEAT_ID) || SEATS[0]
  );
  const [matchState, setMatchState] = useState(() => createInitialMatchState());
  const [resetLookSignal, setResetLookSignal] = useState(0);
  const [debugMode, setDebugMode] = useState(false);
  const [cameraDebug, setCameraDebug] = useState(null);

  const alertTimeoutRef = useRef(null);
  const nextAutoEventSecRef = useRef(180);

  const applyEventToState = useCallback((prevState, eventType) => {
    const generated = createMatchEvent(eventType, prevState);
    if (!generated) return prevState;

    const { event, scoreDelta, statsDelta } = generated;
    const nextPossession = Math.min(
      78,
      Math.max(22, prevState.stats.possessionHome + (statsDelta.possessionHomeShift || 0))
    );

    return {
      ...prevState,
      score: {
        home: prevState.score.home + (scoreDelta.home || 0),
        away: prevState.score.away + (scoreDelta.away || 0),
      },
      stats: {
        ...prevState.stats,
        possessionHome: nextPossession,
        shotsHome: prevState.stats.shotsHome + (statsDelta.shotsHome || 0),
        shotsAway: prevState.stats.shotsAway + (statsDelta.shotsAway || 0),
        cornersHome: prevState.stats.cornersHome + (statsDelta.cornersHome || 0),
        cornersAway: prevState.stats.cornersAway + (statsDelta.cornersAway || 0),
        yellowCardsHome: prevState.stats.yellowCardsHome + (statsDelta.yellowCardsHome || 0),
        yellowCardsAway: prevState.stats.yellowCardsAway + (statsDelta.yellowCardsAway || 0),
      },
      events: [event, ...prevState.events].slice(0, 20),
      activeAlert: event,
    };
  }, []);

  const scheduleAlertClear = useCallback(() => {
    if (alertTimeoutRef.current) {
      clearTimeout(alertTimeoutRef.current);
    }
    alertTimeoutRef.current = setTimeout(() => {
      setMatchState((prev) => ({ ...prev, activeAlert: null }));
    }, 4500);
  }, []);

  const handleTriggerEvent = useCallback(
    (eventType) => {
      setMatchState((prev) => applyEventToState(prev, eventType));
      scheduleAlertClear();
    },
    [applyEventToState, scheduleAlertClear]
  );

  // Loop de simulação do relógio e eventos automáticos
  useEffect(() => {
    if (!matchState.isRunning) return undefined;

    const interval = setInterval(() => {
      let autoEventTriggered = false;

      setMatchState((prev) => {
        if (!prev.isRunning) return prev;
        const nextElapsed = Math.min(MAX_MATCH_SECONDS, prev.elapsedSeconds + 0.2 * prev.speed);
        const reachedEnd = nextElapsed >= MAX_MATCH_SECONDS;

        let nextState = {
          ...prev,
          elapsedSeconds: nextElapsed,
          isRunning: reachedEnd ? false : prev.isRunning,
        };

        if (prev.autoEvents && !reachedEnd && nextElapsed >= nextAutoEventSecRef.current) {
          const autoType = pickRandomAutoEventType(nextElapsed);
          nextState = applyEventToState(nextState, autoType);
          nextAutoEventSecRef.current = nextElapsed + 180 + Math.random() * 240;
          autoEventTriggered = true;
        }

        return nextState;
      });

      if (autoEventTriggered) {
        scheduleAlertClear();
      }
    }, 200);

    return () => clearInterval(interval);
  }, [matchState.isRunning, applyEventToState, scheduleAlertClear]);

  useEffect(() => {
    return () => {
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }
    };
  }, []);

  const handleToggleRun = () => {
    setMatchState((prev) => {
      if (prev.elapsedSeconds >= MAX_MATCH_SECONDS) {
        nextAutoEventSecRef.current = 180;
        return { ...createInitialMatchState(), isRunning: true, speed: prev.speed, autoEvents: prev.autoEvents };
      }
      return { ...prev, isRunning: !prev.isRunning };
    });
  };

  const handleResetMatch = () => {
    if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    nextAutoEventSecRef.current = 180;
    setMatchState(createInitialMatchState());
  };

  const handleChangeSpeed = (speed) => {
    setMatchState((prev) => ({ ...prev, speed }));
  };

  const handleToggleAutoEvents = () => {
    setMatchState((prev) => ({ ...prev, autoEvents: !prev.autoEvents }));
  };

  const handleResetLook = () => {
    setResetLookSignal((c) => c + 1);
  };

  const handleToggleDebug = () => {
    setDebugMode((prev) => !prev);
  };

  return (
    <main className="app-shell">
      <StadiumScene
        selectedSeat={selectedSeat}
        matchState={matchState}
        resetLookSignal={resetLookSignal}
        debugMode={debugMode}
        onCameraDebugUpdate={setCameraDebug}
      />

      <LiveHud
        matchState={matchState}
        selectedSeat={selectedSeat}
        debugMode={debugMode}
        cameraDebug={cameraDebug}
      />

      <MatchSimulator
        matchState={matchState}
        onToggleRun={handleToggleRun}
        onResetMatch={handleResetMatch}
        onChangeSpeed={handleChangeSpeed}
        onToggleAutoEvents={handleToggleAutoEvents}
        onTriggerEvent={handleTriggerEvent}
      />

      <SeatSelector
        selectedSeat={selectedSeat}
        onSelectSeat={setSelectedSeat}
        onResetLook={handleResetLook}
        debugMode={debugMode}
        onToggleDebug={handleToggleDebug}
      />
    </main>
  );
}
