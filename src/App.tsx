import { useEffect } from 'react';
import { GameCanvas } from './game/GameCanvas';
import { useGameStore } from './game/GameState';
import { GameHUD } from './game/ui/GameHUD';
import { MobileControls } from './game/ui/MobileControls';
import { FullMapModal } from './game/ui/MiniMap';
import { DialogueSubtitle, ShopDialogueModal } from './game/ui/ShopDialogueModal';
import {
  GarageModal,
  MainMenuOverlay,
  MissionsModal,
  PauseMenuOverlay,
  SettingsModal,
} from './game/ui/GameOverlays';
import {
  IntroOverlay,
  LoadingOverlay,
  LoginProfileModal,
  ProfileEditModal,
} from './game/ui/StartupFlow';
import { ShowroomModal } from './game/ui/ShowroomModal';
import { CharacterStudioModal } from './game/ui/CharacterStudioModal';
import { HornShopModal, VehicleCustomModal } from './game/ui/VehicleCustomModal';
import { AutoServiceModal, CarWashModal, HomeModal, JobsModal } from './game/ui/ServicesModals';
import { CameraAndDroneHUD, SmartphoneModal } from './game/ui/SmartphoneModal';
import { StoreModal } from './game/ui/StoreModal';
import { CutsceneOverlay, StoryEpisodesModal } from './game/ui/StoryOverlay';
import { CarConsoleModal } from './game/ui/CarConsoleModal';
import { PromotionPopup } from './game/ui/PromotionPopup';
import { OfflineIndicator } from './game/pwa/PWAInstallButton';

declare global {
  interface Window {
    __jharkhandHandleBackButton?: () => boolean;
  }
}

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const overlay = useGameStore((s) => s.overlay);
  const shopOpen = useGameStore((s) => s.shopSession !== null);
  const droneActive = useGameStore((s) => s.droneActive);
  const phoneCameraActive = useGameStore((s) => s.phoneCameraActive);
  const cutsceneActive = useGameStore((s) => Boolean(s.cutscene?.active));

  useEffect(() => {
    // Handles hardware back button in Android WebView and Escape key navigation.
    // Returns true if the game consumed the back press; false lets Android trigger exit confirm.
    const handleBack = (): boolean => {
      if (window.__jharkhandClosePromoPopup?.()) {
        return true;
      }
      const state = useGameStore.getState();
      if (state.phoneCameraActive) {
        state.setPhoneCameraState({ phoneCameraActive: false });
        return true;
      }
      if (state.droneActive) {
        state.setDroneState({ droneActive: false });
        return true;
      }
      if (state.shopSession !== null) {
        state.setShopSession(null);
        return true;
      }
      if (state.carConsoleOpen) {
        state.setCarConsoleOpen(false);
        return true;
      }
      if (state.overlay !== 'none') {
        state.setOverlay('none');
        return true;
      }
      if (state.screen === 'playing') {
        state.setScreen('paused');
        return true;
      }
      if (state.screen === 'paused') {
        state.setScreen('playing');
        return true;
      }
      return false;
    };

    window.__jharkhandHandleBackButton = handleBack;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      const state = useGameStore.getState();
      if (state.screen === 'playing') {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const onPopState = () => {
      if (handleBack()) {
        window.history.pushState({ jharkhandGame: true }, '');
      }
    };

    window.history.pushState({ jharkhandGame: true }, '');
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);
    return () => {
      delete window.__jharkhandHandleBackButton;
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0d1117]">
      <GameCanvas />

      {screen === 'intro' && <IntroOverlay />}
      {screen === 'login' && <LoginProfileModal />}
      {screen === 'loading' && <LoadingOverlay />}

      {screen === 'playing' && overlay === 'none' && !shopOpen && !droneActive && !phoneCameraActive && !cutsceneActive && (
        <MobileControls />
      )}
      {screen === 'playing' && !cutsceneActive && (droneActive || phoneCameraActive) && <CameraAndDroneHUD />}
      {!cutsceneActive && !(droneActive || phoneCameraActive) && <GameHUD />}
      {cutsceneActive && <CutsceneOverlay />}
      <DialogueSubtitle />
      <ShopDialogueModal />

      <MainMenuOverlay />
      <PauseMenuOverlay />
      <GarageModal />
      <MissionsModal />
      <SettingsModal />
      <FullMapModal />

      {overlay === 'profile' && <ProfileEditModal />}
      {overlay === 'showroom' && <ShowroomModal />}
      {overlay === 'customize' && <CharacterStudioModal />}
      {overlay === 'vehicle_custom' && <VehicleCustomModal />}
      {overlay === 'horn_shop' && <HornShopModal />}
      {overlay === 'carwash' && <CarWashModal />}
      {overlay === 'service' && <AutoServiceModal />}
      {overlay === 'home' && <HomeModal />}
      {overlay === 'jobs' && <JobsModal />}
      {overlay === 'phone' && <SmartphoneModal />}
      {overlay === 'store' && <StoreModal />}
      {overlay === 'story' && <StoryEpisodesModal />}
      <CarConsoleModal />
      <PromotionPopup />

      <OfflineIndicator />
    </main>
  );
}
