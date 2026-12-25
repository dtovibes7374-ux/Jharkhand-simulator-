import React, { useState } from 'react';
import { Check, Shirt, ShoppingBag, X } from 'lucide-react';
import { gameActions, useGameStore } from '../GameState';
import { getStoreById, type StoreProduct } from '../city/StoreCatalog';

export const StoreModal: React.FC = () => {
  const overlay = useGameStore((s) => s.overlay);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const activeStoreId = useGameStore((s) => s.activeStoreId);
  const money = useGameStore((s) => s.money);
  const spendMoney = useGameStore((s) => s.spendMoney);
  const addInventoryItem = useGameStore((s) => s.addInventoryItem);
  const healPlayer = useGameStore((s) => s.healPlayer);
  const customization = useGameStore((s) => s.customization);
  const setCustomization = useGameStore((s) => s.setCustomization);
  const unlockCloth = useGameStore((s) => s.unlockCloth);
  const unlockAccessory = useGameStore((s) => s.unlockAccessory);
  const pushNotification = useGameStore((s) => s.pushNotification);

  const [tryingId, setTryingId] = useState<string | null>(null);

  if (overlay !== 'store') return null;
  const store = getStoreById(activeStoreId);
  if (!store) return null;

  const closeStore = () => {
    // Cancel any unpurchased live trial preview cleanly
    if (tryingId) {
      gameActions.previewOutfit?.(null);
      setTryingId(null);
    }
    setOverlay('none');
  };

  const handleTryOn = (product: StoreProduct) => {
    if (!product.outfitPatch) return;
    const previewCfg = { ...customization, ...product.outfitPatch };
    setTryingId(product.id);
    gameActions.previewOutfit?.(previewCfg);
    pushNotification(`Trying ${product.name} in Changing Room`, 'info');
  };

  const handleBuy = (product: StoreProduct) => {
    if (!spendMoney(product.price, `${store.name}: ${product.name}`)) return;
    addInventoryItem(product.id, 1);
    if (product.healthRestore) healPlayer(product.healthRestore);
    if (product.unlockClothId) unlockCloth(product.unlockClothId);
    if (product.unlockAccId) unlockAccessory(product.unlockAccId);
    if (product.outfitPatch) {
      const nextCfg = { ...customization, ...product.outfitPatch };
      setCustomization(nextCfg);
      gameActions.applyCustomization?.(nextCfg);
      setTryingId(null);
    }
    // Hand branded 3D shopping bag directly to the player!
    gameActions.holdShoppingBag?.(store.name, product.bagColor || store.bagColor);
    gameActions.playCash?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/55 p-3">
      <div className="flex h-[min(90vh,560px)] w-[min(94vw,430px)] flex-col overflow-hidden rounded-2xl border border-amber-500/35 bg-slate-950/95 text-white shadow-2xl">
        {/* Store Header */}
        <div
          className="flex items-start justify-between border-b border-white/10 px-4 py-3"
          style={{ borderTop: `4px solid ${store.accentColor}` }}
        >
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{store.district === 'chatra' ? 'Chatra District Store' : 'Medininagar Store'}</span>
            </div>
            <h2 className="text-base font-black text-white">{store.name}</h2>
            <p className="text-xs text-zinc-300">{store.hindiName}</p>
          </div>
          <button
            type="button"
            onClick={closeStore}
            className="rounded-lg bg-white/10 p-1.5 text-zinc-200 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shopkeeper Greeting */}
        <div className="border-b border-white/10 bg-slate-900/90 px-4 py-2 text-xs">
          <div className="font-bold text-amber-300">{store.keeperName}:</div>
          <div className="text-zinc-100">{store.greetingHindi}</div>
          <div className="text-[11px] text-zinc-400">{store.greetingEnglish}</div>
        </div>

        {/* Wallet & Trial Indicator */}
        <div className="flex items-center justify-between bg-black/40 px-4 py-2 text-xs">
          <span className="font-bold text-emerald-400">Balance: ₹{money.toLocaleString('en-IN')}</span>
          {tryingId && (
            <button
              type="button"
              onClick={() => {
                gameActions.previewOutfit?.(null);
                setTryingId(null);
              }}
              className="rounded-lg bg-rose-600/80 px-2.5 py-1 text-[10px] font-bold text-white"
            >
              Exit Trial Preview
            </button>
          )}
        </div>

        {/* Product Shelves */}
        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {store.products.map((p) => {
            const isTrying = tryingId === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-xl border p-3 ${
                  isTrying ? 'border-amber-400 bg-amber-500/10' : 'border-white/10 bg-slate-900/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white">{p.name}</span>
                      {p.badge && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-400">{p.hindiName}</div>
                    <div className="mt-1 text-[11px] text-zinc-300">{p.description}</div>
                  </div>
                  <div className="text-right font-black text-emerald-400">
                    ₹{p.price.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="mt-2.5 flex gap-2">
                  {store.hasTrialRoom && p.outfitPatch && (
                    <button
                      type="button"
                      onClick={() => handleTryOn(p)}
                      className="flex items-center justify-center gap-1 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300"
                    >
                      <Shirt className="h-3.5 w-3.5" /> {isTrying ? 'Trying' : 'Try On'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleBuy(p)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-black text-black"
                  >
                    <Check className="h-3.5 w-3.5" /> {p.outfitPatch ? 'Buy & Equip' : 'Buy & Bag'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
