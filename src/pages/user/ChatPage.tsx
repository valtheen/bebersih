import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import UserLayout from '../../components/user/UserLayout'
import { Card, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { MessageCircle, Send, ArrowLeft, User } from 'lucide-react'
import { useAuth } from '../../components/shared/AuthContext'
import { getChatMessages, sendMessage, markMessagesAsRead, getConversations } from '../../lib/chatStorage'
import { getRequestById } from '../../lib/requestsStorage'

const ChatPage = () => {
  const { chatId, requestId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [otherParticipant, setOtherParticipant] = useState<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user || !chatId) return

    let isMounted = true
    let updateTimeout: NodeJS.Timeout | null = null

    const loadChat = () => {
      if (!isMounted) return
      
      const chatMessages = getChatMessages(chatId)
      setMessages(chatMessages)

      // Get other participant info
      if (chatMessages.length > 0) {
        const firstMessage = chatMessages[0]
        const isSender = firstMessage.senderId === user.id || firstMessage.senderEmail === user.email
        setOtherParticipant({
          id: isSender ? firstMessage.receiverId : firstMessage.senderId,
          name: isSender ? firstMessage.receiverName : firstMessage.senderName,
          role: isSender ? firstMessage.receiverRole : firstMessage.senderRole,
          email: isSender ? firstMessage.receiverEmail : firstMessage.senderEmail,
        })
      } else if (requestId) {
        // If no messages yet, get info from request
        const request = getRequestById(requestId)
        if (request) {
          if (user.role === 'user') {
            // User chatting with cleaner
            setOtherParticipant({
              id: request.acceptedCleanerId || '',
              name: request.acceptedCleanerName || 'Cleaner',
              role: 'cleaner',
              email: request.acceptedCleanerEmail,
            })
          } else {
            // Cleaner chatting with user
            setOtherParticipant({
              id: request.userId,
              name: request.userName,
              role: 'user',
              email: request.userEmail,
            })
          }
        }
      }
    }

    // Mark messages as read only once on mount
    markMessagesAsRead(chatId, user.id)
    loadChat()

    // Debounced update handler to prevent infinite loops
    const handleUpdate = () => {
      if (updateTimeout) {
        clearTimeout(updateTimeout)
      }
      updateTimeout = setTimeout(() => {
        if (isMounted) {
          loadChat()
          // Mark as read when new messages arrive
          markMessagesAsRead(chatId, user.id)
          // Scroll to bottom when new message arrives
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
          }, 100)
        }
      }, 100)
    }

    // Only listen to chatUpdated, not storage (to avoid infinite loops)
    window.addEventListener('chatUpdated', handleUpdate)

    // Scroll to bottom on mount
    setTimeout(() => {
      if (isMounted) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)

    return () => {
      isMounted = false
      if (updateTimeout) {
        clearTimeout(updateTimeout)
      }
      window.removeEventListener('chatUpdated', handleUpdate)
    }
  }, [user, chatId, requestId])

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user || !otherParticipant) return

    sendMessage(
      user.id,
      user.name || 'User',
      user.role,
      user.email,
      otherParticipant.id,
      otherParticipant.name,
      otherParticipant.role,
      otherParticipant.email,
      newMessage,
      requestId
    )

    setNewMessage('')
    // Scroll to bottom
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <UserLayout>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/user/chat')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          {otherParticipant && (
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                {otherParticipant.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-gray-900">{otherParticipant.name}</p>
                <p className="text-sm text-gray-500">
                  {otherParticipant.role === 'cleaner' ? 'Professional Cleaner' : 'Customer'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>Belum ada pesan. Mulai percakapan!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwnMessage = msg.senderId === user?.id || msg.senderEmail === user?.email
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      isOwnMessage
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {!isOwnMessage && (
                      <p className="text-xs font-medium mb-1 opacity-75">
                        {msg.senderName}
                      </p>
                    )}
                    <p className="text-sm">{msg.message}</p>
                    <p className={`text-xs mt-1 ${isOwnMessage ? 'text-emerald-100' : 'text-gray-500'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ketik pesan..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

export default ChatPage
