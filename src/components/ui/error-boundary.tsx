'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from './button';

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  name?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Uncaught error in ${this.props.name || 'Component'}:`, error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 bg-background/50 backdrop-blur-md rounded-lg border border-destructive/20 text-center animate-in fade-in zoom-in duration-300">
          <div className="bg-destructive/10 p-4 rounded-full mb-4">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          <h2 className="text-xl font-semibold mb-2 text-foreground">
            {this.props.name ? `${this.props.name} Crashed` : 'Something went wrong'}
          </h2>
          <p className="text-muted-foreground mb-6 max-w-sm">
            This application encountered an unexpected error and had to stop. The rest of the system is unaffected.
          </p>
          <div className="flex gap-3">
             <Button 
                variant="outline" 
                size="sm"
                onClick={this.handleReset}
                className="gap-2"
             >
               <RotateCcw className="h-4 w-4" />
               Try to Restart
             </Button>
          </div>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <div className="mt-8 p-4 bg-black/40 rounded text-left overflow-auto max-w-full text-xs font-mono text-destructive-foreground/70">
              <p className="font-bold underline mb-1">Stack Trace:</p>
              {this.state.error.stack}
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
