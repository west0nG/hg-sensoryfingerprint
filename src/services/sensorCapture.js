// Raw Web Audio API FFT band extraction utilities

/**
 * Extracts frequency band energy values from an AnalyserNode.
 *
 * @param {AnalyserNode} analyserNode
 * @param {number} sampleRate - Audio context sample rate in Hz
 * @returns {{ voiceBandEnergy: number, broadbandLevel: number, highFreqContent: number }}
 */
export function extractBands(analyserNode, sampleRate) {
  const dataArray = new Uint8Array(analyserNode.frequencyBinCount);
  analyserNode.getByteFrequencyData(dataArray);

  const binCount = analyserNode.frequencyBinCount;
  // FFT bins span 0 to sampleRate/2
  const binWidth = (sampleRate / 2) / binCount;

  function bandRMS(lowHz, highHz) {
    const lowBin = Math.floor(lowHz / binWidth);
    const highBin = Math.min(Math.ceil(highHz / binWidth), binCount - 1);

    if (highBin < lowBin) return 0;

    let sumSq = 0;
    let count = 0;
    for (let i = lowBin; i <= highBin; i++) {
      const normalized = dataArray[i] / 255;
      sumSq += normalized * normalized;
      count++;
    }

    if (count === 0) return 0;
    return Math.sqrt(sumSq / count);
  }

  const voiceBandEnergy = Math.min(1, Math.max(0, bandRMS(300, 3400)));
  const broadbandLevel = Math.min(1, Math.max(0, bandRMS(20, 8000)));
  const highFreqContent = Math.min(1, Math.max(0, bandRMS(4000, 8000)));

  return { voiceBandEnergy, broadbandLevel, highFreqContent };
}

/**
 * Creates a rolling smoother for a single data channel.
 *
 * @param {number} windowSize - Number of entries to maintain in the rolling buffer
 * @returns {{ push: (value: number) => void, mean: () => number }}
 */
export function createRollingSmoothing(windowSize) {
  const buffer = [];
  let head = 0;
  let filled = false;

  return {
    push(value) {
      if (buffer.length < windowSize) {
        buffer.push(value);
        if (buffer.length === windowSize) filled = true;
      } else {
        buffer[head] = value;
        head = (head + 1) % windowSize;
      }
    },
    mean() {
      if (buffer.length === 0) return 0;
      let sum = 0;
      for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i];
      }
      return sum / buffer.length;
    },
  };
}
