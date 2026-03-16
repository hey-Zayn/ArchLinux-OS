'use client';
import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useCommandHandler } from '@/hooks/use-command-handler';

const Terminal = () => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<any[]>([]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isBooting, setIsBooting] = useState(true);
  const [uptime, setUptime] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const bootMessagesContainerRef = useRef<HTMLDivElement>(null);
  const [neofetchArt, setNeofetchArt] = useState('');

//   useEffect(() => {
//     // This will only run on the client, after hydration
//     const randomUptime = Math.floor(Math.random() * 100);
//     setUptime(randomUptime);
//     setNeofetchArt(`
//        _,met$$$$$gg.          Arch linux
//     ,g$$$$$$$$$$$$$$$P.       ─────────────────────
//   ,g$$P"     """Y$$.".        OS: Portfolio Linux
//  ,$$P'              \`$$$.     Host: Terminal v2.0
// ',$$P       ,ggs.     \`$$b:   Kernel: 6.1.0-dev
// \`d$$'     ,$P"'   .    $$$    Uptime: ${randomUptime} days
//  $$P      d$'     ,    $$P    Shell: bash 5.2.0
//  $$:      $$.   -    ,d$$'    Theme: Minimal-Dark
//  $$;      Y$b._   _,d$P'      CPU: i7-Developer
//  Y$$.    \`.\`"Y$$$$P"'         GPU: NVIDIA RTX Skills
//  \`$$b      "-.__              Memory: 32GB
//   \`Y$$                        Disk: 1TB SSD
//    \`Y$$.
//      \`$$b.
//        \`Y$$b.
//           \`"Y$b._
//               \`"""
//   `);
//   }, []);


