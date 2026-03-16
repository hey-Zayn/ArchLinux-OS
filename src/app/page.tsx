"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import {
  Settings as SettingsIcon,
  Terminal,
  Trash2,
  Home as HomeIcon,
  FileText,
  Folder,
  FolderPlus,
  FilePlus,
  Pencil,
  Trash,
  Music,
  Globe,
  Users,
  Network,
  Calculator,
  Calendar,
  Mail,
  MessageCircle,
} from "lucide-react";
import type { LucideProps } from "lucide-react";

import {
  DesktopProvider,
  useFileSystemContext,
  useWindowManagerContext,
  type AppId,
  type App,
  type WindowInstance,
} from "@/context/DesktopContext";
import { Settings } from "@/components/desktop/settings";
import { TopBar } from "@/components/desktop/top-bar";
import { AppGallery } from "@/components/desktop/app-gallery";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { LockScreen } from "@/components/desktop/lock-screen";
import {
  getPath,
  type Directory,
  type File as FileType,
} from "@/lib/file-system";
import { TextEditor } from "@/components/desktop/text-editor";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Dock } from "@/components/desktop/dock";

// Dynamic imports for better performance
const Window = dynamic(
  () => import("@/components/desktop/window").then((mod) => mod.Window),
  {
    ssr: false,
    loading: () => null,
  },
);

const TerminalComponent = dynamic(
  () => import("@/components/desktop/terminal"),
  {
    ssr: false,
    loading: () => null,
  },
);

const FileExplorer = dynamic(
  () =>
    import("@/components/desktop/file-explorer").then(
      (mod) => mod.FileExplorer,
    ),
  {
    ssr: false,
    loading: () => null,
  },
);

const MusicPlayer = dynamic(
  () =>
    import("@/components/desktop/music-player").then((mod) => mod.MusicPlayer),
  {
    ssr: false,
    loading: () => null,
  },
);

const Browser = dynamic(
  () => import("@/components/desktop/browser").then((mod) => mod.Browser),
  {
    ssr: false,
    loading: () => null,
  },
);

// Import the new Calculator and Calendar components
const CalculatorApp = dynamic(
  () => import("@/components/desktop/calculator").then((mod) => mod.Calculator),
  {
    ssr: false,
    loading: () => null,
  },
);

const CalendarApp = dynamic(
  () => import("@/components/desktop/calendar").then((mod) => mod.Calendar),
  {
    ssr: false,
    loading: () => null,
  },
);

export type { AppId, App, WindowInstance };

let windowCount = 0;

export default function Desktop() {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <DesktopProvider appsConfig={BASE_APPS}>
      <DesktopContent />
    </DesktopProvider>
  );
}

