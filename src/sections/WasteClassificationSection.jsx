import React, { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  Info,
  Loader2,
  Recycle,
  Sparkles,
  Upload
} from 'lucide-react';
import { AiSourceBadge, SectionHeader } from '../components/common/Badges';
import { compressImageFile } from '../services/imageUtils';
import {
  classifyWasteImageClientSide,
  WASTE_CATEGORY_DETAILS
} from '../services/wasteClassifierService';

const ALL_WASTE_CATEGORIES = Object.keys(WASTE_CATEGORY_DETAILS);

export default function WasteClassificationSection({
  classificationHistory,
  onRecordClassification,
  onNotify
}) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isClassifying, setIsClassifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [manualCategory, setManualCategory] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setResult(null);
    setManualCategory('');

    try {
      const { dataUrl } = await compressImageFile(file, 512, 0.85);
      setPreviewUrl(dataUrl);
      setFileName(file.name);
    } catch (err) {
      setErrorMsg(err.message);
      setPreviewUrl(null);
    }
  };

  const handleClassify = async () => {
    if (!previewUrl) {
      setErrorMsg('Please upload a garbage or item photo first.');
      return;
    }

    setErrorMsg('');
    setIsClassifying(true);
    try {
      const aiResult = await classifyWasteImageClientSide(previewUrl);
      setResult(aiResult);

      if (aiResult.category) {
        onRecordClassification({
          category: aiResult.category,
          topPrediction: aiResult.predictions[0]?.className || 'Unknown',
          confidence: aiResult.predictions[0]?.probability || 0,
          fileName: fileName || 'uploaded-photo.jpg',
          engine: aiResult.engine
        });
        onNotify(`Classified as ${aiResult.category} via TensorFlow.js MobileNet v2.`);
      } else {
        onNotify(
          'Neural network completed scan, but object did not match a known waste rule. Please confirm category.',
          'info'
        );
      }
    } catch (err) {
      setErrorMsg(
        `AI model execution failed (${err.message}). Check your internet connection so TensorFlow.js MobileNet v2 weights can load.`
      );
    } finally {
      setIsClassifying(false);
    }
  };

  const handleConfirmManualCategory = () => {
    if (!manualCategory || !result) return;
    const details = WASTE_CATEGORY_DETAILS[manualCategory];
    setResult({
      ...result,
      category: manualCategory,
      matchQuality: 'User Confirmed',
      details
    });
    onRecordClassification({
      category: manualCategory,
      topPrediction: `${result.predictions[0]?.className || 'Object'} (User confirmed)`,
      confidence: result.predictions[0]?.probability || 0,
      fileName: fileName || 'uploaded-photo.jpg',
      engine: `${result.engine} + Citizen Confirmation`
    });
    onNotify(`Logged as ${manualCategory} with disposal guidance.`);
  };

  return (
    <div className="space-y-7">
      <SectionHeader
        eyebrow="Real Client-Side Computer Vision"
        title="AI Waste Classification"
        description="Upload a photo of waste or an item to run a genuine TensorFlow.js MobileNet v2 convolutional neural network directly in your browser — zero fake AI, zero exposed API keys."
        rightSlot={<AiSourceBadge type="real-ml" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Upload & Inference Control */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-4">
            <label className="block">
              <span className="text-sm font-bold text-forest-950 block mb-2">
                Upload Waste Photograph (JPG, PNG, WebP)
              </span>
              <div className="border-2 border-dashed border-emerald-300 hover:border-swachh-600 rounded-2xl p-6 text-center cursor-pointer bg-emerald-50/40 transition-colors">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {previewUrl ? (
                  <div className="space-y-3">
                    <img
                      src={previewUrl}
                      alt="Uploaded waste preview"
                      className="max-h-56 mx-auto rounded-xl object-contain shadow-sm border border-emerald-100 bg-white"
                    />
                    <p className="text-xs font-medium text-slate-600 truncate">{fileName}</p>
                    <span className="inline-block text-xs font-semibold text-swachh-700 underline">
                      Click to choose a different photo
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 py-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-swachh-700 flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-forest-950">
                      Click to select a waste photo
                    </p>
                    <p className="text-xs text-slate-500">
                      Try a plastic bottle, fruit peel, cardboard box, laptop/phone, or medicine pack
                    </p>
                  </div>
                )}
              </div>
            </label>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleClassify}
              disabled={!previewUrl || isClassifying}
              className="w-full py-3 px-4 rounded-xl bg-swachh-600 hover:bg-swachh-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              {isClassifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running MobileNet v2 Neural Network...
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  Analyze Image with TensorFlow.js
                </>
              )}
            </button>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Info className="w-3.5 h-3.5 text-swachh-700" />
                How this AI works (Honest Disclosure)
              </div>
              <p>
                First run downloads MobileNet v2 (~14 MB) into your browser cache. It outputs real
                ImageNet object probabilities, then maps recognized objects into the 6 Jabalpur
                waste streams. Unrecognized scenes prompt manual confirmation rather than guessing.
              </p>
            </div>
          </div>

          {/* Supported 6 Waste Categories Reference */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              6 Supported Waste Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {ALL_WASTE_CATEGORIES.map((cat) => (
                <span
                  key={cat}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${WASTE_CATEGORY_DETAILS[cat].badgeClass}`}
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: AI Output & Disposal Guidance */}
        <div className="lg:col-span-7 space-y-5">
          {!result && (
            <div className="bg-white rounded-2xl border border-emerald-100 p-8 text-center shadow-sm space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-swachh-700 flex items-center justify-center mx-auto">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-forest-950 font-display">
                Ready for Real Image Inspection
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Upload an image on the left and click <strong>Analyze Image with TensorFlow.js</strong>{' '}
                to view raw neural network predictions, confidence scores, and Jabalpur disposal
                instructions.
              </p>
            </div>
          )}

          {result && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    Inference Completed in {result.elapsedMs} ms
                  </span>
                  <h3 className="text-xl font-extrabold text-forest-950 font-display mt-0.5">
                    {result.category ? (
                      <>
                        Detected Stream:{' '}
                        <span className="text-swachh-700">{result.category}</span>
                      </>
                    ) : (
                      'Object Recognized — Waste Stream Unmapped'
                    )}
                  </h3>
                </div>
                {result.details && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${result.details.badgeClass}`}
                  >
                    {result.details.bin}
                  </span>
                )}
              </div>

              {/* Raw Top-5 MobileNet Predictions */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Raw MobileNet v2 Neural Network Predictions
                </h4>
                <div className="space-y-2">
                  {result.predictions.map((pred, idx) => (
                    <div key={`${pred.className}-${idx}`} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-slate-700">
                        <span className="capitalize">{pred.className}</span>
                        <span className="font-bold text-forest-900">{pred.probability}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-swachh-600 transition-all"
                          style={{ width: `${Math.min(100, Math.max(2, pred.probability))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unmapped fallback: transparent confirmation */}
              {!result.category && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="text-xs sm:text-sm text-amber-900">
                    <strong>Transparent Fallback:</strong> MobileNet identified{' '}
                    <em>"{result.mappedFromLabel}"</em>, which does not automatically match a
                    single waste rule. Select the waste category manually to view disposal steps:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={manualCategory}
                      onChange={(e) => setManualCategory(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-amber-300 bg-white text-sm text-slate-900"
                    >
                      <option value="">Choose category...</option>
                      {ALL_WASTE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleConfirmManualCategory}
                      disabled={!manualCategory}
                      className="px-4 py-2 rounded-xl bg-forest-900 text-white text-sm font-semibold disabled:bg-slate-300"
                    >
                      Confirm & Show Disposal Plan
                    </button>
                  </div>
                </div>
              )}

              {/* Disposal Recommendations */}
              {result.details && (
                <div className="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-forest-950 text-sm sm:text-base">
                      <Recycle className="w-5 h-5 text-swachh-700" />
                      Responsible Disposal Recommendations
                    </div>
                    {result.mappedKeyword && (
                      <span className="text-[11px] font-medium text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                        Matched "{result.mappedKeyword}"
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">{result.details.summary}</p>
                  <ul className="space-y-2">
                    {result.details.disposalSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-forest-950">
                        <CheckCircle2 className="w-4 h-4 text-swachh-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Recent Classification Session Log */}
          <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-forest-950 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-swachh-600" />
                Your Verified Scan History ({classificationHistory.length})
              </h4>
            </div>
            {classificationHistory.length === 0 ? (
              <p className="text-xs text-slate-500">
                No scans run yet in this browser. Upload an image above to record your first real AI
                classification.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {classificationHistory.slice(0, 5).map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-forest-950">{entry.category}</span>
                      <span className="text-slate-500 ml-2">
                        ({entry.topPrediction} • {entry.confidence}%)
                      </span>
                    </div>
                    <span className="text-slate-400">
                      {new Date(entry.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
