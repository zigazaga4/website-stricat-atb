/**
 * MetamorphosisPanel Component
 *
 * Transforms market data into sound and pressure visualizations.
 * Uses Web Audio API for sound synthesis and recharts for pressure visualization.
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, Play, Square, TrendingUp, TrendingDown, Minus, Activity, Volume2, Zap, DollarSign, BarChart2, Layers } from 'react-feather';
import './MetamorphosisPanel.css';
import { supabase } from '../services/authService';
import { buildUrl } from '../config/api';

// Types matching backend
type MetamorphosisAssetType = 'stock' | 'crypto' | 'etf' | 'option';

interface SoundParameters {
  frequency: number;
  amplitude: number;
  waveform: 'sine' | 'triangle' | 'square' | 'sawtooth';
  tempo: number;
  harmony: number;
  dissonance: number;
  filterCutoff: number;
  reverb: number;
  layers: {
    sentiment: number;
    volatility: number;
    momentum: number;
    insider: number;
    news: number;
    risk: number;
  };
}

interface PressureParameters {
  total: number;
  label: 'Calm' | 'Low' | 'Moderate' | 'High' | 'Extreme';
  color: string;
  components: {
    volatility: { value: number; weight: number; label: string };
    risk: { value: number; weight: number; label: string };
    mediaAttention: { value: number; weight: number; label: string };
    sentimentIntensity: { value: number; weight: number; label: string };
    insiderActivity: { value: number; weight: number; label: string };
    momentum: { value: number; weight: number; label: string };
  };
  trend: 'rising' | 'stable' | 'falling';
  urgency: 'none' | 'low' | 'medium' | 'high' | 'critical';
}

interface MetamorphosisResult {
  symbol: string;
  companyName: string;
  assetType: MetamorphosisAssetType;
  analyzedAt: string;
  sound: SoundParameters;
  pressure: PressureParameters;
  errors: string[];
}

interface MetamorphosisPanelProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

// Asset type options with icons
const ASSET_TYPES: { type: MetamorphosisAssetType; label: string; icon: React.ReactNode }[] = [
  { type: 'stock', label: 'Stock', icon: <TrendingUp size={16} /> },
  { type: 'crypto', label: 'Crypto', icon: <DollarSign size={16} /> },
  { type: 'etf', label: 'ETF', icon: <BarChart2 size={16} /> },
  { type: 'option', label: 'Option', icon: <Layers size={16} /> },
];

export const MetamorphosisPanel: React.FC<MetamorphosisPanelProps> = ({ onClose, isDarkMode = false }) => {
  // State
  const [selectedAssetType, setSelectedAssetType] = useState<MetamorphosisAssetType>('stock');
  const [symbol, setSymbol] = useState('');
  const [activeTab, setActiveTab] = useState<'sound' | 'pressure'>('sound');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MetamorphosisResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Audio context and nodes refs - complex multi-oscillator system
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioNodesRef = useRef<{
    oscillators: OscillatorNode[];
    gains: GainNode[];
    filters: BiquadFilterNode[];
    noiseSource: AudioBufferSourceNode | null;
    lfo: OscillatorNode | null;
    distortion: WaveShaperNode | null;
    convolver: ConvolverNode | null;
    masterGain: GainNode | null;
    analyser: AnalyserNode | null;
  }>({
    oscillators: [],
    gains: [],
    filters: [],
    noiseSource: null,
    lfo: null,
    distortion: null,
    convolver: null,
    masterGain: null,
    analyser: null,
  });
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopSound();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Draw visualizer on canvas
  const drawVisualizer = useCallback(() => {
    if (!canvasRef.current || !analyserRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (!isPlaying) return;

      animationFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Clear canvas
      ctx.fillStyle = 'rgba(26, 26, 46, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw bars
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;

        // Create gradient color based on frequency
        const hue = (i / bufferLength) * 120 + 200; // Blue to purple range
        const saturation = 70 + (dataArray[i] / 255) * 30;
        const lightness = 40 + (dataArray[i] / 255) * 30;

        ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

        // Add glow effect for high values
        if (dataArray[i] > 180) {
          ctx.shadowBlur = 15;
          ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
          ctx.shadowBlur = 0;
        }

        x += barWidth;
      }
    };

    draw();
  }, [isPlaying]);

  // Analyze symbol
  const handleAnalyze = useCallback(async () => {
    if (!symbol.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    stopSound();

    try {
      // Get the access token from Supabase session
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const response = await fetch(buildUrl('/api/metamorphosis/analyze'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({
          symbol: symbol.trim().toUpperCase(),
          assetType: selectedAssetType,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to analyze');
      }

      setResult(data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze symbol');
    } finally {
      setIsLoading(false);
    }
  }, [symbol, selectedAssetType]);

  // Initialize Web Audio API
  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  // Create distortion curve for waveshaper (for chaotic/volatile sounds)
  const createDistortionCurve = useCallback((amount: number): Float32Array<ArrayBuffer> => {
    const samples = 44100;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount * 20) * x * 20 * deg) / (Math.PI + amount * 20 * Math.abs(x));
    }
    return curve;
  }, []);

  // Create noise buffer for chaos/volatility effects
  const createNoiseBuffer = useCallback((ctx: AudioContext, duration: number): AudioBuffer => {
    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }, []);

  // Play sound based on parameters - comprehensive multi-oscillator synthesis
  const playSound = useCallback(() => {
    if (!result?.sound) return;

    const ctx = initAudio();
    const sound = result.sound;
    const layers = sound.layers;
    const nodes = audioNodesRef.current;

    // Reset nodes arrays
    nodes.oscillators = [];
    nodes.gains = [];
    nodes.filters = [];

    // Create analyser for visualization
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    nodes.analyser = analyser;
    analyserRef.current = analyser;

    // Master gain for overall volume control
    const masterGain = ctx.createGain();
    masterGain.gain.value = sound.amplitude * 0.25;
    nodes.masterGain = masterGain;

    // Create mixer node (all layers connect here before master)
    const mixer = ctx.createGain();
    mixer.gain.value = 1.0;

    // Calculate base frequency (80-800 Hz based on sentiment/momentum)
    const baseFreq = 80 + sound.frequency * 720;

    // Determine if asset is positive (harmonious) or negative (chaotic)
    const isPositive = sound.harmony > 0 && layers.risk < 0.5 && layers.volatility < 0.6;
    const isChaotic = layers.volatility > 0.6 || layers.risk > 0.6 || sound.dissonance > 0.5;

    // Layer 1: Base tone oscillator (sentiment layer)
    const baseOsc = ctx.createOscillator();
    const baseGain = ctx.createGain();
    baseOsc.type = sound.waveform;
    baseOsc.frequency.value = baseFreq;
    baseGain.gain.value = layers.sentiment * 0.4;
    baseOsc.connect(baseGain);
    nodes.oscillators.push(baseOsc);
    nodes.gains.push(baseGain);

    // Layer 2: Harmonic overtones for positive/strong assets
    if (isPositive) {
      // Add rich harmonic overtones (major chord: root, major 3rd, 5th, octave)
      const harmonicRatios = [1, 1.25, 1.5, 2, 2.5, 3]; // Major chord + octave harmonics
      harmonicRatios.forEach((ratio, i) => {
        const harmOsc = ctx.createOscillator();
        const harmGain = ctx.createGain();
        harmOsc.type = i < 3 ? 'sine' : 'triangle';
        harmOsc.frequency.value = baseFreq * ratio;
        // Decay amplitude for higher harmonics
        harmGain.gain.value = (0.3 / (i + 1)) * sound.harmony * layers.momentum;
        harmOsc.connect(harmGain);
        harmGain.connect(mixer);
        nodes.oscillators.push(harmOsc);
        nodes.gains.push(harmGain);
      });
    } else if (isChaotic) {
      // Add dissonant intervals for negative/volatile assets
      const dissonantRatios = [1.06, 1.414, 1.587, 2.1]; // Semitone, tritone, minor 6th, sharp octave
      dissonantRatios.forEach((ratio, i) => {
        const dissOsc = ctx.createOscillator();
        const dissGain = ctx.createGain();
        dissOsc.type = i % 2 === 0 ? 'sawtooth' : 'square';
        dissOsc.frequency.value = baseFreq * ratio;
        dissGain.gain.value = sound.dissonance * 0.15 * layers.volatility;
        dissOsc.connect(dissGain);
        dissGain.connect(mixer);
        nodes.oscillators.push(dissOsc);
        nodes.gains.push(dissGain);
      });
    }

    // Layer 3: Momentum oscillator (detuned for movement)
    const momentumOsc = ctx.createOscillator();
    const momentumGain = ctx.createGain();
    momentumOsc.type = 'triangle';
    // Detune based on momentum direction (positive = slightly sharp, negative = flat)
    const momentumFreq = baseFreq * (layers.momentum > 0.5 ? 1.01 : 0.99);
    momentumOsc.frequency.value = momentumFreq;
    momentumGain.gain.value = layers.momentum * 0.2;
    momentumOsc.connect(momentumGain);
    nodes.oscillators.push(momentumOsc);
    nodes.gains.push(momentumGain);

    // Layer 4: LFO for tremolo/vibrato (volatility creates instability)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    // LFO rate: higher volatility = faster modulation
    lfo.frequency.value = 2 + layers.volatility * 10;
    // LFO depth: more volatility = more wobble
    lfoGain.gain.value = layers.volatility * 30;
    lfo.connect(lfoGain);
    // Connect LFO to base oscillator frequency for vibrato
    lfoGain.connect(baseOsc.frequency);
    nodes.lfo = lfo;

    // Layer 5: Noise for chaos/uncertainty
    if (isChaotic || layers.risk > 0.4) {
      const noiseBuffer = createNoiseBuffer(ctx, 5);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;
      const noiseGain = ctx.createGain();
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = baseFreq * 2;
      noiseFilter.Q.value = 5;
      // Noise intensity based on risk and volatility
      noiseGain.gain.value = (layers.risk * 0.15 + layers.volatility * 0.1);
      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(mixer);
      nodes.noiseSource = noiseSource;
      nodes.filters.push(noiseFilter);
      nodes.gains.push(noiseGain);
    }

    // Layer 6: Insider activity rumble (low frequency)
    if (layers.insider > 0.3 || layers.insider < 0.3) {
      const insiderOsc = ctx.createOscillator();
      const insiderGain = ctx.createGain();
      insiderOsc.type = 'sine';
      // Low rumble for insider activity
      insiderOsc.frequency.value = 40 + Math.abs(layers.insider - 0.5) * 60;
      insiderGain.gain.value = Math.abs(layers.insider - 0.5) * 0.2;
      insiderOsc.connect(insiderGain);
      insiderGain.connect(mixer);
      nodes.oscillators.push(insiderOsc);
      nodes.gains.push(insiderGain);
    }

    // Layer 7: News buzz high frequency shimmer
    if (layers.news > 0.4) {
      const newsOsc = ctx.createOscillator();
      const newsGain = ctx.createGain();
      newsOsc.type = 'sine';
      newsOsc.frequency.value = baseFreq * 4; // High shimmer
      newsGain.gain.value = layers.news * 0.08;
      newsOsc.connect(newsGain);
      newsGain.connect(mixer);
      nodes.oscillators.push(newsOsc);
      nodes.gains.push(newsGain);
    }

    // Main filter chain
    const mainFilter = ctx.createBiquadFilter();
    mainFilter.type = 'lowpass';
    mainFilter.frequency.value = 200 + sound.filterCutoff * 6000;
    mainFilter.Q.value = 1 + sound.dissonance * 8;
    nodes.filters.push(mainFilter);

    // Distortion for chaotic/volatile assets
    if (isChaotic) {
      const distortion = ctx.createWaveShaper();
      distortion.curve = createDistortionCurve(sound.dissonance + layers.volatility);
      distortion.oversample = '4x';
      nodes.distortion = distortion;
      // Connect: baseGain -> distortion -> mainFilter
      baseGain.connect(distortion);
      momentumGain.connect(distortion);
      distortion.connect(mainFilter);
    } else {
      // No distortion: direct to filter
      baseGain.connect(mainFilter);
      momentumGain.connect(mainFilter);
    }

    // Connect mixer and filter to analyser
    mixer.connect(mainFilter);
    mainFilter.connect(analyser);
    analyser.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Start all oscillators
    const now = ctx.currentTime;
    nodes.oscillators.forEach(osc => osc.start(now));
    if (nodes.lfo) nodes.lfo.start(now);
    if (nodes.noiseSource) nodes.noiseSource.start(now);

    // Add tempo-based amplitude modulation for rhythmic feel
    if (sound.tempo > 0.3) {
      const beatInterval = 60 / (40 + sound.tempo * 140); // BPM to seconds
      const modulateGain = () => {
        if (!audioContextRef.current) return;
        const currentTime = audioContextRef.current.currentTime;
        // Gentle pulse on beat
        masterGain.gain.setValueAtTime(sound.amplitude * 0.25, currentTime);
        masterGain.gain.linearRampToValueAtTime(sound.amplitude * 0.35, currentTime + beatInterval * 0.1);
        masterGain.gain.linearRampToValueAtTime(sound.amplitude * 0.25, currentTime + beatInterval * 0.5);
        setTimeout(modulateGain, beatInterval * 1000);
      };
      setTimeout(modulateGain, 100);
    }

    setIsPlaying(true);
  }, [result, initAudio, createDistortionCurve, createNoiseBuffer]);

  // Start visualization when playing starts
  useEffect(() => {
    if (isPlaying) {
      drawVisualizer();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    }
  }, [isPlaying, drawVisualizer]);

  // Stop sound - cleanup all audio nodes
  const stopSound = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    const nodes = audioNodesRef.current;

    // Stop and disconnect all oscillators
    nodes.oscillators.forEach(osc => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {
        // Ignore errors from already stopped oscillators
      }
    });
    nodes.oscillators = [];

    // Stop LFO
    if (nodes.lfo) {
      try {
        nodes.lfo.stop();
        nodes.lfo.disconnect();
      } catch (e) {}
      nodes.lfo = null;
    }

    // Stop noise source
    if (nodes.noiseSource) {
      try {
        nodes.noiseSource.stop();
        nodes.noiseSource.disconnect();
      } catch (e) {}
      nodes.noiseSource = null;
    }

    // Disconnect all gains
    nodes.gains.forEach(gain => {
      try {
        gain.disconnect();
      } catch (e) {}
    });
    nodes.gains = [];

    // Disconnect all filters
    nodes.filters.forEach(filter => {
      try {
        filter.disconnect();
      } catch (e) {}
    });
    nodes.filters = [];

    // Disconnect distortion
    if (nodes.distortion) {
      try {
        nodes.distortion.disconnect();
      } catch (e) {}
      nodes.distortion = null;
    }

    // Disconnect convolver
    if (nodes.convolver) {
      try {
        nodes.convolver.disconnect();
      } catch (e) {}
      nodes.convolver = null;
    }

    // Disconnect master gain
    if (nodes.masterGain) {
      try {
        nodes.masterGain.disconnect();
      } catch (e) {}
      nodes.masterGain = null;
    }

    // Disconnect analyser
    if (nodes.analyser) {
      try {
        nodes.analyser.disconnect();
      } catch (e) {}
      nodes.analyser = null;
    }

    analyserRef.current = null;
    setIsPlaying(false);
  }, []);

  // Toggle play/stop
  const toggleSound = useCallback(() => {
    if (isPlaying) {
      stopSound();
    } else {
      playSound();
    }
  }, [isPlaying, playSound, stopSound]);

  // Render sound tab content with visualizer
  const renderSoundTab = () => {
    if (!result?.sound) return null;
    const sound = result.sound;

    return (
      <div className="metamorphosis-sound-container">
        {/* Sound Visualizer */}
        <div className="metamorphosis-visualizer-container">
          {isPlaying ? (
            <>
              <canvas
                ref={canvasRef}
                className="metamorphosis-visualizer-canvas"
                width={800}
                height={200}
              />
              <div className="metamorphosis-visualizer-overlay">
                <div className="metamorphosis-visualizer-info">
                  <span className="metamorphosis-visualizer-label">Waveform</span>
                  <span className="metamorphosis-visualizer-value">{sound.waveform}</span>
                </div>
                <div className="metamorphosis-visualizer-info">
                  <span className="metamorphosis-visualizer-label">Frequency</span>
                  <span className="metamorphosis-visualizer-value">{Math.round(80 + sound.frequency * 1120)} Hz</span>
                </div>
                <div className="metamorphosis-visualizer-info">
                  <span className="metamorphosis-visualizer-label">Harmony</span>
                  <span className="metamorphosis-visualizer-value">{sound.harmony > 0 ? 'Major' : sound.harmony < 0 ? 'Minor' : 'Neutral'}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="metamorphosis-visualizer-idle">
              <Volume2 size={48} />
              <span className="metamorphosis-visualizer-idle-text">Press Play to visualize the soundscape</span>
            </div>
          )}
        </div>

        {/* Play/Stop Controls */}
        <div className="metamorphosis-sound-controls">
          <button
            className={`metamorphosis-play-btn ${isPlaying ? 'playing' : ''}`}
            onClick={toggleSound}
          >
            {isPlaying ? <Square size={20} /> : <Play size={20} />}
            {isPlaying ? 'Stop' : 'Play Sound'}
          </button>
        </div>
      </div>
    );
  };

  // Render pressure tab content
  const renderPressureTab = () => {
    if (!result?.pressure) return null;
    const pressure = result.pressure;

    const TrendIcon = pressure.trend === 'rising' ? TrendingUp :
                      pressure.trend === 'falling' ? TrendingDown : Minus;

    return (
      <div className="metamorphosis-pressure-container">
        {/* Pressure Gauge */}
        <div className={`metamorphosis-gauge ${isDarkMode ? 'dark' : ''}`}>
          <span className="metamorphosis-gauge-value" style={{ color: pressure.color }}>
            {pressure.total}
          </span>
          <span className="metamorphosis-gauge-label" style={{ color: pressure.color }}>
            {pressure.label}
          </span>
          <div className="metamorphosis-gauge-trend">
            <TrendIcon size={16} />
            <span>{pressure.trend}</span>
            {pressure.urgency !== 'none' && (
              <span style={{ color: pressure.color, marginLeft: 8 }}>
                Urgency: {pressure.urgency}
              </span>
            )}
          </div>
        </div>

        {/* Pressure Components */}
        <div className="metamorphosis-components">
          {Object.entries(pressure.components).map(([key, comp]) => (
            <div key={key} className={`metamorphosis-component ${isDarkMode ? 'dark' : ''}`}>
              <div className="metamorphosis-component-header">
                <span className={`metamorphosis-component-label ${isDarkMode ? 'dark' : ''}`}>
                  {comp.label}
                </span>
                <span className={`metamorphosis-component-value ${isDarkMode ? 'dark' : ''}`}>
                  {comp.value}
                </span>
              </div>
              <div className={`metamorphosis-component-bar ${isDarkMode ? 'dark' : ''}`}>
                <div
                  className="metamorphosis-component-fill"
                  style={{
                    width: `${comp.value}%`,
                    backgroundColor: comp.value > 70 ? '#ef4444' :
                                     comp.value > 50 ? '#f97316' :
                                     comp.value > 30 ? '#eab308' : '#22c55e',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={`metamorphosis-panel ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className={`metamorphosis-header ${isDarkMode ? 'dark' : ''}`}>
        <h2 className={`metamorphosis-title ${isDarkMode ? 'dark' : ''}`}>
          <Zap size={22} color="#667eea" />
          AI Metamorphosis
        </h2>
        <button className={`metamorphosis-close-btn ${isDarkMode ? 'dark' : ''}`} onClick={onClose}>
          <X size={24} color={isDarkMode ? '#e8e8e8' : '#333333'} />
        </button>
      </div>

      {/* Asset Type Selector */}
      <div className={`metamorphosis-asset-selector ${isDarkMode ? 'dark' : ''}`}>
        {ASSET_TYPES.map(({ type, label, icon }) => (
          <button
            key={type}
            className={`metamorphosis-asset-btn ${isDarkMode ? 'dark' : ''} ${selectedAssetType === type ? 'active' : ''}`}
            onClick={() => setSelectedAssetType(type)}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Symbol Input */}
      <div className={`metamorphosis-input-container ${isDarkMode ? 'dark' : ''}`}>
        <input
          type="text"
          className={`metamorphosis-input ${isDarkMode ? 'dark' : ''}`}
          placeholder="Enter symbol (e.g., AAPL, BTC)"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
        />
        <button
          className="metamorphosis-analyze-btn"
          onClick={handleAnalyze}
          disabled={isLoading || !symbol.trim()}
        >
          <Activity size={18} />
          {isLoading ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>

      {/* Tabs */}
      {result && (
        <div className={`metamorphosis-tabs ${isDarkMode ? 'dark' : ''}`}>
          <button
            className={`metamorphosis-tab ${isDarkMode ? 'dark' : ''} ${activeTab === 'sound' ? 'active' : ''}`}
            onClick={() => setActiveTab('sound')}
          >
            <Volume2 size={16} style={{ marginRight: 8 }} />
            Soundscape
          </button>
          <button
            className={`metamorphosis-tab ${isDarkMode ? 'dark' : ''} ${activeTab === 'pressure' ? 'active' : ''}`}
            onClick={() => setActiveTab('pressure')}
          >
            <Activity size={16} style={{ marginRight: 8 }} />
            Pressure
          </button>
        </div>
      )}

      {/* Content */}
      <div className="metamorphosis-content">
        {isLoading && (
          <div className="metamorphosis-loading">
            <Activity size={32} color="#667eea" className="spin" />
            <span className={`metamorphosis-loading-text ${isDarkMode ? 'dark' : ''}`}>
              Analyzing {symbol}...
            </span>
          </div>
        )}

        {error && (
          <div className="metamorphosis-error">
            <span className="metamorphosis-error-text">{error}</span>
          </div>
        )}

        {!isLoading && !error && !result && (
          <div className="metamorphosis-empty">
            <Zap size={48} color="#667eea" />
            <span className={`metamorphosis-empty-title ${isDarkMode ? 'dark' : ''}`}>
              Transform Market Data
            </span>
            <span className="metamorphosis-empty-text">
              Select an asset type, enter a symbol, and click Analyze to transform market data into sound and pressure visualizations.
            </span>
          </div>
        )}

        {result && activeTab === 'sound' && renderSoundTab()}
        {result && activeTab === 'pressure' && renderPressureTab()}
      </div>
    </div>
  );
};