const DesktopContent = () => {
  const wm = useWindowManagerContext();
  const fs = useFileSystemContext();

  const {
    windows,
    openWindow,
    closeWindow,
    bringToFront,
    toggleMinimize,
    toggleMaximize,
    toggleGallery,
    handleLock,
    handleUnlock,
    isGalleryOpen,
    isLocked,
    apps: contextApps,
  } = wm;

  const {
    fileSystem,
    handleCreateItem,
    setItemToDelete,
    itemToDelete,
    handleDeleteItem,
    handleRename,
    itemToRename,
    setItemToRename,
    renameValue,
    setRenameValue,
    handleRenameSubmit,
    handleSaveFile,
  } = fs;

  // This part needs to remain here because it depends on openWindow and other context actions
  const APPS_WITH_COMPONENTS: Record<AppId, App> = React.useMemo(
    () => ({
      terminal: { ...BASE_APPS.terminal, component: <TerminalComponent /> },
      settings: { ...BASE_APPS.settings, component: <Settings /> },
      home: BASE_APPS.home,
      editor: BASE_APPS.editor,
      music: {
        ...BASE_APPS.music,
        component: <MusicPlayer />,
      },
      browser: { ...BASE_APPS.browser, component: <Browser /> },
      calculator: { ...BASE_APPS.calculator, component: <CalculatorApp /> },
      calendar: { ...BASE_APPS.calendar, component: <CalendarApp /> },
      mail: {
        ...BASE_APPS.mail,
        component: (
          <div className="p-8 text-white text-center">
            Email Client - Coming Soon
          </div>
        ),
      },
      messages: {
        ...BASE_APPS.messages,
        component: (
          <div className="p-8 text-white text-center">
            Messaging App - Coming Soon
          </div>
        ),
      },
    }),
    [],
  );

  const systemIcons = [
    {
      id: "home-icon",
      name: "Home",
      icon: HomeIcon,
      path: "~/Home",
      action: () => openWindow("home", "~/Home"),
      color: "text-white",
    },
  ];

  const focusedWindow = React.useMemo(() => {
    if (windows.length === 0) return null;
    const activeWindows = windows.filter((w: WindowInstance) => !w.isMinimized);
    return activeWindows.reduce(
      (top: WindowInstance, w: WindowInstance) => (w.zIndex > top.zIndex ? w : top),
      activeWindows[0],
    );
  }, [windows]);

  const focusedApp = focusedWindow
    ? APPS_WITH_COMPONENTS[focusedWindow.appId]
    : null;

  return (
    <>
      <main
        className="h-screen w-screen overflow-hidden font-sans relative bg-cover bg-center select-none"
        style={{
          backgroundImage: "url('./arch-linux.jpg')",
        }}
      >
        <ContextMenu>
          <ContextMenuTrigger className="h-full w-full">
            <TopBar appTitle={focusedApp?.title} onLock={handleLock} />

            <div className="p-6 pt-20 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
              {systemIcons.map((item) => {
                const Icon = item.icon;
                const isRenaming = itemToRename === item.path;

                return (
                  <ContextMenu key={item.id}>
                    <ContextMenuTrigger>
                      <motion.div
                        className="flex flex-col items-center gap-3 w-28 text-center cursor-pointer group"
                        onDoubleClick={item.action}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <div className="relative">
                          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 group-hover:bg-white/15 group-hover:border-white/30 transition-all duration-300 shadow-lg">
                            <Icon
                              className={`h-6 w-6 text-white drop-shadow-lg transition-transform duration-300 group-hover:scale-110`}
                            />
                          </div>
                          <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-white/40 transition-all duration-300" />
                        </div>

                        {isRenaming ? (
                          <form
                            onSubmit={handleRenameSubmit}
                            className="w-full"
                          >
                            <Input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onBlur={handleRenameSubmit}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  setItemToRename(null);
                                  setRenameValue("");
                                }
                              }}
                              className="text-sm h-7 px-2 bg-white/90 text-black border-none focus:ring-2 focus:ring-cyan-500/50 rounded-md backdrop-blur-sm"
                              autoFocus
                            />
                          </form>
                        ) : (
                          <span className="text-white text-sm font-medium drop-shadow-lg break-words w-full bg-black/30 backdrop-blur-sm rounded-md px-2 py-1 transition-all duration-300 group-hover:bg-black/50">
                            {item.name}
                          </span>
                        )}
                      </motion.div>
                    </ContextMenuTrigger>
                  </ContextMenu>
                );
              })}
            </div>

            <AnimatePresence>
              {windows
                .filter((win: WindowInstance) => !win.isMinimized)
                .map((win: WindowInstance) => {
                  let component;
                  const app = APPS_WITH_COMPONENTS[win.appId];

                  if (win.appId === "home") {
                    component = (
                      <FileExplorer currentPath={win.path || "~/Home"} />
                    );
                  } else if (win.appId === "editor" && win.path) {
                    const pathParts = win.path.startsWith("~/")
                      ? win.path.split("/").slice(1)
                      : win.path.split("/");
                    const fileNode = getPath(pathParts, fileSystem);
                    if (fileNode && fileNode.type === "file") {
                      component = (
                        <TextEditor
                          key={win.path}
                          initialContent={fileNode.content}
                          onSave={(newContent) =>
                            handleSaveFile(win.path!, newContent)
                          }
                          fileName={fileNode.name}
                        />
                      );
                    }
                  } else {
                    component = app.component;
                  }

                  if (!component) return null;

                  return (
                    <Window
                      key={win.id}
                      id={win.id}
                      title={win.title}
                      onClose={() => closeWindow(win.id)}
                      onFocus={() => bringToFront(win.id)}
                      onMinimize={() => toggleMinimize(win.id)}
                      onMaximize={() => toggleMaximize(win.id)}
                      isMaximized={win.isMaximized}
                      defaultSize={app.defaultSize}
                      zIndex={win.zIndex}
                    >
                      {React.cloneElement(component as React.ReactElement, {
                        key: win.id,
                      })}
                    </Window>
                  );
                })}
            </AnimatePresence>
          </ContextMenuTrigger>
          <ContextMenuContent className="bg-gray-900/95 backdrop-blur-xl border-gray-700/50 text-white">
            <ContextMenuItem
              onClick={() => handleCreateItem("~/Home", "folder")}
              className="hover:bg-gray-700/50"
            >
              <FolderPlus className="mr-2 h-4 w-4" />
              New Folder
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => handleCreateItem("~/Home", "file")}
              className="hover:bg-gray-700/50"
            >
              <FilePlus className="mr-2 h-4 w-4" />
              New Text File
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>

        <AppGallery />
        <Dock />
      </main>

      <AnimatePresence>
        {isLocked && <LockScreen onUnlock={handleUnlock} />}
      </AnimatePresence>

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(isOpen) => !isOpen && setItemToDelete(null)}
      >
        <AlertDialogContent className="bg-gray-900/95 backdrop-blur-xl border-gray-700/50 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete Item
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              Are you sure you want to delete "{itemToDelete?.split("/").pop()}
              "? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setItemToDelete(null)}
              className="bg-gray-700/50 border-gray-600/50 hover:bg-gray-600/50 text-white"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteItem}
              className="bg-red-500/80 border-red-400/50 hover:bg-red-500 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

