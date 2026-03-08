import { useState, useEffect, useRef } from 'react';

/**
 * Optional ambient light sensor integration.
 *
 * @returns {{ lux: number|null, lightDelta: number|null, available: boolean }}
 */
export function useAmbientLight() {
  const [lux, setLux] = useState(null);
  const [lightDelta, setLightDelta] = useState(null);
  const [available, setAvailable] = useState(true);

  const prevLuxRef = useRef(null);

  useEffect(() => {
    let sensor = null;
    let deviceLightHandler = null;
    let cleanup = null;

    function handleReading(newLux) {
      const prev = prevLuxRef.current;
      const delta = prev != null ? newLux - prev : 0;
      prevLuxRef.current = newLux;
      setLux(newLux);
      setLightDelta(delta);
    }

    try {
      // Try AmbientLightSensor API
      sensor = new window.AmbientLightSensor();
      sensor.addEventListener('reading', () => {
        handleReading(sensor.illuminance);
      });
      sensor.addEventListener('error', () => {
        setAvailable(false);
      });
      sensor.start();

      cleanup = () => {
        sensor.stop();
      };
    } catch {
      // Fall back to devicelight event
      try {
        deviceLightHandler = (event) => {
          handleReading(event.value);
        };
        window.addEventListener('devicelight', deviceLightHandler);

        cleanup = () => {
          window.removeEventListener('devicelight', deviceLightHandler);
        };
      } catch {
        setAvailable(false);
      }
    }

    return () => {
      if (cleanup) cleanup();
    };
  }, []);

  return { lux, lightDelta, available };
}
