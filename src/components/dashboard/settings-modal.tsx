import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, EyeOff, Save, Plus, Trash2, RotateCcw } from "lucide-react";
import { ModelConfig, AVAILABLE_MODELS as DEFAULT_MODELS } from "@/lib/ai/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PROVIDERS = [
  { id: 'openai', label: 'OpenAI', envKey: 'OPENAI_API_KEY' },
  { id: 'anthropic', label: 'Anthropic', envKey: 'ANTHROPIC_API_KEY' },
  { id: 'google', label: 'Google', envKey: 'GOOGLE_GENERATIVE_AI_API_KEY' },
  { id: 'openrouter', label: 'OpenRouter', envKey: 'OPENROUTER_API_KEY' },
];

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [customModels, setCustomModels] = useState<ModelConfig[]>([]);
  
  // New model input state
  const [newModelId, setNewModelId] = useState("");
  const [newModelName, setNewModelName] = useState("");

  useEffect(() => {
    if (open) {
      // Load keys
      const loadedKeys: Record<string, string> = {};
      PROVIDERS.forEach(p => {
        const val = localStorage.getItem(`coding-agent-dashboard:${p.envKey}`);
        if (val) loadedKeys[p.envKey] = val;
      });
      setKeys(loadedKeys);

      // Load custom models
      try {
        const savedModels = localStorage.getItem('coding-agent-dashboard:custom-models');
        if (savedModels) {
          setCustomModels(JSON.parse(savedModels));
        } else {
          setCustomModels(DEFAULT_MODELS);
        }
      } catch (e) {
        setCustomModels(DEFAULT_MODELS);
      }
    }
  }, [open]);

  const handleSave = () => {
    // Save keys
    Object.entries(keys).forEach(([key, value]) => {
      if (value) {
        localStorage.setItem(`coding-agent-dashboard:${key}`, value);
      } else {
        localStorage.removeItem(`coding-agent-dashboard:${key}`);
      }
    });

    // Save models
    localStorage.setItem('coding-agent-dashboard:custom-models', JSON.stringify(customModels));
    
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('settings-updated'));
    
    onOpenChange(false);
  };

  const toggleShow = (id: string) => {
    setShowKey(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const addModel = (provider: string, envKey: string) => {
    if (!newModelId || !newModelName) return;
    
    const newModel: ModelConfig = {
      id: newModelId,
      name: newModelName,
      provider: provider as any,
      envKey
    };

    setCustomModels([...customModels, newModel]);
    setNewModelId("");
    setNewModelName("");
  };

  const removeModel = (id: string) => {
    setCustomModels(customModels.filter(m => m.id !== id));
  };

  const resetModels = () => {
    if (confirm("确定要重置所有模型配置为默认值吗？")) {
      setCustomModels(DEFAULT_MODELS);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] h-[600px] flex flex-col p-0 gap-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>AI 模型配置</DialogTitle>
          <DialogDescription>
            配置各厂商的 API Key 及模型列表。OpenRouter 支持自定义添加任意模型 ID。
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 flex overflow-hidden">
          <Tabs defaultValue="openai" orientation="vertical" className="flex-1 flex w-full">
            <div className="w-[200px] border-r bg-muted/10 pt-4">
              <TabsList className="flex flex-col w-full h-auto bg-transparent p-2 space-y-1">
                {PROVIDERS.map(p => (
                  <TabsTrigger 
                    key={p.id} 
                    value={p.id}
                    className="w-full justify-start px-3 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
                  >
                    {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <div className="flex-1 bg-background overflow-hidden relative">
              {PROVIDERS.map(provider => (
                <TabsContent key={provider.id} value={provider.id} className="h-full m-0 flex flex-col absolute inset-0">
                  <ScrollArea className="h-full w-full">
                    <div className="p-6 space-y-8 pb-20">
                      {/* API Key Section */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-base font-semibold">API Key 配置</Label>
                        </div>
                        <div className="relative">
                          <Input 
                            type={showKey[provider.envKey] ? "text" : "password"}
                            placeholder={`输入 ${provider.label} API Key`}
                            value={keys[provider.envKey] || ''}
                            onChange={(e) => setKeys(prev => ({ ...prev, [provider.envKey]: e.target.value }))}
                            className="pr-10 font-mono text-sm"
                          />
                          <button 
                            onClick={() => toggleShow(provider.envKey)}
                            className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                          >
                            {showKey[provider.envKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Key 仅存储在您的浏览器本地，不会上传至服务器。
                        </p>
                      </div>

                      <Separator />

                      {/* Model Management Section */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-base font-semibold">模型列表</Label>
                          <Button variant="ghost" size="sm" onClick={resetModels} className="h-8 text-xs">
                            <RotateCcw className="w-3 h-3 mr-1" />
                            重置默认
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {customModels.filter(m => m.provider === provider.id).map(model => (
                            <div key={model.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                              <div className="space-y-1">
                                <div className="font-medium text-sm">{model.name}</div>
                                <div className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded w-fit">
                                  {model.id}
                                </div>
                              </div>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={() => removeModel(model.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                          
                          {customModels.filter(m => m.provider === provider.id).length === 0 && (
                            <div className="text-sm text-muted-foreground text-center py-4 border border-dashed rounded-lg">
                              暂无模型，请在下方添加
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t pb-4">
                          <Label className="text-sm mb-2 block">添加新模型</Label>
                          <div className="grid gap-3">
                            <Input 
                              placeholder="模型名称 (例: Claude 3.5)" 
                              value={newModelName}
                              onChange={e => setNewModelName(e.target.value)}
                              className="text-sm"
                            />
                            <div className="flex gap-2">
                              <Input 
                                placeholder="模型 ID (例: anthropic/claude-3.5-sonnet)" 
                                value={newModelId}
                                onChange={e => setNewModelId(e.target.value)}
                                className="font-mono text-sm"
                              />
                              <Button onClick={() => addModel(provider.id, provider.envKey)}>
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          {provider.id === 'openrouter' && (
                            <p className="text-xs text-muted-foreground mt-2">
                              可在 <a href="https://openrouter.ai/models" target="_blank" className="underline hover:text-primary">OpenRouter Models</a> 查看完整 ID 列表。
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </div>

        <DialogFooter className="px-6 py-4 border-t bg-muted/10">
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            保存配置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Separator() {
  return <div className="h-[1px] w-full bg-border my-4" />;
}
