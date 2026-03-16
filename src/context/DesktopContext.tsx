'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { useFileSystem } from '@/hooks/use-file-system';
import { useWindowManager } from '@/hooks/use-window-manager';
import type { App, AppId, WindowInstance } from '@/hooks/use-window-manager';
import type { Directory } from '@/lib/file-system';

export type { App, AppId, WindowInstance };

// 1. File System Context
interface FileSystemContextType {
  fileSystem: Directory;
  itemToDelete: string | null;
  setItemToDelete: (path: string | null) => void;
  itemToRename: string | null;
  setItemToRename: (path: string | null) => void;
  renameValue: string;
  setRenameValue: (value: string) => void;
  handleCreateItem: (path: string, type: 'file' | 'folder') => void;
  handleDeleteItem: () => void;
  handleRename: (path: string, name: string) => void;
  handleRenameSubmit: (e?: React.FormEvent) => void;
  handleSaveFile: (path: string, newContent: string) => void;
  resetFileSystem: () => void;
}

const FileSystemContext = createContext<FileSystemContextType | undefined>(undefined);

// 2. Window Manager Context
interface WindowManagerContextType {
  windows: WindowInstance[];
  isGalleryOpen: boolean;
  isLocked: boolean;
  openWindow: (appId: AppId, path?: string) => void;
  closeWindow: (id: string) => void;
  bringToFront: (id: string) => void;
  toggleMinimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  toggleGallery: () => void;
  handleLock: () => void;
  handleUnlock: () => void;
  apps: App[];
}

const WindowManagerContext = createContext<WindowManagerContextType | undefined>(undefined);

export const DesktopProvider: React.FC<{ children: React.ReactNode; appsConfig: Record<AppId, App> }> = ({ children, appsConfig }) => {
  const fs = useFileSystem();
  const wm = useWindowManager(appsConfig);

  const apps = useMemo(() => 
    Object.values(appsConfig).filter(app => app.id !== 'editor'),
    [appsConfig]
  );

  const wmValue = useMemo(() => ({
    ...wm,
    apps
  }), [wm, apps]);

  return (
    <FileSystemContext.Provider value={fs}>
      <WindowManagerContext.Provider value={wmValue}>
        {children}
      </WindowManagerContext.Provider>
    </FileSystemContext.Provider>
  );
};

// Specialized Hooks for Performance
export const useFileSystemContext = () => {
  const context = useContext(FileSystemContext);
  if (context === undefined) {
    throw new Error('useFileSystemContext must be used within a DesktopProvider');
  }
  return context;
};

export const useWindowManagerContext = () => {
  const context = useContext(WindowManagerContext);
  if (context === undefined) {
    throw new Error('useWindowManagerContext must be used within a DesktopProvider');
  }
  return context;
};

// Backward compatibility hook
export const useDesktop = () => {
  const fs = useFileSystemContext();
  const wm = useWindowManagerContext();
  return { ...fs, ...wm };
};
