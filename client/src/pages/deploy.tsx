import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { GitBranch, Loader2, CheckCircle2, XCircle, Rocket, FileCode2, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { supportedLanguages as schemaLanguages, unsupportedLanguages as schemaUnsupportedLanguages } from "@shared/schema";
import type { WizardStep } from "@shared/schema";

const languageConfigs: Record<string, { icon: string; color: string }> = {
  "Python 3.9": { icon: "py", color: "from-yellow-400 to-yellow-600" },
  "Python 3.10": { icon: "py", color: "from-yellow-400 to-yellow-600" },
  "Python 3.11": { icon: "py", color: "from-yellow-400 to-yellow-600" },
  "Node.js 18": { icon: "js", color: "from-green-400 to-green-600" },
  "Node.js 20": { icon: "js", color: "from-green-400 to-green-600" },
  "Go 1.21": { icon: "go", color: "from-cyan-400 to-cyan-600" },
  "Rust 1.75": { icon: "rs", color: "from-orange-400 to-orange-600" },
  "Dockerfile": { icon: "docker", color: "from-blue-400 to-blue-600" },
  "Java 17": { icon: "java", color: "from-red-400 to-red-600" },
  "Ruby 3.2": { icon: "rb", color: "from-red-400 to-red-600" },
  "PHP": { icon: "php", color: "from-indigo-400 to-indigo-600" },
  "Perl": { icon: "pl", color: "from-gray-400 to-gray-600" },
};

interface ScanResult {
  gitUrl: string;
  detectedLanguage: string;
  supported: boolean;
  commitHash: string;
  branch: string;
  error?: string;
}

function ScanningAnimation() {
  return (
    <div className="flex flex-col items-center py-12 space-y-6">
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-4 border-white/10">
          <div className="absolute inset-0 rounded-full border-4 border-t-cyan-400 border-r-purple-500 border-b-transparent border-l-transparent animate-spin-slow" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <FileCode2 className="w-10 h-10 text-cyan-400 animate-pulse" />
        </div>
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-foreground">Scanning Repository...</h3>
        <p className="text-sm text-muted-foreground">Analyzing project structure and dependencies</p>
      </div>

      <div className="w-full max-w-md space-y-3">
        {["Cloning repository", "Detecting package manager", "Analyzing runtime requirements"].map((step, i) => (
          <div key={step} className="flex items-center gap-3">
            <div 
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                i === 2 ? "border-2 border-cyan-400/50" : "bg-gradient-to-r from-cyan-500 to-purple-500"
              }`}
              style={{ animationDelay: `${i * 0.3}s` }}
            >
              {i < 2 && <CheckCircle2 className="w-3 h-3 text-white" />}
              {i === 2 && <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />}
            </div>
            <span className={`text-sm ${i === 2 ? "text-cyan-400" : "text-muted-foreground"}`}>
              {step}
            </span>
            {i < 2 && (
              <span className="mono-data text-xs text-emerald-400 ml-auto">done</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DetectedLanguageDisplay({ language, onDeploy, onReset }: { 
  language: string; 
  onDeploy: () => void;
  onReset: () => void;
}) {
  const langConfig = languageConfigs[language] || { icon: "?", color: "from-cyan-400 to-cyan-600" };
  
  return (
    <div className="flex flex-col items-center py-10 space-y-8">
      <div className="relative">
        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center glow-cyan">
          <CheckCircle2 className="w-14 h-14 text-emerald-400" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center">
          <FileCode2 className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="text-center space-y-3">
        <h3 className="text-2xl font-bold text-foreground">Repository Analyzed</h3>
        <div className="flex items-center justify-center gap-2">
          <Badge 
            variant="outline" 
            className={`px-4 py-2 text-base font-mono bg-gradient-to-r ${langConfig.color} bg-clip-text text-transparent border-white/20`}
          >
            Detected: {language}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground max-w-md">
          Your project has been successfully analyzed. The runtime environment will be automatically configured for optimal performance.
        </p>
      </div>

      <div className="glass rounded-xl p-6 w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Runtime</span>
          <span className="mono-data text-sm text-cyan-400">{language}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Build Command</span>
          <span className="mono-data text-sm text-foreground">auto-detected</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Region</span>
          <span className="mono-data text-sm text-foreground">us-east-1</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Instance Type</span>
          <span className="mono-data text-sm text-foreground">Standard (2 vCPU, 4GB RAM)</span>
        </div>
      </div>

      <div className="flex gap-4">
        <Button 
          variant="outline" 
          onClick={onReset}
          data-testid="button-reset"
          className="border-white/10"
        >
          Start Over
        </Button>
        <Button 
          onClick={onDeploy}
          data-testid="button-deploy"
          className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold px-8"
        >
          <Rocket className="w-4 h-4 mr-2" />
          Deploy Now
        </Button>
      </div>
    </div>
  );
}

function ErrorDisplay({ language, onReset }: { language: string; onReset: () => void }) {
  return (
    <div className="flex flex-col items-center py-10 space-y-8">
      <div className="relative">
        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center glow-red">
          <XCircle className="w-14 h-14 text-red-400" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="text-center space-y-3">
        <h3 className="text-2xl font-bold text-foreground">Language Not Supported</h3>
        <Badge 
          variant="outline" 
          className="px-4 py-2 text-base font-mono text-red-400 border-red-500/30"
        >
          Detected: {language}
        </Badge>
        <p className="text-sm text-muted-foreground max-w-md">
          Unfortunately, this runtime is not currently supported by our platform. Please consider using one of our supported languages.
        </p>
      </div>

      <div className="glass rounded-xl p-6 w-full max-w-lg">
        <h4 className="text-sm font-semibold text-foreground mb-4">Supported Runtimes</h4>
        <div className="grid grid-cols-2 gap-3">
          {schemaLanguages.map((langName) => {
            const config = languageConfigs[langName] || { icon: "?", color: "from-cyan-400 to-cyan-600" };
            return (
              <div key={langName} className="flex items-center gap-2 text-sm">
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${config.color}`} />
                <span className="mono-data text-muted-foreground">{langName}</span>
              </div>
            );
          })}
        </div>
      </div>

      <Button 
        variant="outline" 
        onClick={onReset}
        data-testid="button-try-again"
        className="border-white/10"
      >
        <ArrowRight className="w-4 h-4 mr-2" />
        Try Another Repository
      </Button>
    </div>
  );
}

