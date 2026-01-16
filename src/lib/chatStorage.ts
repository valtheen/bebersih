// Shared storage for chat messages
// In production, this would be replaced with API calls

const STORAGE_KEY_PREFIX = 'bebersih_chat'

export interface ChatMessage {
  id: string
  chatId: string // Unique ID for the conversation (e.g., user-email_cleaner-email or request-id)
  senderId: string
  senderName: string
  senderEmail?: string
  senderRole: 'user' | 'cleaner'
  receiverId: string
  receiverName: string
  receiverEmail?: string
  receiverRole: 'user' | 'cleaner'
  message: string
  timestamp: string
  read: boolean
  requestId?: string // Link to request/order if applicable
}

export interface ChatConversation {
  id: string
  participant1Id: string
  participant1Name: string
  participant1Role: 'user' | 'cleaner'
  participant1Email: string
  participant2Id: string
  participant2Name: string
  participant2Role: 'user' | 'cleaner'
  participant2Email: string
  lastMessage?: string
  lastMessageTime?: string
  unreadCount: number
  requestId?: string
}

// Generate chat ID from two participants (exported for use in components)
export const generateChatId = (userId1: string, userEmail1: string, userId2: string, userEmail2: string): string => {
  const email1 = userEmail1 || userId1
  const email2 = userEmail2 || userId2
  // Sort emails to ensure consistent chat ID regardless of order
  const sorted = [email1, email2].sort()
  return `${sorted[0]}_${sorted[1]}`
}

// Get all messages for a chat
export const getChatMessages = (chatId: string): ChatMessage[] => {
  try {
    const key = `${STORAGE_KEY_PREFIX}_messages_${chatId}`
    const stored = localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored)
    }
    return []
  } catch (error) {
    console.error('Error reading chat messages:', error)
    return []
  }
}

// Save messages for a chat
const setChatMessages = (chatId: string, messages: ChatMessage[], skipEvent = false): void => {
  try {
    const key = `${STORAGE_KEY_PREFIX}_messages_${chatId}`
    localStorage.setItem(key, JSON.stringify(messages))
    // Only trigger event if not skipping (for markMessagesAsRead to avoid loops)
    if (!skipEvent) {
      window.dispatchEvent(new Event('chatUpdated'))
    }
  } catch (error) {
    console.error('Error saving chat messages:', error)
  }
}

// Send a message
export const sendMessage = (
  senderId: string,
  senderName: string,
  senderRole: 'user' | 'cleaner',
  senderEmail: string,
  receiverId: string,
  receiverName: string,
  receiverRole: 'user' | 'cleaner',
  receiverEmail: string,
  message: string,
  requestId?: string
): ChatMessage => {
  const chatId = generateChatId(senderId, senderEmail, receiverId, receiverEmail)
  const messages = getChatMessages(chatId)
  
  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random()}`,
    chatId,
    senderId,
    senderName,
    senderEmail,
    senderRole,
    receiverId,
    receiverName,
    receiverEmail,
    receiverRole,
    message: message.trim(),
    timestamp: new Date().toISOString(),
    read: false,
    requestId,
  }
  
  const updatedMessages = [...messages, newMessage]
  setChatMessages(chatId, updatedMessages)
  
  return newMessage
}

// Mark messages as read
export const markMessagesAsRead = (chatId: string, userId: string): void => {
  const messages = getChatMessages(chatId)
  const hasUnread = messages.some(msg => msg.receiverId === userId && !msg.read)
  
  // Only update if there are unread messages, and skip event to avoid loops
  if (hasUnread) {
    const updatedMessages = messages.map(msg => 
      msg.receiverId === userId && !msg.read
        ? { ...msg, read: true }
        : msg
    )
    setChatMessages(chatId, updatedMessages, true) // Skip event to prevent infinite loop
  }
}

// Get all conversations for a user
export const getConversations = (userId: string, userEmail?: string): ChatConversation[] => {
  try {
    const allChats: ChatConversation[] = []
    const identifier = userEmail || userId
    
    // Search all localStorage keys for chats
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(`${STORAGE_KEY_PREFIX}_messages_`)) {
        const chatId = key.replace(`${STORAGE_KEY_PREFIX}_messages_`, '')
        const messages = getChatMessages(chatId)
        
        if (messages.length > 0) {
          // Check if user is part of this conversation
          const firstMessage = messages[0]
          const isParticipant = 
            (firstMessage.senderId === userId || firstMessage.senderEmail === identifier) ||
            (firstMessage.receiverId === userId || firstMessage.receiverEmail === identifier)
          
          if (isParticipant) {
            // Get the other participant
            const otherParticipant = 
              (firstMessage.senderId === userId || firstMessage.senderEmail === identifier)
                ? {
                    id: firstMessage.receiverId,
                    name: firstMessage.receiverName,
                    role: firstMessage.receiverRole,
                    email: firstMessage.receiverEmail || '',
                  }
                : {
                    id: firstMessage.senderId,
                    name: firstMessage.senderName,
                    role: firstMessage.senderRole,
                    email: firstMessage.senderEmail || '',
                  }
            
            const lastMessage = messages[messages.length - 1]
            const unreadCount = messages.filter(
              msg => (msg.receiverId === userId || msg.receiverEmail === identifier) && !msg.read
            ).length
            
            allChats.push({
              id: chatId,
              participant1Id: userId,
              participant1Name: firstMessage.senderId === userId ? firstMessage.senderName : firstMessage.receiverName,
              participant1Role: firstMessage.senderId === userId ? firstMessage.senderRole : firstMessage.receiverRole,
              participant1Email: identifier,
              participant2Id: otherParticipant.id,
              participant2Name: otherParticipant.name,
              participant2Role: otherParticipant.role,
              participant2Email: otherParticipant.email,
              lastMessage: lastMessage.message,
              lastMessageTime: lastMessage.timestamp,
              unreadCount,
              requestId: lastMessage.requestId,
            })
          }
        }
      }
    }
    
    // Sort by last message time (most recent first)
    return allChats.sort((a, b) => {
      if (!a.lastMessageTime) return 1
      if (!b.lastMessageTime) return -1
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    })
  } catch (error) {
    console.error('Error getting conversations:', error)
    return []
  }
}

// Get unread count for a user
export const getUnreadCount = (userId: string, userEmail?: string): number => {
  const conversations = getConversations(userId, userEmail)
  return conversations.reduce((sum, conv) => sum + conv.unreadCount, 0)
}
