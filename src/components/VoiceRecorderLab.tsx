import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Mic,
  MicOff,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VOICE_PERSONA_CONFIGS, VOICE_SELF_REVIEW_CHECKS } from '../data/voiceLabData';
import {
  MIN_VALID_RECORDING_SECONDS,
  analyzeAmplitudeSamples,
  buildDeterministicVoiceFeedback,
  estimateSpeakingRate,
  getSupportedAudioMimeType,
  stopMediaStreamTracks,
} from '../game/voiceLabEngine';
import { requestVoiceFeedbackAi } from '../services/aiService';
import {
  deleteAllLocalRecordings,
  deleteLocalRecording,
  estimateVoiceStorageUsage,
  getLocalRecordingBlob,
  isIndexedDbAvailable,
  listLocalRecordings,
  saveLocalRecording,
  type StorageUsageEstimate,
} from '../services/voiceStorage';
import type {
  Language,
  SavedAudioMetadata,
  VoiceAudioMetrics,
  VoicePersonaId,
  VoicePracticeEvidence,
  VoicePracticePrompt,
  VoicePracticeRecord,
} from '../types/domain';

interface VoiceRecorderLabProps {
  language: Language;
  personaId: VoicePersonaId;
  prompt: VoicePracticePrompt;
  aiConfigured: boolean;
  initialEvidence?: VoicePracticeEvidence;
  compact?: boolean;
  onPracticeSaved?: (evidence: VoicePracticeEvidence, record: VoicePracticeRecord) => void;
}

type RecorderPhase = 'idle' | 'testing_mic' | 'recording' | 'paused' | 'recorded';

