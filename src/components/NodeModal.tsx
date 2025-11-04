import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { EmulatorEngine } from '../engine/EmulatorEngine';
import type { Node } from '../types/graph';

interface NodeModalProps {
  node: Node | null;
  isOpen: boolean;
  onClose: () => void;
  emulator: EmulatorEngine | null;
}

const NodeModal = ({ node, isOpen, onClose, emulator }: NodeModalProps) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && node && emulator) {
      emulator.addUserMessage(message.trim(), node.id);
      setMessage('');
      onClose();
    }
  };

  if (!node) return null;

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 glass p-6 rounded-xl z-50 min-w-[400px]">
          <Dialog.Title className="text-white font-bold text-lg mb-4">
            Add Context to {node.type} Node
          </Dialog.Title>
          
          {node.content.text && (
            <div className="mb-4 p-3 glass-dark rounded-lg">
              <p className="text-white text-sm">{node.content.text}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white text-sm mb-2">
                Your Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 glass-dark rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50"
                placeholder="Enter your message or context..."
                rows={4}
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 glass-dark text-white rounded-lg hover:bg-white/10 transition"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                className="px-4 py-2 glass-hover text-white rounded-lg"
                disabled={!message.trim()}
              >
                Send
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default NodeModal;

