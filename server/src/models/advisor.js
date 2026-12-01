import mongoose from 'mongoose'

const { Schema } = mongoose
const objectId = Schema.Types.ObjectId
const opts = (collection) => ({ collection, timestamps: true, strict: true, minimize: false })

const conversationSchema = new Schema({
  homeId: { type: objectId, ref: 'Home', required: true },
  userId: { type: objectId, ref: 'User', required: true },
  title: { type: String, trim: true, maxlength: 150, default: 'New conversation' },
}, opts('advisorconversations'))
conversationSchema.index({ homeId: 1, userId: 1, updatedAt: -1 })

const messageSchema = new Schema({
  conversationId: { type: objectId, ref: 'AdvisorConversation', required: true },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true, trim: true, maxlength: 12000 },
}, opts('advisormessages'))
messageSchema.index({ conversationId: 1, createdAt: 1 })

export const AdvisorConversation = mongoose.models.AdvisorConversation || mongoose.model('AdvisorConversation', conversationSchema)
export const AdvisorMessage = mongoose.models.AdvisorMessage || mongoose.model('AdvisorMessage', messageSchema)
