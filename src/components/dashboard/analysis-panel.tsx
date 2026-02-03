import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Message } from "@/types/agent";
import { 
  Quote, 
  Target, 
  FileText, 
  Sparkles, 
  Lightbulb, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  BrainCircuit,
  Loader2,
  Settings2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { analyzePrompt } from "@/app/actions/analyze";
import { AnalysisResult, AVAILABLE_MODELS as DEFAULT_MODELS, ModelConfig } from "@/lib/ai/schema";
import { SettingsModal } from "./settings-modal";

interface AnalysisPanelProps {
  message: Message | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnalysisPanel({ message, open, onOpenChange }: AnalysisPanelProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [availableModels, setAvailableModels] = useState<ModelConfig[]>(DEFAULT_MODELS);
  const [selectedModel, setSelectedModel] = useState<string>(DEFAULT_MODELS[0].id);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Reload models when settings change or open
  useEffect(() => {
    const loadModels = () => {
      try {
        const savedModels = localStorage.getItem('coding-agent-dashboard:custom-models');
        if (savedModels) {
          const parsed = JSON.parse(savedModels);
          setAvailableModels(parsed);
          
          // If selected model is gone, reset to default
          if (!parsed.find((m: ModelConfig) => m.id === selectedModel)) {
            setSelectedModel(parsed[0]?.id || DEFAULT_MODELS[0].id);
          }
        }
      } catch (e) {
        setAvailableModels(DEFAULT_MODELS);
      }
    };

    loadModels();
    
    const handleSettingsUpdate = () => loadModels();
    window.addEventListener('settings-updated', handleSettingsUpdate);
    
    return () => {
      window.removeEventListener('settings-updated', handleSettingsUpdate);
    };
  }, [selectedModel]);

  useEffect(() => {
    if (open && message) {
      setAnalysis(null);
      setError(null);
    }
  }, [open, message]);

  const getApiKeys = () => {
    const keys: Record<string, string> = {};
    const keyIds = ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GOOGLE_GENERATIVE_AI_API_KEY', 'OPENROUTER_API_KEY'];
    keyIds.forEach(id => {
      const val = localStorage.getItem(`coding-agent-dashboard:${id}`);
      if (val) keys[id] = val;
    });
    return keys;
  };

  const handleAnalyze = async () => {
    if (!message) return;
    
    // Find the full config object for the selected model ID
    const modelConfig = availableModels.find(m => m.id === selectedModel);
    if (!modelConfig) {
        setError("无法找到所选模型的配置信息，请重试或重置配置。");
        return;
    }

    setIsAnalyzing(true);
    setError(null);
    
    try {
      const apiKeys = getApiKeys();
      const result = await analyzePrompt(message.content, modelConfig, apiKeys);
      
      if (result.success && result.data) {
        setAnalysis(result.data);
      } else {
        setError(result.error || "分析失败，请稍后重试");
      }
    } catch (e) {
      setError("网络错误，请检查连接");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!message) return null;

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-emerald-500";
    if (score >= 5) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBg = (score: number) => {
    if (score >= 8) return "bg-emerald-500";
    if (score >= 5) return "bg-amber-500";
    return "bg-rose-500";
  };

  // Group models by provider
  const groupedModels = availableModels.reduce((acc, model) => {
    if (!acc[model.provider]) acc[model.provider] = [];
    acc[model.provider].push(model);
    return acc;
  }, {} as Record<string, ModelConfig[]>);

  const providerLabels: Record<string, string> = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    openrouter: 'OpenRouter'
  };

  return (
    <>
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] flex flex-col gap-0 p-0 overflow-hidden">
        <SheetHeader className="px-6 py-6 border-b bg-muted/10">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-full text-primary">
                <Sparkles className="w-5 h-5" />
                </div>
                <SheetTitle className="text-xl font-bold tracking-tight">提问质量分析</SheetTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} title="模型配置">
              <Settings2 className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
          <SheetDescription className="text-muted-foreground/80 ml-1">
            AI 驱动的提问技巧深度点评与优化建议。
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 min-h-0 w-full relative">
          <ScrollArea className="h-full px-6">
            <div className="pt-6 pb-20 space-y-8">
            
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                <Quote className="w-4 h-4" />
                原始提问
              </div>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-xl blur opacity-30 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative bg-card border rounded-xl p-5 shadow-sm">
                  <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap font-mono max-h-[150px] overflow-y-auto">
                    {message.content}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-4">
                <div className="flex items-center gap-2">
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select Model" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(groupedModels).map(([provider, models]) => (
                                <SelectGroup key={provider}>
                                    <SelectLabel>{providerLabels[provider] || provider}</SelectLabel>
                                    {models.map(model => (
                                        <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>
                                    ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button 
                        onClick={handleAnalyze} 
                        disabled={isAnalyzing}
                        className="flex-1"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                正在分析...
                            </>
                        ) : (
                            <>
                                <BrainCircuit className="w-4 h-4 mr-2" />
                                开始 AI 分析
                            </>
                        )}
                    </Button>
                </div>
                
                {error && (
                    <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-900">
                        ⚠️ {error}
                        <div className="text-xs text-muted-foreground mt-1">请点击右上角设置图标配置 API Key</div>
                    </div>
                )}
            </section>

            {analysis && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                    <section className="grid grid-cols-2 gap-4">
                    <div className="relative overflow-hidden bg-card border rounded-xl p-5 flex flex-col items-center justify-center gap-3 shadow-sm hover:shadow-md transition-shadow">
                        <div className="absolute top-0 left-0 w-full h-1 bg-muted">
                        <div 
                            className={cn("h-full transition-all duration-1000", getScoreBg(analysis.score))} 
                            style={{ width: `${analysis.score * 10}%` }}
                        />
                        </div>
                        <div className="p-2.5 bg-muted/50 rounded-full mb-1">
                        <Target className={cn("w-6 h-6", getScoreColor(analysis.score))} />
                        </div>
                        <div className="text-center">
                        <div className={cn("text-3xl font-black tracking-tighter", getScoreColor(analysis.score))}>
                            {analysis.score}<span className="text-base text-muted-foreground/40 font-normal ml-1">/10</span>
                        </div>
                        <div className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wide">
                            综合评分
                        </div>
                        </div>
                    </div>

                    <div className="relative overflow-hidden bg-card border rounded-xl p-5 flex flex-col items-center justify-center gap-3 shadow-sm hover:shadow-md transition-shadow">
                        <div className={cn("absolute top-0 left-0 w-full h-1", analysis.hasContext ? "bg-emerald-500" : "bg-orange-400")} />
                        <div className="p-2.5 bg-muted/50 rounded-full mb-1">
                        <FileText className={cn("w-6 h-6", analysis.hasContext ? "text-emerald-500" : "text-orange-400")} />
                        </div>
                        <div className="text-center">
                        <div className="flex items-center justify-center gap-2">
                            <span className={cn("text-xl font-bold", analysis.hasContext ? "text-emerald-600" : "text-orange-500")}>
                            {analysis.hasContext ? '充分' : '较少'}
                            </span>
                        </div>
                        <div className="text-xs font-medium text-muted-foreground mt-2 uppercase tracking-wide">
                            上下文完整度
                        </div>
                        </div>
                    </div>
                    </section>

                    <section className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                        <TrendingUp className="w-4 h-4" />
                        改进建议
                    </div>
                    <div className="bg-muted/30 rounded-xl p-1 border">
                        <ul className="space-y-1">
                            {analysis.suggestions.map((suggestion, i) => (
                                <SuggestionItem 
                                    key={i}
                                    icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                    text={suggestion}
                                />
                            ))}
                        </ul>
                    </div>
                    </section>
                    
                    {analysis.critique && (
                        <div className="text-sm text-muted-foreground italic border-l-2 pl-4 py-1">
                            “{analysis.critique}”
                        </div>
                    )}

                    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-[1px]">
                    <div className="bg-white dark:bg-zinc-950 rounded-[11px] p-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 opacity-10">
                        <Lightbulb className="w-24 h-24 rotate-12" />
                        </div>
                        <div className="flex gap-3 relative z-10">
                        <div className="shrink-0 p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg text-indigo-600 dark:text-indigo-300">
                            <Lightbulb className="w-5 h-5" />
                        </div>
                        <div>
                            <h5 className="font-bold text-sm mb-1 text-foreground">专业提示</h5>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                            {analysis.proTip}
                            </p>
                        </div>
                        </div>
                    </div>
                    </div>
                </div>
            )}
            
            {!analysis && !isAnalyzing && !error && (
                <div className="text-center py-10 text-muted-foreground text-sm">
                    点击上方按钮开始 AI 分析
                </div>
            )}

            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
    </>
  );
}

function SuggestionItem({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <li className="flex items-start gap-3 p-3 rounded-lg hover:bg-background/80 transition-colors">
      <div className="mt-0.5 shrink-0">
        {icon}
      </div>
      <span className="text-sm text-muted-foreground/90">{text}</span>
    </li>
  );
}
