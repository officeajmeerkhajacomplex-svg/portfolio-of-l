import { useEffect, useRef, useState } from 'react';
import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import './PortfolioAIWidget.css';

const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY = 12;
const ENDPOINT = import.meta.env.VITE_LIYAQAT_AI_ENDPOINT || '';

const welcomeMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hello — I'm LIYAQAT's personal guide. Ask me about the work, the four concept projects, the process behind them, or how to start a collaboration.",
  welcome: true,
};

const suggestedPrompts = [
  'Tell me about your work',
  'Walk me through your projects',
  'Are you open to collaborations?',
];

export default function PortfolioAIWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const logRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, loading, error]);

  function resetChat() {
    setMessages([welcomeMessage]);
    setInput('');
    setError('');
    inputRef.current?.focus();
  }

  async function sendMessage(rawText) {
    const content = rawText.trim();
    if (!content || loading || content.length > MAX_MESSAGE_CHARS) return;

    const nextMessages = [...messages, {
      id: String(Date.now()) + '-user',
      role: 'user',
      content,
    }];
    setMessages(nextMessages);
    setInput('');
    setError('');

    if (!ENDPOINT) {
      setError('The chat widget is in place, but its private AI endpoint has not been connected yet.');
      return;
    }

    setLoading(true);
    try {
      const history = nextMessages
        .filter((message) => !message.welcome)
        .slice(-MAX_HISTORY)
        .map(({ role, content: messageContent }) => ({ role, content: messageContent }));

      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.ok || !result.reply) {
        throw new Error(result.error || 'The guide could not answer just now. Please try again.');
      }

      setMessages((current) => [...current, {
        id: String(Date.now()) + '-assistant',
        role: 'assistant',
        content: result.reply,
      }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach the guide. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="liyaqat-ai">
      {open && (
        <section className="liyaqat-ai__panel" role="dialog" aria-modal="false" aria-label="Chat with LIYAQAT's portfolio guide">
          <header className="liyaqat-ai__header">
            <div className="liyaqat-ai__identity">
              <span className="liyaqat-ai__avatar" aria-hidden="true">L<span>.</span></span>
              <span className="liyaqat-ai__identity-copy">
                <strong>LIYAQAT AI</strong>
                <small>PERSONAL PORTFOLIO GUIDE</small>
              </span>
            </div>
            <div className="liyaqat-ai__actions">
              <button type="button" className="liyaqat-ai__icon-button" onClick={resetChat} aria-label="Clear chat" title="Clear chat">
                <RotateCcw size={16} />
              </button>
              <button type="button" className="liyaqat-ai__icon-button" onClick={() => setOpen(false)} aria-label="Close chat" title="Close chat">
                <X size={18} />
              </button>
            </div>
          </header>

          <div className="liyaqat-ai__intro">
            <span className="liyaqat-ai__eyebrow"><Sparkles size={12} /> A LITTLE MORE ABOUT THE WORK</span>
            <p>Curious about something? Just ask.</p>
          </div>

          <div className="liyaqat-ai__messages" ref={logRef} role="log" aria-live="polite" aria-busy={loading}>
            {messages.map((message) => (
              <div className={'liyaqat-ai__message ' + (message.role === 'user' ? 'is-user' : 'is-guide')} key={message.id}>
                {message.role === 'assistant' && <span className="liyaqat-ai__message-mark" aria-hidden="true">L</span>}
                <p>{message.content}</p>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="liyaqat-ai__suggestions" aria-label="Suggested questions">
                {suggestedPrompts.map((prompt) => (
                  <button key={prompt} type="button" onClick={() => void sendMessage(prompt)}>{prompt} <span aria-hidden="true">↗</span></button>
                ))}
              </div>
            )}

            {loading && (
              <div className="liyaqat-ai__message is-guide" aria-label="LIYAQAT AI is typing">
                <span className="liyaqat-ai__message-mark" aria-hidden="true">L</span>
                <p className="liyaqat-ai__typing"><i /><i /><i /></p>
              </div>
            )}

            {error && <p className="liyaqat-ai__error" role="alert">{error}</p>}
          </div>

          <form className="liyaqat-ai__composer" onSubmit={onSubmit}>
            <label className="sr-only" htmlFor="liyaqat-ai-input">Ask LIYAQAT AI a question</label>
            <input
              id="liyaqat-ai-input"
              ref={inputRef}
              type="text"
              autoComplete="off"
              value={input}
              maxLength={MAX_MESSAGE_CHARS}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about the work, process..."
              disabled={loading}
            />
            <button type="submit" aria-label="Send message" disabled={loading || !input.trim()}>
              <Send size={17} />
            </button>
          </form>
          <footer className="liyaqat-ai__footer">AI-GENERATED · GROUNDED IN THE PORTFOLIO</footer>
        </section>
      )}

      <button
        type="button"
        className={'liyaqat-ai__launcher' + (open ? ' is-open' : '')}
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? 'Close LIYAQAT AI chat' : 'Open LIYAQAT AI chat'}
        aria-expanded={open}
        title="Ask LIYAQAT AI"
      >
        {open ? <X size={22} strokeWidth={1.8} /> : <MessageCircle size={23} strokeWidth={1.8} />}
        <span className="liyaqat-ai__launcher-dot" aria-hidden="true" />
      </button>
    </div>
  );
}
