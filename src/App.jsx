import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SEAT_ID,
  getSeatsForStadium,
  getSectorsForStadium,
} from './data/seats';
import { STADIUMS } from './data/stadiums';
import {
  createInitialMatchState,
  createMatchEvent,
  pickRandomAutoEventType,
} from './data/initialMatch';
import BrazilStadiumMap from './components/BrazilStadiumMap';
import StadiumScene from './components/StadiumScene';
import SeatSelector from './components/SeatSelector';
import LiveHud from './components/LiveHud';
import MatchSimulator from './components/MatchSimulator';

const MAX_MATCH_SECONDS = 94 * 60;

export default function App() {
  const [activeStadium, setActiveStadium] = useState(null);

  const stadiumSectors = useMemo(
    () => getSectorsForStadium(activeStadium || STADIUMS[0]),
    [activeStadium]
  );

  const stadiumSeats = useMemo(
    () => getSeatsForStadium(activeStadium || STADIUMS[0]),
    [activeStadium]
  );

  const [selectedSeat, setSelectedSeat] = useState(
    () => stadiumSeats.find((seat) => seat.id === DEFAULT_SEAT_ID) || stadiumSeats[0]
  );
  const [matchState, setMatchState] = useState(() => createInitialMatchState(STADIUMS[0]));
  const [resetLookSignal, setResetLookSignal] = useState(0);
  const [debugMode, setDebugMode] = useState(false);
  const [cameraDebug, setCameraDebug] = useState(null);
  const [timeOfDay, setTimeOfDay] = useState('day');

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

  // Entrada em um estádio a partir do mapa do Brasil
  const handleEnterStadium = useCallback((stadium) => {
    if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    const nextSeats = getSeatsForStadium(stadium);
    const defaultSeat = nextSeats.find((s) => s.id === DEFAULT_SEAT_ID) || nextSeats[0];

    setActiveStadium(stadium);
    setSelectedSeat(defaultSeat);
    setMatchState(createInitialMatchState(stadium));
    nextAutoEventSecRef.current = (stadium.match.initialClockSeconds ?? 0) + 180;
    setResetLookSignal((c) => c + 1);
  }, []);

  const handleBackToMap = useCallback(() => {
    if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    setMatchState((prev) => ({ ...prev, isRunning: false, activeAlert: null }));
    setActiveStadium(null);
  }, []);

  // Loop de simulação do relógio e eventos automáticos quando dentro de um estádio
  useEffect(() => {
    if (!activeStadium || !matchState.isRunning) return undefined;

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
  }, [activeStadium, matchState.isRunning, applyEventToState, scheduleAlertClear]);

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
        return {
          ...createInitialMatchState(activeStadium || STADIUMS[0]),
          elapsedSeconds: 0,
          score: { home: 0, away: 0 },
          isRunning: true,
          speed: prev.speed,
          autoEvents: prev.autoEvents,
        };
      }
      return { ...prev, isRunning: !prev.isRunning };
    });
  };

  const handleResetMatch = () => {
    if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    const stadium = activeStadium || STADIUMS[0];
    nextAutoEventSecRef.current = (stadium.match.initialClockSeconds ?? 0) + 180;
    setMatchState(createInitialMatchState(stadium));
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

  const handleToggleTimeOfDay = () => {
    setTimeOfDay((prev) => (prev === 'day' ? 'night' : 'day'));
  };

  if (!activeStadium) {
    return <BrazilStadiumMap onSelectStadium={handleEnterStadium} />;
  }

  return (
    <main className="app-shell">
      <StadiumScene
        stadium={activeStadium}
        selectedSeat={selectedSeat}
        matchState={matchState}
        resetLookSignal={resetLookSignal}
        debugMode={debugMode}
        onCameraDebugUpdate={setCameraDebug}
        timeOfDay={timeOfDay}
      />

      <LiveHud
        stadium={activeStadium}
        matchState={matchState}
        selectedSeat={selectedSeat}
        debugMode={debugMode}
        cameraDebug={cameraDebug}
        onBackToMap={handleBackToMap}
        timeOfDay={timeOfDay}
        onToggleTimeOfDay={handleToggleTimeOfDay}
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
        stadium={activeStadium}
        sectors={stadiumSectors}
        seats={stadiumSeats}
        selectedSeat={selectedSeat}
        onSelectSeat={setSelectedSeat}
        onResetLook={handleResetLook}
        debugMode={debugMode}
        onToggleDebug={handleToggleDebug}
      />
    </main>
  );
}
