import React from 'react';
import { type LucideIcon } from 'lucide-react';

export type AppId = 'terminal' | 'settings' | 'home' | 'editor' | 'music' | 'browser' | 'calculator' | 'calendar' | 'mail' | 'messages';

export interface App {
  id: AppId;
  title: string;
  icon: LucideIcon;
  component?: React.ReactNode;
  defaultSize: { width: number; height: number };
  category?: string;
  description?: string;
}

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  path?: string;
}


export const useWindowManager = (apps: Record<AppId, App>) => {
  const [windows, setWindows] = React.useState<WindowInstance[]>([]);
  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);
  const [isLocked, setIsLocked] = React.useState(true);

  const bringToFront = React.useCallback((id: string) => {
    setWindows(prev => {
      const maxZIndex = prev.reduce((max, w) => Math.max(max, w.zIndex), 0);
      const targetWindow = prev.find(w => w.id === id);

      if (targetWindow && targetWindow.zIndex === maxZIndex && !targetWindow.isMinimized) {
        return prev;
      }
      
      return prev.map(w => 
        w.id === id 
          ? { ...w, zIndex: maxZIndex + 1, isMinimized: false }
          : w
      );
    });
  }, []);

  const openWindow = React.useCallback((appId: AppId, path?: string) => {
    const app = apps[appId];
    if (!app) return;

    if ((appId === 'home' || appId === 'editor') && path) {
      const existingWindow = windows.find(w => w.appId === appId && w.path === path);
      if (existingWindow) {
        bringToFront(existingWindow.id);
        return;
      }
    }

    const maxZIndex = windows.reduce((max, w) => Math.max(max, w.zIndex), 0);
    
    let title = app.title;
    if ((appId === 'editor' || appId === 'home') && path) {
      const parts = path.split('/');
      title = parts[parts.length - 1] || (appId === 'home' ? 'Home' : app.title);
    }

    const newWindow: WindowInstance = {
      id: crypto.randomUUID(),
      appId,
      title,
      isMinimized: false,
      isMaximized: false,
      zIndex: maxZIndex + 1,
      path
    };
    
    setWindows(prev => [...prev, newWindow]);
  }, [apps, windows, bringToFront]);

  const closeWindow = React.useCallback((id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
  }, []);

  const toggleMinimize = React.useCallback((id: string) => {
    setWindows(prev => prev.map(w => 
      w.id === id ? { ...w, isMinimized: !w.isMinimized } : w
    ));
  }, []);

  const toggleMaximize = React.useCallback((id: string) => {
    setWindows(prev => {
      const maxZIndex = prev.reduce((max, w) => Math.max(max, w.zIndex), 0);
      return prev.map(w => 
        w.id === id 
          ? { ...w, isMaximized: !w.isMaximized, zIndex: maxZIndex + 1, isMinimized: false }
          : w
      );
    });
  }, []);

  const toggleGallery = React.useCallback(() => {
    setIsGalleryOpen(prev => !prev);
  }, []);

  const handleLock = React.useCallback(() => {
    setIsLocked(true);
  }, []);

  const handleUnlock = React.useCallback(() => {
    setIsLocked(false);
  }, []);

  return {
    windows,
    isGalleryOpen,
    isLocked,
    openWindow,
    closeWindow,
    bringToFront,
    toggleMinimize,
    toggleMaximize,
    toggleGallery,
    handleLock,
    handleUnlock
  };
};
