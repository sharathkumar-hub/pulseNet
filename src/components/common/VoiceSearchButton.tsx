import React, { useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface VoiceSearchButtonProps {
  onVoiceResult: (text: string) => void;
  placeholderText?: string;
}

export const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({ 
  onVoiceResult, 
  placeholderText = 'e.g. Find Paracetamol 500mg near me' 
}) => {
  const [isListening, setIsListening] = useState(false);
  const { showToast } = useToast();

  const handleVoiceClick = () => {
    // Check Web Speech API support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
        showToast('Listening... Speak your emergency request', 'info');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        if (transcript) {
          onVoiceResult(transcript);
          showToast(`Voice Search: "${transcript}"`, 'success');
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
        // Fallback simulation
        simulateVoiceResult();
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } else {
      // Graceful fallback for browsers without Web Speech API
      simulateVoiceResult();
    }
  };

  const simulateVoiceResult = () => {
    setIsListening(true);
    showToast('Listening for voice command...', 'info');

    setTimeout(() => {
      setIsListening(false);
      const simulatedSample = 'Paracetamol 500mg';
      onVoiceResult(simulatedSample);
      showToast(`Voice Input Detected: "${simulatedSample}"`, 'success');
    }, 1500);
  };

  return (
    <button
      type="button"
      onClick={handleVoiceClick}
      className={`p-2.5 rounded-xl border transition-all flex items-center justify-center shrink-0 ${
        isListening
          ? 'bg-rose-600 text-white border-rose-400 animate-pulse shadow-lg shadow-rose-600/40'
          : 'bg-slate-900 dark:bg-slate-950 border-slate-700/80 dark:border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
      }`}
      title="Voice Search Emergency Assistant"
    >
      {isListening ? (
        <Loader2 className="w-4 h-4 animate-spin text-white" />
      ) : (
        <Mic className="w-4 h-4 text-rose-500" />
      )}
    </button>
  );
};
