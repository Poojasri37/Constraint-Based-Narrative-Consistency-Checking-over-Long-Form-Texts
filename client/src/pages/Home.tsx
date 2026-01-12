import { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { ResultCard } from "@/components/ResultCard";
import { useCheckConsistency } from "@/hooks/use-consistency";
import { Loader2, Sparkles, BookText } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button"; // Assuming Button exists or we use raw html
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [novelFile, setNovelFile] = useState<File | null>(null);
  const [backstoryFile, setBackstoryFile] = useState<File | null>(null);
  const { toast } = useToast();
  
  const { mutate: checkConsistency, data: result, isPending, error } = useCheckConsistency();

  const handleAnalyze = () => {
    if (!novelFile || !backstoryFile) {
      toast({
        title: "Files Missing",
        description: "Please upload both a novel text and a backstory file.",
        variant: "destructive",
      });
      return;
    }

    checkConsistency({ novel: novelFile, backstory: backstoryFile });
  };

  const canAnalyze = !!novelFile && !!backstoryFile && !isPending;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-primary/20">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-400/5 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12 md:py-20">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold uppercase tracking-wider text-primary mb-4">
            <Sparkles className="w-3 h-3" />
            Narrative Intelligence
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Consistency Check
          </h1>
          
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Upload your novel and backstory to detect narrative contradictions using our advanced reasoning engine.
          </p>
        </motion.div>

        {/* Main Interface Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Input Column */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl shadow-slate-200/50 dark:shadow-black/20 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <BookText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">Source Material</h2>
                  <p className="text-xs text-slate-500">Supported formats: .txt</p>
                </div>
              </div>

              <div className="space-y-4">
                <FileUpload
                  label="Novel Text"
                  description="Upload the main narrative text (max 5MB)"
                  accept=".txt"
                  onChange={setNovelFile}
                />
                
                <FileUpload
                  label="Backstory / Context"
                  description="Upload character sheets or world bible"
                  accept=".txt"
                  onChange={setBackstoryFile}
                />
              </div>

              <div className="mt-8">
                <button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze}
                  className={`
                    w-full py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center gap-3
                    transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0
                    ${canAnalyze 
                      ? "bg-primary text-primary-foreground shadow-primary/25 cursor-pointer" 
                      : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed shadow-none"
                    }
                  `}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze Consistency
                      <Sparkles className={`w-5 h-5 ${canAnalyze ? 'opacity-100' : 'opacity-50'}`} />
                    </>
                  )}
                </button>
                
                {error && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 text-sm text-destructive text-center bg-destructive/5 py-2 rounded-lg"
                  >
                    Error: {error.message}
                  </motion.p>
                )}
              </div>
            </div>

            <div className="px-6 py-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50 text-xs text-slate-500 leading-relaxed">
              <strong>Note:</strong> The reasoning engine analyzes temporal logic, character motivations, and world-building facts to identify contradictions.
            </div>
          </motion.div>

          {/* Results Column */}
          <div className="lg:col-span-7">
            {result ? (
              <ResultCard result={result} />
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/50"
              >
                <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-6 shadow-sm">
                  <Sparkles className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                </div>
                <h3 className="text-xl font-serif font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Ready to Analyze
                </h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Upload your documents on the left and start the analysis to see detailed consistency reports here.
                </p>
              </motion.div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