function DeployingAnimation() {
  const [progress, setProgress] = useState(0);
  const steps = [
    "Provisioning resources",
    "Building container image",
    "Pushing to registry",
    "Deploying to cluster",
    "Configuring networking",
    "Running health checks",
  ];
  
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => Math.min(p + 1, 100));
    }, 60);
    return () => clearInterval(interval);
  }, []);

  const currentStep = Math.min(Math.floor(progress / (100 / steps.length)), steps.length - 1);

  return (
    <div className="flex flex-col items-center py-10 space-y-8">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#progress-gradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${progress * 2.83} 283`}
            style={{ filter: "drop-shadow(0 0 10px rgba(34,211,238,0.5))" }}
          />
          <defs>
            <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="mono-data text-3xl font-bold text-foreground">{progress}%</span>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-foreground">Deploying Application</h3>
        <p className="text-sm text-cyan-400 animate-pulse">{steps[currentStep]}</p>
      </div>

      <div className="w-full max-w-md space-y-3">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-3">
            <div 
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                i < currentStep 
                  ? "bg-gradient-to-r from-cyan-500 to-purple-500"
                  : i === currentStep 
                    ? "border-2 border-cyan-400/50" 
                    : "border-2 border-white/10"
              }`}
            >
              {i < currentStep && <CheckCircle2 className="w-3 h-3 text-white" />}
              {i === currentStep && <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />}
            </div>
            <span className={`text-sm ${
              i <= currentStep ? (i === currentStep ? "text-cyan-400" : "text-muted-foreground") : "text-muted-foreground/50"
            }`}>
              {step}
            </span>
            {i < currentStep && (
              <span className="mono-data text-xs text-emerald-400 ml-auto">done</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function DeploymentComplete({ onReset }: { onReset: () => void }) {
  const deploymentUrl = "https://my-app-x7k2.nexuscloud.io";
  
  return (
    <div className="flex flex-col items-center py-10 space-y-8">
      <div className="relative">
        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center animate-float">
          <Rocket className="w-14 h-14 text-emerald-400" />
        </div>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 blur-xl animate-pulse-glow" />
      </div>

      <div className="text-center space-y-3">
        <h3 className="text-2xl font-bold text-gradient">Deployment Successful!</h3>
        <p className="text-sm text-muted-foreground">Your application is now live and accessible</p>
      </div>

      <div className="glass rounded-xl p-6 w-full max-w-md space-y-4 gradient-border">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Status</span>
          <div className="flex items-center gap-2">
            <div className="status-dot status-healthy" />
            <span className="mono-data text-sm text-emerald-400">Running</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">URL</span>
          <a 
            href={deploymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-data text-sm text-cyan-400 hover:underline"
          >
            {deploymentUrl}
          </a>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Commit</span>
          <span className="mono-data text-sm text-foreground">a1b2c3d</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Deploy Time</span>
          <span className="mono-data text-sm text-foreground">34s</span>
        </div>
      </div>

      <div className="flex gap-4">
        <Button 
          variant="outline" 
          onClick={onReset}
          data-testid="button-new-deploy"
          className="border-white/10"
        >
          Deploy Another
        </Button>
        <Button 
          asChild
          className="bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold px-8"
        >
          <a href={deploymentUrl} target="_blank" rel="noopener noreferrer" data-testid="button-view-app">
            View Application
          </a>
        </Button>
      </div>
    </div>
  );
}

export default function Deploy() {
  const [gitUrl, setGitUrl] = useState("");
  const [step, setStep] = useState<WizardStep>("input");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);

  const scanMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest("POST", "/api/deployments/scan", { gitUrl: url });
      return response.json() as Promise<ScanResult>;
    },
    onMutate: () => {
      setStep("scanning");
    },
    onSuccess: (data) => {
      setScanResult(data);
      if (data.supported) {
        setStep("detected");
      } else {
        setStep("error");
      }
    },
    onError: () => {
      setStep("error");
      setScanResult({
        gitUrl,
        detectedLanguage: "Unknown",
        supported: false,
        commitHash: "",
        branch: "main",
        error: "Failed to scan repository. Please check the URL and try again.",
      });
    },
  });

  const deployMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/deployments", {
        gitUrl: scanResult?.gitUrl,
        detectedLanguage: scanResult?.detectedLanguage,
        status: "deploying",
        commitHash: scanResult?.commitHash,
        branch: scanResult?.branch,
      });
      return response.json();
    },
    onMutate: () => {
      setStep("deploying");
    },
    onSuccess: () => {
      setTimeout(() => {
        setStep("complete");
      }, 3000);
    },
  });

  const handleScan = () => {
    if (!gitUrl.trim()) return;
    scanMutation.mutate(gitUrl);
  };

  const handleDeploy = () => {
    deployMutation.mutate();
  };

  const handleReset = () => {
    setGitUrl("");
    setStep("input");
    setScanResult(null);
    scanMutation.reset();
    deployMutation.reset();
  };

  const detectedLanguage = scanResult?.detectedLanguage || "";
  const isSupported = scanResult?.supported ?? true;

  return (
    <div className="p-6 space-y-6" data-testid="deploy-page">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Deploy</h1>
        <p className="text-sm text-muted-foreground">Deploy your application from a Git repository</p>
      </div>

      <Card className="glass border-white/10 overflow-visible">
        <CardHeader className="border-b border-white/5">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg">Holographic Deployment Wizard</CardTitle>
              <p className="text-sm text-muted-foreground">Import and deploy in seconds</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {step === "input" && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Git Repository URL</label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="url"
                      placeholder="https://github.com/username/repository"
                      value={gitUrl}
                      onChange={(e) => setGitUrl(e.target.value)}
                      data-testid="input-git-url"
                      className="pl-11 h-12 bg-white/5 border-white/10 font-mono text-sm focus:border-cyan-500/50 focus:ring-cyan-500/20"
                    />
                  </div>
                  <Button 
                    onClick={handleScan}
                    disabled={!gitUrl.trim()}
                    data-testid="button-scan"
                    className="h-12 px-8 bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-semibold disabled:opacity-50"
                  >
                    Scan Repository
                  </Button>
                </div>
              </div>

              <div className="glass rounded-xl p-6">
                <h4 className="text-sm font-semibold text-foreground mb-4">Supported Runtimes</h4>
                <div className="grid grid-cols-3 gap-4">
                  {schemaLanguages.map((langName) => {
                    const config = languageConfigs[langName] || { icon: "?", color: "from-cyan-400 to-cyan-600" };
                    return (
                      <div 
                        key={langName} 
                        className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5"
                      >
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                          <span className="text-xs font-bold text-white uppercase">{config.icon}</span>
                        </div>
                        <span className="mono-data text-sm text-foreground">{langName}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === "scanning" && <ScanningAnimation />}
          
          {step === "detected" && (
            <DetectedLanguageDisplay 
              language={detectedLanguage} 
              onDeploy={handleDeploy}
              onReset={handleReset}
            />
          )}
          
          {step === "error" && (
            <ErrorDisplay 
              language={detectedLanguage} 
              onReset={handleReset}
            />
          )}

          {step === "deploying" && <DeployingAnimation />}
          
          {step === "complete" && <DeploymentComplete onReset={handleReset} />}
        </CardContent>
      </Card>
    </div>
  );
}
