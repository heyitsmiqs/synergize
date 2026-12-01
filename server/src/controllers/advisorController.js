import { AdvisorConversation, AdvisorMessage } from '../models/index.js'
import { HttpError } from '../middleware/routeErrors.js'
import { buildAdvisorSnapshot } from '../services/estimates.js'
import { askAdvisor } from '../services/ai.js'
import { serializeDocument } from '../utils/serialization.js'
import 'dotenv/config'

export async function listConversations(req, res) {
  const conversations = await AdvisorConversation.find({ homeId: req.home._id, userId: req.user._id })
    .sort({ updatedAt: -1 })
    .lean()
  const result = await Promise.all(conversations.map(async (conversation) => {
    const latestMessage = await AdvisorMessage.findOne({ conversationId: conversation._id }).sort({ createdAt: -1 }).lean()
    return { ...serializeDocument(conversation), latestMessage: latestMessage ? serializeDocument(latestMessage) : null }
  }))
  return res.json({ conversations: result })
}

export async function getConversation(req, res) {
  const conversation = await AdvisorConversation.findOne({
    _id: req.params.conversationId,
    homeId: req.home._id,
    userId: req.user._id,
  })
  if (!conversation) throw new HttpError(404, 'CONVERSATION_NOT_FOUND', 'Advisor conversation not found.')
  const messages = await AdvisorMessage.find({ conversationId: conversation._id }).sort({ createdAt: 1 }).lean()
  return res.json({ conversation: serializeDocument(conversation), messages: messages.map(serializeDocument) })
}

export async function sendMessage(req, res) {
  let conversation
  if (req.body.conversationId) {
    conversation = await AdvisorConversation.findOne({
      _id: req.body.conversationId,
      homeId: req.home._id,
      userId: req.user._id,
    })
    if (!conversation) throw new HttpError(404, 'CONVERSATION_NOT_FOUND', 'Advisor conversation not found.')
  } else {
    conversation = await AdvisorConversation.create({
      homeId: req.home._id,
      userId: req.user._id,
      title: req.body.question.slice(0, 100),
    })
  }

  const history = await AdvisorMessage.find({ conversationId: conversation._id })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()
  const userMessage = await AdvisorMessage.create({
    conversationId: conversation._id,
    role: 'user',
    content: req.body.question,
  })

  let answer
  try {
    answer = await askAdvisor({
      snapshot: await buildAdvisorSnapshot(req.home),
      history: history.reverse(),
      question: req.body.question,
    })
  } catch (error) {
    if (error.code === 'AI_NOT_CONFIGURED') {
      throw new HttpError(503, 'AI_NOT_CONFIGURED', 'The AI Advisor is not configured yet.')
    }
    throw new HttpError(502, 'AI_UNAVAILABLE', 'The AI Advisor is temporarily unavailable. Please try again.')
  }

  const assistantMessage = await AdvisorMessage.create({
    conversationId: conversation._id,
    role: 'assistant',
    content: answer,
  })
  conversation.updatedAt = new Date()
  await conversation.save()

  return res.status(201).json({
    conversation: serializeDocument(conversation),
    messages: [serializeDocument(userMessage), serializeDocument(assistantMessage)],
    safetyLabel: 'AI-generated advice. Check before acting; savings are not guaranteed.',
  })
}
