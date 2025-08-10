import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'https://whatsapp-clone-backend-5rla.onrender.com/api'

function App() {
  const [conversations, setConversations] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.waId)
    }
  }, [selectedChat])

  const fetchConversations = async () => {
    try {
      const response = await fetch(`${API_URL}/conversations`)
      const data = await response.json()
      setConversations(data)
    } catch (error) {
      console.error('Error fetching conversations:', error)
    }
  }

  const fetchMessages = async (waId) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/messages/${waId}`)
      const data = await response.json()
      setMessages(data)
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim() || !selectedChat) return

    try {
      const response = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          waId: selectedChat.waId,
          text: messageInput,
          contactName: selectedChat.contactName
        })
      })
      
      const newMessage = await response.json()
      setMessages([...messages, newMessage])
      setMessageInput('')
      
      setTimeout(() => {
        fetchMessages(selectedChat.waId)
        fetchConversations()
      }, 2500)
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    })
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      })
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'sent':
        return <i className="fas fa-check text-gray-400"></i>
      case 'delivered':
        return <><i className="fas fa-check text-gray-400"></i><i className="fas fa-check text-gray-400 -ml-1"></i></>
      case 'read':
        return <><i className="fas fa-check text-blue-500"></i><i className="fas fa-check text-blue-500 -ml-1"></i></>
      default:
        return <i className="fas fa-clock text-gray-400"></i>
    }
  }

  const filteredConversations = conversations.filter(conv => 
    conv.contactName?.toLowerCase().includes(searchInput.toLowerCase()) ||
    conv._id?.includes(searchInput)
  )

  return (
    <div className="flex h-screen max-w-[1600px] mx-auto shadow-xl bg-gray-100">
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-2/5 lg:w-1/3 bg-white border-r border-gray-200 flex-col`}>
        <div className="bg-[#00A884] text-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <i className="fas fa-user text-gray-600"></i>
              </div>
              <span className="font-medium">WhatsApp Clone</span>
            </div>
            <div className="flex space-x-4">
              <button className="hover:opacity-80">
                <i className="fas fa-circle-notch"></i>
              </button>
              <button className="hover:opacity-80">
                <i className="fas fa-message"></i>
              </button>
              <button className="hover:opacity-80">
                <i className="fas fa-ellipsis-vertical"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-3 bg-gray-50">
          <div className="relative">
            <input 
              type="text" 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search or start new chat" 
              className="w-full px-10 py-2 bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#00A884]"
            />
            <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map(conv => (
            <div
              key={conv._id}
              onClick={() => setSelectedChat({
                waId: conv._id,
                contactName: conv.contactName || 'Unknown',
                contactNumber: conv._id
              })}
              className="flex items-center p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100"
            >
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                <i className="fas fa-user text-gray-600"></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium text-gray-900 truncate">
                    {conv.contactName || 'Unknown'}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {formatTime(conv.lastMessageTime)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate mt-1">
                  {conv.lastMessage}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <div className="ml-2 bg-[#00A884] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {conv.unreadCount}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-[#E5DDD5]`}>
        {!selectedChat ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-64 h-64 mx-auto mb-8 opacity-50">
                <svg viewBox="0 0 303 172" fill="none" preserveAspectRatio="xMidYMid meet">
                  <path fillRule="evenodd" clipRule="evenodd" d="M229.565 160.229C262.212 149.245 286.931 118.241 283.39 73.4194C278.009 5.31929 212.365 -11.5738 171.472 8.48673C115.998 35.6999 108.972 40.1612 69.2388 40.1612C39.645 40.1612 9.51318 54.4147 5.74669 92.952C3.01662 120.885 13.9985 145.267 54.6373 157.716C128.599 180.373 198.017 170.844 229.565 160.229Z" fill="#DAF7F3"></path>
                  <path fillRule="evenodd" clipRule="evenodd" d="M131.589 68.9422C131.593 68.9422 131.596 68.9422 131.599 68.9422C137.86 68.9422 142.935 63.6787 142.935 57.1859C142.935 50.6931 137.86 45.4297 131.599 45.4297C126.518 45.4297 122.218 48.8958 120.777 53.6723C120.022 53.4096 119.213 53.2672 118.373 53.2672C114.199 53.2672 110.815 56.7762 110.815 61.1047C110.815 65.4332 114.199 68.9422 118.373 68.9422C118.377 68.9422 118.381 68.9422 118.386 68.9422H131.589Z" fill="white"></path>
                </svg>
              </div>
              <h2 className="text-3xl text-gray-500 font-light mb-2">WhatsApp Web Clone</h2>
              <p className="text-gray-400">Send and receive messages without keeping your phone online.</p>
              <p className="text-gray-400">Use WhatsApp on up to 4 linked devices and 1 phone at the same time.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-[#00A884] text-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setSelectedChat(null)}
                    className="md:hidden mr-2"
                  >
                    <i className="fas fa-arrow-left"></i>
                  </button>
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                    <i className="fas fa-user text-gray-600"></i>
                  </div>
                  <div>
                    <div className="font-medium">{selectedChat.contactName}</div>
                    <div className="text-xs opacity-75">{selectedChat.contactNumber}</div>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button className="hover:opacity-80">
                    <i className="fas fa-search"></i>
                  </button>
                  <button className="hover:opacity-80">
                    <i className="fas fa-ellipsis-vertical"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4" style={{
              backgroundImage: `url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAASklEQVQYV2NkYGD4z0ABYBw1kL6WMjIyMtAiD4tCoK2rVq06RLPwYWJiYvr//z8jAwMDw6pVq7YzMTH9pqmdjIyMjFu2bGGmWR4Gm8YNHX1ccRkAAAAASUVORK5CYII=")`,
              backgroundRepeat: 'repeat'
            }}>
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <i className="fas fa-spinner fa-spin text-3xl text-gray-400"></i>
                </div>
              ) : (
                <div className="space-y-2">
                  {messages.map((msg, index) => {
                    const showDate = index === 0 || 
                      formatDate(messages[index - 1].timestamp) !== formatDate(msg.timestamp)
                    
                    return (
                      <div key={msg._id || index}>
                        {showDate && (
                          <div className="text-center my-4">
                            <span className="bg-white px-3 py-1 rounded-lg text-xs text-gray-500">
                              {formatDate(msg.timestamp)}
                            </span>
                          </div>
                        )}
                        <div className={`flex ${msg.isIncoming ? 'justify-start' : 'justify-end'}`}>
                          <div className={`chat-bubble ${
                            msg.isIncoming 
                              ? 'bg-white' 
                              : 'bg-[#D9FDD3]'
                          } rounded-lg px-3 py-2 shadow-sm`}>
                            <p className="text-sm text-gray-800">{msg.text}</p>
                            <div className="flex items-center justify-end space-x-1 mt-1">
                              <span className="text-xs text-gray-500">
                                {formatTime(msg.timestamp)}
                              </span>
                              {!msg.isIncoming && (
                                <span className="text-xs">
                                  {getStatusIcon(msg.status)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            
            <div className="bg-white border-t border-gray-200 p-4">
              <form onSubmit={sendMessage} className="flex items-center space-x-2">
                <button type="button" className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-face-smile text-xl"></i>
                </button>
                <button type="button" className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-paperclip text-xl"></i>
                </button>
                <input 
                  type="text" 
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message" 
                  className="flex-1 px-4 py-2 bg-gray-100 rounded-full focus:outline-none focus:bg-white focus:border focus:border-gray-300"
                />
                <button 
                  type="submit" 
                  className="bg-[#00A884] text-white p-2 rounded-full hover:bg-[#008F72] transition-colors"
                >
                  <i className="fas fa-paper-plane"></i>
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App