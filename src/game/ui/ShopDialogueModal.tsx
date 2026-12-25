import { Volume2, X } from 'lucide-react';
import { gameActions, useGameStore, type ShopItem } from '../GameState';

export function DialogueSubtitle() {
  const dialogue = useGameStore((s) => s.dialogue);
  const language = useGameStore((s) => s.settings.language);
  const setDialogue = useGameStore((s) => s.setDialogue);

  if (!dialogue) return null;

  return (
    <div className="fixed bottom-[132px] sm:bottom-[142px] left-1/2 -translate-x-1/2 z-30 w-[min(92vw,540px)] pointer-events-auto">
      <div className="hud-surface-strong rounded-xl px-4 py-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-amber-400">{dialogue.speaker}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{dialogue.category}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => gameActions.speakHindi?.(dialogue.text)}
              className="p-1 text-slate-300 hover:text-amber-300"
              aria-label="Replay Hindi voice"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDialogue(null)}
              className="p-1 text-slate-400 hover:text-white"
              aria-label="Dismiss dialogue"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {(language === 'both' || language === 'hindi') && (
          <p className="font-hindi text-sm sm:text-base font-medium text-white leading-snug">
            “{dialogue.text}”
          </p>
        )}
        {(language === 'both' || language === 'english') && (
          <p className="text-xs text-slate-300 mt-1">{dialogue.englishHint}</p>
        )}
      </div>
    </div>
  );
}

export function ShopDialogueModal() {
  const session = useGameStore((s) => s.shopSession);
  const money = useGameStore((s) => s.money);
  const setShopSession = useGameStore((s) => s.setShopSession);
  const spendMoney = useGameStore((s) => s.spendMoney);
  const healPlayer = useGameStore((s) => s.healPlayer);
  const addInventoryItem = useGameStore((s) => s.addInventoryItem);
  const inventory = useGameStore((s) => s.inventory);
  const pushNotification = useGameStore((s) => s.pushNotification);

  if (!session) return null;

  const currentLine = session.lines[session.lineIndex % session.lines.length];

  const handleNextLine = () => {
    const nextIdx = (session.lineIndex + 1) % session.lines.length;
    setShopSession({ ...session, lineIndex: nextIdx });
    gameActions.speakHindi?.(session.lines[nextIdx]);
  };

  const handleBuy = (item: ShopItem) => {
    if (!spendMoney(item.price)) {
      pushNotification(`Insufficient funds for ${item.name}`, 'warning');
      return;
    }
    addInventoryItem(item.id, 1);
    if (item.healthRestore) {
      healPlayer(item.healthRestore);
    }
    if (gameActions.playCash) {
      gameActions.playCash();
    } else {
      gameActions.playClick?.();
    }
    pushNotification(`Bought ${item.name} (-₹${item.price})`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="hud-surface-strong w-full max-w-lg rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <h3 className="font-display text-xl font-bold text-white">{session.shopName}</h3>
            <p className="font-hindi text-xs text-amber-400">{session.hindiTitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
              ₹{money}
            </span>
            <button
              type="button"
              onClick={() => {
                gameActions.playClick?.();
                setShopSession(null);
              }}
              className="min-h-[38px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              aria-label="Close shop"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Shopkeeper Hindi Conversation Box */}
        <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between gap-3">
          <p className="font-hindi text-sm sm:text-base text-white">“{currentLine}”</p>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => gameActions.speakHindi?.(currentLine)}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-amber-300"
              aria-label="Speak Hindi line"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextLine}
              className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white whitespace-nowrap"
            >
              Next Line
            </button>
          </div>
        </div>

        {/* Product List */}
        <div className="p-4 flex flex-col gap-2.5 max-h-[55vh] overflow-y-auto">
          {session.items.map((item) => {
            const canAfford = money >= item.price;
            const owned = inventory[item.id] || 0;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-white/5 border border-white/10"
              >
                <div>
                  <div className="text-sm font-semibold text-white">
                    {item.name}{' '}
                    <span className="font-hindi text-xs font-normal text-amber-300">
                      ({item.hindiName})
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    {item.description}
                    {owned > 0 ? ` · Owned: ${owned}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleBuy(item)}
                  disabled={!canAfford}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold font-mono tabular-nums whitespace-nowrap transition-colors ${
                    canAfford
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-95'
                      : 'bg-white/10 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Buy ₹{item.price}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