const BASE_APPS: Record<AppId, App> = {
  terminal: {
    id: "terminal",
    title: "Terminal",
    icon: Terminal,
    defaultSize: { width: 800, height: 500 },
    category: "system",
    description: "Command line interface",
  },
  settings: {
    id: "settings",
    title: "System Settings",
    icon: SettingsIcon,
    defaultSize: { width: 500, height: 600 },
    category: "system",
    description: "System configuration",
  },
  home: {
    id: "home",
    title: "File Manager",
    icon: HomeIcon,
    defaultSize: { width: 700, height: 500 },
    category: "utilities",
    description: "Browse and manage files",
  },
  editor: {
    id: "editor",
    title: "Text Editor",
    icon: FileText,
    defaultSize: { width: 600, height: 450 },
    category: "utilities",
    description: "Edit text files",
  },
  music: {
    id: "music",
    title: "Music Player",
    icon: Music,
    defaultSize: { width: 400, height: 550 },
    category: "multimedia",
    description: "Play audio files",
  },
  browser: {
    id: "browser",
    title: "Web Browser",
    icon: Globe,
    defaultSize: { width: 1024, height: 768 },
    category: "internet",
    description: "Browse the web",
  },
  calculator: {
    id: "calculator",
    title: "Calculator",
    icon: Calculator,
    defaultSize: { width: 320, height: 480 },
    category: "utilities",
    description: "Scientific calculator",
  },
  calendar: {
    id: "calendar",
    title: "Calendar",
    icon: Calendar,
    defaultSize: { width: 800, height: 600 },
    category: "utilities",
    description: "Schedule and events",
  },
  mail: {
    id: "mail",
    title: "Email",
    icon: Mail,
    defaultSize: { width: 800, height: 600 },
    category: "internet",
    description: "Email client",
  },
  messages: {
    id: "messages",
    title: "Messages",
    icon: MessageCircle,
    defaultSize: { width: 400, height: 600 },
    category: "internet",
    description: "Instant messaging",
  },
};