useEffect(() => {
  const randomUptime = Math.floor(Math.random() * 100);
  const randomMemory = Math.floor(Math.random() * 16) + 8;
  const packages = Math.floor(Math.random() * 1000) + 500;
  
  setUptime(randomUptime);
  setNeofetchArt(
`                   -
                  .o+'.                  OS: Arch Linux x86_64
                 \`ooo/                   Host: Portfolio Desktop  
                \`+oooo:                  Kernel: 6.6.10-arch1-1
               \`+oooooo:                 Uptime: ${randomUptime} days
               -+oooooo+:                Packages: ${packages} (pacman)
             \`/:-:++oooo+:               Shell: zsh 5.9
            \`/++++/+++++++:              DE: Hyprland
           \`/++++++++++++++:             WM: Hyprland
          \`/+++oooooo+++++++/            Terminal: alacritty
         ./ooosssso++osssssso+'          CPU: AMD Ryzen 7 5800X (16) @ 3.8GHz
        .oossssso-\`\`\`/ossssss+'          GPU: NVIDIA GeForce RTX 3070
       -osssssso.      :ssssssso.        Memory: ${randomMemory}GiB / 32GiB
      :osssssss/        osssso+++.
     /ossssssss/        +ssssooo/-
   \`/ossssso+/:-        -:/+osssso+-
  \`+sso+:-'                 \`.-/+oso:
 \`++:.                           \`-/+/
.\`                                 \`/`
  );
}, []);

  
  const ASCII_ART = `
    ████████╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗     
    ╚══██╔══╝██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║     
       ██║   █████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║     
       ██║   ██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║     
       ██║   ███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗
       ╚═╝   ╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝
  `;

  const { execute } = useCommandHandler();

  useEffect(() => {
    // Boot sequence
    if (isBooting && bootMessagesContainerRef.current) {
      const bootMessages = [
        '[ OK ] Started Terminal Portfolio Service',
        '[ OK ] Reached target Multi-User System',
        '[ OK ] Started GSAP Animation Engine',
        '',
        'Portfolio Linux 6.1.0-dev (tty1)',
        '',
      ];
      
      const container = bootMessagesContainerRef.current;
      if (!container) return;

      bootMessages.forEach((msg, index) => {
        setTimeout(() => {
            const element = document.createElement('div');
            element.className = 'terminal-text boot-text mb-1 opacity-0';
            element.textContent = msg;
            container.appendChild(element);
            gsap.to(element, { opacity: 1, duration: 0.1 });
        }, index * 150);
      });

      setTimeout(() => {
          setIsBooting(false);
          const welcomeMessages = [
              { type: 'ascii', content: ASCII_ART },
              { type: 'output', content: '' },
              { type: 'output', content: '  ╔══════════════════════════════════════════════════════════╗', class: 'terminal-bright' },
              { type: 'output', content: '  ║                                                          ║', class: 'terminal-bright' },
              { type: 'output', content: '  ║   👋 Welcome to my interactive terminal portfolio!      ║', class: 'terminal-bright' },
              { type: 'output', content: '  ║                                                          ║', class: 'terminal-bright' },
              { type: 'output', content: '  ║   💡 TIP: Type "help" to see all available commands     ║', class: 'terminal-bright' },
              { type: 'output', content: '  ║                                                          ║', class: 'terminal-bright' },
              { type: 'output', content: '  ╚══════════════════════════════════════════════════════════╝', class: 'terminal-bright' },
              { type: 'output', content: '' },
          ];
          
          setHistory(welcomeMessages);
          setTimeout(() => inputRef.current?.focus(), 100);

      }, bootMessages.length * 150 + 300);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBooting]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = (cmd: string) => {
    const trimmedCmd = cmd.trim();
    if (!trimmedCmd) return;

    const newHistory = [...history, { type: 'command', content: cmd }];
    setCommandHistory(prev => [trimmedCmd, ...prev]);
    setHistoryIndex(-1);

    if (trimmedCmd === 'clear') {
      setHistory([]);
      return;
    }

    const output = execute(trimmedCmd);
    newHistory.push({ type: 'output', content: output });
    setHistory(newHistory);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = Math.min(historyIndex + 1, commandHistory.length - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex >= 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(newIndex >= 0 ? commandHistory[newIndex] : '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const matchingCommands = ['help', 'about', 'skills', 'projects', 'contact', 'ls', 'cat', 'whoami', 'date', 'clear', 'neofetch'].filter(cmd =>
        cmd.startsWith(input.toLowerCase())
      );
      if (matchingCommands.length === 1) {
        setInput(matchingCommands[0]);
      }
    }
  };

  return (
    <div className="h-full w-full bg-terminal-bg font-code text-base flex flex-col p-0" onClick={() => inputRef.current?.focus()}>
      <div
            ref={terminalRef}
            className="p-4 h-full overflow-y-auto custom-scrollbar"
          >
            {isBooting ? <div ref={bootMessagesContainerRef} /> : (
              <>
                {history.map((item, index) => (
                  <div key={index} className="mb-1">
                    {item.type === 'command' && (
                      <div className="flex items-start gap-2">
                        <span className="terminal-glow select-none">guest@portfolio:~$</span>
                        <span className="terminal-text">{item.content}</span>
                      </div>
                    )}
                    {item.type === 'output' && (
                      <div className={`terminal-text pl-0 ${item.class || ''}`} data-text={item.dataText}>
                        {item.content}
                      </div>
                    )}
                    {item.type === 'ascii' && (
                      <pre className="terminal-bright">
                        {item.content}
                      </pre>
                    )}
                    {item.type === 'error' && (
                      <div className="text-destructive pl-0">{item.content}</div>
                    )}
                  </div>
                ))}
                
                <form onSubmit={handleSubmit} className="flex items-start gap-2 mt-2">
                  <span className="terminal-glow select-none">guest@portfolio:~$</span>
                  <div className="flex-1 flex items-center">
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="flex-1 bg-transparent border-none outline-none terminal-text caret-primary"
                      autoFocus
                      spellCheck="false"
                      autoComplete="off"
                    />
                    <span className="terminal-text cursor-blink ml-0.5">█</span>
                  </div>
                </form>
              </>
            )}
          </div>
          <style jsx>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 8px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: hsl(var(--terminal-bg));
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: hsl(var(--secondary));
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: hsl(var(--secondary) / 0.8);
            }
          `}</style>
    </div>
  );
};

export default Terminal;
