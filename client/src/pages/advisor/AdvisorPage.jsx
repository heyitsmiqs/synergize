import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Send } from 'lucide-react'
import AppShell from '../../components/AppShell'
import { useApp } from '../../context/AppContext'
import { api, apiErrorMessage } from '../../api/axios'

export default function AdvisorPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [conversations, setConversations] = useState([])
  const [conversationId, setConversationId] = useState('')
  const [error, setError] = useState('')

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

  const send = async (event) => {
    event.preventDefault()
    if (!question.trim()) return
    setError('')
    try {
      const { data } = await api.post(`/homes/${homeId}/advisor/messages`, { question: question.trim(), ...(conversationId ? { conversationId } : {}) })
      setConversationId(data.conversation.id)
      setMessages((current) => [...current, ...data.messages])
      setQuestion('')
      await loadConversations()
    } catch (requestError) { setError(apiErrorMessage(requestError)) }
  }

  const newConversation = () => {
    setConversationId('')
    setMessages([])
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="justify-items-center gap-8 p-[24px_32px_48px] max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:w-full max-[900px]:min-w-0 max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4 max-[600px]:p-[16px_0] max-[600px]:min-w-0">
        <section className="grid justify-items-center [&_>_header]:max-w-316.5 [&_>_header]:text-center [&_>_header_h1]:m-0 [&_>_header_h1]:text-(--body) [&_>_header_h1]:leading-[1.1] [&_>_header_h1]:tracking-[-3.2px] [&_>_header_p]:max-w-316.5 [&_>_header_p]:m-[16px_0_48px] [&_>_header_p]:text-(--text) [&_>_header_p]:leading-[1.4] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:[&_>_header]:w-full max-[600px]:[&_>_header]:min-w-0 max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:justify-items-stretch max-[600px]:[&_>_header_h1]:tracking-[-1.5px] max-[600px]:[&_>_header_p]:m-[12px_0_24px]">
          <header>
            <h1 className="text-5xl">AI Advisor</h1>
            <p>The companion app gets a companion AI advisor to help you with your electricity and water consumption.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <select aria-label="Previous conversation" value={conversationId} onChange={(event) => event.target.value ? openConversation(event.target.value) : newConversation()} className="min-h-11 rounded-xl border border-border bg-white px-3 text-body">
                <option value="">New conversation</option>
                {conversations.map((conversation) => <option key={conversation.id} value={conversation.id}>{conversation.title}</option>)}
              </select>
              <button type="button" className="text-primary" onClick={newConversation}>New chat</button>
            </div>
          </header>
          <div className="w-[min(1000px,100%)] grid gap-4 max-[600px]:w-full max-[600px]:min-w-0">
            {messages.map((message, index) => (
              <div className="flex flex-row align- gap-4 max-[600px]:flex-col max-[600px]:gap-2" key={`${message.id || message.createdAt}-${index}`}>
                 <div className="bg-gray-500 p-6 rounded-[50%] w-12 h-12 grid place-items-center [&_svg]:text-(--body) max-[600px]:w-10 max-[600px]:h-10">
              </div>
              <div className="bg-white p-6 rounded-2xl drop-shadow-sm [&_time]:block [&_time]:mb-3.5 [&_time]:text-(--text) [&_time]:font-semibold [&_h2]:m-[0_0_16px] [&_h2]:text-(--body) [&_p]:text-(--body) [&_p]:leading-[1.4] [&_li]:text-(--body) [&_li]:leading-[1.4] [&_small]:text-(--text) [&_small]:leading-[1.4] [&_ol]:m-[16px_0] [&_ol]:pl-6 [&_small]:block">
                {message.role === 'assistant' ? (
                  <>
                    <time>{new Date(message.createdAt).toLocaleString()}</time>
                    <p>{message.content}</p>
                    {message.role === 'assistant' ? <small>AI-generated advice. Check before acting; savings are not guaranteed.</small> : null}
                  </>
                ) : <p>{message.content}</p>}
              </div>
              </div>
             
             
            ))}
          </div>
          {error ? <p className="m-0 text-sm text-red-700" role="alert">{error}</p> : null}
          <form className="fixed bottom-8 rounded-2xl w-[min(840px,100%)] h-20 flex items-center gap-4 mt-8 [border:1px_solid_var(--border)] [background:white] p-[16px_24px] [&_input]:min-w-0 [&_input]:flex-1 [&_input]:[border:0] [&_input]:[outline:0] [&_input]:text-(--body) [&_input]:font-[Inter,sans-serif] [&_input]:font-medium [&_button]:w-12 [&_button]:h-12 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-2xl [&_button]:[background:var(--primary)] [&_button]:text-[white] [&_button]:cursor-pointer max-[600px]:gap-2 max-[600px]:p-[8px_12px] max-[600px]:[&_button]:w-12 max-[600px]:[&_button]:h-12 max-[600px]:[&_button]:flex-[0_0_auto]" onSubmit={send}>
            <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about your home&apos;s consumption..." aria-label="Ask AI Advisor" />
            <button type="submit" aria-label="Send message"><Send size={20} /></button>
          </form>
        </section>
      </main>
    </AppShell>
  )
}
