import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  Image as ImageIcon, 
  Type, 
  Sparkles, 
  Download, 
  RefreshCw,
  Layout,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { generateProductImage } from "@/src/lib/gemini";

type Format = "1:1" | "9:16" | "16:9";

export default function App() {
  const [productImage, setProductImage] = useState<string | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [productName, setProductName] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [ambiance, setAmbiance] = useState("");
  const [format, setFormat] = useState<Format>("1:1");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string | null) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!productImage || !productName || !ambiance) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateProductImage({
        productImage,
        productName,
        logo: logo || undefined,
        promoMessage: promoMessage || undefined,
        ambiance,
        format,
      });
      setGeneratedImage(result);
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de la génération. Veuillez réessayer.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `generated-${productName.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">E-Com Visual Studio</h1>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Modèle NANO BANANA Actif
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Controls */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-gray-200 shadow-sm overflow-hidden">
              <ScrollArea className="h-[calc(100vh-12rem)]">
                <CardContent className="p-6 space-y-8">
                  {/* Product Image Upload */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        Image du Produit <span className="text-red-500">*</span>
                      </Label>
                    </div>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className={`
                        relative aspect-video rounded-xl border-2 border-dashed transition-all cursor-pointer
                        flex flex-col items-center justify-center gap-2 overflow-hidden
                        ${productImage ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-gray-400 bg-white'}
                      `}
                    >
                      {productImage ? (
                        <>
                          <img src={productImage} alt="Preview" className="w-full h-full object-contain p-4" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                            <p className="text-white text-sm font-medium">Changer l'image</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <Upload className="w-5 h-5 text-gray-500" />
                          </div>
                          <p className="text-sm text-gray-500">Cliquez pour uploader</p>
                        </>
                      )}
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={(e) => handleFileChange(e, setProductImage)} 
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                  </div>

                  <Separator className="bg-gray-100" />

                  {/* Text Inputs */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <Type className="w-4 h-4" />
                        Nom du Produit <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        placeholder="Ex: Sneakers Air Max 2024" 
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="border-gray-300 focus:ring-black"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Ambiance / Environnement <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        placeholder="Ex: Minimaliste, luxe, urbain, nature..." 
                        value={ambiance}
                        onChange={(e) => setAmbiance(e.target.value)}
                        className="border-gray-300 focus:ring-black"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <Layout className="w-4 h-4" />
                        Format de l'image <span className="text-red-500">*</span>
                      </Label>
                      <Select value={format} onValueChange={(val: Format) => setFormat(val)}>
                        <SelectTrigger className="border-gray-300">
                          <SelectValue placeholder="Choisir un format" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1:1">Carré (1:1)</SelectItem>
                          <SelectItem value="9:16">Vertical (9:16)</SelectItem>
                          <SelectItem value="16:9">Horizontal (16:9)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator className="bg-gray-100" />

                  {/* Optional Inputs */}
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        Logo (Facultatif)
                      </Label>
                      <div 
                        onClick={() => logoInputRef.current?.click()}
                        className={`
                          relative h-24 rounded-xl border-2 border-dashed transition-all cursor-pointer
                          flex flex-col items-center justify-center gap-1 overflow-hidden
                          ${logo ? 'border-black bg-gray-50' : 'border-gray-300 hover:border-gray-400 bg-white'}
                        `}
                      >
                        {logo ? (
                          <>
                            <img src={logo} alt="Logo Preview" className="h-full object-contain p-2" referrerPolicy="no-referrer" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                              <p className="text-white text-xs font-medium">Changer</p>
                            </div>
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 text-gray-500" />
                            <p className="text-xs text-gray-500">Uploader logo</p>
                          </>
                        )}
                        <input 
                          type="file" 
                          ref={logoInputRef} 
                          onChange={(e) => handleFileChange(e, setLogo)} 
                          className="hidden" 
                          accept="image/*"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Message Promotionnel (Facultatif)
                      </Label>
                      <Input 
                        placeholder="Ex: -20% sur toute la collection" 
                        value={promoMessage}
                        onChange={(e) => setPromoMessage(e.target.value)}
                        className="border-gray-300 focus:ring-black"
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-lg bg-red-50 border border-red-100 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
                      <p className="text-sm text-red-700">{error}</p>
                    </motion.div>
                  )}

                  <Button 
                    onClick={handleGenerate} 
                    disabled={isGenerating}
                    className="w-full h-12 bg-black hover:bg-gray-800 text-white font-bold text-lg transition-all active:scale-95"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Génération en cours...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        Générer l'Image
                      </>
                    )}
                  </Button>
                </CardContent>
              </ScrollArea>
            </Card>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-7">
            <div className="sticky top-24 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  Aperçu du Résultat
                  {generatedImage && <Badge className="bg-black text-white">Prêt</Badge>}
                </h2>
                {generatedImage && (
                  <Button variant="outline" size="sm" onClick={downloadImage} className="gap-2">
                    <Download className="w-4 h-4" />
                    Télécharger
                  </Button>
                )}
              </div>

              <div className={`
                relative rounded-2xl border border-gray-200 bg-white shadow-xl overflow-hidden
                flex flex-col items-center justify-center transition-all duration-500
                ${format === '1:1' ? 'aspect-square max-w-md mx-auto' : format === '9:16' ? 'aspect-[9/16] max-h-[70vh] mx-auto' : 'aspect-video w-full'}
              `}>
                <AnimatePresence mode="wait">
                  {isGenerating ? (
                    <motion.div 
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50/80 backdrop-blur-sm z-10"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-black/10 border-t-black rounded-full animate-spin" />
                        <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-black" />
                      </div>
                      <p className="mt-4 font-medium text-gray-900">Composition de votre visuel...</p>
                      <p className="text-sm text-gray-500">Le modèle NANO BANANA travaille pour vous</p>
                    </motion.div>
                  ) : generatedImage ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full h-full flex flex-col bg-white"
                    >
                      <div className="flex-1 min-h-0 relative">
                        <img src={generatedImage} alt="Generated" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      
                      {promoMessage && (
                        <div className="p-6 border-t border-gray-100 bg-white">
                          <motion.p 
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-black text-center font-bold text-xl"
                          >
                            {promoMessage}
                          </motion.p>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center text-gray-400 p-12 text-center"
                    >
                      <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-4 border border-gray-100">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                      <h3 className="text-gray-900 font-semibold mb-2">Votre visuel apparaîtra ici</h3>
                      <p className="text-sm max-w-xs">
                        Remplissez les informations à gauche et cliquez sur "Générer" pour créer votre image professionnelle.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {generatedImage && (
                <div className="flex justify-center">
                  <Button variant="ghost" onClick={() => setGeneratedImage(null)} className="text-gray-500 hover:text-black gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Recommencer
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-gray-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500">
            Propulsé par l'IA Gemini & Modèle NANO BANANA
          </p>
        </div>
      </footer>
    </div>
  );
}
