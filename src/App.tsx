import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { Copy, Download, Plus, Trash2, Key, Shield, Hash, Type, FileText, Braces, Terminal, Code } from 'lucide-react';

// A simple UUID generator
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// A simple password generator
const generatePassword = (length: number, level: 'simple' | 'strong') => {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
  
  let chars = lower + upper;
  if (level === 'strong') {
    chars += numbers + symbols;
  }

  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

// Generate value based on type
const generateValue = (valueType: string) => {
  switch (valueType) {
    case 'simple':
      return generatePassword(12, 'simple');
    case 'strong':
      return generatePassword(16, 'strong');
    case 'uuid':
      return generateUUID();
    case 'alphanumeric':
      return generatePassword(24, 'simple');
    default:
      return 'Invalid value type';
  }
};

function App() {
  const [vars, setVars] = useState<Array<{key: string, value: string, valueType: string}>>([]);
  const [output, setOutput] = useState<Array<{key: string, value: string}>>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'pairs' | 'env' | 'json' | 'yaml' | 'docker'>('pairs');

  const handleGenerate = () => {
    const newOutput = vars.map(varItem => ({
      key: varItem.key,
      value: generateValue(varItem.valueType)
    }));
    setOutput(newOutput);
  };

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlVars = params.get('vars');
    if (urlVars) {
      const varList = urlVars.split(',').map(pair => {
        const [key, valueType = 'strong'] = pair.split(':');
        return { 
          key, 
          value: '', 
          valueType 
        };
      });
      setVars(varList);
      
      // Auto-generate values when loading from URL
      const newOutput = varList.map(varItem => ({
        key: varItem.key,
        value: generateValue(varItem.valueType)
      }));
      setOutput(newOutput);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (vars.length > 0) {
      const validVars = vars.filter(v => v.key.trim() !== '');
      if (validVars.length > 0) {
        params.set('vars', validVars.map(v => `${v.key}:${v.valueType}`).join(','));
      }
    }
    window.history.replaceState({}, '', `${window.location.pathname}?${params}`);
  }, [vars]);

  const getComplexityIcon = (type: string) => {
    switch(type) {
      case 'strong': return <Shield className="w-4 h-4" />;
      case 'simple': return <Key className="w-4 h-4" />;
      case 'uuid': return <Hash className="w-4 h-4" />;
      case 'alphanumeric': return <Type className="w-4 h-4" />;
      default: return <Key className="w-4 h-4" />;
    }
  };

  const getFormattedOutput = () => {
    switch (viewMode) {
      case 'env':
        return output.map(({ key, value }) => `${key}=${value}`).join('\n');
      case 'json':
        return JSON.stringify(output.reduce((obj, { key, value }) => {
          obj[key] = value;
          return obj;
        }, {} as Record<string, string>), null, 2);
      case 'yaml':
        return output.map(({ key, value }) => `${key}: "${value}"`).join('\n');
      case 'docker':
        return output.map(({ key, value }) => `ENV ${key}=${value}`).join('\n');
      default:
        return '';
    }
  };

  const getFileName = () => {
    switch (viewMode) {
      case 'env':
        return '.env';
      case 'json':
        return 'variables.json';
      case 'yaml':
        return 'variables.yml';
      case 'docker':
        return 'Dockerfile';
      default:
        return '.env';
    }
  };

  const handleCopyAll = () => {
    const formattedOutput = getFormattedOutput();
    navigator.clipboard.writeText(formattedOutput);
    setCopiedKey('all');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative z-10 container mx-auto p-4 sm:p-8">
        {/* Header */}
        <header className="text-center mb-12 pt-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg">
              <Key className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-6xl font-black bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
              EnvGen
            </h1>
          </div>
          <p className="text-xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
            Generate secure environment variables with style. Create, configure, and download your .env files in seconds.
          </p>
        </header>

        <main className="max-w-4xl mx-auto space-y-8">
          {/* Variable Configuration */}
          <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50 shadow-2xl">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
                Environment Variables
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {vars.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No variables yet. Add your first one below!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {vars.map((varItem, index) => (
                    <div key={index} className="group relative">
                      <div className="p-6 bg-slate-800/50 border border-slate-700/50 rounded-xl transition-all duration-200 hover:bg-slate-800/80 hover:border-slate-600/50">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <Input
                              type="text"
                              className="bg-slate-900/50 border border-slate-700/50 h-12 text-xl font-mono text-white placeholder-slate-400 rounded-lg focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
                              value={varItem.key}
                              onChange={(e) => {
                                const newVars = [...vars];
                                newVars[index].key = e.target.value;
                                setVars(newVars);
                              }}
                              placeholder="VARIABLE_NAME"
                            />
                          </div>
                          <Button
                            onClick={() => {
                              const newVars = [...vars];
                              newVars.splice(index, 1);
                              setVars(newVars);
                            }}
                            variant="ghost"
                            size="sm"
                            className="ml-4 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                        
                        <Select
                          value={varItem.valueType}
                          onValueChange={(newValueType) => {
                            const newVars = [...vars];
                            newVars[index].valueType = newValueType;
                            setVars(newVars);
                          }}
                        >
                          <SelectTrigger className="w-full h-12 bg-slate-900/50 border border-slate-700/50 text-white hover:border-slate-600/50 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20">
                            <div className="flex items-center gap-3">
                              {getComplexityIcon(varItem.valueType)}
                              <SelectValue placeholder="Choose generation type" />
                            </div>
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-slate-700 text-white">
                            <SelectItem value="strong" className="text-base cursor-pointer">
                              <div className="flex items-center justify-between w-full">
                                <span>Strong Password</span>
                                <span className="text-sm text-slate-400 ml-4">16 chars, symbols</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="simple" className="text-base cursor-pointer">
                              <div className="flex items-center justify-between w-full">
                                <span>Simple Password</span>
                                <span className="text-sm text-slate-400 ml-4">12 chars, letters only</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="uuid" className="text-base cursor-pointer">
                              <div className="flex items-center justify-between w-full">
                                <span>UUID</span>
                                <span className="text-sm text-slate-400 ml-4">Standard UUID format</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="alphanumeric" className="text-base cursor-pointer">
                              <div className="flex items-center justify-between w-full">
                                <span>Alphanumeric String</span>
                                <span className="text-sm text-slate-400 ml-4">24 chars, no symbols</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <Button
                onClick={() => setVars([...vars, { key: '', value: '', valueType: 'strong' }])}
                className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Variable
              </Button>
            </CardContent>
          </Card>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={vars.length === 0 || vars.some(v => !v.key.trim())}
            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-slate-700 disabled:to-slate-800 rounded-xl transition-all duration-300 hover:scale-[1.02] shadow-xl disabled:hover:scale-100"
          >
            <Key className="w-6 h-6 mr-3" />
            Generate Environment Variables
          </Button>

          {/* Generated Output */}
          {output.length > 0 && (
            <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-700/50 shadow-2xl">
              <CardHeader className="pb-6">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold text-white flex items-center gap-3">
                    <div className="w-2 h-8 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></div>
                    Generated Values
                  </CardTitle>
                  
                  {/* View Mode Selector */}
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => setViewMode('pairs')}
                      variant={viewMode === 'pairs' ? 'default' : 'ghost'}
                      size="sm"
                      className={`${viewMode === 'pairs' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Key className="w-4 h-4 mr-1" />
                      Pairs
                    </Button>
                    <Button
                      onClick={() => setViewMode('env')}
                      variant={viewMode === 'env' ? 'default' : 'ghost'}
                      size="sm"
                      className={`${viewMode === 'env' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      .env
                    </Button>
                    <Button
                      onClick={() => setViewMode('json')}
                      variant={viewMode === 'json' ? 'default' : 'ghost'}
                      size="sm"
                      className={`${viewMode === 'json' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Braces className="w-4 h-4 mr-1" />
                      JSON
                    </Button>
                    <Button
                      onClick={() => setViewMode('yaml')}
                      variant={viewMode === 'yaml' ? 'default' : 'ghost'}
                      size="sm"
                      className={`${viewMode === 'yaml' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Code className="w-4 h-4 mr-1" />
                      YAML
                    </Button>
                    <Button
                      onClick={() => setViewMode('docker')}
                      variant={viewMode === 'docker' ? 'default' : 'ghost'}
                      size="sm"
                      className={`${viewMode === 'docker' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      <Terminal className="w-4 h-4 mr-1" />
                      Docker
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {viewMode === 'pairs' ? (
                  <div className="space-y-3">
                    {output.map(({ key, value }) => (
                      <div key={key} className="group relative">
                        <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl transition-all duration-200 hover:bg-slate-800/80 hover:border-slate-600/50">
                          <div className="min-w-0 flex-1">
                            <div className="font-mono text-sm text-slate-400 mb-1">{key}</div>
                            <div className="font-mono text-lg text-white bg-slate-900/50 px-3 py-2 rounded-lg border border-slate-700/30 truncate">
                              {value}
                            </div>
                          </div>
                          <Button
                            onClick={() => handleCopy(value, key)}
                            variant="ghost"
                            size="sm"
                            className={`transition-all duration-200 ${ 
                              copiedKey === key 
                                ? 'bg-green-500/10 text-green-400' 
                                : 'hover:bg-blue-500/10 hover:text-blue-400'
                            }`}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute top-3 right-3 z-10">
                      <Button
                        onClick={handleCopyAll}
                        variant="ghost"
                        size="sm"
                        className={`transition-all duration-200 ${ 
                          copiedKey === 'all'
                            ? 'bg-green-500/10 text-green-400' 
                            : 'bg-slate-800/50 hover:bg-blue-500/10 hover:text-blue-400'
                        }`}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <pre className="bg-slate-900/50 border border-slate-700/50 rounded-xl p-6 text-sm font-mono text-white overflow-x-auto whitespace-pre-wrap break-all">
                      {getFormattedOutput()}
                    </pre>
                  </div>
                )}
                
                <div className="flex gap-3">
                  <Button
                    onClick={() => {
                      const content = getFormattedOutput();
                      const blob = new Blob([content], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = getFileName();
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="flex-1 h-14 text-lg font-semibold bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg"
                  >
                    <Download className="w-5 h-5 mr-3" />
                    Download {getFileName()}
                  </Button>
                  
                  <Button
                    onClick={handleGenerate}
                    className="px-8 h-14 text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-xl transition-all duration-200 hover:scale-[1.02] shadow-lg"
                  >
                    <Key className="w-5 h-5 mr-2" />
                    Regenerate
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </main>

      </div>
    </div>
  );
}

export default App;
