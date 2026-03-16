'use client';

import React from 'react';
import { produce } from 'immer';
import { useToast } from '@/hooks/use-toast';
import { 
  initialFileSystem, 
  getPath, 
  getUniqueName, 
  deleteItem as deleteFsItem, 
  renameItem as renameFsItem,
  DirectorySchema,
  type Directory,
  type File
} from '@/lib/file-system';

export const useFileSystem = () => {
  const [fileSystem, setFileSystem] = React.useState<Directory>(initialFileSystem);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const { toast } = useToast();
  
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [itemToRename, setItemToRename] = React.useState<string | null>(null);
  const [renameValue, setRenameValue] = React.useState("");

  // Load from localStorage on mount
  React.useEffect(() => {
    const savedFS = localStorage.getItem('arch-os-fs');
    if (savedFS) {
      try {
        const parsed = JSON.parse(savedFS);
        const validated = DirectorySchema.safeParse(parsed);
        
        if (validated.success) {
          setFileSystem(validated.data);
        } else {
          console.warn("Invalid file system structure detected, falling back to default", validated.error);
          localStorage.removeItem('arch-os-fs');
        }
      } catch (e) {
        console.error("Failed to parse saved file system", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Debounced save to localStorage on change
  React.useEffect(() => {
    if (!isLoaded) return;

    const timeoutId = setTimeout(() => {
      localStorage.setItem('arch-os-fs', JSON.stringify(fileSystem));
    }, 500); // 500ms debounce

    return () => clearTimeout(timeoutId);
  }, [fileSystem, isLoaded]);

  const resetFileSystem = React.useCallback(() => {
    setFileSystem(initialFileSystem);
    localStorage.removeItem('arch-os-fs');
    toast({
      title: "System Reset",
      description: "File system has been restored to default."
    });
  }, [toast]);

  const handleCreateItem = React.useCallback((path: string, type: 'file' | 'folder') => {
    setFileSystem(produce(draft => {
      const pathParts = path.startsWith('~/') ? path.split('/').slice(1) : path === '~' ? [] : path.split('/');
      const parentNode = getPath(pathParts, draft);
      
      if (parentNode && parentNode.type === 'directory') {
        const baseName = type === 'file' ? 'Untitled' : 'New Folder';
        const newName = getUniqueName(parentNode, baseName, type === 'file' ? 'file' : 'directory');

        if (type === 'file') {
          parentNode.children[newName] = { type: 'file', name: newName, content: '' };
        } else {
          parentNode.children[newName] = { type: 'directory', name: newName, children: {} };
        }
      }
    }));
  }, []);

  const handleDeleteItem = React.useCallback(() => {
    if (!itemToDelete) return;
    
    setFileSystem(produce(draft => {
      deleteFsItem(itemToDelete, draft);
    }));
    
    toast({ 
      title: "Item Deleted", 
      description: `"${itemToDelete.split('/').pop()}" was moved to Trash.`
    });
    setItemToDelete(null);
  }, [itemToDelete, toast]);

  const handleRename = React.useCallback((path: string, name: string) => {
    setItemToRename(path);
    setRenameValue(name);
  }, []);

  const handleRenameSubmit = React.useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!itemToRename || !renameValue.trim()) {
      setItemToRename(null);
      return;
    }
    
    const parentPath = itemToRename.substring(0, itemToRename.lastIndexOf('/')) || '~';
    const parentNode = getPath(parentPath === '~' ? [] : parentPath.split('/').slice(1), fileSystem);

    if (parentNode?.type === 'directory' && parentNode.children[renameValue] && itemToRename !== `${parentPath}/${renameValue}`) {
      toast({ 
        variant: 'destructive', 
        title: "Rename Error", 
        description: "An item with this name already exists."
      });
      return;
    }

    setFileSystem(produce(draft => {
      renameFsItem(itemToRename, renameValue, draft);
    }));
    
    toast({ 
      title: "Item Renamed", 
      description: "Successfully renamed item." 
    });
    setItemToRename(null);
    setRenameValue("");
  }, [itemToRename, renameValue, fileSystem, toast]);

  const handleSaveFile = React.useCallback((path: string, newContent: string) => {
    setFileSystem(produce(draft => {
      const pathParts = path.startsWith('~/') ? path.split('/').slice(1) : path.split('/');
      const fileNode = getPath(pathParts, draft);

      if (fileNode && fileNode.type === 'file') {
        fileNode.content = newContent;
      }
    }));
    
    toast({ 
      title: "File Saved", 
      description: `Saved ${path}` 
    });
  }, [toast]);

  return {
    fileSystem,
    itemToDelete,
    setItemToDelete,
    itemToRename,
    setItemToRename,
    renameValue,
    setRenameValue,
    handleCreateItem,
    handleDeleteItem,
    handleRename,
    handleRenameSubmit,
    handleSaveFile,
    resetFileSystem
  };
};
