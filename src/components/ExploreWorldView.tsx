import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  FIRST_SHOP_MISSION,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
  SHOPKEEPER_NPC,
  SHOP_DIALOGUE_TREE,
  SHOP_PRODUCTS,
} from '../data/shopMission';
import { translations } from '../data/translations';
import {
  applyValidatedDialogueChoice,
  canCompleteMission,
  createInitialMissionAttempt,
  getMissingMissionRequirements,
  hasEvent,
  recordMissionEvent,
  selectMissionProduct,
  submitChallengeAnswers,
  submitReflectionAnswers,
} from '../game/missionEngine';
import { completeMissionAndAwardXp } from '../game/progressionEngine';
import { WORLD_INTERACTABLES } from '../game/worldLayout';
import { askShopkeeperAi } from '../services/aiService';
import type {
  ActiveShopSession,
  ChatMessageEntry,
  DialogueChoice,
  Language,
  MissionAttempt,
  UserProfile,
  WorldInteractable,
} from '../types/domain';
import { NeighbourhoodScene } from '../world/NeighbourhoodScene';

interface ExploreWorldViewProps {
  language: Language;
  profile: UserProfile;
  aiConfigured: boolean;
  initialSession: ActiveShopSession | null;
  onSaveSession: (session: ActiveShopSession | null) => void;
  onExit: () => void;
  onMissionComplete: (
    updatedProfile: UserProfile,
    finalizedAttempt: MissionAttempt,
    xpNewlyAwarded: number,
  ) => void;
  onGoToProfile: () => void;
}

type ActiveModal =
  | null
  | 'products'
  | 'dialogue'
  | 'bench'
  | 'reflection'
  | 'challenge'
  | 'result';

type ChatLogItem = ChatMessageEntry;

