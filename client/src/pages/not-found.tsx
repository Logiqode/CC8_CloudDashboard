import { Link } from "wouter";
import { Home, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[80vh] p-6" data-testid="not-found-page">
      <Card className="glass border-white/10 max-w-md w-full overflow-visible">
        <CardContent className="pt-12 pb-8 text-center">
          <div className="relative inline-block mb-8">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center glow-purple">
              <AlertTriangle className="w-12 h-12 text-purple-400" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
              <span className="text-sm font-bold text-white">?</span>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-gradient mb-3">404</h1>
          <h2 className="text-lg font-semibold text-foreground mb-2">Page Not Found</h2>
          <p className="text-sm text-muted-foreground mb-8">
            The page you're looking for doesn't exist or has been moved to another location.
          </p>

          <Button asChild className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold">
            <Link href="/" data-testid="button-go-home">
              <Home className="w-4 h-4 mr-2" />
              Return to Dashboard
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
