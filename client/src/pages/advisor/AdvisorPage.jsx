import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Send } from 'lucide-react'
import AppShell from '../../components/AppShell'
import { useApp } from '../../context/AppContext'

export default function AdvisorPage() {
  const { homeId } = useParams()
  const { homes } = useApp()
  const home = homes.find((item) => item.id === homeId)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    { role: 'assistant', time: '8:45 PM', content: 'Start with small changes you can keep.' },
  ])
  const [conversations, setConversations] = useState([
    { id: 1, title: 'Lowering my utility bills', date: `Today · ${home?.name || 'Family House'}` },
  ])

  const send = (event) => {
    event.preventDefault()
    if (!question.trim()) return
    setMessages((current) => [
      ...current,
      { role: 'user', content: question.trim(), time: 'Now' },
      { role: 'assistant', time: 'Now', content: 'Review your highest-use appliances, run full laundry loads, check taps for leaks, and compare estimates with your monthly bills.' },
    ])
    setQuestion('')
  }

  const newConversation = () => {
    setMessages([])
    setConversations((current) => [
      { id: Date.now(), title: 'New conversation', date: `Today · ${home?.name || 'Family House'}` },
      ...current,
    ])
  }

  return (
    <AppShell homeId={homeId} homeName={home?.name} collapsed>
      <main className="justify-items-center gap-8 p-[24px_32px_48px] max-[900px]:grid-cols-[minmax(0,1fr)] max-[900px]:w-full max-[900px]:min-w-0 max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:gap-4 max-[600px]:p-[16px_0] max-[600px]:min-w-0">
        <section className="grid justify-items-center [&_>_header]:max-w-316.5 [&_>_header]:text-center [&_>_header_h1]:m-0 [&_>_header_h1]:text-(--body) [&_>_header_h1]:leading-[1.1] [&_>_header_h1]:tracking-[-3.2px] [&_>_header_p]:max-w-316.5 [&_>_header_p]:m-[16px_0_48px] [&_>_header_p]:text-(--text) [&_>_header_p]:leading-[1.4] max-[600px]:w-full max-[600px]:min-w-0 max-[600px]:[&_>_header]:w-full max-[600px]:[&_>_header]:min-w-0 max-[600px]:grid-cols-[minmax(0,1fr)] max-[600px]:justify-items-stretch max-[600px]:[&_>_header_h1]:tracking-[-1.5px] max-[600px]:[&_>_header_p]:m-[12px_0_24px]">
          <header>
            <h1 className="text-5xl">AI Advisor</h1>
            <p>The companion app gets a companion AI advisor to help you with your electricity and water consumption.</p>
          </header>
          <div className="w-[min(1000px,100%)] grid gap-4 max-[600px]:w-full max-[600px]:min-w-0">
            {messages.map((message, index) => (
              <div className="flex flex-row align- gap-4 max-[600px]:flex-col max-[600px]:gap-2">
                 <div className="bg-gray-500 p-6 rounded-[50%] w-12 h-12 grid place-items-center [&_svg]:text-(--body) max-[600px]:w-10 max-[600px]:h-10">
              </div>
              <div className="bg-white p-6 rounded-2xl drop-shadow-sm [&_time]:block [&_time]:mb-3.5 [&_time]:text-(--text) [&_time]:font-semibold [&_h2]:m-[0_0_16px] [&_h2]:text-(--body) [&_p]:text-(--body) [&_p]:leading-[1.4] [&_li]:text-(--body) [&_li]:leading-[1.4] [&_small]:text-(--text) [&_small]:leading-[1.4] [&_ol]:m-[16px_0] [&_ol]:pl-6 [&_small]:block" key={index}>
                {message.role === 'assistant' ? (
                  <>
                    <time>{message.time}</time>
                    {index === 0 ? (
                      <>
                        <h2>{message.content}</h2>
                        <p>Your setup estimates 150 kWh a month and 500 liters of water a day.<br />Here are a few practical places to start:</p>
                        <ol><li>Review the hours set for your highest-use appliances.</li><li>Run full laundry loads and check taps for leaks.</li><li>Add your monthly bills to see how close your estimates are.</li></ol>
                        <small>AI-generated advice. Check before acting; savings are not guaranteed.</small>
                      </>
                    ) : <p>{message.content}</p>}
                  </>
                ) : <p>{message.content}</p>}
              </div>
              </div>
             
             
            ))}
          </div>
          <form className="fixed bottom-8 rounded-2xl w-[min(840px,100%)] h-20 flex items-center gap-4 mt-8 [border:1px_solid_var(--border)] [background:white] p-[16px_24px] [&_input]:min-w-0 [&_input]:flex-1 [&_input]:[border:0] [&_input]:[outline:0] [&_input]:text-(--body) [&_input]:font-[Inter,sans-serif] [&_input]:font-medium [&_button]:w-12 [&_button]:h-12 [&_button]:grid [&_button]:place-items-center [&_button]:[border:0] [&_button]:rounded-2xl [&_button]:[background:var(--primary)] [&_button]:text-[white] [&_button]:cursor-pointer max-[600px]:gap-2 max-[600px]:p-[8px_12px] max-[600px]:[&_button]:w-12 max-[600px]:[&_button]:h-12 max-[600px]:[&_button]:flex-[0_0_auto]" onSubmit={send}>
            <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about your home&apos;s consumption..." aria-label="Ask AI Advisor" />
            <button type="submit" aria-label="Send message"><Send size={20} /></button>
          </form>
        </section>
      </main>
    </AppShell>
  )
}