export function ExploreWorldView({
  language,
  profile,
  aiConfigured,
  initialSession,
  onSaveSession,
  onExit,
  onMissionComplete,
  onGoToProfile,
}: ExploreWorldViewProps) {
  const t = translations[language];
  const [attempt, setAttempt] = useState<MissionAttempt>(() =>
    initialSession?.attempt ?? createInitialMissionAttempt(FIRST_SHOP_MISSION.id),
  );
  const [nearest, setNearest] = useState<WorldInteractable | null>(null);
  const [hudExpanded, setHudExpanded] = useState(true);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [completionError, setCompletionError] = useState<string[] | null>(null);

  // Dialogue state (resumed from persisted session when available)
  const [currentNodeId, setCurrentNodeId] = useState(
    () => initialSession?.currentNodeId ?? 'root',
  );
  const [chatLog, setChatLog] = useState<ChatLogItem[]>(() =>
    initialSession?.chatLog && initialSession.chatLog.length > 0
      ? initialSession.chatLog
      : [
          {
            role: 'npc',
            text: SHOP_DIALOGUE_TREE.root.npcText[language],
            source: 'deterministic',
            note: SHOP_DIALOGUE_TREE.root.coachingNote?.[language],
          },
        ],
  );
  const [aiInput, setAiInput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Reflection & challenge state (resumed from persisted drafts)
  const [reflectionDraft, setReflectionDraft] = useState<Record<string, string>>(
    () => initialSession?.reflectionDraft ?? {},
  );
  const [challengeDraft, setChallengeDraft] = useState<Record<string, string>>(
    () => initialSession?.challengeDraft ?? {},
  );
  const [lastResult, setLastResult] = useState<{
    attempt: MissionAttempt;
    xpNewlyAwarded: number;
  } | null>(null);

  // Keep root greeting language synced if user switches before interacting
  useEffect(() => {
    setChatLog((prev) =>
      prev.length === 1 && prev[0].role === 'npc'
        ? [
            {
              role: 'npc',
              text: SHOP_DIALOGUE_TREE.root.npcText[language],
              source: 'deterministic',
              note: SHOP_DIALOGUE_TREE.root.coachingNote?.[language],
            },
          ]
        : prev,
    );
  }, [language]);

  // Persist active unfinished shop session so users can reload & Resume Mission
  useEffect(() => {
    if (attempt.state === 'COMPLETED') {
      return;
    }
    const hasProgress =
      attempt.events.length > 1 ||
      currentNodeId !== 'root' ||
      Object.keys(reflectionDraft).length > 0 ||
      Object.keys(challengeDraft).length > 0;
    if (hasProgress) {
      onSaveSession({
        attempt,
        currentNodeId,
        chatLog,
        reflectionDraft,
        challengeDraft,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [attempt, currentNodeId, chatLog, reflectionDraft, challengeDraft, onSaveSession]);

  const handleEnteredShop = useCallback(() => {
    setAttempt((prev) =>
      hasEvent(prev, 'ENTERED_SHOP') ? prev : recordMissionEvent(prev, 'ENTERED_SHOP'),
    );
  }, []);

  const openDialogue = useCallback(() => {
    setActiveModal('dialogue');
  }, []);

  const handleInteract = useCallback(
    (item: WorldInteractable) => {
      if (item.id === 'shop_entrance') {
        handleEnteredShop();
        setAttempt((prev) => recordMissionEvent(prev, 'EXPLORED_SHELF'));
        setActiveModal('products');
      } else if (item.id === 'product_shelf' || item.id === 'soap_product') {
        setAttempt((prev) => recordMissionEvent(prev, 'EXPLORED_SHELF'));
        setActiveModal('products');
      } else if (item.id === 'shop_counter' || item.id === 'shopkeeper_npc') {
        handleEnteredShop();
        openDialogue();
      } else if (item.id === 'public_bench') {
        setAttempt((prev) => recordMissionEvent(prev, 'INTERACTED_BENCH'));
        setActiveModal('bench');
      }
    },
    [handleEnteredShop, openDialogue],
  );

  const handleSelectProduct = (productId: string) => {
    setAttempt((prev) => selectMissionProduct(prev, productId));
  };

  const handleDialogueChoice = (choice: DialogueChoice) => {
    const validated = applyValidatedDialogueChoice(attempt, currentNodeId, choice.id);
    if (!validated.accepted || !validated.choice) {
      return;
    }
    setAttempt(validated.attempt);
    const nextNode = SHOP_DIALOGUE_TREE[validated.nextNodeId];
    setChatLog((prev) => [
      ...prev,
      { role: 'user', text: validated.choice!.label[language] },
      ...(nextNode
        ? [
            {
              role: 'npc' as const,
              text: nextNode.npcText[language],
              source: 'deterministic' as const,
              note: nextNode.coachingNote?.[language],
            },
          ]
        : []),
    ]);
    setCurrentNodeId(validated.nextNodeId);
    setCompletionError(null);
  };

  const handleAskLiveAi = async () => {
    const q = aiInput.trim();
    if (!q || aiBusy) return;
    setAiBusy(true);
    setAiError(null);
    const selectedProduct = SHOP_PRODUCTS.find((p) => p.id === attempt.selectedProductId);
    const res = await askShopkeeperAi({
      question: q,
      language,
      selectedProductName: selectedProduct?.name[language],
      history: chatLog.slice(-6).map((c) => ({ role: c.role, text: c.text })),
    });
    setAiBusy(false);

    if (!res.ok || !res.reply) {
      setAiError(res.error ?? t.world.dialogue.aiUnavailableNotice);
      return;
    }

    setAttempt((prev) => recordMissionEvent(prev, 'AI_DIALOGUE_TURN', q.slice(0, 80)));
    setChatLog((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'npc', text: res.reply!, source: 'gemini_live' },
    ]);
    setAiInput('');
  };

  const handleSubmitReflection = () => {
    setAttempt((prev) => submitReflectionAnswers(prev, reflectionDraft));
    setActiveModal('challenge');
  };

  const handleCompleteMission = () => {
    const withReflection = submitReflectionAnswers(attempt, reflectionDraft);
    const readyAttempt = submitChallengeAnswers(withReflection, challengeDraft);
    if (!canCompleteMission(readyAttempt)) {
      const missing = getMissingMissionRequirements(readyAttempt);
      setCompletionError(missing);
      setAttempt(readyAttempt);
      return;
    }
    setCompletionError(null);
    const { profile: updatedProfile, finalizedAttempt, xpNewlyAwarded } =
      completeMissionAndAwardXp(
        profile,
        readyAttempt,
        FIRST_SHOP_MISSION.xpReward,
        FIRST_SHOP_MISSION.skillIds,
      );
    setAttempt(finalizedAttempt);
    setLastResult({ attempt: finalizedAttempt, xpNewlyAwarded });
    onSaveSession(null);
    onMissionComplete(updatedProfile, finalizedAttempt, xpNewlyAwarded);
    setActiveModal('result');
  };

  const handleRestartMission = () => {
    onSaveSession(null);
    setAttempt(createInitialMissionAttempt(FIRST_SHOP_MISSION.id));
    setCurrentNodeId('root');
    setChatLog([
      {
        role: 'npc',
        text: SHOP_DIALOGUE_TREE.root.npcText[language],
        source: 'deterministic',
        note: SHOP_DIALOGUE_TREE.root.coachingNote?.[language],
      },
    ]);
    setReflectionDraft({});
    setChallengeDraft({});
    setCompletionError(null);
    setLastResult(null);
    setActiveModal(null);
    setResetSignal((n) => n + 1);
  };

  const currentNode = SHOP_DIALOGUE_TREE[currentNodeId] ?? SHOP_DIALOGUE_TREE.root;
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');
  const selectedProduct = SHOP_PRODUCTS.find((p) => p.id === attempt.selectedProductId);
  const allReflectionAnswered = REFLECTION_QUESTIONS.every((q) => Boolean(reflectionDraft[q.id]));
  const allChallengeAnswered = KNOWLEDGE_CHALLENGE_QUESTIONS.every((q) =>
    Boolean(challengeDraft[q.id]),
  );

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#070B18]"
      data-mission-state={attempt.state}
    >
      {/* Interactive 3D Neighbourhood Canvas */}
      <NeighbourhoodScene
        language={language}
        onNearestInteractableChange={setNearest}
        onEnteredShop={handleEnteredShop}
        onInteract={handleInteract}
        resetSignal={resetSignal}
        pausedByOverlay={activeModal !== null}
      />

      {/* Top-Left Compact Mission HUD (solid rgba surface — NO backdrop-blur over WebGL!) */}
      <div className="pointer-events-none fixed left-3 right-3 top-3 z-10 flex items-start justify-between gap-3 sm:left-4 sm:right-4 sm:top-4">
        <div className="pointer-events-auto max-w-[275px] rounded-xl border border-[#263156] bg-[#0B1124]/95 p-3 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.world.exitToHome}</span>
            </button>
            <button
              type="button"
              onClick={() => setHudExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-white"
            >
              <span>{hudExpanded ? t.world.hideHud : t.world.showHud}</span>
              {hudExpanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {hudExpanded && (
            <div className="mt-2.5 border-t border-[#1E2747] pt-2.5">
              <div className="text-[11px] font-semibold text-violet-300">
                {t.world.currentObjective}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-100">
                {t.world.objectives[attempt.state]}
              </p>
              {selectedProduct && (
                <p className="mt-1.5 text-[11px] text-amber-300">
                  {t.world.productSelectedLabel}: {selectedProduct.name[language]} (৳
                  {selectedProduct.priceBdt})
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleInteract(WORLD_INTERACTABLES[1])}
                  className="inline-flex items-center gap-1 rounded-md border border-[#2C3966] bg-[#151D38] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-violet-400"
                >
                  <ShoppingBag className="h-3 w-3 text-amber-400" aria-hidden="true" />
                  <span>{language === 'bn' ? 'তাক দেখুন' : 'Shelf'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleInteract(WORLD_INTERACTABLES[4])}
                  className="inline-flex items-center gap-1 rounded-md border border-[#2C3966] bg-[#151D38] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-violet-400"
                >
                  <MessageSquare className="h-3 w-3 text-violet-400" aria-hidden="true" />
                  <span>{language === 'bn' ? 'রহিম চাচা' : 'Shopkeeper'}</span>
                </button>
                {madeDecision && attempt.state !== 'COMPLETED' && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('reflection')}
                    className="rounded-md bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-500"
                  >
                    {t.world.dialogue.proceedReflection}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestartMission}
                  title={t.world.restartMission}
                  className="inline-flex items-center gap-1 rounded-md border border-[#263156] px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 hidden text-[11px] text-slate-400 md:block">
                {t.world.controlsHintDesktop}
              </p>
            </div>
          )}
        </div>

        {/* Top-Right Compact Place Indicator */}
        <div className="hidden rounded-lg border border-[#263156] bg-[#0B1124]/92 px-3 py-2 text-right sm:block">
          <div className="text-xs font-bold text-white">{t.world.shopSign}</div>
          <div className="text-[11px] text-slate-400">
            {t.status.placeholderAssets} · {t.status.demoPrices}
          </div>
        </div>
      </div>

      {/* Contextual Proximity Interaction Prompt (center-bottom above touch controls) */}
      {!activeModal && nearest && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-10 flex justify-center px-4 md:bottom-8">
          <button
            type="button"
            onClick={() => handleInteract(nearest)}
            className="pointer-events-auto flex min-h-[48px] items-center gap-3 rounded-xl border border-violet-400/70 bg-[#121936]/95 px-5 py-2.5 text-left shadow-xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-violet-600 font-mono text-xs font-bold text-white">
              E
            </span>
            <div>
              <div className="text-xs font-bold text-white">{nearest.label[language]}</div>
              <div className="text-[11px] text-violet-300">{nearest.actionHint[language]}</div>
            </div>
          </button>
        </div>
      )}

      {/* Product Shelf Inspection Modal */}
      {activeModal === 'products' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2A3764] bg-[#0F1629] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-amber-400">{t.status.demoPrices}</div>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {t.world.productInspectionTitle}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t.world.close}
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-[#1C2647] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {SHOP_PRODUCTS.map((product) => {
                const isSelected = attempt.selectedProductId === product.id;
                return (
                  <div
                    key={product.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? 'border-violet-500 bg-[#182047]'
                        : 'border-[#243058] bg-[#0B1124]'
                    }`}
                  >
                    <div>
                      <div
                        className="mb-3 h-2 w-12 rounded-sm"
                        style={{ backgroundColor: product.boxColorHex }}
                      />
                      <h3 className="text-sm font-bold text-white">{product.name[language]}</h3>
                      <div className="mt-1.5 text-lg font-extrabold text-amber-400 tabular-nums">
                        ৳{product.priceBdt}
                      </div>
                      <div className="mt-1 text-xs text-slate-300">{product.expiryLabel[language]}</div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {product.features[language]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectProduct(product.id)}
                      className={`mt-4 w-full rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#1C2647] text-slate-100 hover:bg-violet-600'
                      }`}
                    >
                      {isSelected ? t.world.productSelectedLabel : t.world.selectProductBtn}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[#1E2747] pt-4">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-[#2C3966] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1C2647]"
              >
                {t.world.close}
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('dialogue')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'bn' ? 'রহিম চাচার সাথে কথা বলুন' : 'Speak with Rahim Chacha'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bench Observation Modal */}
      {activeModal === 'bench' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#2A3764] bg-[#0F1629] p-6">
            <h2 className="text-lg font-bold text-white">{t.world.benchRestTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{t.world.benchRestBody}</p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="mt-5 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              {t.world.close}
            </button>
          </div>
        </div>
      )}

      {/* Branching Shopkeeper NPC Dialogue Modal */}
      {activeModal === 'dialogue' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-2xl border border-[#2A3764] bg-[#0F1629] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#1E2747] pb-3">
              <div>
                <div className="text-xs text-violet-300">
                  {SHOPKEEPER_NPC.name[language]} · {SHOPKEEPER_NPC.role[language]}
                </div>
                <h2 className="text-lg font-bold text-white">{t.world.dialogue.title}</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {aiConfigured ? t.world.dialogue.liveAiBadge : t.world.dialogue.demoBadge}
                  <span className="mx-1.5 text-slate-600">·</span>
                  {t.status.demoPrices}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.world.close}
                onClick={() => setActiveModal(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-[#1C2647] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Conversation History */}
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {chatLog.map((entry, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl px-4 py-3 text-sm ${
                    entry.role === 'npc'
                      ? 'border border-[#243058] bg-[#151D38] text-slate-100'
                      : 'ml-auto max-w-[85%] bg-violet-600/90 text-white'
                  }`}
                >
                  <div className="mb-1 text-[11px] font-medium text-slate-400">
                    {entry.role === 'npc'
                      ? `${SHOPKEEPER_NPC.name[language]} (${
                          entry.source === 'gemini_live'
                            ? t.world.dialogue.liveAiBadge
                            : t.world.dialogue.demoBadge
                        })`
                      : t.world.dialogue.youSaid}
                  </div>
                  <p className="leading-relaxed">{entry.text}</p>
                  {entry.note && (
                    <p className="mt-2 border-t border-[#243058] pt-1.5 text-xs text-amber-300">
                      {t.world.dialogue.coachingPrefix}: {entry.note}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Branching Deterministic Choices */}
            <div className="mt-4 space-y-2 border-t border-[#1E2747] pt-3">
              {!currentNode.isEnd ? (
                <div className="grid grid-cols-1 gap-2">
                  {currentNode.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleDialogueChoice(choice)}
                      className="rounded-lg border border-[#2C3966] bg-[#0B1124] px-4 py-2.5 text-left text-xs font-medium text-slate-100 transition-colors hover:border-violet-400 hover:bg-[#19234A] sm:text-sm"
                    >
                      {choice.label[language]}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="rounded-lg border border-[#2C3966] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1C2647]"
                  >
                    {t.world.dialogue.backToShop}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal('reflection')}
                    className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500"
                  >
                    {t.world.dialogue.proceedReflection}
                  </button>
                </div>
              )}

              {/* Optional Server-Side Gemini Question Box */}
              {aiConfigured ? (
                <div className="pt-2">
                  <label className="text-[11px] font-medium text-slate-400">
                    {t.world.dialogue.aiPromptLabel}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder={t.world.dialogue.aiPromptPlaceholder}
                      className="flex-1 rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white placeholder-slate-500"
                    />
                    <button
                      type="button"
                      onClick={handleAskLiveAi}
                      disabled={aiBusy || !aiInput.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{aiBusy ? t.world.dialogue.aiSending : t.world.dialogue.askAiBtn}</span>
                    </button>
                  </div>
                  {aiError && <p className="mt-1 text-xs text-amber-400">{aiError}</p>}
                </div>
              ) : (
                <p className="pt-1 text-[11px] text-slate-400">
                  {t.world.dialogue.aiUnavailableNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reflection Modal */}
      {activeModal === 'reflection' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2A3764] bg-[#0F1629] p-6">
            <h2 className="text-xl font-bold text-white">{t.world.reflection.title}</h2>
            <p className="mt-1 text-sm text-slate-300">{t.world.reflection.subtitle}</p>
            <div className="mt-5 space-y-5">
              {REFLECTION_QUESTIONS.map((q) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm font-semibold text-white">{q.prompt[language]}</p>
                  {q.options.map((opt) => {
                    const selected = reflectionDraft[q.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setReflectionDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                          selected
                            ? 'border-violet-500 bg-[#1B234D] text-white'
                            : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                        }`}
                      >
                        <div>{opt.label[language]}</div>
                        {selected && (
                          <div className="mt-1.5 text-xs text-amber-300">
                            {opt.insight[language]}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-[#2C3966] px-4 py-2 text-sm text-slate-300 hover:bg-[#1C2647]"
              >
                {t.world.close}
              </button>
              <button
                type="button"
                disabled={!allReflectionAnswered}
                onClick={handleSubmitReflection}
                className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
              >
                {t.world.reflection.continueToChallenge}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Knowledge Challenge Modal */}
      {activeModal === 'challenge' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2A3764] bg-[#0F1629] p-6">
            <h2 className="text-xl font-bold text-white">{t.world.challenge.title}</h2>
            <p className="mt-1 text-sm text-slate-300">{t.world.challenge.subtitle}</p>
            <div className="mt-5 space-y-5">
              {KNOWLEDGE_CHALLENGE_QUESTIONS.map((q) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-sm font-semibold text-white">{q.prompt[language]}</p>
                  {q.options.map((opt) => {
                    const selected = challengeDraft[q.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setChallengeDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                          selected
                            ? opt.isCorrect
                              ? 'border-emerald-500 bg-emerald-950/50 text-white'
                              : 'border-amber-500 bg-amber-950/40 text-white'
                            : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                        }`}
                      >
                        <div>{opt.label[language]}</div>
                        {selected && (
                          <div className="mt-1.5 text-xs text-slate-200">
                            {opt.isCorrect
                              ? `${t.world.challenge.correct}: `
                              : `${t.world.challenge.incorrect}: `}
                            {opt.explanation[language]}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            {completionError && completionError.length > 0 && (
              <div className="mt-4 rounded-lg border border-amber-500/60 bg-amber-950/40 p-3 text-xs text-amber-200">
                <div className="font-bold">
                  {language === 'bn'
                    ? 'মিশন সম্পন্ন করতে নিচের আবশ্যিক ধাপগুলো বাকি আছে:'
                    : 'Complete these required objectives before finishing the mission:'}
                </div>
                <div className="mt-1 font-mono text-[11px]">{completionError.join(' · ')}</div>
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-[#2C3966] px-4 py-2 text-sm text-slate-300 hover:bg-[#1C2647]"
              >
                {t.world.close}
              </button>
              <button
                type="button"
                disabled={!allChallengeAnswered}
                onClick={handleCompleteMission}
                className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
              >
                {t.world.challenge.submitMission}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completion Result & Transparent Assessment Modal */}
      {activeModal === 'result' && lastResult?.attempt.assessment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#070B18]/90 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2A3764] bg-[#0F1629] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E2747] pb-4">
              <div>
                <div className="text-xs font-semibold text-emerald-400">
                  {t.world.result.completedStatus}
                </div>
                <h2 className="mt-1 text-2xl font-extrabold text-white">
                  {t.world.result.title}
                </h2>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-xs text-slate-400">{t.world.result.overallScore}</div>
                <div className="text-3xl font-extrabold text-violet-300">
                  {lastResult.attempt.assessment.overallScore}/100
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#243058] bg-[#0B1124] px-4 py-3 text-sm">
              {lastResult.xpNewlyAwarded > 0 ? (
                <span className="font-bold text-amber-400 tabular-nums">
                  {t.world.result.xpAwarded}: +{lastResult.xpNewlyAwarded} XP
                </span>
              ) : (
                <span className="text-slate-300">{t.world.result.xpAlreadyEarned}</span>
              )}
            </div>

            <h3 className="mt-5 text-sm font-bold text-white">
              {t.world.result.breakdownHeading}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {lastResult.attempt.assessment.dimensions.map((d) => (
                <div
                  key={d.key}
                  className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-white">{d.label[language]}</span>
                    <span className="text-sm font-extrabold text-violet-300 tabular-nums">
                      {d.score}/100
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-emerald-400">
                    {d.levelLabel[language]}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {d.reason[language]}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-bold text-emerald-400">
                  {t.world.result.strengthsHeading}
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {lastResult.attempt.assessment.strengths.map((s, idx) => (
                    <li key={idx}>• {s[language]}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-400">
                  {t.world.result.improvementsHeading}
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {lastResult.attempt.assessment.improvements.map((s, idx) => (
                    <li key={idx}>• {s[language]}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              {t.world.result.nextActivityHeading}:{' '}
              <strong className="text-slate-200">
                {lastResult.attempt.assessment.recommendedNext[language]}
              </strong>
            </p>
            <p className="mt-2 text-[11px] text-slate-500">
              {t.world.result.methodDisclaimer}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-[#2C3966] px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-[#1C2647]"
              >
                {t.world.result.returnWorld}
              </button>
              <button
                type="button"
                onClick={onGoToProfile}
                className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500"
              >
                {t.world.result.viewProfile}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
