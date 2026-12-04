import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Send, Sparkles } from 'lucide-react'
import AppShell from '../../components/AppShell'
import ProfileAvatar from '../../components/ProfileAvatar'
import { useApp } from '../../context/AppContext'
import { api, apiErrorMessage } from '../../api/axios'

function renderInline(text, keyPrefix) {
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`)/g)
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
      return <strong key={key}>{part.slice(2, -2)}</strong>
    }
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) {
      return <em key={key}>{part.slice(1, -1)}</em>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={key} className="rounded bg-page px-1.5 py-0.5 font-mono text-[0.92em]">{part.slice(1, -1)}</code>
    }
    return part
  })
}

function AdvisorMessageContent({ content }) {
  const blocks = []
  const paragraph = []
  let listItems = []
  let listType = ''

  const flushParagraph = () => {
    if (!paragraph.length) return
    blocks.push({ type: 'paragraph', lines: paragraph.splice(0) })
  }
  const flushList = () => {
    if (!listItems.length) return
    blocks.push({ type: listType, items: listItems })
    listItems = []
    listType = ''
  }

  for (const line of String(content || '').replace(/\r/g, '').split('\n')) {
    const heading = line.match(/^\s*(#{1,3})\s+(.+)$/)
    const unorderedItem = line.match(/^\s*[-*•]\s+(.+)$/)
    const orderedItem = line.match(/^\s*\d+[.)]\s+(.+)$/)

    if (!line.trim()) {
      flushParagraph()
      flushList()
    } else if (heading) {
      flushParagraph()
      flushList()
      blocks.push({ type: `heading-${heading[1].length}`, text: heading[2] })
    } else if (unorderedItem || orderedItem) {
      flushParagraph()
      const nextType = unorderedItem ? 'unordered' : 'ordered'
      if (listType && listType !== nextType) flushList()
      listType = nextType
      listItems.push((unorderedItem || orderedItem)[1])
    } else {
      flushList()
      paragraph.push(line.trim())
    }
  }
  flushParagraph()
  flushList()

  return (
    <div className="grid gap-3 break-words text-[0.98rem] leading-7 [&_p]:m-0 [&_strong]:font-semibold [&_h3]:m-0 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:leading-6 [&_h2]:m-0 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-7 [&_h1]:m-0 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:leading-8 [&_ul]:m-0 [&_ul]:grid [&_ul]:gap-2 [&_ul]:pl-6 [&_ol]:m-0 [&_ol]:grid [&_ol]:gap-2 [&_ol]:pl-6 [&_li]:pl-1">
      {blocks.map((block, index) => {
        if (block.type === 'paragraph') {
          return <p key={index}>{renderInline(block.lines.join(' '), `p-${index}`)}</p>
        }
        if (block.type === 'unordered' || block.type === 'ordered') {
          const List = block.type === 'unordered' ? 'ul' : 'ol'
          return <List key={index}>{block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item, `l-${index}-${itemIndex}`)}</li>)}</List>
        }
        const Heading = block.type === 'heading-1' ? 'h2' : 'h3'
        return <Heading key={index}>{renderInline(block.text, `h-${index}`)}</Heading>
      })}
    </div>
  )
}

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString()
}

export default function AdvisorPage() {
  const { homeId } = useParams()
  const { homes, profile } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  const openConversation = useCallback(async (id) => {
    setError('')
    try {
      const { data } = await api.get(`/homes/${homeId}/advisor/conversations/${id}`)
      setConversationId(data.conversation.id)
      setMessages(data.messages)
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }, [homeId])

  const loadConversations = useCallback(async (selectFirst = false) => {
    try {
      const { data } = await api.get(`/homes/${homeId}/advisor/conversations`)
      setConversations(data.conversations)
      if (selectFirst && data.conversations[0]) await openConversation(data.conversations[0].id)
      else if (selectFirst) {
        setConversationId('')
        setMessages([])
      }
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }, [homeId, openConversation])

  useEffect(() => { loadConversations(true) }, [loadConversations])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, sending])

  const send = async (event) => {
    event.preventDefault()
    const text = question.trim()
    if (!text || sending) return
    setError('')
    setQuestion('')
    setSending(true)
    const optimisticId = `pending-${Date.now()}`
    setMessages((current) => [...current, { id: optimisticId, role: 'user', content: text, createdAt: new Date().toISOString() }])
    try {
      const { data } = await api.post(`/homes/${homeId}/advisor/messages`, { question: text, ...(conversationId ? { conversationId } : {}) })
      setConversationId(data.conversation.id)
      setMessages((current) => [...current.filter((message) => message.id !== optimisticId), ...data.messages])
      await loadConversations()
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
    finally { setSending(false) }
  }

  const newConversation = () => {
    if (sending) return
    setConversationId('')
    setMessages([])
    setError('')
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="mx-auto grid min-h-[calc(100vh-84px)] w-full max-w-342.5 grid-rows-[auto_minmax(0,1fr)] gap-6 py-6 max-[600px]:gap-4 max-[600px]:py-3">
        <header className="grid justify-items-center gap-4 text-center [&_h1]:m-0 [&_h1]:text-5xl [&_h1]:leading-tight [&_h1]:tracking-[-2.5px] [&_p]:m-0 [&_p]:max-w-3xl [&_p]:leading-6 [&_p]:text-text">
          <h1>AI Advisor</h1>
          <p>AI assistant for your home's utility consumption.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <select aria-label="Previous conversation" value={conversationId} onChange={(event) => event.target.value ? openConversation(event.target.value) : newConversation()} disabled={sending} className="min-h-11 min-w-80 rounded-xl border border-border bg-white px-3 text-body disabled:opacity-60">
              <option value="">New conversation</option>
              {conversations.map((conversation) => <option key={conversation.id} value={conversation.id}>{conversation.title}</option>)}
            </select>
            <button type="button" className="rounded-xl px-3 py-2 font-medium text-primary hover:bg-accent disabled:opacity-50" onClick={newConversation} disabled={sending}>New chat</button>
          </div>
        </header>

        <section className="flex min-h-0 flex-col">
          <div className="min-h-80 flex-1 overflow-y-auto rounded-3xl border border-border bg-page/50 p-4 sm:p-6" aria-label="Conversation messages" aria-live="polite">
            {messages.length === 0 ? (
              <div className="grid min-h-64 place-content-center justify-items-center gap-3 px-4 text-center text-text">
                <span className="grid size-12 place-items-center rounded-2xl bg-accent text-primary"><Sparkles size={22} aria-hidden="true" /></span>
                <p className="m-0 max-w-md leading-6">{`Hello, ${profile.firstName}!`} Ask anything about your home to get practical suggestions based on your saved data.</p>
              </div>
            ) : (
              <div className="grid content-start gap-5">
                {messages.map((message, index) => {
                  const isUser = message.role === 'user'
                  const timestamp = formatTime(message.createdAt)
                  return (
                    <article key={`${message.id || message.createdAt}-${index}`} className={`advisor-message-enter flex w-full items-end gap-3 ${isUser ? 'advisor-message-user justify-end' : 'advisor-message-assistant justify-start'}`}>
                      {!isUser ? <span className="mb-1 grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary" aria-label="AI Advisor"><Sparkles size={18} aria-hidden="true" /></span> : null}
                      <div className={`min-w-0 max-w-[min(86%,760px)] rounded-3xl px-4 py-3.5 shadow-sm sm:px-5 ${isUser ? 'rounded-br-md bg-primary text-white' : 'rounded-bl-md border border-border bg-white text-body'}`}>
                        {timestamp ? <time className={`mb-2 block text-xs ${isUser ? 'text-white/75' : 'text-text'}`} dateTime={message.createdAt}>{timestamp}</time> : null}
                        {isUser
                          ? <p className="m-0 whitespace-pre-wrap break-words leading-6">{message.content}</p>
                          : <AdvisorMessageContent content={message.content} />}
                        {!isUser ? <p className="mb-0 mt-4 border-t border-border pt-3 text-xs leading-5 text-text">AI-generated advice. Check before acting; savings are not guaranteed.</p> : null}
                      </div>
                      {isUser ? <ProfileAvatar profile={profile} sizeClassName="size-9 sm:size-10" /> : null}
                    </article>
                  )
                })}
                {sending ? (
                  <div className="advisor-message-enter flex items-end gap-3" aria-label="AI Advisor is thinking" role="status">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary"><Sparkles size={18} aria-hidden="true" /></span>
                    <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-md border border-border bg-white px-5 py-4 shadow-sm">
                      <span className="advisor-thinking-dot" /><span className="advisor-thinking-dot" /><span className="advisor-thinking-dot" />
                    </div>
                  </div>
                ) : null}
                <div ref={bottomRef} aria-hidden="true" />
              </div>
            )}
          </div>

          {error ? <p className="m-0 mt-3 text-sm text-red-700" role="alert">{error}</p> : null}
          <form className="sticky bottom-4 mx-auto mt-4 flex min-h-16 w-full max-w-4xl items-center gap-3 rounded-2xl border border-border bg-white p-2.5 shadow-lg sm:gap-4 sm:p-3" onSubmit={send}>
            <input className="min-w-0 flex-1 border-0 bg-transparent px-3 py-2 text-body outline-none placeholder:text-text focus:ring-0" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about your home’s consumption…" aria-label="Ask AI Advisor" disabled={sending} />
            <button className="grid size-11 shrink-0 place-items-center rounded-xl border-0 bg-primary text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50" type="submit" aria-label="Send message" disabled={!question.trim() || sending}>
              <Send size={19} aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>
    </AppShell>
  )
}
