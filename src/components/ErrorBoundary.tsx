import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "./ui/button";
import { AlertTriangle } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full text-center space-y-6 animate-fade-up">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 text-destructive mb-4">
              <AlertTriangle size={40} />
            </div>
            <h1 className="font-serif text-3xl font-bold text-foreground">Something went wrong</h1>
            <p className="text-muted-foreground">
              We're sorry, but there was an error loading this part of the website. 
              Our team has been notified.
            </p>
            {process.env.NODE_ENV === "development" && (
              <pre className="mt-4 p-4 bg-muted rounded-lg text-left text-xs overflow-auto max-h-40 border border-border">
                {this.state.error?.message}
                {"\n"}
                {this.state.error?.stack}
              </pre>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                variant="default" 
                onClick={() => window.location.reload()}
                className="font-semibold"
              >
                Reload Page
              </Button>
              <Button 
                variant="outline" 
                onClick={() => (window.location.href = "/")}
                className="font-semibold"
              >
                Go to Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