function formatBytes(bytes: number | null): string {
  if (bytes === null || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function VoiceRecorderLab({
  language,
  personaId,
  prompt,
  aiConfigured,
  initialEvidence,
  compact = false,
  onPracticeSaved,
}: VoiceRecorderLabProps) {
  const persona = VOICE_PERSONA_CONFIGS[personaId];

  // Browser capability detection (never calls getUserMedia automatically!)
  const capabilities = useMemo(() => {
    const hasWindow = typeof window !== 'undefined';
    const hasMediaDevices =
      hasWindow &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
    const hasMediaRecorder = hasWindow && typeof window.MediaRecorder === 'function';
    const hasAudioContext =
      hasWindow &&
      Boolean(
        window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext,
      );
    const mimeType = hasMediaRecorder ? getSupportedAudioMimeType(window.MediaRecorder) : null;
    const hasIndexedDb = isIndexedDbAvailable();
    const canPause =
      hasMediaRecorder && typeof window.MediaRecorder.prototype?.pause === 'function';
    return {
      hasMediaDevices,
      hasMediaRecorder,
      hasAudioContext,
      mimeType,
      hasIndexedDb,
      canPause,
      supportedForRecording: hasMediaDevices && hasMediaRecorder && mimeType !== null,
    };
  }, []);

  const [phase, setPhase] = useState<RecorderPhase>(initialEvidence ? 'recorded' : 'idle');
  const [elapsedSec, setElapsedSec] = useState(initialEvidence?.durationSec ?? 0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [micTestLevel, setMicTestLevel] = useState<number>(0);

  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordedMimeType, setRecordedMimeType] = useState<string>(initialEvidence?.mimeType ?? '');
  const [metrics, setMetrics] = useState<VoiceAudioMetrics | null>(initialEvidence?.metrics ?? null);
  const [currentSessionId, setCurrentSessionId] = useState<string>(
    initialEvidence?.sessionId ?? '',
  );
  const [completedAt, setCompletedAt] = useState<string>(initialEvidence?.completedAt ?? '');

  const [transcript, setTranscript] = useState<string>(initialEvidence?.transcript ?? '');
  const [selfReviewChecks, setSelfReviewChecks] = useState<string[]>(
    initialEvidence?.selfReviewChecks ?? [],
  );
  const [selfReviewNote, setSelfReviewNote] = useState<string>(
    initialEvidence?.selfReviewNote ?? '',
  );

  // Consent-based Gemini transcript coaching state
  const [consentOpen, setConsentOpen] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Local IndexedDB saved recordings
  const [savedRecordings, setSavedRecordings] = useState<SavedAudioMetadata[]>([]);
  const [storageEstimate, setStorageEstimate] = useState<StorageUsageEstimate>({
    supported: false,
    usageBytes: null,
    quotaBytes: null,
  });
  const [savedPlaybackUrl, setSavedPlaybackUrl] = useState<{ id: string; url: string } | null>(null);
  const [savedBusy, setSavedBusy] = useState(false);

  // Media refs for strict cleanup
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const sampleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const ampSamplesRef = useRef<number[]>([]);
  const startTimeRef = useRef<number>(0);
  const accumulatedMsRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const savedUrlRef = useRef<string | null>(null);
  const phaseRef = useRef<RecorderPhase>(phase);
  phaseRef.current = phase;

  const stopVisualizationAndAudioContext = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (sampleTimerRef.current !== null) {
      clearInterval(sampleTimerRef.current);
      sampleTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {
        // Ignore close errors if already closed
      });
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const releaseAllMedia = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore stop errors during teardown
      }
    }
    recorderRef.current = null;
    stopVisualizationAndAudioContext();
    if (streamRef.current) {
      stopMediaStreamTracks(streamRef.current);
      streamRef.current = null;
    }
    setMicTestLevel(0);
  }, [stopVisualizationAndAudioContext]);

  // Draw idle grid on waveform canvas when not actively recording
  const drawIdleWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;
    ctx.fillStyle = '#070B18';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#1E2949';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    const samples = ampSamplesRef.current;
    if (samples.length > 1) {
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const step = width / Math.max(1, samples.length - 1);
      samples.forEach((amp, i) => {
        const x = i * step;
        const barH = Math.max(2, amp * (height * 0.85));
        ctx.moveTo(x, height / 2 - barH / 2);
        ctx.lineTo(x, height / 2 + barH / 2);
      });
      ctx.stroke();
    }
  }, []);

  const refreshSavedRecordings = useCallback(async () => {
    if (!capabilities.hasIndexedDb) return;
    const listRes = await listLocalRecordings();
    if (listRes.ok && listRes.data) {
      setSavedRecordings(listRes.data);
    }
    const est = await estimateVoiceStorageUsage();
    setStorageEstimate(est);
  }, [capabilities.hasIndexedDb]);

  useEffect(() => {
    refreshSavedRecordings();
    drawIdleWaveform();
  }, [refreshSavedRecordings, drawIdleWaveform]);

  // Strict media track cleanup on unmount, page hide, or tab close
  useEffect(() => {
    const handleUnload = () => {
      releaseAllMedia();
    };
    const handleVisibility = () => {
      if (document.hidden && (phaseRef.current === 'recording' || phaseRef.current === 'testing_mic')) {
        releaseAllMedia();
        setPhase(audioUrlRef.current ? 'recorded' : 'idle');
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      document.removeEventListener('visibilitychange', handleVisibility);
      releaseAllMedia();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      if (savedUrlRef.current) {
        URL.revokeObjectURL(savedUrlRef.current);
        savedUrlRef.current = null;
      }
    };
  }, [releaseAllMedia]);

  // Sync audioUrlRef
  useEffect(() => {
    audioUrlRef.current = audioUrl;
  }, [audioUrl]);

  const startLiveVisualizer = useCallback(
    (stream: MediaStream, recordSamples: boolean) => {
      if (!capabilities.hasAudioContext) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const renderFrame = () => {
        const canvas = canvasRef.current;
        const activeAnalyser = analyserRef.current;
        if (!activeAnalyser || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        activeAnalyser.getByteTimeDomainData(dataArray);
        const { width, height } = canvas;
        ctx.fillStyle = '#070B18';
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = recordSamples ? '#8B5CF6' : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const sliceWidth = width / dataArray.length;
        let x = 0;
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          const v = (dataArray[i] - 128) / 128;
          sumSq += v * v;
          const y = (v * height) / 2 + height / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();

        const rms = Math.sqrt(sumSq / dataArray.length);
        setMicTestLevel(Math.min(100, Math.round(rms * 320)));
        rafRef.current = requestAnimationFrame(renderFrame);
      };

      rafRef.current = requestAnimationFrame(renderFrame);

      if (recordSamples) {
        sampleTimerRef.current = setInterval(() => {
          const activeAnalyser = analyserRef.current;
          if (!activeAnalyser) return;
          if (recorderRef.current?.state === 'paused') return;
          activeAnalyser.getByteTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i += 1) {
            const v = (dataArray[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.min(1, Math.sqrt(sumSq / dataArray.length) * 2.5);
          ampSamplesRef.current.push(rms);

          const totalMs = accumulatedMsRef.current + (performance.now() - startTimeRef.current);
          setElapsedSec(Math.round(totalMs / 100) / 10);
        }, 100);
      }
    },
    [capabilities.hasAudioContext],
  );

  const handleTestMicrophone = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (!capabilities.hasMediaDevices) {
      setErrorMsg(
        language === 'bn'
          ? 'এই ব্রাউজারে মাইক্রোফোন অ্যাক্সেস API সমর্থিত নয়।'
          : 'Microphone access API is not supported in this browser.',
      );
      return;
    }
    releaseAllMedia();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setPhase('testing_mic');
      setStatusMsg(
        language === 'bn'
          ? 'মাইক্রোফোন চালু আছে (কিছু রেকর্ড করা হচ্ছে না)। কথা বলে লেভেল দেখুন।'
          : 'Microphone test active (not recording). Speak briefly to check input level.',
      );
      startLiveVisualizer(stream, false);
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      setPhase('idle');
      setErrorMsg(
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? language === 'bn'
            ? 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। নিচে ট্রান্সক্রিপ্ট লিখে ও কাঠামো অনুশীলন চালিয়ে যেতে পারেন।'
            : 'Microphone permission was denied. You can still practise using the manual transcript and structure checklist below.'
          : name === 'NotFoundError'
            ? language === 'bn'
              ? 'কোনো মাইক্রোফোন ডিভাইস পাওয়া যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
              : 'No microphone device was detected. Connect a microphone or practise in text-only mode.'
            : language === 'bn'
              ? 'মাইক্রোফোন চালু করা যায়নি। নিরাপদ ট্রান্সক্রিপ্ট অনুশীলন চালু আছে।'
              : 'Could not start microphone test. Text-only structure practice remains available.',
      );
    }
  };

  const handleStopMicTest = () => {
    releaseAllMedia();
    setPhase(audioUrl ? 'recorded' : 'idle');
    setStatusMsg(
      language === 'bn'
        ? 'মাইক্রোফোন বন্ধ করা হয়েছে।'
        : 'Microphone stopped and released.',
    );
    drawIdleWaveform();
  };

  const emitPracticeUpdate = useCallback(
    (params: {
      sessionId: string;
      durationSec: number;
      mimeType: string;
      localMetrics: VoiceAudioMetrics;
      transcriptText: string;
      checks: string[];
      note: string;
      completedIso: string;
      aiText?: string;
      savedRecId?: string;
    }) => {
      const speakingRate = estimateSpeakingRate(params.transcriptText, params.durationSec, language);
      const evidence: VoicePracticeEvidence = {
        sessionId: params.sessionId,
        personaId,
        promptId: prompt.id,
        durationSec: params.durationSec,
        mimeType: params.mimeType,
        metrics: params.localMetrics,
        transcript: params.transcriptText.slice(0, 3000),
        speakingRate,
        selfReviewChecks: params.checks,
        selfReviewNote: params.note.slice(0, 600),
        completedAt: params.completedIso,
      };
      const deterministic = buildDeterministicVoiceFeedback(evidence, language);
      const record: VoicePracticeRecord = {
        id: params.sessionId,
        personaId,
        promptId: prompt.id,
        promptTitle: prompt.title,
        durationSec: params.durationSec,
        approximatePauseCount: params.localMetrics.approximatePauseCount,
        approximatePausePercent: params.localMetrics.approximatePausePercent,
        approximateWpm: speakingRate.estimatedWpm,
        transcript: params.transcriptText ? params.transcriptText.slice(0, 3000) : undefined,
        selfReviewNote: params.note.slice(0, 600),
        deterministicFeedback: deterministic,
        aiFeedback: params.aiText,
        savedRecordingId: params.savedRecId,
        createdAt: params.completedIso,
      };
      onPracticeSaved?.(evidence, record);
    },
    [language, personaId, prompt, onPracticeSaved],
  );

  const handleStartRecording = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setAiFeedback(null);
    setAiError(null);

    if (!capabilities.supportedForRecording) {
      setErrorMsg(
        language === 'bn'
          ? 'এই ব্রাউজারে অডিও রেকর্ডিং ফরম্যাট সমর্থিত নয়। নিচের লিখিত অনুশীলন ও কাঠামো গাইড ব্যবহার করুন।'
          : 'Audio recording MIME format is unsupported in this browser. Use the manual transcript and structure practice below.',
      );
      return;
    }

    releaseAllMedia();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    chunksRef.current = [];
    ampSamplesRef.current = [];
    accumulatedMsRef.current = 0;
    setElapsedSec(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = capabilities.mimeType || undefined;
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = () => {
        releaseAllMedia();
        setPhase('idle');
        setErrorMsg(
          language === 'bn'
            ? 'রেকর্ডিং চলাকালীন ত্রুটি হয়েছে। মাইক্রোফোন বন্ধ করা হয়েছে।'
            : 'Recording encountered a browser error. Microphone was released safely.',
        );
      };

      recorder.onstop = () => {
        const finalMs = accumulatedMsRef.current + (performance.now() - startTimeRef.current);
        const durationSec = Math.max(0.1, Math.round(finalMs / 100) / 10);
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        stopVisualizationAndAudioContext();
        if (streamRef.current) {
          stopMediaStreamTracks(streamRef.current);
          streamRef.current = null;
        }
        recorderRef.current = null;

        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setRecordedMimeType(finalMime);
        setElapsedSec(durationSec);

        const localMetrics = analyzeAmplitudeSamples(ampSamplesRef.current, durationSec, 100);
        setMetrics(localMetrics);
        const sid = `voice_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const nowIso = new Date().toISOString();
        setCurrentSessionId(sid);
        setCompletedAt(nowIso);
        setPhase('recorded');
        setMicTestLevel(0);
        drawIdleWaveform();

        if (durationSec < MIN_VALID_RECORDING_SECONDS) {
          setStatusMsg(
            language === 'bn'
              ? `রেকর্ডিং সংরক্ষিত (${durationSec.toFixed(1)} সে.)। কোর্স ধাপ পূরণের জন্য কমপক্ষে ${MIN_VALID_RECORDING_SECONDS} সেকেন্ড বলুন।`
              : `Take recorded (${durationSec.toFixed(1)}s). Record at least ${MIN_VALID_RECORDING_SECONDS}s to satisfy course stage credit.`,
          );
        } else {
          setStatusMsg(
            language === 'bn'
              ? 'রেকর্ডিং সম্পন্ন হয়েছে ও মাইক্রোফোন বন্ধ করা হয়েছে। অডিও কেবল আপনার ব্রাউজারে আছে।'
              : 'Recording complete and microphone released. Audio stays strictly inside your browser.',
          );
        }

        emitPracticeUpdate({
          sessionId: sid,
          durationSec,
          mimeType: finalMime,
          localMetrics,
          transcriptText: transcript,
          checks: selfReviewChecks,
          note: selfReviewNote,
          completedIso: nowIso,
        });
      };

      // Handle abrupt mic disconnect
      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (recorderRef.current && recorderRef.current.state !== 'inactive') {
            recorderRef.current.stop();
          }
        };
      });

      startTimeRef.current = performance.now();
      recorder.start(250);
      setPhase('recording');
      startLiveVisualizer(stream, true);
    } catch (err) {
      releaseAllMedia();
      const name = err instanceof Error ? err.name : '';
      setPhase('idle');
      setErrorMsg(
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? language === 'bn'
            ? 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। নিচে ট্রান্সক্রিপ্ট অনুশীলন চালু রাখতে পারেন।'
            : 'Microphone permission denied. You can continue with text-based practice below.'
          : name === 'NotFoundError'
            ? language === 'bn'
              ? 'কোনো মাইক্রোফোন পাওয়া যায়নি।'
              : 'No microphone device found.'
            : language === 'bn'
              ? 'রেকর্ডিং শুরু করা যায়নি।'
              : 'Could not start recording.',
      );
    }
  };

  const handlePauseResume = () => {
    const rec = recorderRef.current;
    if (!rec || !capabilities.canPause) return;
    if (rec.state === 'recording') {
      rec.pause();
      accumulatedMsRef.current += performance.now() - startTimeRef.current;
      setPhase('paused');
    } else if (rec.state === 'paused') {
      startTimeRef.current = performance.now();
      rec.resume();
      setPhase('recording');
    }
  };

  const handleStopRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      if (rec.state === 'paused') {
        startTimeRef.current = performance.now();
      }
      rec.stop();
    } else {
      releaseAllMedia();
      setPhase(audioUrl ? 'recorded' : 'idle');
    }
  };

  const handleDeleteCurrentTake = () => {
    releaseAllMedia();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setMetrics(null);
    setElapsedSec(0);
    setCurrentSessionId('');
    setCompletedAt('');
    setAiFeedback(null);
    setAiError(null);
    ampSamplesRef.current = [];
    setPhase('idle');
    setStatusMsg(
      language === 'bn' ? 'বর্তমান রেকর্ডিং মুছে ফেলা হয়েছে।' : 'Current recording discarded.',
    );
    drawIdleWaveform();
  };

  const handleSaveToIndexedDb = async () => {
    if (!audioBlob || !currentSessionId) return;
    setSavedBusy(true);
    setErrorMsg(null);
    const res = await saveLocalRecording({
      id: currentSessionId,
      personaId,
      promptId: prompt.id,
      promptTitle: prompt.title[language],
      mimeType: recordedMimeType,
      durationSec: elapsedSec,
      blob: audioBlob,
    });
    setSavedBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not save audio locally.');
      return;
    }
    setStatusMsg(
      language === 'bn'
        ? 'অডিও কেবল এই ডিভাইসের IndexedDB-তে সংরক্ষিত হয়েছে।'
        : 'Audio saved strictly on this device (IndexedDB).',
    );
    await refreshSavedRecordings();
    if (metrics && completedAt) {
      emitPracticeUpdate({
        sessionId: currentSessionId,
        durationSec: elapsedSec,
        mimeType: recordedMimeType,
        localMetrics: metrics,
        transcriptText: transcript,
        checks: selfReviewChecks,
        note: selfReviewNote,
        completedIso: completedAt,
        aiText: aiFeedback ?? undefined,
        savedRecId: currentSessionId,
      });
    }
  };

  const handlePlaySaved = async (id: string) => {
    const res = await getLocalRecordingBlob(id);
    if (!res.ok || !res.data) {
      setErrorMsg(res.error ?? 'Saved audio missing.');
      return;
    }
    if (savedUrlRef.current) {
      URL.revokeObjectURL(savedUrlRef.current);
    }
    const url = URL.createObjectURL(res.data);
    savedUrlRef.current = url;
    setSavedPlaybackUrl({ id, url });
  };

  const handleDeleteSaved = async (id: string) => {
    await deleteLocalRecording(id);
    if (savedPlaybackUrl?.id === id) {
      if (savedUrlRef.current) URL.revokeObjectURL(savedUrlRef.current);
      savedUrlRef.current = null;
      setSavedPlaybackUrl(null);
    }
    await refreshSavedRecordings();
  };

  const handleDeleteAllSaved = async () => {
    await deleteAllLocalRecordings();
    if (savedUrlRef.current) URL.revokeObjectURL(savedUrlRef.current);
    savedUrlRef.current = null;
    setSavedPlaybackUrl(null);
    await refreshSavedRecordings();
    setStatusMsg(
      language === 'bn'
        ? 'সংরক্ষিত সব লোকাল অডিও মুছে ফেলা হয়েছে।'
        : 'All locally saved audio recordings have been deleted.',
    );
  };

  const handleConfirmAiFeedback = async () => {
    setAiBusy(true);
    setAiError(null);
    const res = await requestVoiceFeedbackAi({
      personaId,
      promptId: prompt.id,
      transcript,
      durationSec: elapsedSec,
      language,
      userConfirmed: true,
    });
    setAiBusy(false);
    setConsentOpen(false);
    if (!res.ok || !res.reply) {
      setAiError(
        res.error ??
          (language === 'bn'
            ? 'এআই মতামত পাওয়া যায়নি। লোকাল ফিডব্যাক চালু আছে।'
            : 'AI feedback unavailable right now. Local coaching remains active.'),
      );
      return;
    }
    setAiFeedback(res.reply);
    if (metrics && currentSessionId && completedAt) {
      emitPracticeUpdate({
        sessionId: currentSessionId,
        durationSec: elapsedSec,
        mimeType: recordedMimeType,
        localMetrics: metrics,
        transcriptText: transcript,
        checks: selfReviewChecks,
        note: selfReviewNote,
        completedIso: completedAt,
        aiText: res.reply,
      });
    }
  };

  const toggleSelfCheck = (checkId: string) => {
    setSelfReviewChecks((prev) => {
      const next = prev.includes(checkId) ? prev.filter((c) => c !== checkId) : [...prev, checkId];
      if (metrics && currentSessionId && completedAt) {
        emitPracticeUpdate({
          sessionId: currentSessionId,
          durationSec: elapsedSec,
          mimeType: recordedMimeType,
          localMetrics: metrics,
          transcriptText: transcript,
          checks: next,
          note: selfReviewNote,
          completedIso: completedAt,
          aiText: aiFeedback ?? undefined,
        });
      }
      return next;
    });
  };

  const liveSpeakingRate = useMemo(
    () => estimateSpeakingRate(transcript, elapsedSec, language),
    [transcript, elapsedSec, language],
  );

  const deterministicFeedbackText = useMemo(() => {
    if (!metrics) return '';
    return buildDeterministicVoiceFeedback(
      {
        personaId,
        promptId: prompt.id,
        durationSec: elapsedSec,
        metrics,
        speakingRate: liveSpeakingRate,
        selfReviewChecks,
      },
      language,
    );
  }, [metrics, personaId, prompt.id, elapsedSec, liveSpeakingRate, selfReviewChecks, language]);

  return (
    <div
      className="space-y-4 rounded-xl border border-[#2A3764] bg-[#0B1124] p-4 sm:p-5"
      data-testid="voice-recorder-lab"
      data-recorder-phase={phase}
    >
      {/* Capability + Privacy Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2747] pb-3 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {language === 'bn'
              ? 'লোকাল-ফার্স্ট: অডিও কখনোই সার্ভারে বা জেমিনিতে পাঠানো হয় না।'
              : 'Local-first privacy: raw audio never leaves your browser or reaches Gemini.'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-slate-400">
          <span>
            {capabilities.supportedForRecording
              ? capabilities.mimeType || 'default'
              : language === 'bn'
                ? 'রেকর্ডিং অসমর্থিত'
                : 'recording unavailable'}
          </span>
          <span>·</span>
          <span>
            IndexedDB:{' '}
            {capabilities.hasIndexedDb
              ? language === 'bn'
                ? 'প্রস্তুত'
                : 'ready'
              : language === 'bn'
                ? 'নেই'
                : 'n/a'}
          </span>
        </div>
      </div>

      {/* Prompt Preview */}
      <div className="rounded-lg border border-[#1E2747] bg-[#0F1629] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
          <span style={{ color: persona.accentHex }}>{persona.title[language]}</span>
          <span className="font-mono text-slate-400">
            ~{prompt.suggestedSeconds}s · {prompt.structureHint[language]}
          </span>
        </div>
        <div className="mt-1 text-sm font-bold text-white">{prompt.title[language]}</div>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">{prompt.instruction[language]}</p>
      </div>

      {/* Live Waveform Canvas */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            {phase === 'recording'
              ? language === 'bn'
                ? 'রেকর্ডিং চলছে…'
                : 'Recording…'
              : phase === 'paused'
                ? language === 'bn'
                  ? 'বিরতি (Paused)'
                  : 'Paused'
                : phase === 'testing_mic'
                  ? language === 'bn'
                    ? 'মাইক্রোফোন পরীক্ষা চলছে'
                    : 'Testing microphone'
                  : language === 'bn'
                    ? 'ওয়েভফর্ম / অ্যাম্প্লিটিউড প্রিভিউ'
                    : 'Waveform / amplitude preview'}
          </span>
          <span className="font-mono text-violet-300 tabular-nums">
            {elapsedSec.toFixed(1)}s
            {phase === 'testing_mic' ? ` · ${micTestLevel}%` : ''}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          width={640}
          height={92}
          className="h-[88px] w-full rounded-lg border border-[#243058] bg-[#070B18]"
          aria-label={language === 'bn' ? 'অডিও ওয়েভফর্ম' : 'Audio waveform preview'}
        />
      </div>

      {/* Explicit Controls (Never Auto-Starts) */}
      <div className="flex flex-wrap items-center gap-2">
        {phase !== 'recording' && phase !== 'paused' && phase !== 'testing_mic' && (
          <>
            <button
              type="button"
              data-testid="voice-test-mic-btn"
              onClick={handleTestMicrophone}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E3C6C] bg-[#131C3A] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'মাইক্রোফোন টেস্ট' : 'Test Microphone'}</span>
            </button>
            <button
              type="button"
              data-testid="voice-start-btn"
              onClick={handleStartRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'রেকর্ড শুরু করুন' : 'Start Recording'}</span>
            </button>
          </>
        )}

        {phase === 'testing_mic' && (
          <button
            type="button"
            onClick={handleStopMicTest}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400 bg-sky-950/50 px-4 py-2 text-xs font-semibold text-sky-200"
          >
            <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'bn' ? 'টেস্ট বন্ধ করুন' : 'Stop Mic Test'}</span>
          </button>
        )}

        {(phase === 'recording' || phase === 'paused') && (
          <>
            {capabilities.canPause && (
              <button
                type="button"
                onClick={handlePauseResume}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-950/40 px-3.5 py-2 text-xs font-semibold text-amber-200"
              >
                {phase === 'paused' ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{language === 'bn' ? 'পুনরায় চালু' : 'Resume'}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{language === 'bn' ? 'বিরতি' : 'Pause'}</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handleStopRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'রেকর্ড থামান' : 'Stop'}</span>
            </button>
          </>
        )}

        {audioUrl && phase === 'recorded' && (
          <>
            <button
              type="button"
              disabled={savedBusy || !capabilities.hasIndexedDb}
              onClick={handleSaveToIndexedDb}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'লোকালি সেভ করুন' : 'Save Locally'}</span>
            </button>
            <button
              type="button"
              onClick={handleDeleteCurrentTake}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-950/30 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'মুছে ফেলুন' : 'Delete'}</span>
            </button>
          </>
        )}
      </div>

      {/* Status & Error Notices */}
      {errorMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 px-3.5 py-2.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}
      {statusMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Playback */}
      {audioUrl && (
        <div className="space-y-1 rounded-lg border border-[#1E2747] bg-[#0F1629] p-3">
          <div className="text-[11px] font-semibold text-slate-300">
            {language === 'bn' ? 'নিজের রেকর্ডিং শুনুন (লোকাল প্লেব্যাক)' : 'Playback your take (local only)'}
          </div>
          <audio controls src={audioUrl} className="w-full" />
        </div>
      )}

      {/* Honest Local Amplitude Indicators */}
      {metrics && (
        <div className="space-y-2 rounded-lg border border-[#1E2747] bg-[#0F1629] p-3.5">
          <div className="text-xs font-bold text-white">
            {language === 'bn' ? 'লোকাল অডিও নির্দেশক (আনুমানিক)' : 'Local Audio Indicators (Approximate)'}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="rounded-md bg-[#0B1124] p-2.5">
              <div className="text-[10px] text-slate-400">{language === 'bn' ? 'সময়কাল' : 'Duration'}</div>
              <div className="font-mono font-bold text-white tabular-nums">{metrics.durationSec.toFixed(1)}s</div>
            </div>
            <div className="rounded-md bg-[#0B1124] p-2.5">
              <div className="text-[10px] text-slate-400">{language === 'bn' ? 'গড় / সর্বোচ্চ লেভেল' : 'Avg / Peak'}</div>
              <div className="font-mono font-bold text-white tabular-nums">
                {metrics.avgRelativeAmplitude.toFixed(2)} / {metrics.peakRelativeAmplitude.toFixed(2)}
              </div>
            </div>
            <div className="rounded-md bg-[#0B1124] p-2.5">
              <div className="text-[10px] text-slate-400">{language === 'bn' ? 'আনুমানিক বিরতি' : 'Approx Pauses'}</div>
              <div className="font-mono font-bold text-white tabular-nums">
                {metrics.approximatePauseCount} ({metrics.approximatePauseDurationSec.toFixed(1)}s)
              </div>
            </div>
            <div className="rounded-md bg-[#0B1124] p-2.5">
              <div className="text-[10px] text-slate-400">{language === 'bn' ? 'বিরতির শতাংশ' : 'Pause %'}</div>
              <div className="font-mono font-bold text-white tabular-nums">
                {metrics.approximatePausePercent}%
              </div>
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">{metrics.limitationNote[language]}</p>
        </div>
      )}

      {/* Optional Manual Transcript + Approximate WPM */}
      <div className="space-y-2 rounded-lg border border-[#1E2747] bg-[#0F1629] p-3.5">
        <label className="text-xs font-bold text-white">
          {language === 'bn'
            ? 'ঐচ্ছিক ম্যানুয়াল ট্রান্সক্রিপ্ট (আনুমানিক গতি ও এআই টেক্সট ফিডব্যাকের জন্য)'
            : 'Optional manual transcript (for approximate pace & text-only AI coaching)'}
        </label>
        <textarea
          rows={3}
          value={transcript}
          onChange={(e) => {
            const val = e.target.value;
            setTranscript(val);
            if (metrics && currentSessionId && completedAt) {
              emitPracticeUpdate({
                sessionId: currentSessionId,
                durationSec: elapsedSec,
                mimeType: recordedMimeType,
                localMetrics: metrics,
                transcriptText: val,
                checks: selfReviewChecks,
                note: selfReviewNote,
                completedIso: completedAt,
                aiText: aiFeedback ?? undefined,
              });
            }
          }}
          placeholder={
            language === 'bn'
              ? 'আপনি যা বলেছেন তা এখানে লিখতে পারেন (কোনো অডিও ট্রান্সক্রিপ্ট সার্ভারে স্বয়ংক্রিয়ভাবে যায় না)…'
              : 'Optionally type what you said (no audio is auto-uploaded or auto-transcribed)…'
          }
          className="w-full rounded-lg border border-[#2C3966] bg-[#0B1124] p-2.5 text-xs text-white"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>{liveSpeakingRate.note[language]}</span>
          {liveSpeakingRate.estimatedWpm !== null && (
            <span className="font-mono font-semibold text-violet-300 tabular-nums">
              ~{liveSpeakingRate.estimatedWpm} {language === 'bn' ? 'শব্দ/মিনিট' : 'tok/min'}
            </span>
          )}
        </div>
      </div>

      {/* Self-Review Checklist */}
      <div className="space-y-2 rounded-lg border border-[#1E2747] bg-[#0F1629] p-3.5">
        <div className="text-xs font-bold text-white">
          {language === 'bn' ? 'নিজস্ব মূল্যায়ন চেকলিস্ট (Self-Review)' : 'Self-Review Checklist'}
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {VOICE_SELF_REVIEW_CHECKS.map((item) => {
            const checked = selfReviewChecks.includes(item.id);
            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-[#243058] bg-[#0B1124] px-2.5 py-2 text-xs text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSelfCheck(item.id)}
                  className="h-3.5 w-3.5 accent-violet-600"
                />
                <span>{item.label[language]}</span>
              </label>
            );
          })}
        </div>
        {!compact && (
          <input
            type="text"
            value={selfReviewNote}
            onChange={(e) => setSelfReviewNote(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'ঐচ্ছিক নোট: পরের টেক-এ কী পরিবর্তন করবেন?'
                : 'Optional note: one small improvement for your next take?'
            }
            className="w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
          />
        )}
      </div>

      {/* Deterministic Local Coaching Feedback */}
      {deterministicFeedbackText && (
        <div className="rounded-lg border border-violet-500/40 bg-[#131C3A] p-3.5 text-xs text-slate-200">
          <div className="font-bold text-violet-300">
            {language === 'bn' ? 'লোকাল কোচিং মতামত (ডিটারমিনিস্টিক)' : 'Local Deterministic Coaching'}
          </div>
          <p className="mt-1 leading-relaxed">{deterministicFeedbackText}</p>
        </div>
      )}

      {/* Optional Consent-Based Gemini Text Feedback */}
      <div className="space-y-2 rounded-lg border border-[#243058] bg-[#0F1629] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-200">
            {language === 'bn'
              ? 'ঐচ্ছিক এআই টেক্সট ফিডব্যাক (সম্মতি সাপেক্ষে)'
              : 'Optional AI Text Coaching (Consent Required)'}
          </div>
          <button
            type="button"
            data-testid="request-voice-ai-btn"
            disabled={!aiConfigured || transcript.trim().length < 5 || aiBusy}
            onClick={() => {
              setAiError(null);
              setConsentOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/70 bg-violet-950/50 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-600 hover:text-white disabled:opacity-40"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'bn' ? 'এআই ফিডব্যাক চান' : 'Request AI Feedback'}</span>
          </button>
        </div>
        {!aiConfigured && (
          <p className="text-[11px] text-slate-400">
            {language === 'bn'
              ? 'সার্ভারে জেমিনি কনফিগার করা না থাকায় ডিফল্ট লোকাল কোচিং চালু আছে।'
              : 'Gemini is not configured on the server; default local coaching remains active.'}
          </p>
        )}
        {aiError && <p className="text-xs text-amber-300">{aiError}</p>}
        {aiFeedback && (
          <div className="rounded-md border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs text-emerald-100">
            <div className="font-semibold text-emerald-300">
              {language === 'bn' ? 'জেমিনি টেক্সট কোচিং (অডিও পাঠানো হয়নি)' : 'Gemini Text Feedback (No audio sent)'}
            </div>
            <p className="mt-1 leading-relaxed">{aiFeedback}</p>
          </div>
        )}
      </div>

      {/* Explicit In-App Consent Review Panel (never window.confirm) */}
      {consentOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="space-y-3 rounded-xl border border-amber-500/60 bg-[#141A30] p-4 text-xs"
        >
          <div className="font-bold text-amber-300">
            {language === 'bn'
              ? 'পাঠানোর আগে নিশ্চিত করুন (কোনো অডিও পাঠানো হবে না)'
              : 'Review Before Sending (NO Audio Will Be Sent)'}
          </div>
          <p className="text-slate-300">
            {language === 'bn'
              ? 'নিচের শুধুমাত্র লিখিত ট্রান্সক্রিপ্টটি জেমিনি সার্ভারে পাঠানো হবে। কোনো অডিও বা রেকর্ডিং পাঠানো হবে না। এআই মতামত মাঝে মাঝে ভুল বা অসম্পূর্ণ হতে পারে।'
              : 'ONLY the typed transcript below will be sent to the server Gemini route. No audio recording is uploaded. AI feedback may be inaccurate.'}
          </p>
          <div className="max-h-28 overflow-y-auto rounded-lg border border-[#2C3966] bg-[#0B1124] p-2.5 text-slate-200 whitespace-pre-wrap">
            {transcript.trim()}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setConsentOpen(false)}
              className="rounded-lg border border-[#2C3966] px-3.5 py-1.5 font-semibold text-slate-200"
            >
              {language === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="button"
              disabled={aiBusy}
              onClick={handleConfirmAiFeedback}
              className="rounded-lg bg-violet-600 px-4 py-1.5 font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
            >
              {aiBusy
                ? '…'
                : language === 'bn'
                  ? 'নিশ্চিত ও পাঠান (শুধু টেক্সট)'
                  : 'Confirm & Send Text Only'}
            </button>
          </div>
        </div>
      )}

      {/* Local IndexedDB Saved Recordings Manager */}
      {!compact && (
        <div className="space-y-2.5 rounded-lg border border-[#1E2747] bg-[#0F1629] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-white">
              {language === 'bn'
                ? `ডিভাইসে সংরক্ষিত অডিও (${savedRecordings.length})`
                : `Saved On This Device (${savedRecordings.length})`}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              {storageEstimate.supported && (
                <span className="font-mono tabular-nums">
                  {formatBytes(storageEstimate.usageBytes)} / {formatBytes(storageEstimate.quotaBytes)}
                </span>
              )}
              {savedRecordings.length > 0 && (
                <button
                  type="button"
                  onClick={handleDeleteAllSaved}
                  className="font-semibold text-rose-300 hover:text-rose-200"
                >
                  {language === 'bn' ? 'সব মুছুন' : 'Delete All'}
                </button>
              )}
            </div>
          </div>

          {savedRecordings.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              {language === 'bn'
                ? 'এখনো কোনো অডিও IndexedDB-তে সংরক্ষিত হয়নি। চাইলে রেকর্ড শেষে “লোকালি সেভ করুন” চাপুন।'
                : 'No audio blobs saved locally yet. Click “Save Locally” after recording if you want to keep a clip.'}
            </p>
          ) : (
            <div className="space-y-2">
              {savedRecordings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-md border border-[#243058] bg-[#0B1124] p-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">{item.promptTitle}</div>
                      <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {item.durationSec.toFixed(1)}s · {formatBytes(item.sizeBytes)} · {item.mimeType}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePlaySaved(item.id)}
                        className="rounded border border-[#2E3C6C] px-2.5 py-1 text-[11px] font-semibold text-violet-300 hover:border-violet-400"
                      >
                        {language === 'bn' ? 'শুনুন' : 'Play'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(item.id)}
                        aria-label={language === 'bn' ? 'মুছে ফেলুন' : 'Delete recording'}
                        className="rounded border border-rose-500/40 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {savedPlaybackUrl?.id === item.id && (
                    <audio controls src={savedPlaybackUrl.url} className="w-full" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
